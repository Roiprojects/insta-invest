"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Coins, Info, ShieldCheck, Calendar, ArrowRight } from "lucide-react";

export default function EarningsPage() {
  const [calcPrincipal, setCalcPrincipal] = useState(125000);
  const dailyRate = 0.15;
  const projectedDaily = ((calcPrincipal * dailyRate) / 100).toFixed(2);
  const projectedMonthly = (((calcPrincipal * dailyRate) / 100) * 30).toFixed(2);
  const projectedYearly = (((calcPrincipal * dailyRate) / 100) * 365).toFixed(2);

  const earningsLogs = [
    {
      date: "28 Jan 2025",
      principal: "₹1,25,000",
      rate: "0.15%",
      amount: "+₹187.50",
      status: "Credited",
      reference: "EARN-20250128-01",
    },
    {
      date: "27 Jan 2025",
      principal: "₹1,25,000",
      rate: "0.15%",
      amount: "+₹187.50",
      status: "Credited",
      reference: "EARN-20250127-01",
    },
    {
      date: "26 Jan 2025",
      principal: "₹1,00,000",
      rate: "0.15%",
      amount: "+₹150.00",
      status: "Credited",
      reference: "EARN-20250126-01",
    },
    {
      date: "25 Jan 2025",
      principal: "₹1,00,000",
      rate: "0.15%",
      amount: "+₹150.00",
      status: "Credited",
      reference: "EARN-20250125-01",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | DAILY RETURNS & YIELD
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Earnings Accrual Engine
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Automated 0.15% daily return tracking anchored directly to your verified ledger balance.
        </p>
      </div>

      {/* Top 3 Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="ivory-card p-5">
          <span className="text-xs text-[#6D746E]">Total Accrued Earnings</span>
          <div className="font-editorial text-3xl font-bold text-[#16825D] tabular-nums mt-1">
            ₹3,250.00
          </div>
          <div className="text-[10px] text-[#6D746E] mt-1">Credited straight to wallet balance</div>
        </div>
        <div className="ivory-card p-5">
          <span className="text-xs text-[#6D746E]">Configured Daily Rate</span>
          <div className="font-editorial text-3xl font-bold text-[#153D32] tabular-nums mt-1">
            0.15% / day
          </div>
          <div className="text-[10px] text-[#6D746E] mt-1">Administrative calibrated parameter</div>
        </div>
        <div className="ivory-card p-5">
          <span className="text-xs text-[#6D746E]">Engine State</span>
          <div className="font-editorial text-2xl font-bold text-[#B7791F] mt-1">
            Awaiting activation
          </div>
          <div className="text-[10px] text-[#8E968F] mt-1">Super Admin approval pending</div>
        </div>
      </div>

      {/* Interactive Yield Calculator */}
      <div className="ivory-card p-6 space-y-6">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[#172C24]">
            Dynamic Yield Simulator
          </h2>
          <p className="text-xs text-[#6D746E]">
            Slide to estimate returns on your wallet principal at the configured rate of 0.15% per day.
          </p>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-[#6D746E] font-medium">Principal Balance:</span>
            <span className="font-editorial text-2xl font-bold text-[#153D32] tabular-nums">
              ₹{calcPrincipal.toLocaleString("en-IN")}
            </span>
          </div>
          <input
            type="range"
            min="10000"
            max="1000000"
            step="5000"
            value={calcPrincipal}
            onChange={(e) => setCalcPrincipal(Number(e.target.value))}
            className="w-full accent-[#153D32] h-2 bg-[#E1E3DB] rounded-lg cursor-pointer"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E1E3DB] text-center">
            <div className="text-[10px] text-[#6D746E] font-bold uppercase">Daily Accrual (0.15%)</div>
            <div className="font-editorial text-2xl font-bold text-[#16825D] mt-1 tabular-nums">
              +₹{projectedDaily}
            </div>
            <div className="text-[10px] text-[#8E968F]">Every 24h</div>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E1E3DB] text-center">
            <div className="text-[10px] text-[#6D746E] font-bold uppercase">Monthly (30 Days)</div>
            <div className="font-editorial text-2xl font-bold text-[#153D32] mt-1 tabular-nums">
              +₹{projectedMonthly}
            </div>
            <div className="text-[10px] text-[#8E968F]">~4.5% monthly</div>
          </div>
          <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E1E3DB] text-center">
            <div className="text-[10px] text-[#6D746E] font-bold uppercase">Annualized Potential (365d)</div>
            <div className="font-editorial text-2xl font-bold text-[#A78A50] mt-1 tabular-nums">
              +₹{projectedYearly}
            </div>
            <div className="text-[10px] text-[#8E968F]">Subject to governance</div>
          </div>
        </div>
      </div>

      {/* Ledger Accruals Table */}
      <div className="ivory-card p-5 sm:p-6 space-y-4">
        <h2 className="font-editorial text-2xl font-bold text-[#172C24]">
          Recent Daily Credits
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E3DB] text-[#6D746E] font-medium bg-[#FAFAF8]">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Principal Balance</th>
                <th className="py-2.5 px-3">Rate</th>
                <th className="py-2.5 px-3">Amount Credited</th>
                <th className="py-2.5 px-3">Reference ID</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBECE6]">
              {earningsLogs.map((log) => (
                <tr key={log.reference} className="hover:bg-[#F7F6F2] transition">
                  <td className="py-3 px-3 text-[#172C24] font-medium">{log.date}</td>
                  <td className="py-3 px-3 text-[#6D746E] tabular-nums">{log.principal}</td>
                  <td className="py-3 px-3 font-semibold text-[#153D32]">{log.rate}</td>
                  <td className="py-3 px-3 font-bold text-[#16825D] tabular-nums">{log.amount}</td>
                  <td className="py-3 px-3 font-mono text-[#6D746E]">{log.reference}</td>
                  <td className="py-3 px-3 text-right">
                    <span className="badge badge-approved">
                      {log.status}
                    </span>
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
