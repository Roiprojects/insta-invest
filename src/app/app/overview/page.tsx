"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Info,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  Coins,
  ChevronRight,
  Plus,
  ArrowDownToLine,
} from "lucide-react";
import PortfolioAreaChart from "@/components/charts/PortfolioAreaChart";
import BalanceHistoryChart from "@/components/charts/BalanceHistoryChart";
import PortfolioAllocationDonut from "@/components/charts/PortfolioAllocationDonut";

export default function UserOverviewPage() {
  const metrics = [
    { label: "Cash balance", value: "₹1,25,000", isPositive: false },
    { label: "Investment value", value: "₹2,40,000", isPositive: false },
    { label: "Invested amount", value: "₹2,20,000", isPositive: false },
    { label: "Unrealised P&L", value: "+₹20,000", isPositive: true },
  ];

  const recentActivity = [
    {
      date: "28 Jan 2025",
      activity: "Payment (Deposit)",
      details: "To wallet • Under review",
      amount: "₹10,000",
      isUnderReview: true,
    },
    {
      date: "26 Jan 2025",
      activity: "Buy",
      details: "Nifty 50 Index Fund",
      amount: "₹25,000",
      isUnderReview: false,
    },
    {
      date: "24 Jan 2025",
      activity: "Buy",
      details: "HDFC Bank Ltd.",
      amount: "₹15,000",
      isUnderReview: false,
    },
    {
      date: "20 Jan 2025",
      activity: "Sell",
      details: "Infosys Ltd.",
      amount: "₹12,000",
      isUnderReview: false,
    },
    {
      date: "18 Jan 2025",
      activity: "Withdraw",
      details: "To bank account (•••• 4321)",
      amount: "₹5,000",
      isUnderReview: false,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Editorial Greeting Header */}
      <div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Good morning, Arjun.
        </h1>
        <p className="text-xs sm:text-sm text-[#6D746E] mt-1">
          Here&apos;s your investment overview and account activity.
        </p>
      </div>

      {/* Top 4 Metrics Strip matching Image 2 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <div key={m.label} className="ivory-card p-4 sm:p-5 flex flex-col justify-between">
            <span className="text-xs text-[#6D746E] font-medium">{m.label}</span>
            <div className="mt-2">
              <span
                className={`font-editorial text-2xl sm:text-3xl font-bold tabular-nums ${
                  m.isPositive ? "text-[#16825D]" : "text-[#172C24]"
                }`}
              >
                {m.value}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Row: Charts & Wallet Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Portfolio Value Chart */}
        <div className="lg:col-span-5">
          <PortfolioAreaChart />
        </div>

        {/* Center Balance History Chart */}
        <div className="lg:col-span-4">
          <BalanceHistoryChart />
        </div>

        {/* Right Wallet & Status Column */}
        <div className="lg:col-span-3 space-y-4">
          {/* Dark Forest Green Wallet Card matching Image 2 */}
          <div className="bg-[#153D32] text-white rounded-2xl p-5 shadow-sm border border-[#1C4E40] relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-[#D8E2D9]">
                <span className="font-medium">Wallet</span>
                <Info className="w-3.5 h-3.5 text-[#A9B8AB] cursor-pointer" />
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-[#A9B8AB]">Available</span>
                <span className="font-editorial text-2xl font-bold tabular-nums text-white">
                  ₹1,20,000
                </span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-xs text-[#A9B8AB]">Reserved</span>
                <span className="font-editorial text-lg font-bold tabular-nums text-[#D8E2D9]">
                  ₹5,000
                </span>
              </div>
            </div>

            {/* Wallet Actions */}
            <div className="grid grid-cols-2 gap-2 mt-5">
              <Link
                href="/app/wallet"
                className="flex items-center justify-center gap-1 bg-[#F7F6F2] text-[#153D32] text-xs font-semibold py-2 px-3 rounded-xl hover:bg-white transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add money
              </Link>
              <Link
                href="/app/wallet"
                className="flex items-center justify-center gap-1 border border-white/20 text-white text-xs font-semibold py-2 px-3 rounded-xl hover:bg-white/10 transition"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                Withdraw
              </Link>
            </div>
          </div>

          {/* 3 Status Item Pills below Wallet */}
          <div className="space-y-2.5">
            {/* KYC Status */}
            <Link
              href="/app/kyc"
              className="ivory-card p-3 flex items-center justify-between hover:border-[#153D32] transition group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#E7ECE2] text-[#153D32] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-[#16825D]" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#172C24]">KYC</div>
                  <div className="text-[11px] text-[#16825D] font-medium flex items-center gap-1">
                    Verified <span className="text-xs">✔</span>
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8E968F] group-hover:text-[#172C24] transition" />
            </Link>

            {/* Payment Status */}
            <Link
              href="/app/wallet"
              className="ivory-card p-3 flex items-center justify-between hover:border-[#153D32] transition group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#FEF8E7] text-[#B7791F] flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#172C24]">Payment</div>
                  <div className="text-[11px] text-[#B7791F] font-medium">
                    ₹10,000 • Under review ⓘ
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8E968F] group-hover:text-[#172C24] transition" />
            </Link>

            {/* Earnings Status */}
            <Link
              href="/app/earnings"
              className="ivory-card p-3 flex items-center justify-between hover:border-[#153D32] transition group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#E7ECE2] text-[#153D32] flex items-center justify-center">
                  <Coins className="w-4 h-4 text-[#A78A50]" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#172C24]">Earnings</div>
                  <div className="text-[11px] text-[#6D746E]">Awaiting activation</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#8E968F] group-hover:text-[#172C24] transition" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Activity & Portfolio Allocation Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Activity Table (7 cols) */}
        <div className="lg:col-span-7 ivory-card p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-editorial text-xl font-bold text-[#172C24]">
                Recent Activity
              </h3>
              <Link
                href="/app/transactions"
                className="text-xs font-semibold text-[#153D32] hover:text-[#1C4E40] flex items-center gap-1 transition"
              >
                View all transactions →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E1E3DB] text-[#6D746E] font-medium">
                    <th className="pb-2.5">Date</th>
                    <th className="pb-2.5">Activity</th>
                    <th className="pb-2.5">Details</th>
                    <th className="pb-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBECE6]">
                  {recentActivity.map((row, i) => (
                    <tr key={i} className="hover:bg-[#F7F6F2] transition">
                      <td className="py-3 text-[#6D746E] whitespace-nowrap">{row.date}</td>
                      <td className="py-3 font-semibold text-[#172C24]">{row.activity}</td>
                      <td className="py-3 text-[#6D746E]">
                        {row.isUnderReview ? (
                          <span className="inline-flex items-center gap-1 text-[#B7791F]">
                            <Clock className="w-3 h-3" />
                            {row.details}
                          </span>
                        ) : (
                          row.details
                        )}
                      </td>
                      <td className="py-3 text-right font-bold text-[#172C24] tabular-nums">
                        {row.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Portfolio Allocation Donut (5 cols) */}
        <div className="lg:col-span-5">
          <PortfolioAllocationDonut />
        </div>
      </div>

      {/* Compliance / Scope Notice matching Image 2 */}
      <div className="p-3.5 rounded-xl bg-white border border-[#E1E3DB] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#6D746E] gap-2">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-[#8E968F] shrink-0" />
          <span>
            All investment / market functionality is proposed expanded scope, not a claim of a connected live service.
          </span>
        </div>
        <span className="shrink-0 text-[#8E968F]">Concept preview • Sample data</span>
      </div>
    </div>
  );
}
