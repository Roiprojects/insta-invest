"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";

export default function OrdersPage() {
  const orders = [
    {
      id: "ORD-99014",
      date: "26 Jan 2025, 11:45 AM",
      symbol: "Nifty 50 Index Fund",
      type: "BUY",
      qty: 10,
      price: "₹2,500.00",
      total: "₹25,000.00",
      status: "COMPLETED",
    },
    {
      id: "ORD-99013",
      date: "24 Jan 2025, 10:15 AM",
      symbol: "HDFC Bank Ltd.",
      type: "BUY",
      qty: 10,
      price: "₹1,500.00",
      total: "₹15,000.00",
      status: "COMPLETED",
    },
    {
      id: "ORD-99012",
      date: "20 Jan 2025, 02:15 PM",
      symbol: "Infosys Ltd.",
      type: "SELL",
      qty: 6,
      price: "₹2,000.00",
      total: "₹12,000.00",
      status: "COMPLETED",
    },
    {
      id: "ORD-99011",
      date: "10 Jan 2025, 11:30 AM",
      symbol: "Sample Equity A",
      type: "BUY",
      qty: 10,
      price: "₹1,230.00",
      total: "₹12,300.00",
      status: "COMPLETED",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | EXECUTION LOG
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Trade Order History
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Historical buy and sell order fills settled directly against your wallet ledger.
        </p>
      </div>

      <div className="ivory-card p-5 sm:p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E3DB] text-[#6D746E] font-medium bg-[#FAFAF8]">
                <th className="py-2.5 px-3">Order ID</th>
                <th className="py-2.5 px-3">Date & Time</th>
                <th className="py-2.5 px-3">Security</th>
                <th className="py-2.5 px-3">Side</th>
                <th className="py-2.5 px-3 text-right">Quantity</th>
                <th className="py-2.5 px-3 text-right">Execution Price</th>
                <th className="py-2.5 px-3 text-right">Total Net Amount</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBECE6]">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#F7F6F2] transition">
                  <td className="py-3 px-3 font-mono font-semibold text-[#172C24]">{o.id}</td>
                  <td className="py-3 px-3 text-[#6D746E] whitespace-nowrap">{o.date}</td>
                  <td className="py-3 px-3 font-semibold text-[#172C24]">{o.symbol}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`badge ${
                        o.type === "BUY" ? "badge-approved" : "badge-rejected"
                      }`}
                    >
                      {o.type}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right text-[#172C24] tabular-nums">{o.qty}</td>
                  <td className="py-3 px-3 text-right text-[#6D746E] tabular-nums">{o.price}</td>
                  <td className="py-3 px-3 text-right font-bold text-[#172C24] tabular-nums">{o.total}</td>
                  <td className="py-3 px-3 text-right">
                    <span className="badge badge-approved">
                      {o.status}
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
