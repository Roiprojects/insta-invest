import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getLiveStocks } from "@/lib/stocks";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [wallet, holdings, liveStocks] = await Promise.all([
    db.wallet.findUnique({ where: { userId: session.userId } }),
    db.holding.findMany({ where: { userId: session.userId } }),
    Promise.resolve(getLiveStocks()),
  ]);

  const stockPriceMap: Record<string, number> = {};
  liveStocks.forEach((s: any) => {
    stockPriceMap[s.symbol] = s.price;
  });

  let totalInvestedValue = 0;
  let totalCurrentValue = 0;

  const enrichedHoldings = holdings.map((h: any) => {
    const shares = Number(h.shares);
    const avgPrice = Number(h.averagePrice);
    const livePrice = stockPriceMap[h.symbol] || avgPrice;

    const invested = shares * avgPrice;
    const current = shares * livePrice;
    const pnl = current - invested;
    const pnlPercent = invested > 0 ? (pnl / invested) * 100 : 0;

    totalInvestedValue += invested;
    totalCurrentValue += current;

    return {
      id: h.id,
      symbol: h.symbol,
      name: h.name,
      shares,
      averagePrice: avgPrice,
      currentPrice: livePrice,
      investedValue: invested,
      currentValue: current,
      pnl,
      pnlPercent,
    };
  });

  const cashBalance = wallet ? Number(wallet.balance) : 0;
  const netWorth = cashBalance + totalCurrentValue;
  const totalPnl = totalCurrentValue - totalInvestedValue;
  const totalPnlPercent = totalInvestedValue > 0 ? (totalPnl / totalInvestedValue) * 100 : 0;

  return NextResponse.json({
    portfolio: {
      cashBalance,
      totalInvestedValue,
      totalCurrentValue,
      netWorth,
      totalPnl,
      totalPnlPercent,
      holdingsCount: enrichedHoldings.length,
      holdings: enrichedHoldings,
    },
  });
}
