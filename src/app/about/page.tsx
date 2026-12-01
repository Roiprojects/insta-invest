import React from "react";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import DemoBadge from "@/components/common/DemoBadge";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#172C24]">
      <header className="border-b border-[#E1E3DB] px-6 py-4 flex items-center justify-between">
        <Logo variant="dark" href="/" />
        <DemoBadge />
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div>
          <span className="text-xs font-bold text-[#A78A50] uppercase tracking-wider">About Insta Invest</span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-1 text-[#172C24]">
            Precision Engineering for Private Wealth
          </h1>
          <p className="text-sm text-[#6D746E] mt-3 leading-relaxed">
            Insta Invest combines the calm discipline of private fiduciary wealth offices with modern web architecture: double-entry bookkeeping, an append-only transaction ledger, and intuitive portfolio visibility.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="ivory-card p-6 space-y-2">
            <h3 className="font-editorial text-xl font-bold text-[#172C24]">Immutable Financial Ledger</h3>
            <p className="text-xs text-[#6D746E] leading-relaxed">
              Every single rupee movement — from UPI top-ups to stock allocations and payouts — is recorded sequentially with balance before and balance after states. Zero silent updates.
            </p>
          </div>
          <div className="ivory-card p-6 space-y-2">
            <h3 className="font-editorial text-xl font-bold text-[#172C24]">Governance by Design</h3>
            <p className="text-xs text-[#6D746E] leading-relaxed">
              Super Admins hold unilateral controls over operational parameters, dual-authorization payout policies, and yield engines, adhering strictly to Indian regulatory standards.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
