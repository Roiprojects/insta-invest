import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db, ensureSessionUser } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const withdrawals = await db.withdrawalRequest.findMany({
    where: { userId: session.userId },
    take: 50,
  });

  return NextResponse.json({
    withdrawals: withdrawals.map((w: any) => ({
      ...w,
      amount: Number(w.amount),
    })),
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureSessionUser(session);
    const { amount, payoutMethod, payoutDetails } = await request.json();

    const numAmount = Number(amount);
    if (!numAmount || isNaN(numAmount) || numAmount < 500 || numAmount > 100000) {
      return NextResponse.json({ error: "Withdrawal amount must be between ₹500 and ₹1,00,000." }, { status: 400 });
    }

    if (!payoutDetails) {
      return NextResponse.json(
        { error: "Payout account or UPI details are required" },
        { status: 400 }
      );
    }

    const wallet = await db.wallet.findUnique({
      where: { userId: session.userId },
    });

    if (!wallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    const currentBalance = Number(wallet.balance);
    if (currentBalance < numAmount) {
      return NextResponse.json({ error: "Insufficient available wallet balance" }, { status: 400 });
    }

    // Move from active balance to held balance
    await db.wallet.update({
      where: { id: wallet.id },
      data: {
        balance: currentBalance - numAmount,
        heldBalance: Number(wallet.heldBalance || 0) + numAmount,
      },
    });

    const withdrawal = await db.withdrawalRequest.create({
      data: {
        userId: session.userId,
        amount: numAmount,
        payoutMethod: payoutMethod || "UPI",
        payoutDetails: typeof payoutDetails === "string" ? payoutDetails : JSON.stringify(payoutDetails),
      },
    });

    return NextResponse.json({
      success: true,
      withdrawal: {
        ...withdrawal,
        amount: Number(withdrawal.amount),
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to submit withdrawal request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
