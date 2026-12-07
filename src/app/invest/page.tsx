"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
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

function InvestContent() {
  const searchParams = useSearchParams();
  const initialAction = searchParams.get("action");

  // Left view tabs
  const [leftTab, setLeftTab] = useState<"plans" | "calculator" | "history">("plans");

  // Right order-box tabs (Groww style)
  const [orderTab, setOrderTab] = useState<"invest" | "add" | "withdraw">(
    initialAction === "add" ? "add" : initialAction === "withdraw" ? "withdraw" : "invest"
  );

  // Live data
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(true);
  const [balance, setBalance] = useState(0);
  const [dailyRate, setDailyRate] = useState(0.15);
  const [investments, setInvestments] = useState<InvestmentItem[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankItem[]>([]);

  // Order box inputs
  const [investAmount, setInvestAmount] = useState("");
  const [addAmount, setAddAmount] = useState("");
  const [utr, setUtr] = useState("");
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
      const [hubRes, invRes] = await Promise.all([
        fetch("/api/user/profile-hub"),
        fetch("/api/user/invest"),
      ]);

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
    const cleanUtr = utr.trim().toUpperCase();
    if (!/^[A-Z0-9-]{8,22}$/.test(cleanUtr)) {
      setFeedback({
        type: "error",
        text: "Enter a valid UTR reference (8–22 letters or numbers).",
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
          paymentMethod: "UPI",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Recharge submission failed.");
      setFeedback({
        type: "success",
        text: `Recharge request for ${fmt(amt)} submitted. Pending verification.`,
      });
      setAddAmount("");
      setUtr("");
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

  const upiId = "instaintrest@okhdfcbank";

  return (
    <UserAppShell>
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Greeting / Action Row */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#111827] tracking-tight">
              Invest &amp; Earn
            </h1>
            <p className="text-sm text-[#6B7280] mt-0.5">
              Simple daily compounding at {dailyRate}% per day.
            </p>
          </div>
          <button
            onClick={loadData}
            className="h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] text-xs font-semibold text-[#4B5563] flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* ── Groww / Upstox 2-Column Split ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ── LEFT COLUMN (7 cols): Portfolio + Simple Tabs ── */}
          <div className="lg:col-span-7 space-y-6">
            {/* Flat Clean Portfolio Card */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wide">
                  Total Portfolio
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#00875F] text-xs font-semibold">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +{dailyRate}% daily
                </span>
              </div>

              <div className="mt-2 text-3xl sm:text-4xl font-bold text-[#111827] tabular-nums tracking-tight">
                {fmt(totalPortfolio)}
              </div>

              <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-[#F3F4F6]">
                <div>
                  <p className="text-xs text-[#6B7280]">Invested</p>
                  <p className="text-sm sm:text-base font-bold text-[#111827] tabular-nums mt-0.5">
                    {fmt(investedPrincipal)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B7280]">Total Returns</p>
                  <p className="text-sm sm:text-base font-bold text-[#00875F] tabular-nums mt-0.5">
                    +{fmt(totalReturns)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B7280]">Wallet</p>
                  <p className="text-sm sm:text-base font-bold text-[#111827] tabular-nums mt-0.5">
                    {fmt(balance)}
                  </p>
                </div>
              </div>
            </div>

            {/* Clean Underlined Section Tabs */}
            <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden">
              <div className="flex items-center gap-6 px-6 border-b border-[#E5E7EB]">
                {(
                  [
                    { id: "plans", label: `Active Plans (${investments.length})` },
                    { id: "calculator", label: "Calculator" },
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
                          ? "text-[#00875F]"
                          : "text-[#6B7280] hover:text-[#111827]"
                      }`}
                    >
                      {t.label}
                      {active && (
                        <span className="absolute bottom-0 inset-x-0 h-[2.5px] rounded-t-full bg-[#00875F]" />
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
                        <p className="text-sm font-semibold text-[#111827]">
                          No active investments yet
                        </p>
                        <p className="text-xs text-[#6B7280]">
                          Add money to your wallet and invest from the panel on the right to start earning {dailyRate}% daily.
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

                {/* ── TAB 2: Simple Groww-Style Calculator ── */}
                {leftTab === "calculator" && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-[#374151]">
                          Investment Amount
                        </label>
                        <span className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] text-[#00875F] text-sm font-bold tabular-nums">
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
                        className="w-full accent-[#00875F] cursor-pointer"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-[#374151]">
                          Duration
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
                        className="w-full accent-[#00875F] cursor-pointer"
                      />
                      <div className="flex gap-2 pt-1">
                        {[15, 30, 90, 180, 365].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setCalcDays(d)}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                              calcDays === d
                                ? "bg-[#00875F] text-white"
                                : "bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]"
                            }`}
                          >
                            {d === 365 ? "1Y" : `${d}D`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#F9FAFB] border border-[#F3F4F6] p-4 space-y-2.5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#6B7280]">Invested Amount</span>
                        <span className="font-semibold text-[#111827] tabular-nums">
                          {fmt(calcPrincipal)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6B7280]">Est. Returns ({dailyRate}% / day)</span>
                        <span className="font-semibold text-[#00875F] tabular-nums">
                          +{fmt(calcProfit)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2.5 border-t border-[#E5E7EB]">
                        <span className="font-bold text-[#111827]">Total Value</span>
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
                      className="w-full py-2.5 rounded-xl bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#00875F] text-xs font-bold transition cursor-pointer"
                    >
                      Use ₹{calcPrincipal.toLocaleString("en-IN")} in Invest Panel →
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
          </div>

          {/* ── RIGHT COLUMN (5 cols): Sticky Groww Order Box ── */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden">
              {/* Order Box 3 Tabs */}
              <div className="grid grid-cols-3 border-b border-[#E5E7EB]">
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
                      className={`relative py-3.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                        active
                          ? "text-[#00875F]"
                          : "text-[#6B7280] hover:text-[#111827]"
                      }`}
                    >
                      {tab.label}
                      {active && (
                        <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#00875F]" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="p-6 space-y-5">
                {!loggedIn && (
                  <div className="p-3.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-between gap-3">
                    <span className="text-xs text-[#4B5563]">
                      Sign in to invest or manage wallet
                    </span>
                    <Link
                      href="/login"
                      className="px-3 py-1.5 rounded-lg bg-[#00875F] text-white text-xs font-semibold shrink-0"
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
                          className="w-full h-11 pl-8 pr-4 rounded-xl border border-[#D1D5DB] focus:border-[#00875F] focus:outline-none text-base font-bold text-[#111827] tabular-nums"
                        />
                      </div>
                      <div className="grid grid-cols-4 gap-2 mt-2.5">
                        {[1000, 5000, 10000, 25000].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setInvestAmount(String(v))}
                            className="py-1.5 rounded-lg bg-[#F3F4F6] hover:bg-[#ECFDF5] hover:text-[#00875F] text-xs font-semibold text-[#374151] transition cursor-pointer tabular-nums"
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
                      className="w-full h-11 rounded-xl bg-[#00875F] hover:bg-[#006E4E] text-white text-sm font-bold transition disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? "Processing..." : "Invest Now"}
                    </button>
                  </form>
                )}

                {/* ── ORDER TAB 2: ADD MONEY ── */}
                {orderTab === "add" && (
                  <form onSubmit={handleAddMoney} className="space-y-4">
                    {/* Official UPI Strip */}
                    <div className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold text-[#6B7280]">
                            Pay via UPI ID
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
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E5E7EB] text-xs font-semibold text-[#374151] hover:border-[#00875F] flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                            {copiedUpi ? "Copied" : "Copy"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowQr((q) => !q)}
                            className="p-1.5 rounded-lg bg-white border border-[#E5E7EB] text-[#374151] hover:border-[#00875F] cursor-pointer"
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
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=upi://pay?pa=${upiId}&pn=InstaIntrest`}
                            alt="UPI QR"
                            className="w-36 h-36 rounded-lg border border-[#E5E7EB] bg-white p-1"
                          />
                        </div>
                      )}
                    </div>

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
                          className="w-full h-11 pl-8 pr-4 rounded-xl border border-[#D1D5DB] focus:border-[#00875F] focus:outline-none text-base font-bold text-[#111827] tabular-nums"
                        />
                      </div>
                      <div className="grid grid-cols-4 gap-2 mt-2">
                        {[1000, 5000, 10000, 25000].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setAddAmount(String(v))}
                            className="py-1.5 rounded-lg bg-[#F3F4F6] hover:bg-[#ECFDF5] hover:text-[#00875F] text-xs font-semibold text-[#374151] transition cursor-pointer"
                          >
                            ₹{(v / 1000).toFixed(0)}K
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                        12-Digit UTR / Reference Number
                      </label>
                      <input
                        type="text"
                        value={utr}
                        onChange={(e) => setUtr(e.target.value.toUpperCase())}
                        placeholder="e.g. 429812345678"
                        className="w-full h-10 px-3.5 rounded-xl border border-[#D1D5DB] focus:border-[#00875F] focus:outline-none text-sm font-mono text-[#111827]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-11 rounded-xl bg-[#00875F] hover:bg-[#006E4E] text-white text-sm font-bold transition disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? "Submitting..." : "Submit Recharge"}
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
                          className="w-full h-11 pl-8 pr-4 rounded-xl border border-[#D1D5DB] focus:border-[#00875F] focus:outline-none text-base font-bold text-[#111827] tabular-nums"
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
                            className="text-xs font-bold text-[#00875F] hover:underline shrink-0"
                          >
                            + Add Bank
                          </Link>
                        </div>
                      ) : (
                        <select
                          value={selectedBankId}
                          onChange={(e) => setSelectedBankId(e.target.value)}
                          className="w-full h-10 px-3 rounded-xl border border-[#D1D5DB] focus:border-[#00875F] focus:outline-none text-xs font-semibold text-[#111827] bg-white"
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
                      className="w-full h-11 rounded-xl bg-[#00875F] hover:bg-[#006E4E] text-white text-sm font-bold transition disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? "Requesting..." : "Request Withdrawal"}
                    </button>
                  </form>
                )}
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
          <div className="max-w-[1140px] mx-auto px-6 py-12 text-sm text-[#6B7280]">
            Loading Invest &amp; Earn...
          </div>
        </UserAppShell>
      }
    >
      <InvestContent />
    </Suspense>
  );
}
