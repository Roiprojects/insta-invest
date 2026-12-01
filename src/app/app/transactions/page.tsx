"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Download, Filter, ArrowLeftRight, Clock, CheckCircle2 } from "lucide-react";
import { StatusBadge } from "@/components/ui";

export default function TransactionsPage() {
  const [filterType, setFilterType] = useState("ALL");

  const transactions = [
    {
      id: "tx-1",
      date: "28 Jan 2025, 09:15 AM",
      type: "Payment (Deposit)",
      category: "DEPOSIT",
      reference: "PI-789012",
      amount: "+ ₹10,000",
      status: "Under review",
      balanceAfter: "₹1,25,000",
      isDebit: false,
    },
    {
      id: "tx-2",
      date: "26 Jan 2025, 11:45 AM",
      type: "Stock Buy: Nifty 50 Index Fund",
      category: "TRADE",
      reference: "ORD-99014",
      amount: "- ₹25,000",
      status: "Completed",
      balanceAfter: "₹1,25,000",
      isDebit: true,
    },
    {
      id: "tx-3",
      date: "24 Jan 2025, 10:15 AM",
      type: "Stock Buy: HDFC Bank Ltd.",
      category: "TRADE",
      reference: "ORD-99013",
      amount: "- ₹15,000",
      status: "Completed",
      balanceAfter: "₹1,50,000",
      isDebit: true,
    },
    {
      id: "tx-4",
      date: "20 Jan 2025, 02:15 PM",
      type: "Stock Sell: Infosys Ltd.",
      category: "TRADE",
      reference: "ORD-99012",
      amount: "+ ₹12,000",
      status: "Completed",
      balanceAfter: "₹1,65,000",
      isDebit: false,
    },
    {
      id: "tx-5",
      date: "12 Jan 2025, 10:24 AM",
      type: "Withdrawal to HDFC Bank",
      category: "WITHDRAWAL",
      reference: "WD-250112-7842",
      amount: "- ₹5,000",
      status: "Under review",
      balanceAfter: "₹1,20,000",
      isDebit: true,
    },
    {
      id: "tx-6",
      date: "11 Jan 2025, 04:18 PM",
      type: "Add Money via Bank Transfer",
      category: "DEPOSIT",
      reference: "TR-250111-6397",
      amount: "+ ₹10,000",
      status: "Approved",
      balanceAfter: "₹1,25,000",
      isDebit: false,
    },
  ];

  const filtered = filterType === "ALL" ? transactions : transactions.filter((t) => t.category === filterType);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
            | IMMUTABLE AUDIT TRAIL
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
            Ledger & Transactions
          </h1>
          <p className="text-xs text-[#6D746E] mt-1">
            Complete append-only audit log with verified timestamps and post-transaction balances.
          </p>
        </div>

        <button
          onClick={() => alert("Exporting official ledger statement as CSV...")}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E1E3DB] bg-white text-xs font-semibold text-[#172C24] hover:bg-[#F7F6F2] transition self-start sm:self-auto cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#6D746E]" />
          Export Ledger (CSV)
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {["ALL", "DEPOSIT", "WITHDRAWAL", "TRADE"].map((f) => (
          <button
            key={f}
            onClick={() => setFilterType(f)}
            className={`px-3 py-1.5 rounded-xl font-semibold transition ${
              filterType === f
                ? "bg-[#153D32] text-white shadow-xs"
                : "bg-white border border-[#E1E3DB] text-[#6D746E] hover:text-[#172C24]"
            }`}
          >
            {f === "ALL" ? "All Entries" : f.charAt(0) + f.slice(1).toLowerCase() + "s"}
          </button>
        ))}
      </div>

      {/* Transactions Table */}
      <div className="ivory-card p-5 sm:p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E3DB] text-[#6D746E] font-medium bg-[#FAFAF8]">
                <th className="py-2.5 px-3">Date & Time</th>
                <th className="py-2.5 px-3">Description</th>
                <th className="py-2.5 px-3">Reference ID</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3 text-right">Balance After</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBECE6]">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-[#F7F6F2] transition">
                  <td className="py-3 px-3 text-[#6D746E] whitespace-nowrap">{t.date}</td>
                  <td className="py-3 px-3 font-semibold text-[#172C24]">{t.type}</td>
                  <td className="py-3 px-3 font-mono text-[#6D746E]">{t.reference}</td>
                  <td
                    className={`py-3 px-3 text-right font-bold tabular-nums ${
                      t.isDebit ? "text-[#C53030]" : "text-[#16825D]"
                    }`}
                  >
                    {t.amount}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[#172C24] tabular-nums">
                    {t.balanceAfter}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <StatusBadge status={t.status} />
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
