import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { executeLedgerTransaction } from "@/lib/ledger";

export async function GET() {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const users = await db.user.findMany();

  return NextResponse.json({
    users: users.map((u: any) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      phone: u.phone,
      role: u.role,
      isActive: u.isActive,
      kycStatus: u.kycStatus,
      createdAt: u.createdAt,
      balance: u.wallet ? Number(u.wallet.balance) : 0,
      heldBalance: u.wallet ? Number(u.wallet.heldBalance) : 0,
      totalCredited: u.wallet ? Number(u.wallet.totalCredited) : 0,
      totalEarnings: u.wallet ? Number(u.wallet.totalEarnings) : 0,
    })),
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const { userId, type, amount, reason } = await request.json();

    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Please select a valid user." }, { status: 400 });
    }

    if (type !== "CREDIT" && type !== "DEBIT") {
      return NextResponse.json({ error: "Adjustment type must be CREDIT or DEBIT." }, { status: 400 });
    }

    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount < 1 || numAmount > 10000000) {
      return NextResponse.json(
        { error: "Adjustment amount must be between ₹1 and ₹1,00,00,000." },
        { status: 400 }
      );
    }

    const cleanReason = typeof reason === "string" ? reason.trim() : "";
    if (cleanReason.length < 5) {
      return NextResponse.json(
        { error: "Mandatory audit reason required (minimum 5 characters)." },
        { status: 400 }
      );
    }

    const targetUser = await db.user.findUnique({ where: { id: userId } });
    if (!targetUser) {
      return NextResponse.json({ error: "Target user account not found." }, { status: 404 });
    }

    const wallet = await db.wallet.findUnique({ where: { userId } });
    if (type === "DEBIT") {
      const currentBal = wallet ? Number(wallet.balance) : 0;
      if (currentBal < numAmount) {
        return NextResponse.json(
          { error: `Insufficient user balance for debit. Available: ₹${currentBal.toLocaleString("en-IN")}.` },
          { status: 400 }
        );
      }
    }

    const ledgerType =
      type === "CREDIT"
        ? "ADMIN_ADJUSTMENT_CREDIT"
        : "ADMIN_ADJUSTMENT_DEBIT";

    const result = await executeLedgerTransaction({
      userId,
      amount: numAmount,
      type: ledgerType,
      performedById: session.userId,
      remarks: `Manual Adjustment: ${cleanReason}`,
    });

    await db.auditLog.create({
      data: {
        adminId: session.userId,
        action: type === "CREDIT" ? "WALLET_MANUAL_CREDIT" : "WALLET_MANUAL_DEBIT",
        details: `${type} ₹${numAmount.toLocaleString("en-IN")} on ${targetUser.email} — ${cleanReason}`,
      },
    });

    return NextResponse.json({
      success: true,
      newBalance: Number(result.updatedWallet.balance),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to execute adjustment";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
