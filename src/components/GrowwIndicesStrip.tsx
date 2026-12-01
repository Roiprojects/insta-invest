"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { MarketIndex } from "@/lib/stocks";

export default function GrowwIndicesStrip() {
  const [indices, setIndices] = useState<MarketIndex[]>([]);

  useEffect(() => {
    const fetchIndices = async () => {
      try {
        const res = await fetch("/api/stocks");
        if (res.ok) {
          const data = await res.json();
          if (data.indices) setIndices(data.indices);
        }
      } catch (e) {
        console.error(e);
      }
    };

    fetchIndices();
    const interval = setInterval(fetchIndices, 4000);
    return () => clearInterval(interval);
  }, []);

  if (indices.length === 0) return null;

  return (
    <div className="w-full bg-[#0a0d16] border-b border-white/[0.08] px-4 py-2.5 overflow-x-auto">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-6 min-w-[700px]">
        {indices.map((idx) => {
          const isUp = idx.change >= 0;
          return (
            <div
              key={idx.symbol}
              className="flex items-center gap-3 py-1 px-3 rounded-xl hover:bg-white/5 transition cursor-pointer select-none"
            >
              <div>
                <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  {idx.symbol}
                </div>
                <div className="text-sm font-black font-mono text-white mt-0.5">
                  {idx.value.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div
                className={`flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded-md ${
                  isUp
                    ? "bg-[#00D09C]/15 text-[#00D09C] border border-[#00D09C]/30"
                    : "bg-[#EB5B56]/15 text-[#EB5B56] border border-[#EB5B56]/30"
                }`}
              >
                {isUp ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                <span>
                  {isUp ? "+" : ""}{idx.change.toFixed(2)} ({isUp ? "+" : ""}{idx.changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
