"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import UserAppShell from "@/components/layout/UserAppShell";
import { StatusBadge } from "@/components/ui";
import {
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Copy,
  QrCode,
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  RefreshCw,
  Upload,
  X,
  ShieldCheck,
  Clock,
  Sparkles,
  FileCheck2,
  Wallet,
} from "lucide-react";

interface InvestmentItem {
  id: string;
  principalAmount: number;
  accruedEarnings: number;
  dailyRate: number;
  status: string;
  startDate?: string;
  createdAt?: string;
}

interface BankItem {
  id: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
}

function fmt(n: number) {
  return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Compress uploaded payment screenshot cleanly while preserving full text/UTR clarity (max 1400px, 90% JPEG) */
function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxW = 1400;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.90));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function InvestContent() {
  const searchParams = useSearchParams();
  const initialAction = searchParams.get("action");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Left view tabs
  const [leftTab, setLeftTab] = useState<"plans" | "calculator" | "history">("plans");

  // Right order-box tabs (Upstox style)
  const [orderTab, setOrderTab] = useState<"invest" | "add" | "withdraw">(
    initialAction === "add" ? "add" : initialAction === "withdraw" ? "withdraw" : "invest"
  );

  // Live data
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(true);
  const [balance, setBalance] = useState(0);
  const [dailyRate, setDailyRate] = useState(0.15);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [upiId, setUpiId] = useState("instaintrest@okhdfcbank");
  const [upiAccountName, setUpiAccountName] = useState("Insta Interest");
  const [upiQrUrl, setUpiQrUrl] = useState("");
  const [investments, setInvestments] = useState<InvestmentItem[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankItem[]>([]);

  // Order box inputs
  const [investAmount, setInvestAmount] = useState("");
  const [addAmount, setAddAmount] = useState("");
  const [utr, setUtr] = useState("");
  const [proofDataUrl, setProofDataUrl] = useState<string>("");
  const [proofFileName, setProofFileName] = useState<string>("");
  const [showQr, setShowQr] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [selectedBankId, setSelectedBankId] = useState("");

  // Form status
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Calculator state
  const [calcPrincipal, setCalcPrincipal] = useState(25000);
  const [calcDays, setCalcDays] = useState(30);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cfgRes, hubRes, invRes] = await Promise.all([
        fetch("/api/platform-config", { cache: "no-store" }),
        fetch("/api/user/profile-hub", { cache: "no-store" }),
        fetch("/api/user/invest", { cache: "no-store" }),
      ]);

      if (cfgRes.ok) {
        const cfg = await cfgRes.json();
        if (typeof cfg.dailyRate === "number") setDailyRate(cfg.dailyRate);
        setMaintenanceMode(Boolean(cfg.maintenanceMode));
        if (cfg.paymentMethod?.upiId) setUpiId(cfg.paymentMethod.upiId);
        if (cfg.paymentMethod?.accountName) setUpiAccountName(cfg.paymentMethod.accountName);
        if (cfg.paymentMethod?.qrCodeUrl) setUpiQrUrl(cfg.paymentMethod.qrCodeUrl);
      }

      if (hubRes.status === 401) {
        setLoggedIn(false);
        return;
      }

      if (hubRes.ok) {
        setLoggedIn(true);
        const hub = await hubRes.json();
        setBalance(Number(hub.wallet?.balance || 0));
        setDeposits(hub.deposits || []);
        setWithdrawals(hub.withdrawals || []);
        const banks: BankItem[] = hub.bankAccounts || [];
        setBankAccounts(banks);
        if (banks.length > 0 && !selectedBankId) {
          setSelectedBankId(banks[0].id);
        }
      }

      if (invRes.ok) {
        const inv = await invRes.json();
        setInvestments(inv.investments || []);
        if (typeof inv.platformRate === "number") {
          setDailyRate(inv.platformRate);
        }
      }
    } catch {
      // ignore network error
    } finally {
      setLoading(false);
    }
  }, [selectedBankId]);

  useEffect(() => {
    loadData();
    const onFocus = () => loadData();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadData]);

  useEffect(() => {
    if (initialAction === "add") setOrderTab("add");
    else if (initialAction === "withdraw") setOrderTab("withdraw");
  }, [initialAction]);

  const investedPrincipal = investments
    .filter((i) => i.status === "ACTIVE")
    .reduce((sum, i) => sum + Number(i.principalAmount || 0), 0);

  const totalReturns = investments.reduce(
    (sum, i) => sum + Number(i.accruedEarnings || 0),
    0
  );

  const totalPortfolio = balance + investedPrincipal + totalReturns;

  // Calculator math
  const calcFinal = calcPrincipal * Math.pow(1 + dailyRate / 100, calcDays);
  const calcProfit = calcFinal - calcPrincipal;

  // Quick 30d projection for invest panel
  const parsedInvest = Number(investAmount) || 0;
  const est30d =
    parsedInvest > 0
      ? parsedInvest * Math.pow(1 + dailyRate / 100, 30) - parsedInvest
      : 0;

  // ── Screenshot Upload Handler ──
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFeedback(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setFeedback({ type: "error", text: "Please upload a PNG, JPG, or WEBP screenshot." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: "error", text: "Screenshot must be smaller than 5 MB." });
      return;
    }

    try {
      const compressed = await compressImageToDataUrl(file);
      setProofDataUrl(compressed);
      setProofFileName(file.name);
    } catch {
      setFeedback({ type: "error", text: "Failed to process image. Please try another screenshot." });
    }
  };

  // ── Handlers ──
  const handleInvest = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!loggedIn) {
      setFeedback({ type: "error", text: "Please log in to start an investment." });
      return;
    }
    const amt = Number(investAmount);
    if (!Number.isFinite(amt) || amt < 1000) {
      setFeedback({ type: "error", text: "Minimum investment amount is ₹1,000." });
      return;
    }
    if (amt > balance) {
      setFeedback({
        type: "error",
        text: `Insufficient wallet balance (${fmt(balance)}). Add money first.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/user/invest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amt }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Investment failed.");
      setFeedback({
        type: "success",
        text: `Invested ${fmt(amt)} at ${dailyRate}% daily compounding.`,
      });
      setInvestAmount("");
      loadData();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Investment failed.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!loggedIn) {
      setFeedback({ type: "error", text: "Please log in to add money to your wallet." });
      return;
    }
    const amt = Number(addAmount);
    if (!Number.isFinite(amt) || amt < 500 || amt > 500000) {
      setFeedback({ type: "error", text: "Enter an amount between ₹500 and ₹5,00,000." });
      return;
    }

    // Strict exact 12-digit numeric UTR check
    const cleanUtr = utr.trim();
    if (!/^\d{12}$/.test(cleanUtr)) {
      setFeedback({
        type: "error",
        text: "UTR number must be exactly 12 numeric digits (e.g. 429812345678).",
      });
      return;
    }

    // Require payment confirmation screenshot
    if (!proofDataUrl) {
      setFeedback({
        type: "error",
        text: "Please attach your UPI payment confirmation screenshot before submitting.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/user/recharge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amt,
          utrNumber: cleanUtr,
          proofImageUrl: proofDataUrl,
          paymentMethod: "UPI",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Recharge submission failed.");
      setFeedback({
        type: "success",
        text: `Recharge of ${fmt(amt)} (UTR: ${cleanUtr}) submitted with payment screenshot. Pending verification.`,
      });
      setAddAmount("");
      setUtr("");
      setProofDataUrl("");
      setProofFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      loadData();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Submission failed.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!loggedIn) {
      setFeedback({ type: "error", text: "Please log in to request a withdrawal." });
      return;
    }
    const bank = bankAccounts.find((b) => b.id === selectedBankId);
    if (!bank) {
      setFeedback({ type: "error", text: "Please link a bank account in Account first." });
      return;
    }
    const amt = Number(withdrawAmount);
    if (!Number.isFinite(amt) || amt < 500 || amt > 100000) {
      setFeedback({ type: "error", text: "Enter a withdrawal amount between ₹500 and ₹1,00,000." });
      return;
    }
    if (amt > balance) {
      setFeedback({
        type: "error",
        text: `Insufficient available balance (${fmt(balance)}).`,
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/user/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amt,
          payoutMethod: "BANK_TRANSFER",
          payoutDetails: `${bank.bankName} ••••${bank.accountNumber.slice(-4)} (${bank.ifscCode})`,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Withdrawal failed.");
      setFeedback({
        type: "success",
        text: `Withdrawal of ${fmt(amt)} requested to ${bank.bankName}.`,
      });
      setWithdrawAmount("");
      loadData();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Withdrawal failed.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const recentActivity = [
    ...deposits.map((d) => ({
      id: d.id,
      kind: "Recharge",
      ref: d.utrNumber || d.id,
      amount: Number(d.amount),
      positive: true,
      status: d.status,
      date: d.createdAt,
    })),
    ...withdrawals.map((w) => ({
      id: w.id,
      kind: "Withdrawal",
      ref: w.payoutDetails || w.id,
      amount: Number(w.amount),
      positive: false,
      status: w.status,
      date: w.createdAt,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const resolvedQrUrl =
    upiQrUrl ||
    `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=8&data=${encodeURIComponent(
      `upi://pay?pa=${upiId}&pn=${upiAccountName}`
    )}`;

  return (
    <UserAppShell>
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        {/* Top Row */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#111827] tracking-tight">
              Invest &amp; Earn
            </h1>
            <p className="text-sm text-[#6B7280] mt-0.5">
              Grow your idle balance with transparent {dailyRate}% daily compounding.
            </p>
          </div>
          <button
            onClick={loadData}
            className="h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#5A298A]/40 text-xs font-semibold text-[#4B5563] hover:text-[#5A298A] flex items-center gap-1.5 cursor-pointer transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Maintenance Mode Banner (synced from Super Admin) */}
        {maintenanceMode && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Platform maintenance mode is currently active. New deposits, investments, and withdrawals are temporarily paused.
            </span>
          </div>
        )}

        {/* ── Upstox 2-Column Split ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ── LEFT COLUMN (7 cols): Portfolio + Tabs + Educational Content ── */}
          <div className="lg:col-span-7 space-y-6">
            {/* Flagship Upstox Portfolio Card */}
            <div className="bg-white rounded-2xl border border-[#E8EBF0] shadow-[0_4px_20px_rgba(16,24,40,0.04)] overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-[#5A298A] via-[#7C3AED] to-[#00B386]" />
              <div className="p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">
                    Total Portfolio Value
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0]/60 text-[#00875F] text-xs font-bold">
                    <TrendingUp className="w-3.5 h-3.5" />
                    +{dailyRate}% daily
                  </span>
                </div>

                <div className="mt-2.5 text-3xl sm:text-4xl font-bold text-[#111827] tabular-nums tracking-tight">
                  {fmt(totalPortfolio)}
                </div>

                {/* Proportional allocation bar */}
                {totalPortfolio > 0 && (
                  <div className="mt-4 space-y-1.5">
                    <div className="h-2 w-full rounded-full bg-[#F3F4F6] overflow-hidden flex">
                      <div
                        className="h-full bg-[#5A298A] transition-all duration-500"
                        style={{ width: `${Math.min(100, (investedPrincipal / totalPortfolio) * 100)}%` }}
                      />
                      <div
                        className="h-full bg-[#00B386] transition-all duration-500"
                        style={{ width: `${Math.min(100, (totalReturns / totalPortfolio) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-[#F3F4F6]">
                  <div className="p-3 rounded-xl bg-[#F9FAFB] border border-[#F3F4F6]">
                    <p className="text-[11px] font-medium text-[#6B7280]">Invested</p>
                    <p className="text-sm sm:text-base font-bold text-[#111827] tabular-nums mt-0.5">
                      {fmt(investedPrincipal)}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#ECFDF5]/50 border border-[#D1FAE5]/70">
                    <p className="text-[11px] font-medium text-[#00875F]">Total Returns</p>
                    <p className="text-sm sm:text-base font-bold text-[#00875F] tabular-nums mt-0.5">
                      +{fmt(totalReturns)}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4EFFA]/60 border border-[#E6DCF2]/70">
                    <p className="text-[11px] font-medium text-[#5A298A]">Wallet</p>
                    <p className="text-sm sm:text-base font-bold text-[#5A298A] tabular-nums mt-0.5">
                      {fmt(balance)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Underlined Section Tabs */}
            <div className="bg-white rounded-2xl border border-[#E8EBF0] shadow-[0_2px_12px_rgba(16,24,40,0.03)] overflow-hidden">
              <div className="flex items-center gap-6 px-6 border-b border-[#EAECEF]">
                {(
                  [
                    { id: "plans", label: `Active Plans (${investments.length})` },
                    { id: "calculator", label: "Returns Calculator" },
                    { id: "history", label: "History" },
                  ] as const
                ).map((t) => {
                  const active = leftTab === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setLeftTab(t.id)}
                      className={`relative py-3.5 text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? "text-[#5A298A]"
                          : "text-[#6B7280] hover:text-[#111827]"
                      }`}
                    >
                      {t.label}
                      {active && (
                        <span className="absolute bottom-0 inset-x-0 h-[3px] rounded-t-full bg-[#5A298A]" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="p-6">
                {/* ── TAB 1: Active Plans ── */}
                {leftTab === "plans" && (
                  <>
                    {investments.length === 0 ? (
                      <div className="py-10 text-center space-y-2">
                        <p className="text-sm font-bold text-[#111827]">
                          No active investments yet
                        </p>
                        <p className="text-xs text-[#6B7280] max-w-sm mx-auto">
                          Add money via UPI in the panel on the right, then allocate ₹1,000 or more to start compounding daily at {dailyRate}%.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-[#F3F4F6]">
                        {investments.map((inv) => (
                          <div
                            key={inv.id}
                            className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-[#111827]">
                                  Daily Compounding Plan
                                </span>
                                <StatusBadge status={inv.status || "ACTIVE"} />
                              </div>
                              <p className="text-xs text-[#6B7280] mt-1">
                                Principal {fmt(inv.principalAmount)} · {inv.dailyRate}% / day
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-[#111827] tabular-nums">
                                {fmt(inv.principalAmount + inv.accruedEarnings)}
                              </p>
                              <p className="text-xs font-semibold text-[#00875F] tabular-nums mt-0.5">
                                +{fmt(inv.accruedEarnings)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* ── TAB 2: Upstox-Style Returns Calculator ── */}
                {leftTab === "calculator" && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-[#374151]">
                          Investment Amount
                        </label>
                        <span className="px-2.5 py-1 rounded-lg bg-[#F4EFFA] text-[#5A298A] text-sm font-bold tabular-nums">
                          ₹{calcPrincipal.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1000}
                        max={500000}
                        step={1000}
                        value={calcPrincipal}
                        onChange={(e) => setCalcPrincipal(Number(e.target.value))}
                        className="w-full accent-[#5A298A] cursor-pointer"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-[#374151]">
                          Compounding Duration
                        </label>
                        <span className="px-2.5 py-1 rounded-lg bg-[#F3F4F6] text-[#111827] text-sm font-bold tabular-nums">
                          {calcDays} Days
                        </span>
                      </div>
                      <input
                        type="range"
                        min={7}
                        max={365}
                        step={1}
                        value={calcDays}
                        onChange={(e) => setCalcDays(Number(e.target.value))}
                        className="w-full accent-[#5A298A] cursor-pointer"
                      />
                      <div className="flex gap-2 pt-1">
                        {[15, 30, 90, 180, 365].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setCalcDays(d)}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                              calcDays === d
                                ? "bg-[#5A298A] text-white"
                                : "bg-[#F3F4F6] text-[#4B5563] hover:bg-[#EAE0F6] hover:text-[#5A298A]"
                            }`}
                          >
                            {d === 365 ? "1Y" : `${d}D`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#F9FAFB] border border-[#E8EBF0] p-4 space-y-3 text-sm">
                      {/* Visual Growth Bar */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-[#5A298A]">
                            Principal ({Math.round((calcPrincipal / calcFinal) * 100)}%)
                          </span>
                          <span className="text-[#00875F]">
                            Returns (+{((calcProfit / calcPrincipal) * 100).toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-[#E5E7EB] overflow-hidden flex">
                          <div
                            className="h-full bg-[#5A298A] transition-all duration-300"
                            style={{ width: `${(calcPrincipal / calcFinal) * 100}%` }}
                          />
                          <div
                            className="h-full bg-[#00B386] transition-all duration-300"
                            style={{ width: `${(calcProfit / calcFinal) * 100}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex justify-between pt-1">
                        <span className="text-[#6B7280]">Invested Amount</span>
                        <span className="font-semibold text-[#111827] tabular-nums">
                          {fmt(calcPrincipal)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6B7280]">Est. Compounded Returns ({dailyRate}% / day)</span>
                        <span className="font-semibold text-[#00875F] tabular-nums">
                          +{fmt(calcProfit)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2.5 border-t border-[#E5E7EB]">
                        <span className="font-bold text-[#111827]">Projected Total Value</span>
                        <span className="font-bold text-[#111827] tabular-nums">
                          {fmt(calcFinal)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setInvestAmount(String(calcPrincipal));
                        setOrderTab("invest");
                        setFeedback(null);
                      }}
                      className="w-full py-2.5 rounded-lg bg-[#F4EFFA] hover:bg-[#EAE0F6] text-[#5A298A] text-xs font-bold transition cursor-pointer"
                    >
                      Fill ₹{calcPrincipal.toLocaleString("en-IN")} in Invest Panel →
                    </button>
                  </div>
                )}

                {/* ── TAB 3: Recent Activity ── */}
                {leftTab === "history" && (
                  <>
                    {recentActivity.length === 0 ? (
                      <div className="py-10 text-center space-y-1">
                        <p className="text-sm font-semibold text-[#111827]">No activity yet</p>
                        <p className="text-xs text-[#6B7280]">
                          Your recharges and withdrawals will appear here.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-[#F3F4F6]">
                        {recentActivity.slice(0, 10).map((item) => (
                          <div
                            key={item.id}
                            className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                  item.positive
                                    ? "bg-[#ECFDF5] text-[#00875F]"
                                    : "bg-red-50 text-red-600"
                                }`}
                              >
                                {item.positive ? (
                                  <ArrowDownLeft className="w-4 h-4" />
                                ) : (
                                  <ArrowUpRight className="w-4 h-4" />
                                )}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#111827]">
                                  {item.kind}
                                </p>
                                <p className="text-xs text-[#6B7280] truncate">
                                  {item.ref} ·{" "}
                                  {new Date(item.date).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                  })}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span
                                className={`text-sm font-bold tabular-nums ${
                                  item.positive ? "text-[#00875F]" : "text-[#111827]"
                                }`}
                              >
                                {item.positive ? "+" : "-"}
                                {fmt(item.amount)}
                              </span>
                              <StatusBadge status={item.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* ── Rich Educational Content: How Daily Compounding Works ── */}
            <div className="bg-white rounded-2xl border border-[#E8EBF0] shadow-[0_2px_12px_rgba(16,24,40,0.03)] p-6 space-y-5">
              <div>
                <h2 className="text-base font-bold text-[#111827]">
                  How Insta Interest Works
                </h2>
                <p className="text-xs text-[#6B7280] mt-1">
                  A simple, transparent 3-step workflow designed for daily wealth compounding.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-[#F9FAFB] border border-[#F3F4F6] hover:border-[#5A298A]/30 transition space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-lg bg-[#F4EFFA] text-[#5A298A] flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold text-[#9CA3AF] tracking-wider">STEP 01</span>
                  </div>
                  <h3 className="text-xs font-bold text-[#111827]">Top-Up via UPI</h3>
                  <p className="text-[11px] text-[#6B7280] leading-relaxed">
                    Transfer ₹500–₹5,00,000 to our official UPI ID, enter your 12-digit UTR, and attach the payment screenshot.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F9FAFB] border border-[#F3F4F6] hover:border-[#00875F]/30 transition space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#00875F] flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold text-[#9CA3AF] tracking-wider">STEP 02</span>
                  </div>
                  <h3 className="text-xs font-bold text-[#111827]">Compound Daily</h3>
                  <p className="text-[11px] text-[#6B7280] leading-relaxed">
                    Allocate ₹1,000+ from your wallet into an active plan. Returns accrue nightly at {dailyRate}% per day.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F9FAFB] border border-[#F3F4F6] hover:border-[#5A298A]/30 transition space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-lg bg-[#F4EFFA] text-[#5A298A] flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold text-[#9CA3AF] tracking-wider">STEP 03</span>
                  </div>
                  <h3 className="text-xs font-bold text-[#111827]">Bank Payouts</h3>
                  <p className="text-[11px] text-[#6B7280] leading-relaxed">
                    Link your verified Indian bank account and withdraw ₹500–₹1,00,000 seamlessly with full ledger records.
                  </p>
                </div>
              </div>

              {/* Plan Key Parameters */}
              <div className="pt-4 border-t border-[#F3F4F6] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <p className="text-[#6B7280]">Daily Rate</p>
                  <p className="font-bold text-[#00875F] mt-0.5">{dailyRate}% / day</p>
                </div>
                <div>
                  <p className="text-[#6B7280]">Min. Investment</p>
                  <p className="font-bold text-[#111827] mt-0.5">₹1,000</p>
                </div>
                <div>
                  <p className="text-[#6B7280]">Settlement Cycle</p>
                  <p className="font-bold text-[#111827] mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#5A298A]" />
                    23:59 IST
                  </p>
                </div>
                <div>
                  <p className="text-[#6B7280]">Audit Trail</p>
                  <p className="font-bold text-[#111827] mt-0.5 flex items-center gap-1">
                    <FileCheck2 className="w-3 h-3 text-[#5A298A]" />
                    Immutable
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN (5 cols): Sticky Upstox Order Box ── */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-[#E8EBF0] overflow-hidden shadow-[0_8px_30px_rgba(16,24,40,0.06)]">
              {/* Segmented Upstox Pill Header */}
              <div className="p-3 border-b border-[#F3F4F6] bg-[#FAFAFC]">
                <div className="grid grid-cols-3 p-1 rounded-xl bg-[#EFEFF4]">
                  {(
                    [
                      { id: "invest", label: "Invest" },
                      { id: "add", label: "Add Money" },
                      { id: "withdraw", label: "Withdraw" },
                    ] as const
                  ).map((tab) => {
                    const active = orderTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setOrderTab(tab.id);
                          setFeedback(null);
                        }}
                        className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? "bg-white text-[#5A298A] shadow-xs"
                            : "text-[#6B7280] hover:text-[#111827]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-6 space-y-5">
                {!loggedIn && (
                  <div className="p-3.5 rounded-xl bg-[#F4EFFA] border border-[#E6DCF2] flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#5A298A]">
                      Sign in to invest or manage funds
                    </span>
                    <Link
                      href="/login"
                      className="px-3 py-1.5 rounded-lg bg-[#5A298A] text-white text-xs font-semibold shrink-0"
                    >
                      Login
                    </Link>
                  </div>
                )}

                {feedback && (
                  <div
                    className={`p-3 rounded-xl text-xs font-semibold flex items-start gap-2 border ${
                      feedback.type === "success"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}
                  >
                    {feedback.type === "success" ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{feedback.text}</span>
                  </div>
                )}

                {/* ── ORDER TAB 1: INVEST ── */}
                {orderTab === "invest" && (
                  <form onSubmit={handleInvest} className="space-y-5">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-[#374151]">
                          Amount to Invest
                        </label>
                        <span className="text-xs text-[#6B7280] tabular-nums">
                          Wallet: <strong className="text-[#111827]">{fmt(balance)}</strong>
                        </span>
                      </div>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[#6B7280]">
                          ₹
                        </span>
                        <input
                          type="number"
                          min={1000}
                          step="100"
                          value={investAmount}
                          onChange={(e) => setInvestAmount(e.target.value)}
                          placeholder="Min 1,000"
                          className="w-full h-11 pl-8 pr-4 rounded-lg border border-[#D1D5DB] focus:border-[#5A298A] focus:outline-none text-base font-bold text-[#111827] tabular-nums"
                        />
                      </div>
                      <div className="grid grid-cols-4 gap-2 mt-2.5">
                        {[1000, 5000, 10000, 25000].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setInvestAmount(String(v))}
                            className="py-1.5 rounded-lg bg-[#F3F4F6] hover:bg-[#F4EFFA] hover:text-[#5A298A] text-xs font-semibold text-[#374151] transition cursor-pointer tabular-nums"
                          >
                            +₹{(v / 1000).toFixed(0)}K
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#F9FAFB] p-3.5 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#6B7280]">Daily Compounding Rate</span>
                        <span className="font-bold text-[#00875F]">{dailyRate}% / day</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6B7280]">Est. 30-Day Earnings</span>
                        <span className="font-bold text-[#111827] tabular-nums">
                          +{fmt(est30d)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-11 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-sm font-bold transition disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? "Processing..." : "Invest Now"}
                    </button>
                  </form>
                )}

                {/* ── ORDER TAB 2: ADD MONEY (with 12-Digit UTR + Screenshot Attachment) ── */}
                {orderTab === "add" && (
                  <form onSubmit={handleAddMoney} className="space-y-4">
                    {/* Official UPI Strip */}
                    <div className="rounded-xl bg-[#F4EFFA]/60 border border-[#E6DCF2] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold text-[#5A298A]">
                            Pay via Official UPI ID ({upiAccountName})
                          </p>
                          <p className="text-xs font-bold font-mono text-[#111827] mt-0.5">
                            {upiId}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(upiId);
                              setCopiedUpi(true);
                              setTimeout(() => setCopiedUpi(false), 1500);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E5E7EB] text-xs font-semibold text-[#374151] hover:border-[#5A298A] flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            {copiedUpi ? "Copied" : "Copy"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowQr((q) => !q)}
                            className="p-1.5 rounded-lg bg-white border border-[#E5E7EB] text-[#374151] hover:border-[#5A298A] cursor-pointer"
                            title="Toggle QR code"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {showQr && (
                        <div className="pt-2 flex justify-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={resolvedQrUrl}
                            alt="UPI QR"
                            style={{ imageRendering: "pixelated" }}
                            className="w-44 h-44 rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-xs"
                          />
                        </div>
                      )}
                    </div>

                    {/* Amount */}
                    <div>
                      <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                        Amount (₹500 – ₹5,00,000)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[#6B7280]">
                          ₹
                        </span>
                        <input
                          type="number"
                          min={500}
                          max={500000}
                          value={addAmount}
                          onChange={(e) => setAddAmount(e.target.value)}
                          placeholder="5,000"
                          className="w-full h-11 pl-8 pr-4 rounded-lg border border-[#D1D5DB] focus:border-[#5A298A] focus:outline-none text-base font-bold text-[#111827] tabular-nums"
                        />
                      </div>
                      <div className="grid grid-cols-4 gap-2 mt-2">
                        {[1000, 5000, 10000, 25000].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setAddAmount(String(v))}
                            className="py-1.5 rounded-lg bg-[#F3F4F6] hover:bg-[#F4EFFA] hover:text-[#5A298A] text-xs font-semibold text-[#374151] transition cursor-pointer"
                          >
                            ₹{(v / 1000).toFixed(0)}K
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Exact 12-Digit UTR Input */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-[#374151]">
                          12-Digit UTR Number
                        </label>
                        <span
                          className={`text-[11px] font-bold tabular-nums ${
                            utr.length === 12 ? "text-[#00875F]" : "text-[#6B7280]"
                          }`}
                        >
                          {utr.length}/12 digits {utr.length === 12 ? "✓" : ""}
                        </span>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={12}
                        value={utr}
                        onChange={(e) => setUtr(e.target.value.replace(/\D/g, "").slice(0, 12))}
                        placeholder="Enter exact 12-digit UTR (e.g. 429812345678)"
                        className={`w-full h-10 px-3.5 rounded-lg border focus:outline-none text-sm font-mono tracking-wider text-[#111827] ${
                          utr.length > 0 && utr.length < 12
                            ? "border-amber-400 focus:border-amber-500"
                            : utr.length === 12
                            ? "border-[#00875F] focus:border-[#00875F]"
                            : "border-[#D1D5DB] focus:border-[#5A298A]"
                        }`}
                      />
                      <div className="mt-1.5 h-1 w-full rounded-full bg-[#F3F4F6] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-200 ${
                            utr.length === 12 ? "bg-[#00875F]" : "bg-[#5A298A]"
                          }`}
                          style={{ width: `${(utr.length / 12) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Payment Screenshot Attachment */}
                    <div>
                      <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                        Payment Screenshot <span className="text-red-500">*</span>
                      </label>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                      />

                      {proofDataUrl ? (
                        <div className="p-3 rounded-xl border border-[#00875F]/30 bg-[#ECFDF5]/40 flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={proofDataUrl}
                            alt="Payment receipt preview"
                            className="w-14 h-14 rounded-lg object-cover border border-[#E5E7EB] shrink-0 bg-white"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#111827] truncate">
                              {proofFileName || "Payment screenshot attached"}
                            </p>
                            <p className="text-[11px] text-[#00875F] font-semibold mt-0.5">
                              Ready to submit ✓
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setProofDataUrl("");
                              setProofFileName("");
                              if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            className="p-1.5 rounded-lg text-[#6B7280] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Remove screenshot"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full py-4 px-4 rounded-xl border border-dashed border-[#C4B5FD] bg-[#F9FAFB] hover:bg-[#F4EFFA]/60 hover:border-[#5A298A] transition flex flex-col items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Upload className="w-5 h-5 text-[#5A298A]" />
                          <span className="text-xs font-semibold text-[#111827]">
                            Attach payment screenshot
                          </span>
                          <span className="text-[11px] text-[#6B7280]">
                            PNG, JPG, or WEBP (max 5 MB)
                          </span>
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-11 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-sm font-bold transition disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? "Submitting..." : "Submit Payment Proof"}
                    </button>
                  </form>
                )}

                {/* ── ORDER TAB 3: WITHDRAW ── */}
                {orderTab === "withdraw" && (
                  <form onSubmit={handleWithdraw} className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-[#374151]">
                          Withdraw Amount
                        </label>
                        <span className="text-xs text-[#6B7280] tabular-nums">
                          Available: <strong className="text-[#111827]">{fmt(balance)}</strong>
                        </span>
                      </div>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-bold text-[#6B7280]">
                          ₹
                        </span>
                        <input
                          type="number"
                          min={500}
                          max={100000}
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          placeholder="Min 500"
                          className="w-full h-11 pl-8 pr-4 rounded-lg border border-[#D1D5DB] focus:border-[#5A298A] focus:outline-none text-base font-bold text-[#111827] tabular-nums"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                        Bank Account
                      </label>
                      {bankAccounts.length === 0 ? (
                        <div className="p-3.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-xs text-[#4B5563]">
                            <Building2 className="w-4 h-4 text-[#6B7280] shrink-0" />
                            <span>No bank account linked yet</span>
                          </div>
                          <Link
                            href="/profile?tab=bank"
                            className="text-xs font-bold text-[#5A298A] hover:underline shrink-0"
                          >
                            + Add Bank
                          </Link>
                        </div>
                      ) : (
                        <select
                          value={selectedBankId}
                          onChange={(e) => setSelectedBankId(e.target.value)}
                          className="w-full h-10 px-3 rounded-lg border border-[#D1D5DB] focus:border-[#5A298A] focus:outline-none text-xs font-semibold text-[#111827] bg-white"
                        >
                          {bankAccounts.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.bankName} ••••{b.accountNumber.slice(-4)} ({b.ifscCode})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || bankAccounts.length === 0}
                      className="w-full h-11 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-sm font-bold transition disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? "Requesting..." : "Request Withdrawal"}
                    </button>
                  </form>
                )}

                <p className="text-[11px] text-[#9CA3AF] text-center leading-relaxed pt-1">
                  By continuing, you agree to our{" "}
                  <Link href="/terms" className="text-[#5A298A] hover:underline font-medium">
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="text-[#5A298A] hover:underline font-medium">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UserAppShell>
  );
}

export default function InvestPage() {
  return (
    <Suspense
      fallback={
        <UserAppShell>
          <div className="max-w-[1180px] mx-auto px-6 py-12 text-sm text-[#6B7280]">
            Loading Invest &amp; Earn...
          </div>
        </UserAppShell>
      }
    >
      <InvestContent />
    </Suspense>
  );
}
