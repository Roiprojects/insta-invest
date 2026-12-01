"use client";

import React, { useState } from "react";
import { Repeat, Plus, Calendar, CheckCircle2 } from "lucide-react";

export default function RecurringPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | SYSTEMATIC INVESTING
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Recurring Investments (SIP)
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Automate disciplined recurring contributions to selected index funds and equities.
        </p>
      </div>

      <div className="card p-6 text-center space-y-4 max-w-lg mx-auto py-12">
        <div className="w-12 h-12 rounded-2xl bg-[#E7ECE2] text-[#153D32] flex items-center justify-center mx-auto">
          <Repeat className="w-6 h-6" />
        </div>
        <h3 className="font-editorial text-2xl font-bold text-[#172C24]">
          No Active Recurring Mandates
        </h3>
        <p className="text-xs text-[#6D746E] leading-relaxed">
          Set up automated monthly contributions directly from your Insta Invest wallet or verified bank e-mandate.
        </p>
        <button
          onClick={() => alert("Creating simulated SIP mandate...")}
          className="btn-emerald px-6 py-2.5 rounded-xl text-xs font-semibold cursor-pointer shadow-xs inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Create New Recurring Plan
        </button>
      </div>
    </div>
  );
}
