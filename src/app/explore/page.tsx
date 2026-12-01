import React from "react";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import DemoBadge from "@/components/common/DemoBadge";

export default function ExplorePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#172C24]">
      <header className="border-b border-[#E1E3DB] px-6 py-4 flex items-center justify-between">
        <Logo variant="dark" href="/" />
        <DemoBadge />
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div>
          <span className="text-xs font-bold text-[#A78A50] uppercase tracking-wider">Explore Capabilities</span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-1 text-[#172C24]">
            Comprehensive Asset & Wallet Solutions
          </h1>
          <p className="text-sm text-[#6D746E] mt-3">
            Discover equities, index funds, private debt allocations, and verified payout workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="ivory-card p-6 space-y-3">
            <h3 className="font-editorial text-xl font-bold text-[#172C24]">Equities & ETFs</h3>
            <p className="text-xs text-[#6D746E]">Track real-time candlesticks, volume depth, and execute market/limit orders seamlessly.</p>
            <Link href="/app/markets" className="text-xs font-semibold text-[#153D32] hover:underline block">Explore Markets →</Link>
          </div>
          <div className="ivory-card p-6 space-y-3">
            <h3 className="font-editorial text-xl font-bold text-[#172C24]">Double-Entry Wallet</h3>
            <p className="text-xs text-[#6D746E]">Separate available and reserved funds. Manual UTR deposit verification with zero silent modifications.</p>
            <Link href="/app/wallet" className="text-xs font-semibold text-[#153D32] hover:underline block">Explore Wallet →</Link>
          </div>
          <div className="ivory-card p-6 space-y-3">
            <h3 className="font-editorial text-xl font-bold text-[#172C24]">Admin Oversight</h3>
            <p className="text-xs text-[#6D746E]">Maker-checker payout approvals, real-time reconciliation exception monitoring, and audit trails.</p>
            <Link href="/admin" className="text-xs font-semibold text-[#153D32] hover:underline block">Explore Operations →</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
