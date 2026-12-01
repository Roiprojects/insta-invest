import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const investments = await db.investment.findMany({
      where: { userId: session.userId },
    });

    const rateSetting = await db.systemSetting.findUnique({
      where: { key: "DAILY_EARNINGS_RATE" },
    });
    const currentPlatformRate = rateSetting ? parseFloat(rateSetting.value) : 0.15;

    // Calculate dynamic live compounding values
    const now = new Date();
    const enriched = investments.map((inv: any) => {
      const start = new Date(inv.startDate || inv.createdAt);
      const diffTime = Math.max(0, now.getTime() - start.getTime());
      const daysActive = Math.max(1, Math.floor(diffTime / (1000 * 60 * 60 * 24)) || 1);
      const principal = Number(inv.principalAmount);
      const rate = Number(inv.dailyRate || currentPlatformRate);

      // Formula: A = P * (1 + r/100)^t
      const compoundedValue = principal * Math.pow(1 + rate / 100, daysActive);
      const dynamicAccrued = Math.max(Number(inv.accruedEarnings || 0), compoundedValue - principal);

      return {
        ...inv,
        principalAmount: principal,
        dailyRate: rate,
        daysActive,
        accruedEarnings: parseFloat(dynamicAccrued.toFixed(2)),
        currentValue: parseFloat((principal + dynamicAccrued).toFixed(2)),
      };
    });

    return NextResponse.json({
      investments: enriched,
      platformRate: currentPlatformRate,
    });
  } catch (err: unknown) {
    console.error("Investments GET error:", err);
    return NextResponse.json({ error: "Failed to load investments" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { amount } = await request.json();
    const numAmount = Number(amount);

    if (!numAmount || isNaN(numAmount) || numAmount < 1000) {
      return NextResponse.json(
        { error: "Minimum investment amount is ₹1,000." },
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
      return NextResponse.json(
        { error: `Insufficient wallet balance. You have ₹${currentBalance.toLocaleString("en-IN")} available.` },
        { status: 400 }
      );
    }

    const rateSetting = await db.systemSetting.findUnique({
      where: { key: "DAILY_EARNINGS_RATE" },
    });
    const dailyRate = rateSetting ? parseFloat(rateSetting.value) : 0.15;

    // Deduct from available wallet balance
    const balanceBefore = currentBalance;
    const balanceAfter = balanceBefore - numAmount;

    await db.wallet.update({
      where: { id: wallet.id },
      data: { balance: balanceAfter },
    });

    // Create investment record
    const newInvestment = await db.investment.create({
      data: {
        userId: session.userId,
        principalAmount: numAmount,
        dailyRate,
        status: "ACTIVE",
        accruedEarnings: 0,
        startDate: new Date().toISOString(),
      },
    });

    // Create ledger entry
    await db.ledgerEntry.create({
      data: {
        walletId: wallet.id,
        userId: session.userId,
        type: "INVESTMENT",
        amount: numAmount,
        balanceBefore,
        balanceAfter,
        remarks: `Allocated to 0.15% Daily Compounding Investment Plan (${newInvestment.id})`,
      },
    });

    // Notify user
    await db.notification.create({
      data: {
        userId: session.userId,
        title: "Investment Activated",
        message: `Successfully allocated ₹${numAmount.toLocaleString("en-IN")} to daily compounding at ${dailyRate}% per day.`,
        type: "INVESTMENT",
      },
    });

    return NextResponse.json({
      success: true,
      investment: newInvestment,
      newWalletBalance: balanceAfter,
    });
  } catch (err: unknown) {
    console.error("Create investment error:", err);
    return NextResponse.json(
      { error: "Failed to create investment." },
      { status: 500 }
    );
  }
}
