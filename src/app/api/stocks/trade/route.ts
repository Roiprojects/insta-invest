import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStockBySymbol } from "@/lib/stocks";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { symbol, type, shares } = await request.json();

    const numShares = parseInt(shares, 10);
    if (!symbol || !["BUY", "SELL"].includes(type) || !numShares || numShares <= 0) {
      return NextResponse.json({ error: "Valid symbol, action (BUY/SELL), and positive share quantity required" }, { status: 400 });
    }

    const cleanSymbol = symbol.toUpperCase();
    const stock = getStockBySymbol(cleanSymbol);
    if (!stock) {
      return NextResponse.json({ error: "Stock symbol not found in active market" }, { status: 404 });
    }

    const price = stock.price;
    const totalOrderCost = parseFloat((price * numShares).toFixed(2));

    const wallet = await db.wallet.findUnique({
      where: { userId: session.userId },
    });
    if (!wallet) {
      return NextResponse.json({ error: "User wallet not found" }, { status: 404 });
    }

    const currentCash = Number(wallet.balance);

    if (type === "BUY") {
      // 1. Verify Cash Balance
      if (currentCash < totalOrderCost) {
        return NextResponse.json({
          error: `Insufficient funds. Required: ₹${totalOrderCost.toFixed(2)}, Available cash: ₹${currentCash.toFixed(2)}. Please Add Money first.`,
        }, { status: 400 });
      }

      // 2. Deduct from wallet cash
      const newCash = currentCash - totalOrderCost;
      await db.wallet.update({
        where: { id: wallet.id },
        data: { balance: newCash },
      });

      // 3. Record in immutable Ledger
      await db.ledgerEntry.create({
        data: {
          walletId: wallet.id,
          userId: session.userId,
          type: "DEBIT_WITHDRAWAL",
          amount: totalOrderCost,
          balanceBefore: currentCash,
          balanceAfter: newCash,
          remarks: `Stock Purchase: ${numShares} share(s) of ${cleanSymbol} @ ₹${price.toFixed(2)}`,
        },
      });

      // 4. Update or create Holding position
      const existingHolding = (await db.holding.findMany({ where: { userId: session.userId } }))
        .find((h: any) => h.symbol === cleanSymbol);

      if (existingHolding) {
        const prevShares = Number(existingHolding.shares);
        const prevAvg = Number(existingHolding.averagePrice);
        const newTotalShares = prevShares + numShares;
        const newAvgPrice = ((prevShares * prevAvg) + (numShares * price)) / newTotalShares;

        await db.holding.update({
          where: { id: existingHolding.id },
          data: {
            shares: newTotalShares,
            averagePrice: parseFloat(newAvgPrice.toFixed(2)),
          },
        });
      } else {
        await db.holding.create({
          data: {
            userId: session.userId,
            symbol: cleanSymbol,
            name: stock.name,
            shares: numShares,
            averagePrice: price,
          },
        });
      }

      // 5. Create Order History record
      const order = await db.stockOrder.create({
        data: {
          userId: session.userId,
          symbol: cleanSymbol,
          type: "BUY",
          shares: numShares,
          price,
          totalAmount: totalOrderCost,
        },
      });

      return NextResponse.json({
        success: true,
        order,
        message: `Successfully purchased ${numShares} share(s) of ${cleanSymbol}!`,
        newCashBalance: newCash,
      });
    }

    if (type === "SELL") {
      // 1. Verify User owns enough shares
      const existingHolding = (await db.holding.findMany({ where: { userId: session.userId } }))
        .find((h: any) => h.symbol === cleanSymbol);

      if (!existingHolding || Number(existingHolding.shares) < numShares) {
        return NextResponse.json({
          error: `Insufficient shares. You own ${existingHolding ? existingHolding.shares : 0} shares of ${cleanSymbol}.`,
        }, { status: 400 });
      }

      const prevShares = Number(existingHolding.shares);
      const remainingShares = prevShares - numShares;

      // 2. Credit cash to wallet balance
      const newCash = currentCash + totalOrderCost;
      await db.wallet.update({
        where: { id: wallet.id },
        data: { balance: newCash },
      });

      // 3. Record in immutable Ledger
      await db.ledgerEntry.create({
        data: {
          walletId: wallet.id,
          userId: session.userId,
          type: "CREDIT_DEPOSIT",
          amount: totalOrderCost,
          balanceBefore: currentCash,
          balanceAfter: newCash,
          remarks: `Stock Sale: ${numShares} share(s) of ${cleanSymbol} @ ₹${price.toFixed(2)}`,
        },
      });

      // 4. Update or delete holding position
      if (remainingShares === 0) {
        await db.holding.delete({ where: { id: existingHolding.id } });
      } else {
        await db.holding.update({
          where: { id: existingHolding.id },
          data: { shares: remainingShares },
        });
      }

      // 5. Create Order record
      const order = await db.stockOrder.create({
        data: {
          userId: session.userId,
          symbol: cleanSymbol,
          type: "SELL",
          shares: numShares,
          price,
          totalAmount: totalOrderCost,
        },
      });

      return NextResponse.json({
        success: true,
        order,
        message: `Successfully sold ${numShares} share(s) of ${cleanSymbol} for ₹${totalOrderCost.toFixed(2)}!`,
        newCashBalance: newCash,
      });
    }

    return NextResponse.json({ error: "Invalid action type" }, { status: 400 });
  } catch (err: unknown) {
    console.error("Trade error:", err);
    return NextResponse.json({ error: "Failed to execute order" }, { status: 500 });
  }
}
