import React from "react";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import DemoBadge from "@/components/common/DemoBadge";

export default function LegalPages() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#172C24]">
      <header className="border-b border-[#E1E3DB] px-6 py-4 flex items-center justify-between">
        <Logo variant="dark" href="/" />
        <DemoBadge />
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div>
          <span className="text-xs font-bold text-[#A78A50] uppercase tracking-wider">Compliance & Regulatory Disclosures</span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-1 text-[#172C24]">
            Terms of Service & Risk Disclosures
          </h1>
          <p className="text-sm text-[#6D746E] mt-3">
            Last updated: 28 January 2025 • Version 2.4
          </p>
        </div>

        <div className="ivory-card p-6 sm:p-8 space-y-6 text-xs text-[#6D746E] leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#172C24]">1. Fiduciary Ledger & Fund Safety</h2>
            <p>
              Insta Invest operates an append-only, cryptographic double-entry ledger. All manual deposits via UTR require operational review and authorization prior to wallet credit. Uploading a screenshot does not in itself credit balance.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#172C24]">2. Investment Risk & Market Volatility</h2>
            <p>
              Securities and equity investments are subject to market risks. Read all scheme and offer documents carefully. Past performance does not guarantee future results. Illustrative sample quotes provided during preview do not constitute financial advice.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-[#172C24]">3. Administrative Return Engine</h2>
            <p>
              Daily earnings accruals are administrative platform parameters configured at the sole discretion of the Super Administrator in accordance with Reserve Bank of India (RBI) and Securities and Exchange Board of India (SEBI) guidelines.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
