import React from "react";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import DemoBadge from "@/components/common/DemoBadge";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#172C24]">
      <header className="border-b border-[#E1E3DB] px-6 py-4 flex items-center justify-between">
        <Logo variant="dark" href="/" />
        <DemoBadge />
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div>
          <span className="text-xs font-bold text-[#A78A50] uppercase tracking-wider">Get In Touch</span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-1 text-[#172C24]">
            Contact Our Fiduciary Desk
          </h1>
          <p className="text-sm text-[#6D746E] mt-3">
            Our support desk is available to assist with account onboarding, deposit verification, and institutional queries.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="ivory-card p-6 space-y-4">
            <h3 className="font-editorial text-xl font-bold text-[#172C24]">Client Support</h3>
            <div className="text-xs text-[#6D746E] space-y-2">
              <div>Email: <span className="font-mono font-semibold text-[#172C24]">support@instainvest.in</span></div>
              <div>Telephone: <span className="font-mono font-semibold text-[#172C24]">+91 22 4987 6543</span></div>
              <div>Operating Hours: Mon–Fri, 09:00 AM – 06:00 PM IST</div>
            </div>
          </div>
          <div className="ivory-card p-6 space-y-4">
            <h3 className="font-editorial text-xl font-bold text-[#172C24]">Corporate Headquarters</h3>
            <div className="text-xs text-[#6D746E] leading-relaxed">
              Insta Invest Capital Private Limited<br />
              Level 14, Tower B, Bandra Kurla Complex (BKC)<br />
              Mumbai, Maharashtra 400051, India
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
