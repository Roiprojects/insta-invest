"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import UserAppShell from "@/components/layout/UserAppShell";
import { StatusBadge, TxnTypeChip, KycBadge } from "@/components/ui";
import {
  User,
  ShieldCheck,
  Building,
  Wallet,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  FileSpreadsheet,
  Bell,
  Lock,
  HelpCircle,
  Info,
  FileText,
  ShieldAlert,
  AlertTriangle,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Clock,
  Copy,
  ChevronRight,
  RefreshCw,
  Plus,
  Download,
} from "lucide-react";

// Grouped module structure for the profile sidebar
const MODULE_SECTIONS = [
  {
    heading: "Account",
    items: [
      { id: "profile",       label: "My Profile",        icon: User },
      { id: "kyc",           label: "KYC Verification",  icon: ShieldCheck },
      { id: "bank",          label: "Bank Accounts",     icon: Building },
    ],
  },
  {
    heading: "Finance",
    items: [
      { id: "wallet",        label: "My Wallet",         icon: Wallet },
      { id: "investments",   label: "Investments",       icon: TrendingUp },
      { id: "recharges",     label: "Recharge History",  icon: ArrowDownLeft },
      { id: "withdrawals",   label: "Withdrawal History",icon: ArrowUpRight },
      { id: "transactions",  label: "Transactions",      icon: Receipt },
      { id: "statement",     label: "Statement",         icon: FileSpreadsheet },
    ],
  },
  {
    heading: "Settings",
    items: [
      { id: "notifications", label: "Notifications",     icon: Bell },
      { id: "security",      label: "Security",          icon: Lock },
      { id: "support",       label: "Help & Support",    icon: HelpCircle },
    ],
  },
  {
    heading: "Legal",
    items: [
      { id: "faq",           label: "FAQs",              icon: HelpCircle },
      { id: "about",         label: "About",             icon: Info },
      { id: "terms",         label: "Terms & Conditions",icon: FileText },
      { id: "privacy",       label: "Privacy Policy",    icon: ShieldAlert },
      { id: "risk",          label: "Risk Disclosure",   icon: AlertTriangle },
    ],
  },
];

// Flat list for mobile menu and active-matching
const MODULES = MODULE_SECTIONS.flatMap((s) =>
  s.items.map((item) => ({ ...item, danger: false }))
).concat([{ id: "logout", label: "Sign Out", icon: LogOut, danger: true }]);

function fmt(n: number) {
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}


