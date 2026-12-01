"use client";

import React from "react";
import { ShieldCheck, CheckCircle2, FileText, UploadCloud } from "lucide-react";

export default function KYCPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | COMPLIANCE & IDENTITY
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          KYC Verification
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Regulatory identity verification under SEBI and Prevention of Money Laundering Act (PMLA) guidelines.
        </p>
      </div>

      <div className="ivory-card p-6 space-y-6">
        <div className="flex items-center gap-3 p-4 rounded-xl bg-[#EAF6F0] border border-[#16825D]/30">
          <ShieldCheck className="w-6 h-6 text-[#16825D]" />
          <div>
            <div className="text-xs font-bold text-[#16825D]">Full KYC Approved & Active</div>
            <div className="text-[11px] text-[#172C24]">
              Your account has full trading, deposit, and withdrawal eligibility up to ₹5,00,000 per transaction.
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-[#E1E3DB] bg-[#FAFAF8] space-y-1">
            <div className="text-[10px] text-[#6D746E]">Permanent Account Number (PAN)</div>
            <div className="font-mono font-bold text-[#172C24]">ABCDE••••F</div>
            <div className="text-[10px] text-[#16825D]">✔ Verified via NSDL</div>
          </div>

          <div className="p-4 rounded-xl border border-[#E1E3DB] bg-[#FAFAF8] space-y-1">
            <div className="text-[10px] text-[#6D746E]">Aadhaar / Proof of Address</div>
            <div className="font-mono font-bold text-[#172C24]">•••• •••• 8842</div>
            <div className="text-[10px] text-[#16825D]">✔ Verified via UIDAI OTP</div>
          </div>

          <div className="p-4 rounded-xl border border-[#E1E3DB] bg-[#FAFAF8] space-y-1">
            <div className="text-[10px] text-[#6D746E]">Bank Account Penny Drop</div>
            <div className="font-mono font-bold text-[#172C24]">HDFC Bank ****9876</div>
            <div className="text-[10px] text-[#16825D]">✔ Name Matched 100%</div>
          </div>
        </div>
      </div>
    </div>
  );
}
