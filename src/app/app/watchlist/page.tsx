"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Plus, Trash2, ArrowUpRight } from "lucide-react";

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState([
    { symbol: "Sample Equity A", ticker: "SAMPLE_A", price: 1248.5, change: 18.5, changePct: 1.5, positive: true, sector: "Technology" },
    { symbol: "Sample Equity B", ticker: "SAMPLE_B", price: 732.2, change: -6.8, changePct: -0.92, positive: false, sector: "Automotive" },
    { symbol: "Sample Fund C", ticker: "FUND_C", price: 105.36, change: 0.84, changePct: 0.8, positive: true, sector: "Index Fund" },
    { symbol: "Reliance Industries", ticker: "RELIANCE", price: 2984.5, change: 32.4, changePct: 1.1, positive: true, sector: "Energy" },
    { symbol: "Tata Motors", ticker: "TATAMOTORS", price: 978.4, change: 15.3, changePct: 1.59, positive: true, sector: "Auto" },
  ]);

  const removeStock = (sym: string) => {
    setWatchlist(watchlist.filter((s) => s.symbol !== sym));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
            | SAVED SECURITIES
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
            My Watchlist
          </h1>
          <p className="text-xs text-[#6D746E] mt-1">
            Pin and follow prospective equities, ETFs and funds.
          </p>
        </div>

        <Link
          href="/app/markets"
          className="btn-emerald px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          Browse Market Quotes
        </Link>
      </div>

      <div className="card p-5 sm:p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E3DB] text-[#6D746E] font-medium bg-[#FAFAF8]">
                <th className="py-2.5 px-3">Company / Security</th>
                <th className="py-2.5 px-3">Sector</th>
                <th className="py-2.5 px-3 text-right">Price</th>
                <th className="py-2.5 px-3 text-right">Change</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBECE6]">
              {watchlist.map((item) => (
                <tr key={item.symbol} className="hover:bg-[#F7F6F2] transition">
                  <td className="py-3 px-3">
                    <div className="font-semibold text-[#172C24]">{item.symbol}</div>
                    <div className="text-[10px] text-[#6D746E]">{item.ticker}</div>
                  </td>
                  <td className="py-3 px-3 text-[#6D746E]">{item.sector}</td>
                  <td className="py-3 px-3 text-right font-bold text-[#172C24] tabular-nums">
                    ₹{item.price.toFixed(2)}
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-bold tabular-nums ${
                      item.positive ? "text-[#16825D]" : "text-[#C53030]"
                    }`}
                  >
                    {item.positive ? "↗ +" : "↘ "}
                    {item.change.toFixed(2)} ({item.positive ? "+" : ""}
                    {item.changePct.toFixed(2)}%)
                  </td>
                  <td className="py-3 px-3 text-right space-x-2">
                    <Link
                      href="/app/markets"
                      className="px-2.5 py-1 rounded-lg border border-[#E1E3DB] bg-white text-xs font-semibold text-[#153D32] hover:bg-[#E7ECE2] transition"
                    >
                      Trade
                    </Link>
                    <button
                      onClick={() => removeStock(item.symbol)}
                      className="text-[#8E968F] hover:text-[#C53030] p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