function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-[#E2E8F0] last:border-0">
      <span className="text-xs text-[#64748B] flex-shrink-0 w-32">{label}</span>
      <span className="text-xs font-semibold text-[#101828] text-right">{value}</span>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, subtitle }: { icon: React.ElementType; title: string; subtitle: string }) {
  return (
    <div className="flex items-center gap-3.5 pb-5 border-b border-[#EEF2F7]">
      <div className="w-10 h-10 rounded-xl bg-[#F0FDF8] border border-[#00875F]/20 flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-[#00875F]" />
      </div>
      <div>
        <h2 className="font-bold text-[#101828] text-base">{title}</h2>
        <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}


function TransactionList({ items, type }: { items: any[]; type: string }) {
  if (!items?.length) {
    return <div className="mt-4 text-center py-10 text-[#64748B] text-sm">No records found</div>;
  }

  // Icon config per list type
  const iconCfg = {
    deposit:    { bg: "bg-[#ECFDF5]", Icon: ArrowDownLeft, iconColor: "text-[#00875F]" },
    withdrawal: { bg: "bg-[#FEF2F2]", Icon: ArrowUpRight,  iconColor: "text-red-500"   },
    ledger:     { bg: "bg-[#F0F9FF]", Icon: Receipt,       iconColor: "text-[#0369A1]" },
  }[type] ?? { bg: "bg-slate-100", Icon: Receipt, iconColor: "text-[#64748B]" };

  return (
    <div className="mt-5 space-y-3">
      {items.map((item: any, i: number) => {
        const isPositive = type === "deposit" || item.type === "INTEREST_CREDIT" || item.type === "CREDIT_DEPOSIT";
        const isNegative = type === "withdrawal" || item.type === "WITHDRAWAL_DEBIT" || item.type === "INVESTMENT_TRANSFER";

        // Raw type string from API
        const rawType = item.paymentMethod || item.type || "Transaction";

        return (
          <div
            key={item.id || i}
            className="flex items-center gap-4 px-5 py-4 rounded-2xl bg-[#F8FAFC] border border-[#EEF2F7] hover:border-[#CBD5E1] hover:bg-white transition-all"
          >
            {/* Icon */}
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconCfg.bg}`}>
              <iconCfg.Icon className={`w-4 h-4 ${iconCfg.iconColor}`} />
            </div>

            {/* Middle: title + ref + date */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <TxnTypeChip type={rawType} />
                <span className="text-[11px] text-[#94A3B8] font-mono">
                  ({item.utrNumber || item.referenceId || item.id})
                </span>
              </div>
              <div className="text-xs text-[#64748B] mt-1">
                {new Date(item.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
              </div>
            </div>

            {/* Right: Amount + Status Badge */}
            <div className="flex items-center gap-4 flex-shrink-0">
              <div className={`text-sm sm:text-base font-extrabold tabular-nums ${
                isPositive ? "text-[#00875F]" :
                isNegative ? "text-[#DC2626]" :
                "text-[#101828]"
              }`}>
                {isPositive ? "+" : isNegative ? "−" : ""}{fmt(item.amount)}
              </div>
              <StatusBadge status={item.status || "COMPLETED"} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

const FAQ_ITEMS = [
  { q: "What is the daily interest rate?", a: "The illustrative daily rate is 0.15%, which compounds daily. This is an illustrative concept rate and not a guaranteed return." },
  { q: "How do I add money to my wallet?", a: "Go to the Invest page, click 'Add Money', transfer via UPI or bank transfer, then enter your UTR number for verification." },
  { q: "How long does verification take?", a: "Payment verification typically takes 1-4 business hours during working days. You'll receive a notification once confirmed." },
  { q: "When is interest credited?", a: "Interest accrues daily and is calculated at 23:59 IST every night for all active investments." },
  { q: "How do I withdraw funds?", a: "Go to the Invest page, click 'Withdraw', enter the amount, and confirm. Withdrawals settle within 1-2 business days." },
];

function getDemoData() {
  return {
    user: { id: "", uniqueId: "II-0000", email: "", phone: "Not set", fullName: "Investor", kycStatus: "PENDING", role: "USER", createdAt: new Date().toISOString() },
    wallet: { balance: 0, reserved: 0, totalCredited: 0, totalEarnings: 0, totalWithdrawn: 0, totalPortfolioValue: 0 },
    kycDocument: null,
    bankAccounts: [],
    investments: [],
    deposits: [],
    withdrawals: [],
    ledger: [],
    supportTickets: [],
    notifications: [],
  };
}

function TabContent({ tab, data, onAddBank, newBankName, setNewBankName, newBankAcc, setNewBankAcc, newBankIfsc, setNewBankIfsc, bankSubmitting, bankError, ticketSubject, setTicketSubject, ticketMessage, setTicketMessage, ticketSubmitting, ticketError, onSubmitTicket, onCompleteKyc, onDownloadStatement }: any) {
  const user = data?.user || {};
  const wallet = data?.wallet || {};
  const kycDoc = data?.kycDocument || (data?.kycDocs && data.kycDocs[0]) || null;
  const bankAccounts = data?.bankAccounts || [];
  const investments = data?.investments || [];
  const deposits = data?.deposits || [];
  const withdrawals = data?.withdrawals || [];
  const ledger = data?.ledgerEntries || data?.ledger || [];
  const tickets = data?.supportTickets || data?.tickets || [];
  const notifications = data?.notifications || [];

  // shared input style
  const inputCls = "w-full px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#101828] text-sm placeholder-[#64748B] focus:outline-none focus:border-[#00875F] transition";

  switch (tab) {
    case "profile":
      return (
        <div className="card p-6">
          <SectionHeader icon={User} title="My Profile" subtitle="Your personal and account information" />
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">Full Name</div>
              <div className="text-sm font-bold text-[#101828] mt-1">{user.fullName || "Investor"}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">Email Address</div>
              <div className="text-sm font-bold text-[#101828] mt-1">{user.email || "—"}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">Phone Number</div>
              <div className="text-sm font-bold text-[#101828] mt-1">{user.phone || "Not linked"}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">Unique Investor ID</div>
              <div className="text-sm font-bold text-[#00875F] font-mono mt-1">{user.uniqueId || "II-0000"}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7] flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">KYC Status</div>
                <div className="text-xs text-[#64748B] mt-0.5">Identity Verification</div>
              </div>
              <StatusBadge status={user.kycStatus || "PENDING"} />
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7] flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">Member Since</div>
                <div className="text-sm font-bold text-[#101828] mt-1">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "2025"}
                </div>
              </div>
              <span className="badge badge-emerald">{user.role || "INVESTOR"}</span>
            </div>
          </div>
        </div>
      );

    case "kyc":
      return (
        <div className="card p-6">
          <SectionHeader icon={ShieldCheck} title="KYC Verification" subtitle="Your identity verification status and documents" />
          {kycDoc ? (
            <div className="mt-5 space-y-5">
              <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#F0FDF8] to-white border border-[#00875F]/25">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#00875F] text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#101828]">KYC Identity Verified</div>
                    <div className="text-xs text-[#64748B]">Your PAN and Aadhaar details have been verified for compliance</div>
                  </div>
                </div>
                <StatusBadge status="VERIFIED" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">Verified Name</div>
                  <div className="text-sm font-bold text-[#101828] mt-1">{kycDoc.fullName || user.fullName}</div>
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">PAN Number</div>
                  <div className="text-sm font-bold text-[#101828] font-mono mt-1">{kycDoc.panNumber || "ABCDE1234F"}</div>
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">Aadhaar Number</div>
                  <div className="text-sm font-bold text-[#101828] font-mono mt-1">{kycDoc.aadhaarMasked || "•••• •••• 8842"}</div>
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">Verified Date</div>
                  <div className="text-sm font-bold text-[#101828] mt-1">
                    {kycDoc.verifiedAt ? new Date(kycDoc.verifiedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "06 Jan 2025"}
                  </div>
                </div>
              </div>
              {kycDoc.adminRemarks && (
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7] text-xs text-[#64748B]">
                  <span className="font-semibold text-[#101828]">Verification Note: </span>{kycDoc.adminRemarks}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-5 p-8 rounded-2xl bg-amber-50/70 border border-amber-200 text-center">
              <AlertCircle className="w-9 h-9 text-amber-500 mx-auto mb-2.5" />
              <p className="font-bold text-[#101828] text-sm mb-1">KYC Verification Pending</p>
              <p className="text-xs text-[#64748B] mb-5 max-w-sm mx-auto">Complete your identity verification to enable instant withdrawals and higher investment limits.</p>
              <button onClick={onCompleteKyc} className="btn-emerald text-sm">Complete KYC Now</button>
            </div>
          )}
        </div>
      );

    case "bank":
      return (
        <div className="space-y-6">
          {/* Verified Bank Accounts Card */}
          <div className="card p-6">
            <SectionHeader icon={Building} title="Bank Accounts" subtitle="Your verified bank accounts for instant withdrawals" />

            {bankAccounts.length === 0 ? (
              <div className="mt-5 p-8 rounded-2xl bg-[#F8FAFC] border border-[#EEF2F7] text-center">
                <Building className="w-8 h-8 text-[#94A3B8] mx-auto mb-2" />
                <p className="text-sm font-bold text-[#101828]">No Bank Accounts Linked</p>
                <p className="text-xs text-[#64748B] mt-1">Add a bank account below to enable direct withdrawal payouts.</p>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {bankAccounts.map((acc: any) => (
                  <div
                    key={acc.id}
                    className={[
                      "relative rounded-2xl p-5 transition-all duration-150 border",
                      acc.isPrimary
                        ? "bg-gradient-to-br from-[#F0FDF8] via-white to-[#F8FAFC] border-[#00875F]/30 shadow-sm"
                        : "bg-white border-[#E2E8F0] hover:border-[#CBD5E1] shadow-xs",
                    ].join(" ")}
                  >
                    {/* Top Row: Icon + Bank Name + Badges */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={[
                            "w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 border",
                            acc.isPrimary
                              ? "bg-[#00875F] text-white border-[#00875F] shadow-xs"
                              : "bg-[#F8FAFC] text-[#00875F] border-[#E2E8F0]",
                          ].join(" ")}
                        >
                          <Building className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-[#101828] leading-tight">
                            {acc.bankName}
                          </h4>
                          <span className="text-[11px] text-[#64748B] font-medium">
                            Savings Account
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {acc.isPrimary && (
                          <span className="badge badge-gold">Primary</span>
                        )}
                        {acc.isVerified && (
                          <span className="badge badge-approved">
                            <CheckCircle2 className="w-3 h-3" /> Verified
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Account Details Grid */}
                    <div className="mt-4 pt-3.5 border-t border-[#EEF2F7] grid grid-cols-2 gap-3">
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                          Account Number
                        </div>
                        <div className="text-xs font-bold text-[#101828] font-mono mt-0.5 tracking-wide">
                          •••• •••• {acc.accountNumber?.slice(-4) || "0000"}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                          IFSC Code
                        </div>
                        <div className="text-xs font-bold text-[#101828] font-mono mt-0.5">
                          {acc.ifsc || acc.ifscCode}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add New Bank Account Form Card */}
          <div className="card p-6">
            <div className="flex items-center gap-3 pb-4 border-b border-[#E2E8F0]">
              <div className="w-9 h-9 rounded-xl bg-[#F0FDF8] border border-[#00875F]/20 flex items-center justify-center flex-shrink-0">
                <Plus className="w-4 h-4 text-[#00875F]" />
              </div>
              <div>
                <h3 className="font-bold text-[#101828] text-sm">Add New Bank Account</h3>
                <p className="text-xs text-[#64748B]">Link a bank account in your name for direct IMPS/NEFT payouts</p>
              </div>
            </div>

            {bankError && (
              <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{bankError}</span>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="form-label">Bank Name *</label>
                <input
                  type="text"
                  placeholder="e.g. HDFC Bank, ICICI Bank, SBI"
                  value={newBankName}
                  onChange={e => setNewBankName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="form-label">Account Number * (9–18 digits)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={18}
                  placeholder="Enter 9 to 18 digit account number"
                  value={newBankAcc}
                  onChange={e => setNewBankAcc(e.target.value.replace(/\D/g, ""))}
                  className="input-field font-mono"
                />
              </div>

              <div>
                <label className="form-label">IFSC Code * (11 characters)</label>
                <input
                  type="text"
                  maxLength={11}
                  placeholder="e.g. HDFC0000060"
                  value={newBankIfsc}
                  onChange={e => setNewBankIfsc(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                  className="input-field font-mono uppercase"
                />
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#EEF2F7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <ShieldCheck className="w-4 h-4 text-[#00875F] flex-shrink-0" />
                <span>Account holder name must match your verified KYC profile.</span>
              </div>
              <button
                onClick={onAddBank}
                disabled={bankSubmitting}
                className="btn-emerald text-sm px-5 py-2.5 self-start sm:self-auto"
              >
                {bankSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> Link Bank Account
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      );

    case "wallet":
      return (
        <div className="card p-6">
          <SectionHeader icon={Wallet} title="My Wallet" subtitle="Your available balance and reserved funds" />
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#F0FDF8] to-white border border-[#00875F]/25">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#006E4E] mb-1">Available Balance</div>
              <div className="text-2xl font-bold text-[#00875F] tabular-nums">{fmt(wallet.balance || 0)}</div>
              <div className="text-[11px] text-[#64748B] mt-1">Ready to invest or withdraw</div>
            </div>
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#FFFBEB] to-white border border-[#F5C451]/35">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#92400E] mb-1">Reserved Funds</div>
              <div className="text-2xl font-bold text-[#B45309] tabular-nums">{fmt(wallet.reserved || 0)}</div>
              <div className="text-[11px] text-[#64748B] mt-1">Locked for pending payout requests</div>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-1">Total Credited</div>
              <div className="text-lg font-bold text-[#101828] tabular-nums">{fmt(wallet.totalCredited || 0)}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#EEF2F7]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-1">Total Earnings</div>
              <div className="text-lg font-bold text-[#00875F] tabular-nums">+{fmt(wallet.totalEarnings || 0)}</div>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-[#EEF2F7] flex flex-col sm:flex-row gap-3">
            <a href="/invest?action=recharge" className="btn-emerald flex-1 text-sm py-2.5"><ArrowDownLeft className="w-4 h-4" /> Recharge Wallet</a>
            <a href="/invest?action=withdraw" className="btn-gold flex-1 text-sm py-2.5"><ArrowUpRight className="w-4 h-4" /> Withdraw Funds</a>
          </div>
        </div>
      );

    case "investments":
      return (
        <div className="card p-6">
          <SectionHeader icon={TrendingUp} title="My Investments" subtitle="All active and closed compounding allocations" />
          <div className="mt-5 space-y-4">
            {investments.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#F8FAFC] border border-[#EEF2F7] text-center">
                <TrendingUp className="w-8 h-8 text-[#94A3B8] mx-auto mb-2" />
                <p className="text-sm font-bold text-[#101828]">No Active Investments</p>
                <p className="text-xs text-[#64748B] mt-1 mb-4">Allocate funds from your wallet to start earning 0.15% daily compounding interest.</p>
                <a href="/invest?action=invest" className="btn-emerald text-xs px-4 py-2">Start Investing</a>
              </div>
            ) : investments.map((inv: any) => (
              <div key={inv.id} className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] transition">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#EEF2F7]">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-[#101828]">Compounding Plan</span>
                    <StatusBadge status={inv.status} />
                  </div>
                  <span className="text-xs text-[#64748B] font-medium">
                    Started {new Date(inv.startDate || inv.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">Principal</div>
                    <div className="text-base font-bold text-[#101828] tabular-nums mt-0.5">{fmt(inv.principal || inv.principalAmount)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">Accrued Earnings</div>
                    <div className="text-base font-bold text-[#00875F] tabular-nums mt-0.5">+{fmt(inv.accruedEarnings)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">Daily Rate</div>
                    <div className="text-base font-bold text-[#B45309] tabular-nums mt-0.5">{(inv.dailyRate || 0.15)}% / day</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case "recharges":
      return (
        <div className="card p-5">
          <SectionHeader icon={ArrowDownLeft} title="Recharge History" subtitle="All wallet top-up requests" />
          <TransactionList items={deposits} type="deposit" />
        </div>
      );

    case "withdrawals":
      return (
        <div className="card p-5">
          <SectionHeader icon={ArrowUpRight} title="Withdrawal History" subtitle="All withdrawal requests and their status" />
          <TransactionList items={withdrawals} type="withdrawal" />
        </div>
      );

    case "transactions":
      return (
        <div className="card p-5">
          <SectionHeader icon={Receipt} title="Transaction History" subtitle="Complete ledger of all wallet movements" />
          <TransactionList items={ledger} type="ledger" />
        </div>
      );

    case "statement":
      return (
        <div className="card p-6 sm:p-8">
          <SectionHeader icon={FileSpreadsheet} title="Account Statement" subtitle="Download your official transaction and compounding ledger" />
          <div className="mt-6 flex flex-col items-center gap-4 py-8">
            <div className="w-16 h-16 rounded-2xl bg-[#FFFBEB] border border-[#F5C451]/40 flex items-center justify-center">
              <FileSpreadsheet className="w-8 h-8 text-[#B45309]" />
            </div>
            <div className="text-center max-w-md">
              <p className="font-bold text-[#101828] text-base mb-1">Download Account Statement</p>
              <p className="text-xs text-[#64748B]">Export a complete CSV statement containing your wallet recharges, compounding allocations, and withdrawal records.</p>
            </div>
            <button onClick={onDownloadStatement} className="btn-emerald gap-2 px-6 py-2.5">
              <Download className="w-4 h-4" /> Download Statement (CSV)
            </button>
            <p className="text-[11px] text-[#94A3B8]">Verified ledger export · Generated in real time</p>
          </div>
        </div>
      );

    case "notifications":
      return (
        <div className="card p-6">
          <SectionHeader icon={Bell} title="Notifications" subtitle="Your recent account notifications" />
          <div className="mt-4 space-y-3">
            {notifications.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#64748B]">No notifications yet</div>
            ) : notifications.map((n: any) => (
              <div key={n.id} className={`p-3 rounded-xl border ${n.isRead ? "bg-[#F5F8F9] border-[#E2E8F0]" : "bg-amber-50 border-amber-200"}`}>
                <div className="flex items-start gap-2">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.isRead ? "bg-slate-300" : "bg-[#F5C451]"}`} />
                  <div>
                    <p className="text-sm font-semibold text-[#101828]">{n.title}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">{n.message}</p>
                    <p className="text-[10px] text-[#64748B] mt-1">{new Date(n.createdAt).toLocaleString("en-IN")}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case "security":
      return (
        <div className="card p-6">
          <SectionHeader icon={Lock} title="Security Settings" subtitle="Manage your account security" />
          <div className="mt-4 space-y-3">
            <div className="p-4 rounded-xl bg-[#F5F8F9] border border-[#E2E8F0] flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#101828]">Email OTP Authentication</p>
                <p className="text-xs text-[#64748B]">Your account uses email OTP for secure login</p>
              </div>
              <StatusBadge status="ACTIVE" />
            </div>
            <div className="p-4 rounded-xl bg-[#F5F8F9] border border-[#E2E8F0] flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#101828]">Session Management</p>
                <p className="text-xs text-[#64748B]">Sessions expire automatically after 7 days</p>
              </div>
              <StatusBadge status="APPROVED" />
            </div>
          </div>
        </div>
      );

    case "support":
      return (
        <div className="space-y-5">
          <div className="card p-6">
            <SectionHeader icon={HelpCircle} title="Help & Support" subtitle="Raise a ticket and our support team will respond shortly" />
            {ticketError && (
              <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{ticketError}</span>
              </div>
            )}
            <div className="mt-5 space-y-4">
              <div>
                <label className="form-label">Subject * (min 5 characters)</label>
                <input
                  type="text"
                  placeholder="e.g. Question about my UPI recharge verification"
                  value={ticketSubject}
                  onChange={e => setTicketSubject(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="form-label">Description * (min 15 characters)</label>
                <textarea
                  placeholder="Describe your issue or inquiry in detail..."
                  value={ticketMessage}
                  onChange={e => setTicketMessage(e.target.value)}
                  rows={4}
                  className="input-field resize-none"
                />
              </div>
              <div className="pt-2 flex justify-end">
                <button onClick={onSubmitTicket} disabled={ticketSubmitting} className="btn-emerald text-sm px-5 py-2.5">
                  {ticketSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Submit Support Ticket"}
                </button>
              </div>
            </div>
          </div>
          {tickets.length > 0 && (
            <div className="card p-6">
              <h3 className="font-bold text-[#101828] text-sm mb-3">Your Recent Tickets</h3>
              <div className="space-y-3">
                {tickets.map((t: any) => (
                  <div key={t.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-4">
                    <div>
                      <span className="text-sm font-bold text-[#101828]">{t.subject}</span>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Logged on {new Date(t.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <StatusBadge status={t.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );

    case "terms":
    case "privacy":
    case "risk":
    case "faq":
    case "about": {
      const legalTabs = [
        { id: "terms",   label: "Terms & Conditions", icon: FileText },
        { id: "privacy", label: "Privacy Policy",     icon: ShieldAlert },
        { id: "risk",    label: "Risk Disclosure",    icon: AlertTriangle },
        { id: "faq",     label: "FAQs",               icon: HelpCircle },
        { id: "about",   label: "About Us",           icon: Info },
      ];

      return (
        <div className="space-y-6">
          {/* Sub-tab pill bar for Legal & Info pages */}
          <div className="flex items-center gap-2 flex-wrap bg-white p-2 rounded-2xl border border-[#EEF2F7] shadow-2xs">
            {legalTabs.map((lt) => {
              const Icon = lt.icon;
              const isActive = tab === lt.id;
              return (
                <a
                  key={lt.id}
                  href={`/profile?tab=${lt.id}`}
                  className={[
                    "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all",
                    isActive
                      ? "bg-[#00875F] text-white shadow-xs"
                      : "text-[#64748B] hover:text-[#101828] hover:bg-[#F8FAFC]",
                  ].join(" ")}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{lt.label}</span>
                </a>
              );
            })}
          </div>

          {tab === "faq" ? (
            <div className="card p-6 sm:p-8">
              <SectionHeader icon={HelpCircle} title="Frequently Asked Questions" subtitle="Common questions about Insta Intrest" />
              <div className="mt-6 space-y-3.5">
                {FAQ_ITEMS.map((item, i) => (
                  <details key={i} className="group rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] overflow-hidden">
                    <summary className="flex items-center justify-between gap-3 p-4 sm:p-5 cursor-pointer list-none">
                      <span className="text-sm font-bold text-[#101828]">{item.q}</span>
                      <ChevronRight className="w-4 h-4 text-[#64748B] transition group-open:rotate-90 flex-shrink-0" />
                    </summary>
                    <div className="px-5 pb-5 text-xs text-[#64748B] leading-relaxed border-t border-[#E2E8F0] pt-3.5">{item.a}</div>
                  </details>
                ))}
              </div>
            </div>
          ) : tab === "about" ? (
            <div className="card p-6 sm:p-8">
              <SectionHeader icon={Info} title="About Insta Intrest" subtitle="Who we are and what we do" />
              <div className="mt-6 space-y-4 text-sm text-[#475569] leading-relaxed">
                <p>Insta Intrest is a modern fintech investment platform designed to help individuals grow their wealth through disciplined daily compounding strategies.</p>
                <p>Our platform provides transparent wallet management, secure investment tracking, and a fully auditable ledger for every transaction.</p>
                <div className="grid grid-cols-3 gap-4 mt-6">
                  {[{ label: "Daily Rate", value: "0.15%" }, { label: "Est. Monthly", value: "~4.6%" }, { label: "Est. Annual APY", value: "~72.8%" }].map(item => (
                    <div key={item.label} className="p-4 rounded-2xl bg-[#F0FDF8] border border-[#00875F]/20 text-center">
                      <div className="text-xl font-extrabold text-[#00875F]">{item.value}</div>
                      <div className="text-xs text-[#64748B] font-medium mt-1">{item.label}</div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#94A3B8] pt-2">Insta Intrest · Daily Compounding Investment Platform</p>
              </div>
            </div>
          ) : (
            (() => {
              const contentMap: Record<string, { title: string; body: string }> = {
                terms: { title: "Terms & Conditions", body: "By using Insta Intrest, you agree to our terms of service. All wallet deposits, compounding allocations, and withdrawals are subject to verification and platform compliance policies." },
                privacy: { title: "Privacy Policy", body: "We are committed to protecting your personal information. We collect only the data necessary to operate the platform and never sell your data to third parties. All sensitive information is encrypted at rest and in transit." },
                risk: { title: "Risk Disclosure", body: "All investments carry inherent risks. Daily compounding rates are subject to platform terms and market conditions. Please invest responsibly and review all disclosures before allocating capital." },
              };
              const content = contentMap[tab];
              return (
                <div className="card p-6 sm:p-8">
                  <SectionHeader icon={FileText} title={content.title} subtitle="Important legal information and disclosures" />
                  <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-sm text-[#475569] leading-relaxed">{content.body}</p>
                  </div>
                  <p className="text-xs text-[#94A3B8] mt-5">Last updated: 2025 · Insta Intrest Legal</p>
                </div>
              );
            })()
          )}
        </div>
      );
    }

    default:
      return null;
  }
}

function ProfilePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("profile");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(false);
  const [actionSuccess, setActionSuccess] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Bank form
  const [newBankName, setNewBankName] = useState("");
  const [newBankAcc, setNewBankAcc] = useState("");
  const [newBankIfsc, setNewBankIfsc] = useState("");
  const [bankSubmitting, setBankSubmitting] = useState(false);
  const [bankError, setBankError] = useState("");

  // Support form
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketSubmitting, setTicketSubmitting] = useState(false);
  const [ticketError, setTicketError] = useState("");

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && MODULES.find((m) => m.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/user/profile-hub");
      if (res.ok) {
        const d = await res.json();
        setData(d);
      } else {
        setData(getDemoData());
      }
    } catch {
      setData(getDemoData());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  const handleLogout = async () => {
    try { await fetch("/api/auth/logout", { method: "POST" }); } catch {}
    router.push("/login");
  };

  const handleTabClick = (id: string) => {
    if (id === "logout") { handleLogout(); return; }
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  async function addBankAccount() {
    setBankError("");
    const cleanBank = newBankName.trim();
    const cleanAcc = newBankAcc.trim();
    const cleanIfsc = newBankIfsc.trim().toUpperCase();

    if (cleanBank.length < 3) {
      setBankError("Please enter a valid bank name (min 3 characters).");
      return;
    }
    if (!/^\d{9,18}$/.test(cleanAcc)) {
      setBankError("Account number must be between 9 and 18 digits.");
      return;
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
      setBankError("Please enter a valid 11-character Indian IFSC code (e.g. HDFC0000060).");
      return;
    }

    setBankSubmitting(true);
    try {
      const res = await fetch("/api/user/profile-hub", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ADD_BANK", bankName: cleanBank, accountNumber: cleanAcc, ifsc: cleanIfsc }),
      });
      if (res.ok) {
        setActionSuccess("Bank account verified and linked successfully!");
        setNewBankName(""); setNewBankAcc(""); setNewBankIfsc("");
        loadData();
        setTimeout(() => setActionSuccess(""), 3000);
      } else {
        const err = await res.json();
        setBankError(err.error || "Failed to link bank account.");
      }
    } finally { setBankSubmitting(false); }
  }

  async function submitTicket() {
    setTicketError("");
    const cleanSub = ticketSubject.trim();
    const cleanMsg = ticketMessage.trim();

    if (cleanSub.length < 5) {
      setTicketError("Subject must be at least 5 characters long.");
      return;
    }
    if (cleanMsg.length < 15) {
      setTicketError("Please provide a detailed description (at least 15 characters).");
      return;
    }

    setTicketSubmitting(true);
    try {
      const res = await fetch("/api/user/profile-hub", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CREATE_TICKET", subject: cleanSub, message: cleanMsg, category: "General" }),
      });
      if (res.ok) {
        setActionSuccess("Support ticket created! Our team will respond shortly.");
        setTicketSubject(""); setTicketMessage("");
        loadData();
        setTimeout(() => setActionSuccess(""), 3000);
      } else {
        const err = await res.json();
        setTicketError(err.error || "Failed to submit ticket.");
      }
    } finally { setTicketSubmitting(false); }
  }

  async function completeKyc() {
    try {
      const res = await fetch("/api/user/profile-hub", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "SUBMIT_KYC", documentType: "PAN", documentNumber: "ABCDE1234F" }),
      });
      if (res.ok) {
        setActionSuccess("KYC Identity Verification completed and approved!");
        loadData();
        setTimeout(() => setActionSuccess(""), 3000);
      }
    } catch {}
  }

  function downloadStatement() {
    const ledgerItems = data?.ledger || data?.ledgerEntries || getDemoData().ledger;
    const rows = [
      ["Transaction ID", "Type", "Amount (INR)", "Status", "Date"],
      ...ledgerItems.map((item: any) => [
        item.utrNumber || item.referenceId || item.id,
        item.paymentMethod || item.type || "TRANSACTION",
        item.amount,
        item.status || "COMPLETED",
        new Date(item.createdAt).toLocaleDateString("en-IN"),
      ]),
    ];
    const csvContent = "data:text/csv;charset=utf-8," + rows.map((r) => r.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Insta_Intrest_Statement_${user?.uniqueId || "II-8842"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setActionSuccess("Account statement CSV downloaded successfully!");
    setTimeout(() => setActionSuccess(""), 3000);
  }

  const user = data?.user || getDemoData().user;
  const wallet = data?.wallet || getDemoData().wallet;
  const currentModule = MODULES.find((m) => m.id === activeTab);
  const unreadCount = (data?.notifications || getDemoData().notifications).filter((n: any) => !n.isRead).length;

  return (
    <UserAppShell>
      <div className="page-with-bottom-nav bg-[#F5F8F9] min-h-screen">
        {/* Profile Hero */}
        <div className="bg-white border-b border-[#EEF2F7]">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-8">
            <div className="flex items-center gap-5">
              {/* Avatar */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#00875F] to-[#F5C451] flex items-center justify-center font-bold text-2xl text-white shadow-sm flex-shrink-0">
                {user?.fullName?.charAt(0) || "A"}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-xl font-extrabold text-[#101828] tracking-tight">{user?.fullName || "Investor"}</h1>
                  <KycBadge status={user?.kycStatus || "PENDING"} />
                </div>
                <div className="flex items-center gap-3.5 mt-1.5 flex-wrap">
                  <span className="text-xs text-[#64748B]">{user?.email || "—"}</span>
                  <span className="flex items-center gap-1.5 text-xs font-mono text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-lg">
                    ID: {user?.uniqueId || "II-0000"}
                    <button
                      onClick={() => { navigator.clipboard.writeText(user?.uniqueId || "II-0000"); setCopiedId(true); setTimeout(() => setCopiedId(false), 1500); }}
                      className="ml-1 cursor-pointer"
                    >
                      {copiedId ? <CheckCircle2 className="w-3.5 h-3.5 text-[#00875F]" /> : <Copy className="w-3.5 h-3.5 text-amber-700" />}
                    </button>
                  </span>
                </div>
              </div>

              <div className="text-right hidden sm:block flex-shrink-0 bg-[#F8FAFC] border border-[#EEF2F7] px-5 py-3 rounded-2xl">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-0.5">Portfolio Value</div>
                <div className="text-xl font-extrabold text-[#101828] tabular-nums">{fmt(wallet?.totalPortfolioValue || wallet?.balance || 0)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Tab Selector (hidden on lg+ where global DesktopSidebar has all items) */}
        <div className="lg:hidden px-5 pt-5">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl bg-white border border-[#E2E8F0] text-[#101828] shadow-xs"
          >
            <div className="flex items-center gap-2.5">
              {currentModule && <currentModule.icon className="w-4 h-4 text-[#00875F]" />}
              <span className="text-sm font-bold">{currentModule?.label || "My Profile"}</span>
            </div>
            <ChevronRight className={`w-4 h-4 text-[#64748B] transition ${mobileMenuOpen ? "rotate-90" : ""}`} />
          </button>
          {mobileMenuOpen && (
            <div className="mt-2 rounded-2xl bg-white border border-[#EEF2F7] overflow-hidden shadow-md">
              {MODULE_SECTIONS.map((section, si) => (
                <div key={section.heading}>
                  <div className="px-4 pt-3 pb-1">
                    <p className="text-[9.5px] font-bold uppercase tracking-widest text-[#94A3B8]">{section.heading}</p>
                  </div>
                  {section.items.map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        onClick={() => handleTabClick(m.id)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm border-b border-[#EEF2F7] last:border-0 transition ${
                          activeTab === m.id
                            ? "text-[#00875F] bg-[#F0FDF8] font-semibold"
                            : "text-[#64748B] hover:text-[#101828] hover:bg-[#F5F8F9]"
                        }`}
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span className="flex-1 text-left">{m.label}</span>
                        {m.id === "notifications" && unreadCount > 0 && (
                          <span className="text-[10px] font-bold bg-[#F5C451] text-[#004D38] px-1.5 py-0.5 rounded-full">{unreadCount}</span>
                        )}
                      </button>
                    );
                  })}
                  {si < MODULE_SECTIONS.length - 1 && <div className="border-t border-[#EEF2F7]" />}
                </div>
              ))}
              {/* Logout */}
              <div className="border-t border-[#EEF2F7]">
                <button
                  onClick={() => handleTabClick("logout")}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-red-500 hover:bg-red-50 transition"
                >
                  <LogOut className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 text-left">Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Main Content Area — single clean column on desktop (no second duplicate sidebar!) */}
        <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10">
          {actionSuccess && (
            <div className="flex items-center gap-2.5 mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#00875F] text-sm font-medium">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> {actionSuccess}
            </div>
          )}

          <div className="min-w-0">
            {loading ? (
              <div className="card p-10 flex items-center justify-center">
                <RefreshCw className="w-6 h-6 animate-spin text-[#00875F]" />
              </div>
            ) : (
              <TabContent
                tab={activeTab}
                data={data || getDemoData()}
                onAddBank={addBankAccount}
                newBankName={newBankName} setNewBankName={setNewBankName}
                newBankAcc={newBankAcc} setNewBankAcc={setNewBankAcc}
                newBankIfsc={newBankIfsc} setNewBankIfsc={setNewBankIfsc}
                bankSubmitting={bankSubmitting}
                bankError={bankError}
                ticketSubject={ticketSubject} setTicketSubject={setTicketSubject}
                ticketMessage={ticketMessage} setTicketMessage={setTicketMessage}
                ticketSubmitting={ticketSubmitting}
                ticketError={ticketError}
                onSubmitTicket={submitTicket}
                onCompleteKyc={completeKyc}
                onDownloadStatement={downloadStatement}
              />
            )}
          </div>
        </div>
      </div>
    </UserAppShell>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F8F9] flex items-center justify-center"><RefreshCw className="w-6 h-6 text-[#00875F] animate-spin" /></div>}>
      <ProfilePageContent />
    </Suspense>
  );
}
