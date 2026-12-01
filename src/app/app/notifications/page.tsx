"use client";

import React from "react";
import { Bell, Clock, CheckCircle2, ArrowDownToLine, CreditCard } from "lucide-react";

export default function NotificationsPage() {
  const notifications = [
    {
      title: "Payment of ₹10,000 under review",
      time: "28 Jan 2025, 09:15 AM",
      desc: "Your UPI deposit request (Reference PI-789012) is being verified by our operations desk.",
      icon: Clock,
      color: "text-[#B7791F]",
    },
    {
      title: "Stock Buy Order Completed",
      time: "26 Jan 2025, 11:45 AM",
      desc: "Successfully purchased 10 units of Nifty 50 Index Fund at ₹2,500.00.",
      icon: CheckCircle2,
      color: "text-[#16825D]",
    },
    {
      title: "Withdrawal of ₹5,000 Submitted",
      time: "12 Jan 2025, 10:24 AM",
      desc: "Your payout request to HDFC Bank ****9876 is under operational review.",
      icon: ArrowDownToLine,
      color: "text-[#153D32]",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | ACTIVITY ALERTS
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Notification Center
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Recent operational, security and trading notices.
        </p>
      </div>

      <div className="ivory-card p-5 sm:p-6 space-y-3">
        {notifications.map((n, i) => {
          const Icon = n.icon;
          return (
            <div
              key={i}
              className="p-4 rounded-xl border border-[#E1E3DB] bg-[#FAFAF8] flex items-start gap-3.5 hover:bg-white transition"
            >
              <div className="w-8 h-8 rounded-lg bg-white border border-[#E1E3DB] flex items-center justify-center shrink-0">
                <Icon className={`w-4 h-4 ${n.color}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#172C24]">{n.title}</h3>
                  <span className="text-[10px] text-[#8E968F]">{n.time}</span>
                </div>
                <p className="text-xs text-[#6D746E] mt-0.5">{n.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
