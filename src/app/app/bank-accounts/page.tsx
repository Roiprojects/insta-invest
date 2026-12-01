"use client";

import React, { useState } from "react";
import { Building2, Plus, CheckCircle2 } from "lucide-react";

export default function BankAccountsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
            | SETTLEMENT ACCOUNTS
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
            Verified Bank Accounts
          </h1>
          <p className="text-xs text-[#6D746E] mt-1">
            Destination accounts authorized for direct RTGS/NEFT/IMPS withdrawal payouts.
          </p>
        </div>

        <button
          onClick={() => alert("Add bank account modal")}
          className="btn-emerald px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Bank Account
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-5 space-y-3 border-2 border-[#153D32]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#153D32]" />
              <span className="font-bold text-xs text-[#172C24]">HDFC Bank</span>
            </div>
            <span className="badge badge-approved">
              Primary Verified
            </span>
          </div>
          <div className="space-y-1 text-xs">
            <div className="text-[#6D746E]">Account Number: <span className="font-mono font-semibold text-[#172C24]">501000••••9876</span></div>
            <div className="text-[#6D746E]">IFSC: <span className="font-mono text-[#172C24]">HDFC0000060</span></div>
            <div className="text-[#6D746E]">Account Holder: <span className="font-semibold text-[#172C24]">Arjun Mehta</span></div>
          </div>
        </div>

        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#6D746E]" />
              <span className="font-bold text-xs text-[#172C24]">ICICI Bank</span>
            </div>
            <span className="badge badge-approved">
              Verified
            </span>
          </div>
          <div className="space-y-1 text-xs">
            <div className="text-[#6D746E]">Account Number: <span className="font-mono font-semibold text-[#172C24]">002401••••4321</span></div>
            <div className="text-[#6D746E]">IFSC: <span className="font-mono text-[#172C24]">ICIC0000024</span></div>
            <div className="text-[#6D746E]">Account Holder: <span className="font-semibold text-[#172C24]">Arjun Mehta</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
