import React from "react";
import Link from "next/link";
import UserAppShell from "@/components/layout/UserAppShell";
import { Shield, Lock, ArrowLeft } from "lucide-react";

const PRIVACY_SECTIONS = [
  {
    title: "1. Information We Collect",
    body: "When you sign up and use Insta Interest, we collect only the information necessary to operate your account safely: your name, email address, linked bank account details (bank name, account number, Indian IFSC code), KYC verification status, transaction history, 12-digit UTR numbers, and uploaded payment confirmation screenshots.",
  },
  {
    title: "2. How We Use Your Information",
    body: "Your data is used strictly to authenticate your account via OTP, verify UPI deposits against bank statements, calculate and credit daily compounding earnings, settle withdrawal payouts to your linked bank account, maintain auditable ledger records, resolve customer support tickets, and comply with legal or anti-fraud obligations.",
  },
  {
    title: "3. Payment Proof & Financial Data Protection",
    body: "Uploaded UPI payment screenshots and 12-digit UTR references are restricted exclusively to authorized Operations and Super Admin compliance reviewers for payment verification. We never sell, rent, or trade your personal or banking details to third-party marketers.",
  },
  {
    title: "4. Session Cookies & Security Safeguards",
    body: "Insta Interest uses encrypted, HTTP-only signed JWT session cookies to keep your login secure and protect against cross-site scripting (XSS). Administrative credentials are stored using strong salted cryptographic password hashing (bcrypt), and all administrative actions are tracked in an immutable audit log.",
  },
  {
    title: "5. Data Retention & Audit Records",
    body: "Financial transaction records, verified deposit proofs, withdrawal logs, and compliance audit entries are retained as required by applicable Indian financial, taxation, and anti-money-laundering (AML) regulations. Support messages and notifications are retained to assist with account servicing.",
  },
  {
    title: "6. Third-Party Links & News Feeds",
    body: "Our News section aggregates headlines from reputable international news feeds. Clicking an external article link takes you to the respective publisher's website, which is governed by that publisher's own privacy policy.",
  },
  {
    title: "7. Your Rights & Account Controls",
    body: "You may review your profile information, inspect your full transaction ledger, download CSV statements, update your bank account details, or sign out at any time from the Account section. To request data corrections or account closure, submit a request through Help & Support.",
  },
  {
    title: "8. Policy Updates & Grievance Redressal",
    body: "We may revise this Privacy Policy to reflect platform enhancements or regulatory updates. Any material changes will be published on this page with an updated effective date. For privacy concerns or grievance redressal, please reach out via the in-app Help & Support desk.",
  },
];

export default function PrivacyPolicyPage() {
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
            href="/terms"
            className="text-xs font-semibold text-[#6B7280] hover:text-[#5A298A] transition"
          >
            View Terms &amp; Conditions →
          </Link>
        </div>

        {/* Header Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-[#3A1660] via-[#5A298A] to-[#7439B0] text-white p-6 sm:p-8 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5" />
            Data Protection &amp; Privacy
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-white/80">
            Effective Date: December 2026 · How Insta Interest Collects, Protects &amp; Uses Your Data
          </p>
        </div>

        {/* Sections */}
        <div className="bg-white rounded-xl border border-[#E8EBF0] divide-y divide-[#F3F4F6]">
          {PRIVACY_SECTIONS.map((sec) => (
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
            <Lock className="w-4 h-4 text-[#5A298A] shrink-0" />
            <span>Your sessions are encrypted end-to-end with HTTP-only JWT security.</span>
          </div>
          <Link
            href="/profile?tab=support"
            className="px-4 py-2 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-semibold text-center transition shrink-0"
          >
            Contact Privacy Desk
          </Link>
        </div>
      </div>
    </UserAppShell>
  );
}
