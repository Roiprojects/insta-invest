import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStockBySymbol } from "@/lib/stocks";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const savedList = await db.watchlist.findMany({
    where: { userId: session.userId },
  });

  const savedSymbols = savedList.map((item: any) => item.symbol);
  const detailedStocks = savedSymbols
    .map((sym: string) => getStockBySymbol(sym))
    .filter(Boolean);

  return NextResponse.json({ watchlist: detailedStocks, symbols: savedSymbols });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { symbol } = await request.json();
    if (!symbol) {
      return NextResponse.json({ error: "Stock symbol is required" }, { status: 400 });
    }

    const cleanSymbol = symbol.toUpperCase();

    // Check if already in watchlist
    const existing = await db.watchlist.findFirst({
      where: {
        userId: session.userId,
        symbol: cleanSymbol,
      },
    });

    if (existing) {
      // Toggle off (remove from watchlist)
      await db.watchlist.delete({ where: { id: existing.id } });
      return NextResponse.json({ saved: false, symbol: cleanSymbol, message: "Removed from saved watchlist" });
    } else {
      // Toggle on (add to watchlist)
      await db.watchlist.create({
        data: {
          userId: session.userId,
          symbol: cleanSymbol,
        },
      });
      return NextResponse.json({ saved: true, symbol: cleanSymbol, message: "Added to saved watchlist" });
    }
  } catch (err: unknown) {
    console.error("Watchlist error:", err);
    return NextResponse.json({ error: "Failed to update watchlist" }, { status: 500 });
  }
}
