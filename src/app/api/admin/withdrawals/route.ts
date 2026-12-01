import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const withdrawals = await db.withdrawalRequest.findMany({ take: 100 });

  return NextResponse.json({
    withdrawals: withdrawals.map((w: any) => ({
      id: w.id,
      userId: w.userId,
      userFullName: w.user?.fullName || "User",
      userEmail: w.user?.email,
      userPhone: w.user?.phone,
      amount: Number(w.amount),
      payoutMethod: w.payoutMethod,
      payoutDetails: w.payoutDetails,
      status: w.status,
      processedBy: w.processedBy?.fullName,
      payoutReference: w.payoutReference,
      payoutProofUrl: w.payoutProofUrl,
      processedAt: w.processedAt,
      rejectionReason: w.rejectionReason,
      createdAt: w.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  try {
    const { withdrawalId, action, payoutReference, rejectionReason } = await request.json();

    const withdrawal = await db.withdrawalRequest.findUnique({
      where: { id: withdrawalId },
    });

    if (!withdrawal) {
      return NextResponse.json({ error: "Withdrawal not found" }, { status: 404 });
    }

    const amountNum = Number(withdrawal.amount);

    if (action === "PROCESSING") {
      const updated = await db.withdrawalRequest.update({
        where: { id: withdrawalId },
        data: {
          status: "PROCESSING",
          processedById: session.userId,
          payoutReference: payoutReference || "PROCESSING",
        },
      });
      return NextResponse.json({ success: true, withdrawal: updated });
    }

    if (action === "REJECT") {
      // Release held balance back to user's active balance
      const wallet = await db.wallet.findUnique({
        where: { userId: withdrawal.userId },
      });
      if (wallet) {
        const curHeld = Number(wallet.heldBalance || 0);
        const curBal = Number(wallet.balance || 0);
        await db.wallet.update({
          where: { id: wallet.id },
          data: {
            balance: curBal + amountNum,
            heldBalance: Math.max(0, curHeld - amountNum),
          },
        });
      }

      await db.withdrawalRequest.update({
        where: { id: withdrawalId },
        data: {
          status: "REJECTED",
          rejectionReason: rejectionReason || "Declined by administrator",
          processedById: session.userId,
          processedAt: new Date().toISOString(),
        },
      });

      return NextResponse.json({ success: true, message: "Withdrawal rejected and balance released" });
    }

    if (action === "PAID") {
      const wallet = await db.wallet.findUnique({
        where: { userId: withdrawal.userId },
      });
      if (wallet) {
        const curHeld = Number(wallet.heldBalance || 0);
        const curWithdrawn = Number(wallet.totalWithdrawn || 0);
        await db.wallet.update({
          where: { id: wallet.id },
          data: {
            heldBalance: Math.max(0, curHeld - amountNum),
            totalWithdrawn: curWithdrawn + amountNum,
          },
        });

        await db.ledgerEntry.create({
          data: {
            walletId: wallet.id,
            userId: withdrawal.userId,
            type: "DEBIT_WITHDRAWAL",
            amount: amountNum,
            balanceBefore: Number(wallet.balance) + amountNum,
            balanceAfter: Number(wallet.balance),
            referenceId: withdrawal.id,
            performedById: session.userId,
            remarks: `Payout finalized. Bank Reference: ${payoutReference || "PAID_MANUAL"}`,
          },
        });
      }

      await db.withdrawalRequest.update({
        where: { id: withdrawalId },
        data: {
          status: "PAID",
          payoutReference: payoutReference || "PAID_MANUAL",
          processedById: session.userId,
          processedAt: new Date().toISOString(),
        },
      });

      return NextResponse.json({ success: true, message: "Payout marked as PAID successfully" });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to process withdrawal";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
