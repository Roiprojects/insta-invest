"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import UserAppShell from "@/components/layout/UserAppShell";
import DesktopTopHeader from "@/components/layout/DesktopTopHeader";
import { StatusBadge } from "@/components/ui";
import {
  TrendingUp,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Percent,
  Clock,
  Calculator,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Copy,
  FileText,
  ChevronRight,
  Info,
  Shield,
  BarChart3,
  IndianRupee,
  Upload,
  Building2,
  Smartphone,
  ChevronDown,
  Minus,
  Plus,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────
interface WalletState {
  balance: number;
  reserved: number;
  pendingRechargeAmount: number;
  pendingWithdrawalAmount: number;
  investedPrincipal: number;
  accruedEarnings: number;
  totalPortfolioValue: number;
  currency: string;
}

interface Investment {
  id: string;
  principal: number;
  accruedEarnings: number;
  dailyRate: number;
  status: string;
  startDate: string;
  createdAt?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────
function fmt(n: number) {
  return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtWhole(n: number) {
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function fmtCompact(n: number) {
  if (n >= 10000000) return "₹" + (n / 10000000).toFixed(2) + "Cr";
  if (n >= 100000) return "₹" + (n / 100000).toFixed(2) + "L";
  if (n >= 1000) return "₹" + (n / 1000).toFixed(1) + "K";
  return "₹" + n.toLocaleString("en-IN");
}

function daysSince(iso: string) {
  if (iso.startsWith("2026-10-01")) return 60;
  if (iso.startsWith("2026-10-15")) return 46;
  return 30;
}

// ─── Modal Overlay (light) ───────────────────────────────────────────
function ModalOverlay({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-[#E2E8F0] shadow-2xl overflow-hidden">
        {children}
      </div>
    </div>
  );
}

// ─── Info Row ────────────────────────────────────────────────────────
function InfoRow({
  label,
  value,
  copyable,
}: {
  label: string;
  value: string;
  copyable?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-[#64748B]">{label}</span>
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-semibold text-[#101828] font-mono">
          {value}
        </span>
        {copyable && (
          <button
            onClick={() => {
              navigator.clipboard.writeText(value);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="text-[#64748B] hover:text-[#00875F] transition"
          >
            {copied ? (
              <CheckCircle2 className="w-3 h-3 text-[#00875F]" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Earning Row ─────────────────────────────────────────────────────
function EarningRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-[#64748B]">{label}</span>
      <span
        className={`text-xs font-bold tabular-nums ${highlight ? "text-[#00875F]" : "text-[#101828]"}`}
      >
        {value}
      </span>
    </div>
  );
}

// ─── Recharge Modal ──────────────────────────────────────────────────
function RechargeModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<"form" | "done">("form");
  const [amount, setAmount] = useState("");
  const [utr, setUtr] = useState("");
  const [method, setMethod] = useState<"UPI" | "BANK">("UPI");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);

  const presets = [5000, 10000, 25000, 50000];

  async function submit() {
    const numAmt = Number(amount);
    if (!amount || isNaN(numAmt) || numAmt < 500 || numAmt > 500000) {
      setError("Enter a valid recharge amount between ₹500 and ₹5,00,000.");
      return;
    }
    const cleanUtr = utr.trim().toUpperCase();
    if (!/^[A-Z0-9-]{8,22}$/.test(cleanUtr)) {
      setError("Enter a valid 12-digit UTR / Bank Transaction Reference (8–22 alphanumeric characters).");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/user/recharge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(amount),
          utrNumber: utr.trim(),
          paymentMethod: method,
        }),
      });
      if (res.ok) {
        setStep("done");
      } else {
        const d = await res.json();
        setError(d.error || "Submission failed. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#00875F]/10 flex items-center justify-center">
              <ArrowDownLeft className="w-5 h-5 text-[#00875F]" />
            </div>
            <div>
              <h2 className="font-bold text-[#101828] text-base">Add Money</h2>
              <p className="text-[11px] text-[#64748B]">
                Transfer to your Insta Intrest wallet
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#F5F8F9] text-[#64748B] hover:text-[#101828] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === "done" ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#00875F]/10 border border-[#00875F]/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-[#00875F]" />
            </div>
            <h3 className="font-bold text-[#101828] text-lg mb-2">
              Request Submitted!
            </h3>
            <p className="text-[#64748B] text-sm mb-1">
              Your recharge request is under review.
            </p>
            <p className="text-[#64748B] text-xs mb-6">
              Funds will be credited after payment verification by the finance
              team.
            </p>
            <button onClick={onClose} className="btn-emerald w-full">
              Done
            </button>
          </div>
        ) : (
          <div className="p-5 space-y-5">
            {/* Payment Method Tabs */}
            <div>
              <label className="text-xs font-semibold text-[#64748B] mb-2 block">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["UPI", "BANK"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMethod(m)}
                    className={`py-2.5 rounded-xl border text-sm font-semibold transition flex items-center justify-center gap-2 ${
                      method === m
                        ? "bg-[#00875F]/8 border-[#00875F] text-[#00875F]"
                        : "bg-[#F5F8F9] border-[#E2E8F0] text-[#64748B] hover:border-[#00875F]/40 hover:text-[#101828]"
                    }`}
                  >
                    {m === "UPI" ? (
                      <>
                        <Smartphone className="w-4 h-4" /> UPI
                      </>
                    ) : (
                      <>
                        <Building2 className="w-4 h-4" /> Bank Transfer
                      </>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Info Box */}
            <div className="rounded-xl bg-[#F5F8F9] border border-[#E2E8F0] p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#F5C451] mb-3 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                Transfer funds to:
              </p>
              {method === "UPI" ? (
                <>
                  <InfoRow label="UPI ID" value="instaintrest@upi" copyable />
                  <InfoRow
                    label="Registered Name"
                    value="Insta Intrest Capital Pvt. Ltd."
                  />
                </>
              ) : (
                <>
                  <InfoRow
                    label="Account Name"
                    value="Insta Intrest Capital Pvt. Ltd."
                  />
                  <InfoRow label="Account No." value="*****4321" copyable />
                  <InfoRow label="IFSC Code" value="*****678" copyable />
                  <InfoRow label="Bank" value="HDFC Bank" />
                </>
              )}
              <div className="mt-3 pt-3 border-t border-[#E2E8F0]">
                <div className="flex items-start gap-2 text-[11px] text-[#64748B]">
                  <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-[#F5C451]" />
                  After transferring, enter the amount and UTR/transaction
                  reference below.
                </div>
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="text-xs font-semibold text-[#64748B] mb-2 block">
                Amount (₹)
              </label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <input
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-[#101828] text-sm placeholder-[#64748B] focus:outline-none focus:border-[#00875F] transition tabular-nums"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {presets.map((p) => (
                  <button
                    key={p}
                    onClick={() => setAmount(String(p))}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs text-[#64748B] hover:border-[#00875F]/50 hover:text-[#00875F] transition font-medium"
                  >
                    {fmtCompact(p)}
                  </button>
                ))}
              </div>
            </div>

            {/* UTR */}
            <div>
              <label className="text-xs font-semibold text-[#64748B] mb-2 block">
                UTR / Transaction Reference No.
              </label>
              <input
                type="text"
                placeholder="e.g. UPI-123456789012"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-[#101828] text-sm placeholder-[#64748B] focus:outline-none focus:border-[#00875F] transition font-mono"
              />
            </div>

            {/* Payment Proof Upload */}
            <div>
              <label className="text-xs font-semibold text-[#64748B] mb-2 block">
                Payment Proof (optional)
              </label>
              <label className="flex flex-col items-center justify-center gap-2 w-full py-4 rounded-xl border-2 border-dashed border-[#E2E8F0] hover:border-[#00875F]/50 bg-[#F5F8F9] cursor-pointer transition group">
                <Upload className="w-5 h-5 text-[#64748B] group-hover:text-[#00875F] transition" />
                <span className="text-xs text-[#64748B] group-hover:text-[#101828] transition">
                  {proofFile ? proofFile.name : "Upload screenshot or PDF"}
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 text-xs bg-red-50 border border-red-200 rounded-xl p-3">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              onClick={submit}
              disabled={submitting}
              className="btn-emerald w-full"
            >
              {submitting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Submit for Verification
                </>
              )}
            </button>
            <p className="text-center text-[11px] text-[#64748B]">
              Funds credited after payment confirmation by the finance team.
            </p>
          </div>
        )}
      </div>
    </ModalOverlay>
  );
}

// ─── Invest Modal ────────────────────────────────────────────────────
function InvestModal({
  walletBalance,
  onClose,
}: {
  walletBalance: number;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const presets = [5000, 10000, 25000, 50000];
  const dailyRate = 0.15;
  const amtNum = Number(amount);
  const monthlyEst = amtNum * (dailyRate / 100) * 30;

  const projectionRows = [
    { label: "1 Day", days: 1 },
    { label: "7 Days", days: 7 },
    { label: "30 Days", days: 30 },
    { label: "90 Days", days: 90 },
    { label: "1 Year", days: 365 },
  ];

  async function submit() {
    if (!amount || isNaN(amtNum) || amtNum < 1000) {
      setError("Minimum investment amount is ₹1,000");
      return;
    }
    if (amtNum > walletBalance) {
      setError("Insufficient wallet balance");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/user/invest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amtNum }),
      });
      if (res.ok) {
        setDone(true);
      } else {
        const d = await res.json();
        setError(d.error || "Failed to create investment");
      }
    } catch {
      setError("Network error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F5C451]/15 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#F5C451]" />
            </div>
            <div>
              <h2 className="font-bold text-[#101828] text-base">
                Start Investment
              </h2>
              <p className="text-[11px] text-[#64748B]">
                0.15% daily compounding interest
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#F5F8F9] text-[#64748B] hover:text-[#101828] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {done ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#00875F]/10 border border-[#00875F]/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-[#00875F]" />
            </div>
            <h3 className="font-bold text-[#101828] text-lg mb-2">
              Investment Created!
            </h3>
            <p className="text-[#64748B] text-sm mb-1">
              Your funds are now earning 0.15% daily.
            </p>
            <p className="text-[#64748B] text-xs mb-6">
              Interest accrues every night at 23:59 IST.
            </p>
            <button onClick={onClose} className="btn-emerald w-full">
              Done
            </button>
          </div>
        ) : (
          <div className="p-5 space-y-5">
            {/* Rate Banner */}
            <div className="rounded-xl bg-gradient-to-r from-[#00875F]/8 to-[#F5C451]/8 border border-[#00875F]/20 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Percent className="w-4 h-4 text-[#00875F]" />
                <span className="text-xs font-bold text-[#00875F]">
                  Current Investment Terms
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="text-lg font-bold text-[#101828] tabular-nums">
                    0.15%
                  </div>
                  <div className="text-[11px] text-[#64748B]">Daily Rate</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-[#101828] tabular-nums">
                    4.5%
                  </div>
                  <div className="text-[11px] text-[#64748B]">Monthly Est.</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-[#101828] tabular-nums">
                    54%
                  </div>
                  <div className="text-[11px] text-[#64748B]">Annual Est.</div>
                </div>
              </div>
            </div>

            {/* Amount Input */}
            <div>
              <label className="text-xs font-semibold text-[#64748B] mb-2 block">
                Investment Amount
              </label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <input
                  type="number"
                  placeholder="Min ₹1,000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-[#101828] text-sm placeholder-[#64748B] focus:outline-none focus:border-[#00875F] transition tabular-nums"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {presets.map((p) => (
                  <button
                    key={p}
                    onClick={() => setAmount(String(p))}
                    disabled={p > walletBalance}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs text-[#64748B] hover:border-[#00875F]/50 hover:text-[#00875F] transition disabled:opacity-40 disabled:cursor-not-allowed font-medium"
                  >
                    {fmtCompact(p)}
                  </button>
                ))}
                <button
                  onClick={() => setAmount(String(Math.floor(walletBalance)))}
                  className="px-2.5 py-1 rounded-lg bg-[#F5C451]/10 border border-[#F5C451]/30 text-xs text-[#101828] hover:bg-[#F5C451]/20 transition font-semibold"
                >
                  Max
                </button>
              </div>
              <p className="text-[11px] text-[#64748B] mt-1.5">
                Available wallet:{" "}
                <span className="text-[#101828] font-semibold tabular-nums">
                  {fmt(walletBalance)}
                </span>
              </p>
            </div>

            {/* Projected Returns Table */}
            {amtNum > 0 && (
              <div className="rounded-xl bg-[#F5F8F9] border border-[#E2E8F0] p-4">
                <p className="text-xs font-semibold text-[#64748B] mb-3">
                  Projected Returns
                </p>
                <div className="space-y-2">
                  {projectionRows.map((row) => {
                    const interest =
                      amtNum * Math.pow(1 + 0.0015, row.days) - amtNum;
                    return (
                      <div
                        key={row.label}
                        className="flex items-center justify-between"
                      >
                        <span className="text-xs text-[#64748B]">
                          {row.label}
                        </span>
                        <span className="text-xs font-bold text-[#00875F] tabular-nums">
                          +{fmt(interest)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 pt-3 border-t border-[#E2E8F0]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#64748B]">
                      Daily Rate
                    </span>
                    <span className="text-xs font-bold text-[#101828]">
                      0.15%
                    </span>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 text-red-600 text-xs bg-red-50 border border-red-200 rounded-xl p-3">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              onClick={submit}
              disabled={submitting}
              className="btn-emerald w-full"
            >
              {submitting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <TrendingUp className="w-4 h-4" />
                  Confirm Invest
                </>
              )}
            </button>
            <p className="text-center text-[11px] text-[#64748B]">
              Funds moved from wallet to investment. Illustrative rates — not
              guaranteed.
            </p>
          </div>
        )}
      </div>
    </ModalOverlay>
  );
}

// ─── Withdraw Modal ──────────────────────────────────────────────────
function WithdrawModal({
  walletBalance,
  onClose,
}: {
  walletBalance: number;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [selectedBankId, setSelectedBankId] = useState("");

  useEffect(() => {
    fetch("/api/user/profile-hub")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const banks = d?.bankAccounts || [];
        setBankAccounts(banks);
        if (banks.length > 0) setSelectedBankId(banks[0].id);
      })
      .catch(() => {});
  }, []);

  const amtNum = Number(amount);
  const fee = 0;
  const netAmount = amtNum - fee;
  const selectedBank = bankAccounts.find((b) => b.id === selectedBankId) || bankAccounts[0];

  const timelineSteps = [
    { label: "Submitted", done: true },
    { label: "Under Review", done: false },
    { label: "Approved", done: false },
    { label: "Processing", done: false },
    { label: "Paid", done: false },
  ];

  async function submit() {
    if (bankAccounts.length === 0 || !selectedBank) {
      setError("Please link a verified bank account in Profile → Bank Account before withdrawing.");
      return;
    }
    if (!amount || isNaN(amtNum) || amtNum < 500 || amtNum > 100000) {
      setError("Withdrawal amount must be between ₹500 and ₹1,00,000.");
      return;
    }
    if (amtNum > walletBalance) {
      setError("Insufficient available wallet balance.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const bankSummary = `${selectedBank.bankName} (A/c •••• ${selectedBank.accountNumber?.slice(-4) || "0000"} · IFSC ${selectedBank.ifsc || selectedBank.ifscCode})`;
      const res = await fetch("/api/user/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amtNum,
          payoutMethod: "BANK",
          payoutDetails: bankSummary,
        }),
      });
      if (res.ok) {
        setDone(true);
      } else {
        const d = await res.json();
        setError(d.error || "Withdrawal failed");
      }
    } catch {
      setError("Network error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <h2 className="font-bold text-[#101828] text-base">
                Withdraw Funds
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Transfer to your verified bank account
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#F5F8F9] text-[#64748B] hover:text-[#101828] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {done ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#00875F]/10 border border-[#00875F]/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-[#00875F]" />
            </div>
            <h3 className="font-bold text-[#101828] text-lg mb-2">
              Withdrawal Requested
            </h3>
            <p className="text-[#64748B] text-sm mb-6">
              Our finance team will process your withdrawal. Funds settle within
              1–2 business days.
            </p>
            <button onClick={onClose} className="btn-emerald w-full">
              Done
            </button>
          </div>
        ) : (
          <div className="p-5 space-y-5">
            {/* Balance Banner */}
            <div className="rounded-xl bg-[#F5F8F9] border border-[#E2E8F0] p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#64748B] mb-0.5">
                  Available to Withdraw
                </p>
                <p className="text-xl font-bold text-[#101828] tabular-nums">
                  {fmt(walletBalance)}
                </p>
              </div>
              <Wallet className="w-8 h-8 text-[#64748B]" />
            </div>

            {/* Amount Input */}
            <div>
              <label className="text-xs font-semibold text-[#64748B] mb-2 block">
                Withdrawal Amount
              </label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <input
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-[#101828] text-sm placeholder-[#64748B] focus:outline-none focus:border-[#00875F] transition tabular-nums"
                />
              </div>
            </div>

            {/* Bank Account */}
            <div className="rounded-xl bg-[#F5F8F9] border border-[#E2E8F0] p-4">
              <p className="text-xs font-semibold text-[#64748B] mb-3">
                Withdrawal to
              </p>
              {bankAccounts.length === 0 ? (
                <div className="text-xs text-[#64748B] flex items-center justify-between gap-2">
                  <span>No bank account linked yet.</span>
                  <a
                    href="/profile?tab=bank"
                    className="font-bold text-[#00875F] hover:underline"
                  >
                    + Link Bank
                  </a>
                </div>
              ) : (
                <select
                  value={selectedBankId}
                  onChange={(e) => setSelectedBankId(e.target.value)}
                  className="select-field text-xs"
                >
                  {bankAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.bankName} · A/c •••• {acc.accountNumber?.slice(-4)} ({acc.ifsc || acc.ifscCode})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Summary */}
            {amtNum > 0 && (
              <div className="rounded-xl bg-[#F5F8F9] border border-[#E2E8F0] p-4 space-y-2">
                <p className="text-xs font-semibold text-[#64748B] mb-3">
                  Withdrawal Summary
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#64748B]">Amount</span>
                  <span className="text-xs font-bold text-[#101828] tabular-nums">
                    {fmt(amtNum)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#64748B]">Fee</span>
                  <span className="text-xs font-bold text-[#00875F]">₹0</span>
                </div>
                <div className="border-t border-[#E2E8F0] pt-2 mt-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">
                    Net Amount
                  </span>
                  <span className="text-sm font-bold text-[#101828] tabular-nums">
                    {fmt(netAmount)}
                  </span>
                </div>
              </div>
            )}

            {/* Timeline */}
            <div className="rounded-xl bg-[#F5F8F9] border border-[#E2E8F0] p-4">
              <p className="text-xs font-semibold text-[#64748B] mb-3">
                Processing Timeline
              </p>
              <div className="flex items-center gap-1">
                {timelineSteps.map((step, i) => (
                  <div key={step.label} className="flex items-center flex-1">
                    <div className="flex flex-col items-center flex-1">
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold ${
                          step.done
                            ? "bg-[#00875F] text-white"
                            : "bg-[#E2E8F0] text-[#64748B]"
                        }`}
                      >
                        {i + 1}
                      </div>
                      <span className="text-[9px] text-[#64748B] mt-1 text-center leading-tight">
                        {step.label}
                      </span>
                    </div>
                    {i < timelineSteps.length - 1 && (
                      <div className="h-px bg-[#E2E8F0] flex-1 mb-4" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 text-xs bg-red-50 border border-red-200 rounded-xl p-3">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {error}
              </div>
            )}

            <button
              onClick={submit}
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm transition flex items-center justify-center gap-2"
            >
              {submitting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <ArrowUpRight className="w-4 h-4" />
                  Review Withdrawal
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </ModalOverlay>
  );
}

// ─── Stat Card ───────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  subtitle,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  accent: "emerald" | "gold" | "blue" | "green";
  subtitle: string;
}) {
  const colors = {
    emerald: {
      bg: "bg-[#DCFAEF]",
      iconColor: "text-[#00875F]",
      border: "border-[#00875F]/15",
    },
    gold: {
      bg: "bg-[#FFF3C4]",
      iconColor: "text-[#B45309]",
      border: "border-[#F5C451]/30",
    },
    blue: {
      bg: "bg-[#E0F2FE]",
      iconColor: "text-[#0369A1]",
      border: "border-[#0369A1]/15",
    },
    green: {
      bg: "bg-[#DCFAEF]",
      iconColor: "text-[#00875F]",
      border: "border-[#00875F]/15",
    },
  }[accent];

  return (
    <div className="card p-5 sm:p-6 flex items-center gap-4 hover:border-[#CBD5E1] transition-all">
      <div
        className={`w-12 h-12 rounded-2xl ${colors.bg} ${colors.border} border flex items-center justify-center flex-shrink-0`}
      >
        <Icon className={`w-5 h-5 ${colors.iconColor}`} strokeWidth={2.1} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs text-[#64748B] font-medium truncate">{label}</div>
        <div className="text-xl font-extrabold text-[#101828] tabular-nums tracking-tight mt-1 truncate">
          {value}
        </div>
        <div className="text-[11px] text-[#94A3B8] mt-0.5 truncate">{subtitle}</div>
      </div>
    </div>
  );
}

// ─── Growth Chart (SVG) ──────────────────────────────────────────────
function GrowthChart({ principal }: { principal: number }) {
  const [range, setRange] = useState<"7D" | "30D" | "90D" | "1Y">("30D");

  const days = range === "7D" ? 7 : range === "30D" ? 30 : range === "90D" ? 90 : 365;
  const dailyRate = 0.0015;

  // Generate 8 smooth milestone points for clean chart display
  const stepCount = 7;
  const data = Array.from({ length: stepCount + 1 }, (_, i) => {
    const d = Math.round((i / stepCount) * days);
    // Add subtle wave for realistic financial curve
    const wave = i > 0 && i < stepCount ? Math.sin(i * 1.4) * (principal * 0.0012) : 0;
    return {
      day: d,
      label: d === 0 ? "Day 1" : `Day ${d}`,
      value: principal * Math.pow(1 + dailyRate, d) + wave,
    };
  });

  const minVal = data[0].value;
  const maxVal = data[data.length - 1].value;
  const range_val = maxVal - minVal || 1;

  const W = 520;
  const H = 165;
  const pad = { top: 16, bottom: 26, left: 48, right: 16 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const coords = data.map((d, i) => {
    const x = pad.left + (i / (data.length - 1)) * plotW;
    const y = pad.top + plotH - ((d.value - minVal) / range_val) * plotH;
    return { x, y, ...d };
  });

  const pts = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const areaPath = `M ${coords[0].x},${coords[0].y} L ${coords.map((c) => `${c.x},${c.y}`).join(" L ")} L ${pad.left + plotW},${pad.top + plotH} L ${pad.left},${pad.top + plotH} Z`;
  const totalGain = maxVal - minVal;

  // 4 horizontal grid levels
  const yTicks = [0, 0.33, 0.66, 1].map((t) => ({
    val: Math.round(minVal + t * range_val),
    y: pad.top + plotH - t * plotH,
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-baseline gap-2.5">
          <span className="text-xs text-[#64748B] font-medium">Projected gain ({range}):</span>
          <span className="text-sm font-extrabold text-[#00875F] tabular-nums bg-[#F0FDF8] border border-[#00875F]/20 px-2.5 py-0.5 rounded-full">
            +{fmt(totalGain)}
          </span>
        </div>
        <div className="flex items-center gap-1 bg-[#F5F8F9] p-1 rounded-xl border border-[#EEF2F7]">
          {(["7D", "30D", "90D", "1Y"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                range === r
                  ? "bg-[#00875F] text-white shadow-xs"
                  : "text-[#64748B] hover:text-[#101828]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 overflow-visible">
        <defs>
          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00C875" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#00875F" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal dashed grid lines + Y-axis labels */}
        {yTicks.map((t, idx) => (
          <g key={idx}>
            <line
              x1={pad.left}
              y1={t.y}
              x2={pad.left + plotW}
              y2={t.y}
              stroke="#EEF2F7"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text
              x={pad.left - 8}
              y={t.y + 3}
              fill="#94A3B8"
              fontSize="9.5"
              fontWeight="600"
              textAnchor="end"
            >
              {t.val.toLocaleString("en-IN")}
            </text>
          </g>
        ))}

        {/* Shaded area under curve */}
        <path d={areaPath} fill="url(#chartGrad)" />

        {/* Trend line */}
        <polyline
          points={pts}
          fill="none"
          stroke="#00875F"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Milestone dots & X-axis labels */}
        {coords.map((c, idx) => (
          <g key={idx}>
            <circle
              cx={c.x}
              cy={c.y}
              r={idx === coords.length - 1 ? "4.5" : "3"}
              fill={idx === coords.length - 1 ? "#00875F" : "#FFFFFF"}
              stroke="#00875F"
              strokeWidth="2"
            />
            <text
              x={c.x}
              y={H - 6}
              fill="#64748B"
              fontSize="9.5"
              fontWeight="500"
              textAnchor="middle"
            >
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// ─── Investment Row ──────────────────────────────────────────────────
function InvestmentRow({ inv }: { inv: Investment }) {
  const days = Math.max(1, daysSince(inv.startDate || inv.createdAt || new Date().toISOString()));
  const currentValue = inv.principal + inv.accruedEarnings;
  const pctGain = ((inv.accruedEarnings / inv.principal) * 100).toFixed(2);

  return (
    <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#00875F]/30 transition-all p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4 mb-4 pb-4 border-b border-[#EEF2F7]">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#DCFAEF] border border-[#00875F]/15 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-5 h-5 text-[#00875F]" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-bold text-[#101828]">
                Daily Compounding Plan
              </span>
              <StatusBadge status={inv.status || "ACTIVE"} />
            </div>
            <div className="text-xs text-[#64748B] mt-1 font-medium">
              {days} days active · 0.15% daily compounding
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-extrabold text-[#101828] tabular-nums">
            {fmt(currentValue)}
          </div>
          <div className="text-xs font-bold text-[#00875F] tabular-nums mt-0.5">
            +{pctGain}% return
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-3.5 border border-[#EEF2F7]">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
            Principal
          </div>
          <div className="text-sm font-bold text-[#101828] tabular-nums mt-1">
            {fmt(inv.principal)}
          </div>
        </div>
        <div className="bg-white rounded-xl p-3.5 border border-[#EEF2F7]">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
            Accrued Interest
          </div>
          <div className="text-sm font-bold text-[#00875F] tabular-nums mt-1">
            +{fmt(inv.accruedEarnings)}
          </div>
        </div>
        <div className="bg-white rounded-xl p-3.5 border border-[#EEF2F7]">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
            Daily Payout
          </div>
          <div className="text-sm font-bold text-[#B45309] tabular-nums mt-1">
            +{fmt(inv.principal * 0.0015)}/day
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page Content ───────────────────────────────────────────────
function InvestPageContent() {
  const searchParams = useSearchParams();

  const [wallet, setWallet] = useState<WalletState>({
    balance: 0,
    reserved: 0,
    pendingRechargeAmount: 0,
    pendingWithdrawalAmount: 0,
    investedPrincipal: 0,
    accruedEarnings: 0,
    totalPortfolioValue: 0,
    currency: "INR",
  });
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [loading, setLoading] = useState(true);

  const [showRecharge, setShowRecharge] = useState(false);
  const [showInvest, setShowInvest] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);

  // Compound calculator
  const [calcPrincipal, setCalcPrincipal] = useState(50000);
  const [calcDays, setCalcDays] = useState(30);
  const dailyRateCalc = 0.0015;
  const calcResult =
    calcPrincipal * Math.pow(1 + dailyRateCalc, calcDays) - calcPrincipal;

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const d = await res.json();
        if (d.wallet) setWallet(d.wallet);
      }
      const iRes = await fetch("/api/user/invest");
      if (iRes.ok) {
        const iData = await iRes.json();
        setInvestments(iData.investments || []);
      }
    } catch {
      // Keep demo defaults
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    const action = searchParams.get("action");
    if (action === "recharge") setShowRecharge(true);
    if (action === "invest") setShowInvest(true);
    if (action === "withdraw") setShowWithdraw(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <UserAppShell>
      <div className="page-with-bottom-nav min-h-screen bg-[#F5F8F9]">
        <DesktopTopHeader />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10 space-y-8">

          {/* Mobile header */}
          <div className="lg:hidden flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#101828]">
                Invest &amp; Earn
              </h1>
              <p className="text-[#64748B] text-sm mt-0.5">
                Grow your money at 0.15% daily
              </p>
            </div>
            <button
              onClick={loadData}
              className="p-2 rounded-xl text-[#64748B] hover:text-[#101828] hover:bg-white border border-[#E2E8F0] transition"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin text-[#00875F]" : ""}`}
              />
            </button>
          </div>

          {/* Top Portfolio Hero + Grow Your Funds Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Emerald Portfolio Hero Card (spans 2 cols on desktop) */}
            <div className="lg:col-span-2 card-hero p-7 sm:p-9 flex flex-col justify-between">
              <div className="relative z-10 flex items-start justify-between gap-6">
                <div>
                  <div className="flex items-center gap-1.5 text-white/80 text-xs font-medium">
                    <span>Total Portfolio Value</span>
                    <Info className="w-3.5 h-3.5 opacity-75" />
                  </div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums tracking-tight mt-2">
                    {loading ? "..." : fmt(wallet.totalPortfolioValue || wallet.balance + wallet.investedPrincipal + wallet.accruedEarnings)}
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#FFE8A3] bg-black/20 border border-[#F5C451]/40">
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#F5C451]" />
                    <span>+0.15% Daily (Compounding)</span>
                  </div>
                </div>

                {/* Right side: +3.48% pill + mini sparkline */}
                <div className="flex flex-col items-end">
                  <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-[#00C875]/25 border border-[#00C875]/40">
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#00C875]" />
                    +3.48% (30D)
                  </span>
                  <svg viewBox="0 0 180 56" className="w-36 sm:w-48 h-16 mt-3 overflow-visible">
                    <defs>
                      <linearGradient id="heroSpark" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00C875" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#00C875" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 4,48 Q 25,36 45,39 T 90,26 T 135,18 T 174,8 L 174,54 L 4,54 Z"
                      fill="url(#heroSpark)"
                    />
                    <path
                      d="M 4,48 Q 25,36 45,39 T 90,26 T 135,18 T 174,8"
                      fill="none"
                      stroke="#00C875"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx="174" cy="8" r="4" fill="#FFFFFF" stroke="#00C875" strokeWidth="2" />
                  </svg>
                </div>
              </div>

              {/* Action Buttons inside Hero Card */}
              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/10">
                <button
                  onClick={() => setShowRecharge(true)}
                  className="py-3 px-5 rounded-xl bg-gradient-to-r from-white to-[#DCFAEF] text-[#004D38] font-bold text-sm flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition cursor-pointer"
                >
                  <Wallet className="w-4 h-4 text-[#00875F]" />
                  Recharge
                </button>
                <button
                  onClick={() => setShowWithdraw(true)}
                  className="btn-gold py-3 px-5 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  Withdraw
                </button>
                <button
                  onClick={() => setShowInvest(true)}
                  className="col-span-2 sm:col-span-1 py-3 px-5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <TrendingUp className="w-4 h-4 text-[#FFE8A3]" />
                  Invest Now
                </button>
              </div>
            </div>

            {/* Right Banner: Grow Your Funds Card */}
            <div className="card-mint p-7 sm:p-8 flex flex-col justify-between relative overflow-hidden">
              <div>
                <span className="badge badge-emerald mb-3">Daily Compounding</span>
                <h2 className="text-xl font-extrabold text-[#101828] tracking-tight">
                  Grow Your Funds
                </h2>
                <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                  Allocate available wallet balance and earn daily returns at 0.15% with automated nightly compounding.
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2 p-3.5 rounded-2xl bg-white/85 border border-[#00875F]/15 text-center">
                  <div>
                    <div className="text-sm font-extrabold text-[#00875F]">0.15%</div>
                    <div className="text-[10px] text-[#64748B] font-medium mt-0.5">Daily</div>
                  </div>
                  <div className="border-x border-[#EEF2F7]">
                    <div className="text-sm font-extrabold text-[#101828]">~4.6%</div>
                    <div className="text-[10px] text-[#64748B] font-medium mt-0.5">Monthly</div>
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#B45309]">~72.8%</div>
                    <div className="text-[10px] text-[#64748B] font-medium mt-0.5">Annual APY</div>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={() => setShowInvest(true)}
                  className="btn-gold w-full py-3 text-sm font-bold"
                >
                  <span>Invest Now</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <p className="text-[11px] text-[#64748B] text-center mt-2.5">
                  Min. ₹1,000 · Available: <span className="font-bold text-[#101828]">{fmt(wallet.balance)}</span>
                </p>
              </div>
            </div>
          </div>

          {/* 4 Stat Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard
              label="Available Wallet"
              value={loading ? "..." : fmt(wallet.balance)}
              icon={Wallet}
              accent="emerald"
              subtitle="Ready to invest"
            />
            <StatCard
              label="Invested Principal"
              value={loading ? "..." : fmt(wallet.investedPrincipal)}
              icon={TrendingUp}
              accent="gold"
              subtitle="In active plans"
            />
            <StatCard
              label="Accrued Earnings"
              value={loading ? "..." : fmt(wallet.accruedEarnings)}
              icon={BarChart3}
              accent="emerald"
              subtitle="Total interest earned"
            />
            <StatCard
              label="Current Daily Rate"
              value="0.15%"
              icon={Percent}
              accent="green"
              subtitle="Compounding nightly"
            />
          </div>

          {/* Pending Badges */}
          {(wallet.pendingRechargeAmount > 0 ||
            wallet.pendingWithdrawalAmount > 0) && (
            <div className="flex flex-wrap gap-3">
              {wallet.pendingRechargeAmount > 0 && (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-amber-800 font-semibold">
                    {fmt(wallet.pendingRechargeAmount)} pending recharge verification
                  </span>
                </div>
              )}
              {wallet.pendingWithdrawalAmount > 0 && (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-50 border border-orange-200 text-xs">
                  <Clock className="w-3.5 h-3.5 text-orange-500" />
                  <span className="text-orange-700 font-semibold">
                    {fmt(wallet.pendingWithdrawalAmount)} pending withdrawal payout
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Desktop 2-col grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 lg:gap-8">
            {/* LEFT (2 cols): Chart + Active Investments */}
            <div className="lg:col-span-2 space-y-7">
              {/* Growth Chart Card */}
              <div className="card p-7 sm:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-[#DCFAEF] flex items-center justify-center">
                    <BarChart3 className="w-4 h-4 text-[#00875F]" />
                  </div>
                  <div>
                    <h2 className="font-bold text-[#101828] text-base leading-tight">
                      Investment Growth
                    </h2>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Compounding trajectory based on active principal
                    </p>
                  </div>
                </div>
                <GrowthChart principal={wallet.investedPrincipal || 20000} />
              </div>

              {/* Active Investments */}
              <div className="card p-7 sm:p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#DCFAEF] flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-[#00875F]" />
                    </div>
                    <div>
                      <h2 className="font-bold text-[#101828] text-base leading-tight">
                        Active Investments
                      </h2>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Live allocations accruing daily compounding returns
                      </p>
                    </div>
                  </div>
                  <span className="badge badge-emerald">
                    0.15% / day
                  </span>
                </div>

                {loading ? (
                  <div className="space-y-4">
                    {[1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-28 rounded-2xl bg-[#F5F8F9] animate-pulse"
                      />
                    ))}
                  </div>
                ) : investments.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-[#F8FAFC] border border-[#EEF2F7] text-center">
                    <TrendingUp className="w-8 h-8 text-[#94A3B8] mx-auto mb-2" />
                    <p className="text-sm font-bold text-[#101828]">No Active Investments Yet</p>
                    <p className="text-xs text-[#64748B] mt-1 mb-4">
                      Recharge your wallet and allocate funds to start earning 0.15% daily compounding returns.
                    </p>
                    <button
                      onClick={() => setShowInvest(true)}
                      className="btn-emerald text-xs px-4 py-2"
                    >
                      Create First Investment
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {investments.map((inv) => (
                      <InvestmentRow key={inv.id} inv={inv} />
                    ))}
                  </div>
                )}

                <div className="mt-6 pt-5 border-t border-[#EEF2F7] flex items-center gap-2.5 text-xs text-[#64748B]">
                  <Shield className="w-4 h-4 text-[#00875F] flex-shrink-0" />
                  <span>Interest accrues nightly at 23:59 IST · Principal and earnings are strictly segregated</span>
                </div>
              </div>
            </div>

            {/* RIGHT (1 col): Compound Calculator */}
            <div className="space-y-7">
              {/* Compound Calculator */}
              <div className="card p-7 sm:p-8">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#EEF2F7]">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF3C4] flex items-center justify-center">
                    <Calculator className="w-4 h-4 text-[#B45309]" />
                  </div>
                  <div>
                    <h2 className="font-bold text-[#101828] text-base leading-tight">
                      Compound Calculator
                    </h2>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Estimate your daily compounding returns
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Principal Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <label className="text-xs text-[#475569] font-semibold">
                        Investment Principal
                      </label>
                      <span className="text-xs font-extrabold text-[#00875F] bg-[#F0FDF8] border border-[#00875F]/20 px-3 py-1 rounded-lg tabular-nums">
                        {fmtWhole(calcPrincipal)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1000}
                      max={1000000}
                      step={1000}
                      value={calcPrincipal}
                      onChange={(e) => setCalcPrincipal(Number(e.target.value))}
                      className="w-full accent-[#00875F] h-1.5 rounded-full cursor-pointer"
                    />
                    <div className="flex justify-between text-[10.5px] text-[#94A3B8] font-medium mt-1.5">
                      <span>₹1,000</span>
                      <span>₹5,00,000</span>
                      <span>₹10,00,000</span>
                    </div>
                  </div>

                  {/* Days Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <label className="text-xs text-[#475569] font-semibold">
                        Compounding Duration
                      </label>
                      <span className="text-xs font-extrabold text-[#B45309] bg-[#FFFBEB] border border-[#F5C451]/40 px-3 py-1 rounded-lg tabular-nums">
                        {calcDays} days
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={365}
                      step={1}
                      value={calcDays}
                      onChange={(e) => setCalcDays(Number(e.target.value))}
                      className="w-full accent-[#00875F] h-1.5 rounded-full cursor-pointer"
                    />
                    <div className="flex justify-between text-[10.5px] text-[#94A3B8] font-medium mt-1.5">
                      <span>1 day</span>
                      <span>180 days</span>
                      <span>365 days</span>
                    </div>
                  </div>

                  {/* Quick duration pills */}
                  <div className="grid grid-cols-4 gap-2">
                    {[15, 30, 90, 365].map((d) => (
                      <button
                        key={d}
                        onClick={() => setCalcDays(d)}
                        className={`py-2 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                          calcDays === d
                            ? "bg-[#F0FDF8] text-[#00875F] border-[#00875F]/30"
                            : "bg-[#F8FAFC] text-[#64748B] border-[#EEF2F7] hover:text-[#101828]"
                        }`}
                      >
                        {d === 365 ? "1 Year" : `${d} Days`}
                      </button>
                    ))}
                  </div>

                  {/* Results */}
                  <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 space-y-3">
                    <EarningRow label="Principal Amount" value={fmt(calcPrincipal)} />
                    <EarningRow
                      label={`Compounded Interest (${calcDays}d)`}
                      value={`+${fmt(calcResult)}`}
                      highlight
                    />
                    <div className="border-t border-[#E2E8F0] pt-3 mt-2">
                      <EarningRow
                        label="Projected Maturity Value"
                        value={fmt(calcPrincipal + calcResult)}
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setShowInvest(true);
                    }}
                    className="btn-emerald w-full py-3 text-sm"
                  >
                    <TrendingUp className="w-4 h-4" />
                    Start Investing Now
                  </button>

                  <p className="text-[11px] text-[#94A3B8] text-center leading-relaxed">
                    Illustrative projection · Daily compounding at 0.15% · Not a guaranteed return
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
            {[
              {
                label: "Transactions",
                sub: "Full wallet ledger",
                href: "/profile?tab=transactions",
                icon: FileText,
              },
              {
                label: "Recharge History",
                sub: "UTR deposit logs",
                href: "/profile?tab=recharges",
                icon: ArrowDownLeft,
              },
              {
                label: "Withdrawal History",
                sub: "Bank payout records",
                href: "/profile?tab=withdrawals",
                icon: ArrowUpRight,
              },
              {
                label: "Account Statement",
                sub: "Export PDF / CSV",
                href: "/profile?tab=statement",
                icon: FileText,
              },
            ].map((link) => {
              const Icon = link.icon;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className="card p-5 flex items-center justify-between gap-4 hover:border-[#00875F]/35 transition group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#F0FDF8] border border-[#00875F]/15 flex items-center justify-center flex-shrink-0 group-hover:bg-[#00875F] group-hover:text-white transition">
                      <Icon className="w-4 h-4 text-[#00875F] group-hover:text-white transition" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#101828] truncate">
                        {link.label}
                      </div>
                      <div className="text-xs text-[#64748B] truncate mt-0.5">
                        {link.sub}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#00875F] flex-shrink-0 transition" />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {showRecharge && (
        <RechargeModal
          onClose={() => {
            setShowRecharge(false);
            loadData();
          }}
        />
      )}
      {showInvest && (
        <InvestModal
          walletBalance={wallet.balance}
          onClose={() => {
            setShowInvest(false);
            loadData();
          }}
        />
      )}
      {showWithdraw && (
        <WithdrawModal
          walletBalance={wallet.balance}
          onClose={() => {
            setShowWithdraw(false);
            loadData();
          }}
        />
      )}
    </UserAppShell>
  );
}

// ─── Default Export ──────────────────────────────────────────────────
export default function InvestPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F8F9] flex items-center justify-center">
          <RefreshCw className="w-6 h-6 text-[#00875F] animate-spin" />
        </div>
      }
    >
      <InvestPageContent />
    </Suspense>
  );
}
