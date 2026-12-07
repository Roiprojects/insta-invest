import React from "react";
import Link from "next/link";
import UserAppShell from "@/components/layout/UserAppShell";
import { FileText, ShieldCheck, ArrowLeft } from "lucide-react";

const TERMS_SECTIONS = [
  {
    title: "1. Acceptance of Terms & Eligibility",
    body: "By accessing or using Insta Interest, creating an account, or submitting any payment or investment request, you agree to be legally bound by these Terms & Conditions. You must be at least 18 years of age, an Indian resident with a valid Indian bank account, and legally competent to enter into a binding agreement.",
  },
  {
    title: "2. Account Registration, OTP Security & KYC Verification",
    body: "Investor accounts are authenticated using one-time verification codes (OTP) sent to your registered email address. You are solely responsible for maintaining the confidentiality of your login credentials and device access. Insta Interest reserves the right to require Know Your Customer (KYC) verification prior to approving withdrawals or higher transaction thresholds.",
  },
  {
    title: "3. Wallet Recharges, 12-Digit UTR & Payment Proof",
    body: "All wallet top-ups must be transferred exclusively to the official UPI ID or QR displayed inside the Invest & Earn panel (minimum ₹500, maximum ₹5,00,000 per transaction). After completing payment, you must submit the exact 12-digit numeric UTR reference number along with a clear payment confirmation screenshot. Uploading a screenshot or UTR does not automatically credit your wallet; funds are credited only after bank statement reconciliation and administrative verification.",
  },
  {
    title: "4. Daily Compounding Allocations & Returns",
    body: "Available wallet balances (minimum ₹1,000) may be allocated to active compounding plans. Daily compounding accruals are calculated nightly at 23:59 IST based on the active platform rate configured by the Super Administrator. Displayed rates and calculator projections are illustrative and subject to periodic operational review and applicable regulatory requirements.",
  },
  {
    title: "5. Bank Withdrawals & Settlement Timelines",
    body: "Withdrawals (minimum ₹500, maximum ₹1,00,000 per request) are disbursed strictly to your verified linked Indian bank account (valid 9–18 digit account number and Indian IFSC code). Payout requests are processed during standard banking settlement windows, typically within 1–2 business days after compliance verification.",
  },
  {
    title: "6. Duplicate UTRs, Fraud Prevention & Account Suspension",
    body: "Submitting duplicate, fabricated, or altered UTR numbers or edited payment screenshots is strictly prohibited and may result in immediate rejection, account suspension, and permanent restriction from the platform. Every financial event is recorded in an append-only audit ledger.",
  },
  {
    title: "7. Risk Disclosures & Limitation of Liability",
    body: "All financial allocations carry inherent operational and market risks. Past or projected compounding figures do not guarantee future performance. Insta Interest shall not be liable for indirect, incidental, or consequential losses resulting from banking network delays, UPI rail downtime, or unauthorized access caused by user negligence.",
  },
  {
    title: "8. Amendments & Governing Law",
    body: "Insta Interest may update these Terms & Conditions periodically. Continued use of the platform following updates constitutes acceptance of the revised terms. These terms are governed by the laws of India, with exclusive jurisdiction vested in competent courts in India.",
  },
];

export default function TermsPage() {
  return (
    <UserAppShell>
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/invest"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A298A] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Invest &amp; Earn
          </Link>
          <Link
            href="/privacy"
            className="text-xs font-semibold text-[#6B7280] hover:text-[#5A298A] transition"
          >
            View Privacy Policy →
          </Link>
        </div>

        {/* Header Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-[#3A1660] via-[#5A298A] to-[#7439B0] text-white p-6 sm:p-8 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            Legal &amp; Compliance
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs text-white/80">
            Effective Date: December 2026 · Insta Interest Platform Rules &amp; User Agreement
          </p>
        </div>

        {/* Clauses */}
        <div className="bg-white rounded-xl border border-[#E8EBF0] divide-y divide-[#F3F4F6]">
          {TERMS_SECTIONS.map((sec) => (
            <section key={sec.title} className="p-6 space-y-2">
              <h2 className="text-sm sm:text-base font-bold text-[#111827]">
                {sec.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-[#E8EBF0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-[#4B5563]">
            <ShieldCheck className="w-4 h-4 text-[#00875F] shrink-0" />
            <span>Questions about these terms? Raise a ticket in Help &amp; Support.</span>
          </div>
          <Link
            href="/profile?tab=support"
            className="px-4 py-2 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-semibold text-center transition shrink-0"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </UserAppShell>
  );
}
