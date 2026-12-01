import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getLiveStocks, getLiveIndices } from "@/lib/stocks";

export async function GET() {
  const session = await getSession();
  const liveStocks = getLiveStocks();
  const indices = getLiveIndices();

  let userWatchlist: string[] = [];
  let userHoldingsMap: Record<string, { shares: number; averagePrice: number }> = {};

  if (session) {
    const [saved, holdings] = await Promise.all([
      db.watchlist.findMany({ where: { userId: session.userId } }),
      db.holding.findMany({ where: { userId: session.userId } }),
    ]);

    userWatchlist = saved.map((s: any) => s.symbol);
    holdings.forEach((h: any) => {
      userHoldingsMap[h.symbol] = {
        shares: Number(h.shares),
        averagePrice: Number(h.averagePrice),
      };
    });
  }

  const enrichedStocks = liveStocks.map((stock) => {
    const isSaved = userWatchlist.includes(stock.symbol);
    const holding = userHoldingsMap[stock.symbol];
    const sharesOwned = holding ? holding.shares : 0;
    const avgPrice = holding ? holding.averagePrice : 0;
    const investedVal = sharesOwned * avgPrice;
    const currentVal = sharesOwned * stock.price;
    const pnl = currentVal - investedVal;
    const pnlPercent = investedVal > 0 ? (pnl / investedVal) * 100 : 0;

    return {
      ...stock,
      isSaved,
      sharesOwned,
      avgPrice,
      investedVal,
      currentVal,
      pnl,
      pnlPercent,
    };
  });

  const mostBought = enrichedStocks.filter((s) => s.isMostBought);
  const topGainers = [...enrichedStocks].sort((a, b) => b.changePercent - a.changePercent).slice(0, 4);
  const topLosers = [...enrichedStocks].sort((a, b) => a.changePercent - b.changePercent).slice(0, 4);

  return NextResponse.json({
    indices,
    stocks: enrichedStocks,
    mostBought,
    topGainers,
    topLosers,
    marketStatus: "OPEN",
    timestamp: new Date().toISOString(),
  });
}
