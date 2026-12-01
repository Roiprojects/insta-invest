"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StockMini {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export default function StockTicker() {
  const [stocks, setStocks] = useState<StockMini[]>([]);

  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        const res = await fetch("/api/stocks");
        if (res.ok) {
          const data = await res.json();
          setStocks(data.stocks);
        }
      } catch (e) {
        console.error(e);
      }
    };

    fetchQuotes();
    const interval = setInterval(fetchQuotes, 5000); // Polling for real-time live jitter
    return () => clearInterval(interval);
  }, []);

  if (stocks.length === 0) return null;

  return (
    <div className="w-full bg-[#0a0d16] border-y border-white/[0.08] overflow-hidden py-2 select-none">
      <div className="flex animate-marquee gap-8 whitespace-nowrap text-xs">
        {stocks.concat(stocks).map((stock, i) => {
          const isUp = stock.change >= 0;
          return (
            <div key={`${stock.symbol}-${i}`} className="inline-flex items-center gap-2">
              <span className="font-mono font-bold text-white">{stock.symbol}</span>
              <span className="font-mono text-zinc-300">₹{stock.price.toFixed(2)}</span>
              <span
                className={`inline-flex items-center text-[11px] font-mono font-bold ${
                  isUp ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {isUp ? "+" : ""}{stock.changePercent.toFixed(2)}%
                {isUp ? (
                  <TrendingUp className="h-3 w-3 ml-0.5" />
                ) : (
                  <TrendingDown className="h-3 w-3 ml-0.5" />
                )}
              </span>
              <span className="text-zinc-700">|</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
