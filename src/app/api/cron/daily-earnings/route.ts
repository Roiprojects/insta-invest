import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const engineSetting = await db.systemSetting.findUnique({
      where: { key: "EARNINGS_ENGINE_ACTIVE" },
    });

    if (engineSetting?.value === "false") {
      return NextResponse.json({
        message: "Earnings engine is currently paused by Super Admin.",
        creditedCount: 0,
      });
    }

    const rateSetting = await db.systemSetting.findUnique({
      where: { key: "DAILY_EARNINGS_RATE" },
    });

    const dailyRate = rateSetting ? parseFloat(rateSetting.value) : 0.15;
    const todayStr = new Date().toISOString().split("T")[0];

    const allUsers = await db.user.findMany();
    const activeUserWallets = allUsers
      .filter((u: any) => u.isActive && u.wallet && Number(u.wallet.balance) > 0)
      .map((u: any) => ({ user: u, wallet: u.wallet }));

    let creditedCount = 0;
    let totalAccrued = 0;

    for (const item of activeUserWallets) {
      const balanceNum = Number(item.wallet.balance);
      const earningAmount = parseFloat(((balanceNum * dailyRate) / 100).toFixed(2));

      if (earningAmount <= 0) continue;

      const balanceBefore = balanceNum;
      const balanceAfter = balanceBefore + earningAmount;

      await db.dailyEarningsLog.create({
        data: {
          date: todayStr,
          userId: item.user.id,
          ratePercent: dailyRate,
          principalBalance: balanceBefore,
          amountCredited: earningAmount,
        },
      });

      await db.ledgerEntry.create({
        data: {
          walletId: item.wallet.id,
          userId: item.user.id,
          type: "CREDIT_EARNINGS",
          amount: earningAmount,
          balanceBefore,
          balanceAfter,
          remarks: `Daily yield @ ${dailyRate}% on principal ₹${balanceNum.toFixed(2)}`,
        },
      });

      await db.wallet.update({
        where: { id: item.wallet.id },
        data: {
          balance: balanceAfter,
          totalEarnings: Number(item.wallet.totalEarnings || 0) + earningAmount,
        },
      });

      creditedCount++;
      totalAccrued += earningAmount;
    }

    return NextResponse.json({
      success: true,
      creditedCount,
      totalAccrued,
      rateUsed: `${dailyRate}%`,
      date: todayStr,
    });
  } catch (err: unknown) {
    console.error("Daily earnings engine error:", err);
    return NextResponse.json(
      { error: "Failed to run daily earnings accrual" },
      { status: 500 }
    );
  }
}
