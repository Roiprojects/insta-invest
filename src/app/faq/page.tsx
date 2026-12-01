import React from "react";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import DemoBadge from "@/components/common/DemoBadge";

export default function FAQPage() {
  const faqs = [
    {
      q: "How does the manual deposit verification workflow operate?",
      a: "When you transfer funds to Insta Invest's company bank or UPI handle, you submit your unique UTR (Unique Transaction Reference). Our authorized finance team verifies receipt directly in the bank nodal statements before releasing funds to your wallet.",
    },
    {
      q: "How are withdrawals protected?",
      a: "Withdrawals are restricted to verified personal bank accounts matching your KYC identity. When requested, funds are atomically reserved from your available balance, preventing any double-spending.",
    },
    {
      q: "What is the difference between Demo Mode and Connected Mode?",
      a: "Demo Mode provides an interactive simulated preview with consistent seeded datasets, clearly tagged with 'Concept preview • Sample data'. Connected Mode leverages authenticated PostgreSQL ledger records and authorized financial provider adapters.",
    },
    {
      q: "How is the daily return rate governed?",
      a: "Daily earnings accrual is managed via administrative system settings. Platform Super Admins hold unilateral authority to configure the rate or pause calculations in accordance with Indian regulatory parameters.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#172C24]">
      <header className="border-b border-[#E1E3DB] px-6 py-4 flex items-center justify-between">
        <Logo variant="dark" href="/" />
        <DemoBadge />
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div>
          <span className="text-xs font-bold text-[#A78A50] uppercase tracking-wider">Help & Documentation</span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-1 text-[#172C24]">
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-[#6D746E] mt-3">
            Answers to common questions regarding account safety, wallet operations, and governance.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((f, i) => (
            <div key={i} className="ivory-card p-6 space-y-2">
              <h3 className="text-sm font-bold text-[#172C24]">{f.q}</h3>
              <p className="text-xs text-[#6D746E] leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
