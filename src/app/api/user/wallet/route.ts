import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db, ensureSessionUser } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { user, wallet } = await ensureSessionUser(session);

  const todayEarningsLog = await db.dailyEarningsLog.findFirst({
    where: {
      userId: user.id,
    },
  });

  const pendingWithdrawals = await db.withdrawalRequest.aggregate({
    where: {
      userId: user.id,
      status: { in: ["PENDING", "PROCESSING"] },
    },
    _sum: {
      amount: true,
    },
  });

  return NextResponse.json({
    wallet: {
      id: wallet.id,
      balance: Number(wallet.balance),
      heldBalance: Number(wallet.heldBalance),
      totalCredited: Number(wallet.totalCredited),
      totalEarnings: Number(wallet.totalEarnings),
      totalWithdrawn: Number(wallet.totalWithdrawn),
      todayEarnings: todayEarningsLog ? Number(todayEarningsLog.amountCredited) : 0,
      pendingWithdrawalTotal: Number(pendingWithdrawals._sum.amount || 0),
    },
  });
}
