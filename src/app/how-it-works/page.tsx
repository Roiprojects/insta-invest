import React from "react";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import DemoBadge from "@/components/common/DemoBadge";

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#172C24]">
      <header className="border-b border-[#E1E3DB] px-6 py-4 flex items-center justify-between">
        <Logo variant="dark" href="/" />
        <DemoBadge />
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div>
          <span className="text-xs font-bold text-[#A78A50] uppercase tracking-wider">Operational Workflow</span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-1 text-[#172C24]">
            How Insta Invest Operates
          </h1>
          <p className="text-sm text-[#6D746E] mt-3 leading-relaxed">
            Step-by-step transparency from wallet funding to investment execution and payout settlement.
          </p>
        </div>

        <div className="space-y-4">
          <div className="ivory-card p-6 flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-[#153D32] text-white font-bold flex items-center justify-center shrink-0">1</div>
            <div>
              <h3 className="text-sm font-bold text-[#172C24]">Wallet Funding via Bank Transfer or UPI</h3>
              <p className="text-xs text-[#6D746E] mt-1">Users transfer to the designated company nodal account and submit the official UTR transaction reference.</p>
            </div>
          </div>

          <div className="ivory-card p-6 flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-[#153D32] text-white font-bold flex items-center justify-center shrink-0">2</div>
            <div>
              <h3 className="text-sm font-bold text-[#172C24]">Operations Review & Verification</h3>
              <p className="text-xs text-[#6D746E] mt-1">Authorized finance administrators inspect the bank receipt, verify transaction ID authenticity, and credit the wallet exactly once.</p>
            </div>
          </div>

          <div className="ivory-card p-6 flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-[#153D32] text-white font-bold flex items-center justify-center shrink-0">3</div>
            <div>
              <h3 className="text-sm font-bold text-[#172C24]">Investment & Return Monitoring</h3>
              <p className="text-xs text-[#6D746E] mt-1">Users allocate to equities, mutual funds, and follow balance evolution with daily return transparency and zero guesswork.</p>
            </div>
          </div>

          <div className="ivory-card p-6 flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-[#153D32] text-white font-bold flex items-center justify-center shrink-0">4</div>
            <div>
              <h3 className="text-sm font-bold text-[#172C24]">Two-Person Verified Payouts</h3>
              <p className="text-xs text-[#6D746E] mt-1">Withdrawals atomically hold funds, undergo two-person maker-checker approval, and settle to verified payout bank accounts.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
