"use client";

import React, { useState } from "react";
import Link from "next/link";
import PortfolioAreaChart from "@/components/charts/PortfolioAreaChart";
import PortfolioAllocationDonut from "@/components/charts/PortfolioAllocationDonut";
import { Plus, ArrowUpRight, TrendingUp, TrendingDown, ArrowLeftRight } from "lucide-react";

export default function PortfolioPage() {
  const holdings = [
    {
      symbol: "EQUITY_A",
      name: "Sample Equity A",
      assetClass: "Equity",
      shares: 10,
      avgPrice: 1230.0,
      currentPrice: 1248.5,
      invested: 12300.0,
      currentVal: 12485.0,
      pnl: 185.0,
      pnlPct: 1.5,
      isPositive: true,
    },
    {
      symbol: "EQUITY_B",
      name: "Sample Equity B",
      assetClass: "Equity",
      shares: 25,
      avgPrice: 750.0,
      currentPrice: 732.2,
      invested: 18750.0,
      currentVal: 18305.0,
      pnl: -445.0,
      pnlPct: -2.37,
      isPositive: false,
    },
    {
      symbol: "FUND_C",
      name: "Sample Fund C",
      assetClass: "Mutual Funds",
      shares: 100,
      avgPrice: 100.0,
      currentPrice: 105.36,
      invested: 10000.0,
      currentVal: 10536.0,
      pnl: 536.0,
      pnlPct: 5.36,
      isPositive: true,
    },
    {
      symbol: "NIFTY50",
      name: "Nifty 50 Index Fund",
      assetClass: "Mutual Funds",
      shares: 50,
      avgPrice: 2400.0,
      currentPrice: 2520.0,
      invested: 120000.0,
      currentVal: 126000.0,
      pnl: 6000.0,
      pnlPct: 5.0,
      isPositive: true,
    },
    {
      symbol: "HDFCBANK",
      name: "HDFC Bank Ltd.",
      assetClass: "Equity",
      shares: 35,
      avgPrice: 1680.0,
      currentPrice: 1740.0,
      invested: 58950.0,
      currentVal: 60900.0,
      pnl: 1950.0,
      pnlPct: 3.31,
      isPositive: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
            | INVESTMENT PORTFOLIO
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
            Holdings & Allocation
          </h1>
          <p className="text-xs text-[#6D746E] mt-1">
            Real-time valuation, unrealised returns, and sector distributions.
          </p>
        </div>

        <Link
          href="/app/markets"
          className="btn-emerald px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          Invest in Equities
        </Link>
      </div>

      {/* Top 4 Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <span className="text-xs text-[#6D746E]">Current Valuation</span>
          <div className="font-editorial text-3xl font-bold text-[#172C24] tabular-nums mt-1">
            ₹2,40,000
          </div>
        </div>
        <div className="card p-5">
          <span className="text-xs text-[#6D746E]">Total Invested</span>
          <div className="font-editorial text-3xl font-bold text-[#172C24] tabular-nums mt-1">
            ₹2,20,000
          </div>
        </div>
        <div className="card p-5">
          <span className="text-xs text-[#6D746E]">Total Unrealised P&L</span>
          <div className="font-editorial text-3xl font-bold text-[#16825D] tabular-nums mt-1">
            +₹20,000 (+9.1%)
          </div>
        </div>
        <div className="card p-5">
          <span className="text-xs text-[#6D746E]">Today&apos;s 1D Gain</span>
          <div className="font-editorial text-3xl font-bold text-[#16825D] tabular-nums mt-1">
            +₹1,450 (+0.61%)
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <PortfolioAreaChart />
        </div>
        <div className="lg:col-span-5">
          <PortfolioAllocationDonut />
        </div>
      </div>

      {/* Holdings Detailed Table */}
      <div className="card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl font-bold text-[#172C24]">
            Your Asset Holdings ({holdings.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E3DB] text-[#6D746E] font-medium bg-[#FAFAF8]">
                <th className="py-2.5 px-3">Asset</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-right">Shares</th>
                <th className="py-2.5 px-3 text-right">Avg Price</th>
                <th className="py-2.5 px-3 text-right">Current Price</th>
                <th className="py-2.5 px-3 text-right">Invested Value</th>
                <th className="py-2.5 px-3 text-right">Current Value</th>
                <th className="py-2.5 px-3 text-right">Unrealised P&L</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBECE6]">
              {holdings.map((h) => (
                <tr key={h.symbol} className="hover:bg-[#F7F6F2] transition">
                  <td className="py-3 px-3">
                    <div className="font-semibold text-[#172C24]">{h.name}</div>
                    <div className="text-[10px] text-[#6D746E]">{h.symbol}</div>
                  </td>
                  <td className="py-3 px-3 text-[#6D746E]">{h.assetClass}</td>
                  <td className="py-3 px-3 text-right tabular-nums text-[#172C24]">{h.shares}</td>
                  <td className="py-3 px-3 text-right tabular-nums text-[#6D746E]">
                    ₹{h.avgPrice.toFixed(2)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums font-semibold text-[#172C24]">
                    ₹{h.currentPrice.toFixed(2)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums text-[#6D746E]">
                    ₹{h.invested.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums font-bold text-[#172C24]">
                    ₹{h.currentVal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td
                    className={`py-3 px-3 text-right tabular-nums font-bold ${
                      h.isPositive ? "text-[#16825D]" : "text-[#C53030]"
                    }`}
                  >
                    {h.isPositive ? "+" : ""}
                    ₹{h.pnl.toFixed(2)} ({h.isPositive ? "+" : ""}
                    {h.pnlPct.toFixed(2)}%)
                  </td>
                  <td className="py-3 px-3 text-right">
                    <Link
                      href="/app/markets"
                      className="px-2.5 py-1 rounded-lg border border-[#E1E3DB] bg-white text-xs font-semibold text-[#153D32] hover:bg-[#E7ECE2] transition"
                    >
                      Trade
                    </Link>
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
