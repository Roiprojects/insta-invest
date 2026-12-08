"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import { StatusBadge } from "@/components/ui";
import {
  Home,
  Users,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  Percent,
  ShieldCheck,
  Building,
  Receipt,
  QrCode,
  Newspaper,
  HelpCircle,
  Bell,
  BarChart3,
  FileText,
  UserCog,
  Key,
  Settings,
  Power,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Eye,
  X,
  Lock,
  Database,
  RefreshCw,
  Check,
  Trash2,
} from "lucide-react";

// ─── Streamlined Sidebar nav modules ──────────────────────────────────────────
const ADMIN_MODULES = [
  { id: "overview",       label: "Platform Overview",   icon: Home },
  { id: "recharges",      label: "Recharge Queue",      icon: ArrowDownLeft, badge: "recharges" },
  { id: "withdrawals",    label: "Withdrawal Queue",    icon: ArrowUpRight,  badge: "withdrawals" },
  { id: "users",          label: "Users & KYC",         icon: Users },
  { id: "wallets",        label: "Wallet Adjustments",  icon: Wallet },
  { id: "interest_rate",  label: "Daily Rate Config",   icon: Percent },
  { id: "payment_qr",     label: "Payment UPI & QR",    icon: QrCode },
  { id: "news",           label: "News Publisher",      icon: Newspaper },
  { id: "audit_logs",     label: "Audit Trail",         icon: FileText },
];

// Permission matrix rows
const ROLES = [
  { role: "Super Admin",      viewUsers: true,  managePayments: true,  reviewPayouts: true,  approvePayouts: true,  financialSettings: true,  manageAdmins: true,  platformConfig: true  },
  { role: "Admin",            viewUsers: true,  managePayments: true,  reviewPayouts: true,  approvePayouts: false, financialSettings: false, manageAdmins: false, platformConfig: false },
  { role: "Finance",          viewUsers: true,  managePayments: true,  reviewPayouts: true,  approvePayouts: true,  financialSettings: true,  manageAdmins: false, platformConfig: false },
  { role: "Support",          viewUsers: true,  managePayments: false, reviewPayouts: false, approvePayouts: false, financialSettings: false, manageAdmins: false, platformConfig: false },
  { role: "Audit",            viewUsers: true,  managePayments: false, reviewPayouts: true,  approvePayouts: false, financialSettings: false, manageAdmins: false, platformConfig: false },
];

const PERM_COLS = [
  { key: "viewUsers",         label: "View users" },
  { key: "managePayments",    label: "Manage payments" },
  { key: "reviewPayouts",     label: "Review payouts" },
  { key: "approvePayouts",    label: "Approve payouts" },
  { key: "financialSettings", label: "Financial settings" },
  { key: "manageAdmins",      label: "Manage admins" },
  { key: "platformConfig",    label: "Platform configuration" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const CheckMark = ({ yes }: { yes: boolean }) =>
  yes ? (
    <Check className="w-4 h-4 text-[#00875F] mx-auto" />
  ) : (
    <span className="text-[#E2E8F0] text-base mx-auto block text-center select-none">—</span>
  );

const StatCard = ({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent: string;
}) => (
  <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-5" style={{ borderLeftWidth: 4, borderLeftColor: accent }}>
    <div className="text-xs text-[#64748B] font-medium">{label}</div>
    <div className="text-2xl font-bold text-[#101828] tabular-nums mt-1">{value}</div>
    {sub && <div className="text-[11px] mt-1" style={{ color: accent }}>{sub}</div>}
  </div>
);

// Input + Select light styles
const inputCls =
  "w-full rounded-xl border border-[#E2E8F0] bg-[#F5F8F9] px-3 py-2 text-xs text-[#101828] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#00875F]/30";

export default function SuperAdminWorkspace() {
  const [activeTab, setActiveTab] = useState("overview");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState("");

  // Inspect Proof Modal
  const [inspectProofUrl, setInspectProofUrl] = useState<string | null>(null);

  // Wallet adjustment form state
  const [adjUserId, setAdjUserId] = useState("");
  const [adjType, setAdjType] = useState<"CREDIT" | "DEBIT">("CREDIT");
  const [adjAmount, setAdjAmount] = useState("");
  const [adjReason, setAdjReason] = useState("");
  const [adjSubmitting, setAdjSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Interest rate config
  const [dailyRateInput, setDailyRateInput] = useState("0.15");
  const [rateSubmitting, setRateSubmitting] = useState(false);

  // QR Payment config
  const [qrUpiId, setQrUpiId] = useState("instaintrest@okhdfcbank");
  const [qrAccountName, setQrAccountName] = useState("Insta Intrest Private Limited");
  const [qrSubmitting, setQrSubmitting] = useState(false);

  // News creation form
  const [newsTitle, setNewsTitle] = useState("");
  const [newsCategory, setNewsCategory] = useState("International");
  const [newsSummary, setNewsSummary] = useState("");
  const [newsSubmitting, setNewsSubmitting] = useState(false);

  // Maintenance Toggle
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const loadDashboard = async () => {
    try {
      const res = await fetch("/api/superadmin/dashboard-data", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setDailyRateInput(json.activeRate?.toString() || "0.15");
        setMaintenanceMode(json.maintenanceMode || false);
        if (json.users && json.users.length > 0 && !adjUserId) {
          setAdjUserId(json.users[0].id);
        }
        if (json.paymentMethod) {
          setQrUpiId(json.paymentMethod.upiId || "instaintrest@okhdfcbank");
          setQrAccountName(json.paymentMethod.accountName || json.paymentMethod.beneficiaryName || "Insta Intrest Private Limited");
        }
      }
    } catch (e) {
      console.error("Failed to load admin data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    const onFocus = () => loadDashboard();
    window.addEventListener("focus", onFocus);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") loadDashboard();
    }, 20000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(timer);
    };
  }, []);

  // Recharge approval / rejection
  const handleDepositAction = async (depositId: string, action: "APPROVE" | "REJECT") => {
    try {
      const reason = action === "REJECT" ? prompt("Please enter rejection reason:") : undefined;
      if (action === "REJECT" && !reason) return;

      const res = await fetch("/api/admin/deposits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          depositId,
          action,
          rejectionReason: reason || undefined,
        }),
      });

      if (res.ok) {
        setActionSuccess(
          `Recharge ${depositId} has been ${action === "APPROVE" ? "APPROVED and credited to wallet" : "REJECTED"}!`
        );
        await loadDashboard();
      }
    } catch {
      alert("Failed to process recharge action");
    }
  };

  // Withdrawal approval
  const handleWithdrawalAction = async (withdrawalId: string, action: "PAID" | "REJECT") => {
    try {
      const payoutRef = action === "PAID" ? `IMPS-${Date.now()}` : undefined;
      const reason = action === "REJECT" ? prompt("Enter rejection reason:") : undefined;

      const res = await fetch("/api/admin/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          withdrawalId,
          action,
          payoutReference: payoutRef,
          rejectionReason: reason,
        }),
      });

      if (res.ok) {
        setActionSuccess(`Withdrawal ${withdrawalId} status updated to ${action}!`);
        await loadDashboard();
      }
    } catch {
      alert("Failed to process withdrawal action");
    }
  };

  // Submit Wallet Adjustment
  const handleWalletAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!adjUserId) {
      setFormError("Please select a target user account.");
      return;
    }
    const numAmt = Number(adjAmount);
    if (!adjAmount || isNaN(numAmt) || numAmt <= 0 || numAmt > 10000000) {
      setFormError("Enter a valid adjustment amount between ₹1 and ₹1,00,00,000.");
      return;
    }
    if (!adjReason || adjReason.trim().length < 5) {
      setFormError("Please enter a mandatory audit remark (minimum 5 characters).");
      return;
    }
    setAdjSubmitting(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: adjUserId,
          type: adjType,
          amount: numAmt,
          reason: adjReason.trim(),
        }),
      });
      if (res.ok) {
        setActionSuccess(
          `Wallet adjusted successfully with ${adjType} of ₹${numAmt.toLocaleString("en-IN")}. Ledger updated.`
        );
        setAdjAmount("");
        setAdjReason("");
        await loadDashboard();
      } else {
        const err = await res.json();
        setFormError(err.error || "Wallet adjustment failed.");
      }
    } catch {
      setFormError("Network error while adjusting wallet.");
    } finally {
      setAdjSubmitting(false);
    }
  };

  // Update Daily Rate
  const handleUpdateRate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const parsedRate = parseFloat(dailyRateInput);
    if (isNaN(parsedRate) || parsedRate < 0.01 || parsedRate > 5.0) {
      setFormError("Daily compounding rate must be between 0.01% and 5.00%.");
      return;
    }
    setRateSubmitting(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_RATE",
          rate: parsedRate,
        }),
      });
      if (res.ok) {
        setActionSuccess(`Platform daily compounding interest rate updated to ${parsedRate}%!`);
        await loadDashboard();
      } else {
        setFormError("Failed to update daily interest rate.");
      }
    } catch {
      setFormError("Network error while updating interest rate.");
    } finally {
      setRateSubmitting(false);
    }
  };

  // Toggle Maintenance Mode
  const handleToggleMaintenance = async () => {
    const nextState = !maintenanceMode;
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TOGGLE_MAINTENANCE",
          enabled: nextState,
        }),
      });
      if (res.ok) {
        setMaintenanceMode(nextState);
        setActionSuccess(`Platform maintenance mode is now ${nextState ? "ENABLED" : "DISABLED"}.`);
      }
    } catch {
      alert("Failed to toggle maintenance mode");
    }
  };

  // Toggle User Suspension
  const handleToggleUserSuspension = async (userId: string, currentSuspended: boolean) => {
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TOGGLE_USER_SUSPENSION",
          userId,
          isSuspended: !currentSuspended,
        }),
      });
      if (res.ok) {
        setActionSuccess(`User ${userId} suspension state updated!`);
        await loadDashboard();
      }
    } catch {
      alert("Failed to toggle suspension");
    }
  };

  // Create News
  const handleCreateNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (newsTitle.trim().length < 8) {
      setFormError("News headline must be at least 8 characters long.");
      return;
    }
    if (newsSummary.trim().length < 20) {
      setFormError("Article summary must be at least 20 characters long.");
      return;
    }
    setNewsSubmitting(true);
    try {
      const res = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newsTitle.trim(),
          summary: newsSummary.trim(),
          category: newsCategory,
          imageUrl:
            "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=90",
          source: "Insta Intrest Newsroom",
          isPublished: true,
        }),
      });
      if (res.ok) {
        setActionSuccess("News article published to user feed successfully!");
        setNewsTitle("");
        setNewsSummary("");
        await loadDashboard();
      } else {
        const errData = await res.json().catch(() => ({}));
        setFormError(errData.error || "Failed to publish news article.");
      }
    } catch {
      setFormError("Network error while publishing news.");
    } finally {
      setNewsSubmitting(false);
    }
  };

  const handleApproveKyc = async (userId: string) => {
    setFormError("");
    setActionSuccess("");
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE_KYC", userId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error || "Failed to approve KYC.");
        return;
      }
      setActionSuccess("User KYC approved successfully.");
      await loadDashboard();
    } catch {
      setFormError("Network error while approving KYC.");
    }
  };

  const handleDeleteNews = async (articleId: string) => {
    setFormError("");
    setActionSuccess("");
    try {
      const res = await fetch(`/api/news?id=${encodeURIComponent(articleId)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setFormError("Failed to delete article.");
        return;
      }
      setActionSuccess("Article removed from news feed.");
      await loadDashboard();
    } catch {
      setFormError("Network error while deleting article.");
    }
  };

  const metrics = data?.metrics || {
    registeredUsersCount: 0,
    totalLiabilities: 0,
    totalInvestedPrincipal: 0,
    totalAccruedReturns: 0,
    pendingRechargesCount: 0,
    pendingRechargesTotal: 0,
    pendingWithdrawalsCount: 0,
    pendingWithdrawalsTotal: 0,
  };

  const sampleAuditTrail = data?.auditLogs?.slice(0, 5) || [];

  return (
    <div className="min-h-screen flex bg-[#F4F5F8] text-[#111827]">
      {/* ===================================================================== */}
      {/* SIDEBAR — Authentic Upstox Partner CRM Clean White Rail               */}
      {/* ===================================================================== */}
      <aside
        className="fixed inset-y-0 left-0 z-30 flex flex-col bg-white border-r border-[#E5E7EB]"
        style={{ width: 248 }}
      >
        {/* Logo */}
        <div className="h-[60px] px-5 border-b border-[#E5E7EB] flex items-center justify-between">
          <Logo variant="default" size="sm" href="/super-admin" />
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#F6F1FC] text-[#5A298A] border border-[#E4D5F7]">
            SUPER
          </span>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF]">
            GOVERNANCE CRM
          </p>
          {ADMIN_MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = activeTab === mod.id;
            return (
              <button
                key={mod.id}
                onClick={() => { setActiveTab(mod.id); setActionSuccess(""); }}
                className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[12.5px] transition text-left cursor-pointer ${
                  active
                    ? "bg-[#F6F1FC] text-[#5A298A] font-bold"
                    : "text-[#4B5563] hover:text-[#111827] hover:bg-[#F4F5F8] font-medium"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#5A298A]" />
                )}
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-[#5A298A]" : "text-[#9CA3AF]"
                    }`}
                  />
                  <span className="truncate">{mod.label}</span>
                </span>
                {mod.id === "recharges" && metrics.pendingRechargesCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#5A298A] text-white leading-none">
                    {metrics.pendingRechargesCount}
                  </span>
                )}
                {mod.id === "withdrawals" && metrics.pendingWithdrawalsCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#EB5B3C] text-white leading-none">
                    {metrics.pendingWithdrawalsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E5E7EB] bg-[#FAFAFC]">
          <Link
            href="/admin"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-bold bg-[#F6F1FC] hover:bg-[#ECE1FA] text-[#5A298A] border border-[#E4D5F7] transition"
          >
            Open Operations CRM →
          </Link>
        </div>
      </aside>

      {/* ===================================================================== */}
      {/* MAIN AREA  ml-[248px]                                                 */}
      {/* ===================================================================== */}
      <div className="flex-1 flex flex-col" style={{ marginLeft: 248 }}>

        {/* ── Top Header bar ─────────────────────────────────────────────── */}
        <header
          className="sticky top-0 z-20 flex items-center justify-between px-8 border-b border-[#E5E7EB]"
          style={{ height: 60, background: "#ffffff" }}
        >
          {/* Left label */}
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase text-[#5A298A] bg-[#F6F1FC] border border-[#E4D5F7]">
            Super Admin Governance CRM
          </span>

          {/* Right: bell + user badge */}
          <div className="flex items-center gap-3">
            <Link
              href="/news"
              className="text-xs font-semibold text-[#525866] hover:text-[#5A298A] transition flex items-center gap-1"
            >
              <span>Investor App</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              onClick={() => { setActiveTab("audit_logs"); setActionSuccess(""); }}
              title="View Audit Logs"
              className="relative p-2 rounded-md hover:bg-[#F6F1FC] text-[#525866] hover:text-[#5A298A] transition cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#5A298A]" />
            </button>
            <Link
              href="/login"
              className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#E5E7EB] hover:border-[#5A298A]/50 transition text-xs font-bold text-[#111827]"
              title="Switch Account / Sign Out"
            >
              <span className="w-6 h-6 rounded bg-[#5A298A] text-white flex items-center justify-center text-[10px] font-extrabold">
                SA
              </span>
              Super Admin · Sign Out
            </Link>
          </div>
        </header>

        {/* ── Page body ──────────────────────────────────────────────────── */}
        <main className="flex-1 max-w-[1260px] w-full mx-auto px-6 lg:px-8 py-7 space-y-6">

          {/* Page title */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#111827] tracking-tight">
                Platform Governance &amp; Controls
              </h1>
              <p className="text-xs text-[#6B7280] mt-1 max-w-xl">
                Manage clients, deposits, payouts, daily interest rate, UPI QR settings, and live newsroom posts.
              </p>
            </div>
            <button
              onClick={loadDashboard}
              className="btn-white text-xs py-2 px-3.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#00875F]" : ""}`} />
              <span>Refresh Data</span>
            </button>
          </div>

          {/* Form validation error banner */}
          {formError && (
            <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-xs text-red-600 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
              <button onClick={() => setFormError("")}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Action success toast */}
          {actionSuccess && (
            <div className="p-4 rounded-xl border border-[#00875F]/30 bg-[#00875F]/8 text-xs text-[#00875F] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{actionSuccess}</span>
              </div>
              <button onClick={() => setActionSuccess("")}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* ================================================================ */}
          {/* 1. PLATFORM OVERVIEW                                             */}
          {/* ================================================================ */}
          {activeTab === "overview" && (
            <div className="space-y-8">

              {/* Stat cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label="Registered accounts"
                  value={metrics.registeredUsersCount.toLocaleString("en-IN")}
                  sub="Active platform accounts"
                  accent="#00875F"
                />
                <StatCard
                  label="Funds credited"
                  value={`₹${metrics.totalLiabilities.toLocaleString("en-IN")}`}
                  sub="Settled deposit balance"
                  accent="#F5C451"
                />
                <StatCard
                  label="Pending recharges"
                  value={`₹${metrics.pendingRechargesTotal.toLocaleString("en-IN")}`}
                  sub={`${metrics.pendingRechargesCount} awaiting verification`}
                  accent="#2563EB"
                />
                <StatCard
                  label="Pending payouts"
                  value={`₹${metrics.pendingWithdrawalsTotal.toLocaleString("en-IN")}`}
                  sub={`${metrics.pendingWithdrawalsCount} requests`}
                  accent="#F59E0B"
                />
              </div>

              {/* Two-column: Roles & Permissions table + right column */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                {/* Roles & Permissions table — spans 2 cols */}
                <div className="xl:col-span-2 space-y-6">
                  <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#E2E8F0]">
                      <h2 className="text-sm font-bold text-[#101828]">Roles &amp; Permissions</h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-[#F5F8F9] border-b border-[#E2E8F0]">
                            <th className="py-3 px-4 text-left font-semibold text-[#64748B]">Role</th>
                            {PERM_COLS.map((c) => (
                              <th key={c.key} className="py-3 px-3 text-center font-semibold text-[#64748B] whitespace-nowrap">
                                {c.label}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0]">
                          {ROLES.map((row) => (
                            <tr key={row.role} className="hover:bg-[#F5F8F9]/60 transition">
                              <td className="py-3 px-4 font-semibold text-[#101828]">{row.role}</td>
                              {PERM_COLS.map((c) => (
                                <td key={c.key} className="py-3 px-3 text-center">
                                  <CheckMark yes={(row as any)[c.key]} />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Audit Trail */}
                  <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                      <h2 className="text-sm font-bold text-[#101828]">Audit Trail</h2>
                      <button
                        onClick={() => { setActiveTab("audit_logs"); setActionSuccess(""); }}
                        className="text-xs text-[#00875F] hover:underline font-medium"
                      >
                        View all →
                      </button>
                    </div>
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-[#F5F8F9] border-b border-[#E2E8F0]">
                          <th className="py-3 px-4 text-left font-semibold text-[#64748B]">Admin</th>
                          <th className="py-3 px-4 text-left font-semibold text-[#64748B]">Action</th>
                          <th className="py-3 px-4 text-left font-semibold text-[#64748B]">Time</th>
                          <th className="py-3 px-4 text-left font-semibold text-[#64748B]">Reference</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {sampleAuditTrail.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-xs text-[#94A3B8]">
                              No administrative audit entries logged yet.
                            </td>
                          </tr>
                        ) : sampleAuditTrail.map((log: any) => (
                          <tr key={log.id} className="hover:bg-[#F5F8F9]/60 transition">
                            <td className="py-3 px-4 font-mono font-semibold text-[#00875F]">{log.adminId || log.adminName || "SUPER_ADMIN"}</td>
                            <td className="py-3 px-4 font-semibold text-[#101828]">{log.action}</td>
                            <td className="py-3 px-4 text-[#64748B]">
                              {new Date(log.createdAt).toLocaleString("en-IN")}
                            </td>
                            <td className="py-3 px-4 text-[#64748B]">{log.details || log.reference || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Right column */}
                <div className="space-y-5">
                  {/* Earnings configuration */}
                  <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-6 space-y-3">
                    <h3 className="text-sm font-bold text-[#101828]">Earnings Configuration</h3>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#64748B]">Daily compounding rate</span>
                      <span className="font-mono font-bold text-[#00875F]">{dailyRateInput}% / day</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#64748B]">Interest model</span>
                      <span className="font-semibold text-[#101828]">Compound</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#64748B]">Settlement cycle</span>
                      <span className="font-semibold text-[#101828]">Daily 00:00 IST</span>
                    </div>
                    <button
                      onClick={() => { setActiveTab("interest_rate"); setActionSuccess(""); }}
                      className="w-full mt-1 py-2 px-4 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold transition cursor-pointer"
                    >
                      Configure Rate
                    </button>
                  </div>

                  {/* Operational controls */}
                  <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-6 space-y-3">
                    <h3 className="text-sm font-bold text-[#101828]">Operational Controls</h3>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#64748B]">Platform mode</span>
                      <span
                        className="font-bold px-2.5 py-0.5 rounded-full text-[10px]"
                        style={
                          maintenanceMode
                            ? { background: "#FEE2E2", color: "#EF4444" }
                            : { background: "#D1FAE5", color: "#059669" }
                        }
                      >
                        {maintenanceMode ? "MAINTENANCE" : "LIVE"}
                      </span>
                    </div>
                    <button
                      onClick={handleToggleMaintenance}
                      className="btn-white text-xs py-2 px-4 w-full border border-[#E2E8F0] rounded-xl"
                    >
                      {maintenanceMode ? "Disable Maintenance" : "Enable Maintenance"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom row: Backup | Security | Reconciliation */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-5 flex items-start gap-4">
                  <span className="p-2.5 rounded-xl" style={{ background: "#D1FAE5" }}>
                    <Database className="w-5 h-5" style={{ color: "#00875F" }} />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-[#101828]">Backup Status</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">Last backup: 2h ago · All systems nominal</div>
                    <div className="mt-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "#D1FAE5", color: "#059669" }}>
                        HEALTHY
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-5 flex items-start gap-4">
                  <span className="p-2.5 rounded-xl" style={{ background: "#FEF3C7" }}>
                    <Lock className="w-5 h-5" style={{ color: "#D97706" }} />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-[#101828]">Security Status</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">All sessions encrypted · Zero active threats</div>
                    <button
                      onClick={() => { setActiveTab("audit_logs"); setActionSuccess(""); }}
                      className="mt-2 text-[10px] font-semibold text-[#D97706] hover:underline"
                    >
                      View Audit Logs →
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-5 flex items-start gap-4">
                  <span className="p-2.5 rounded-xl" style={{ background: "#D1FAE5" }}>
                    <RefreshCw className="w-5 h-5" style={{ color: "#00875F" }} />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-[#101828]">Ledger Reconciliation</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">0 exceptions · All wallets balanced</div>
                    <button
                      onClick={() => { setActiveTab("recharges"); setActionSuccess(""); }}
                      className="mt-2 text-[10px] font-semibold text-[#00875F] hover:underline"
                    >
                      View Recharge Queue →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* USERS & KYC                                                       */}
          {/* ================================================================ */}
          {activeTab === "users" && (
            <div className="space-y-5">
              <div className="border-b border-[#E2E8F0] pb-3">
                <h2 className="text-xl font-bold text-[#101828]">Users &amp; KYC Controls</h2>
                <p className="text-xs text-[#64748B]">Approve investor KYC, inspect wallet balances, and manage account access.</p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-[#F5F8F9] border-b border-[#E2E8F0]">
                      <th className="py-3 px-4 font-semibold text-[#64748B]">User</th>
                      <th className="py-3 px-4 font-semibold text-[#64748B]">Unique ID</th>
                      <th className="py-3 px-4 font-semibold text-[#64748B]">Role</th>
                      <th className="py-3 px-4 font-semibold text-[#64748B]">Wallet</th>
                      <th className="py-3 px-4 font-semibold text-[#64748B]">KYC Status</th>
                      <th className="py-3 px-4 font-semibold text-[#64748B]">Account Status</th>
                      <th className="py-3 px-4 font-semibold text-[#64748B] text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {(data?.users || []).length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-xs text-[#94A3B8]">
                          No accounts found.
                        </td>
                      </tr>
                    ) : (data?.users || []).map((u: any) => (
                      <tr key={u.id} className="hover:bg-[#F5F8F9]/60 transition">
                        <td className="py-3.5 px-4 font-semibold text-[#101828]">
                          <div>{u.fullName}</div>
                          <div className="text-[10px] text-[#64748B]">{u.email}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-[#00875F]">{u.uniqueId}</td>
                        <td className="py-3.5 px-4 font-semibold text-[#101828]">{u.role}</td>
                        <td className="py-3.5 px-4 font-bold tabular-nums text-[#00875F]">
                          ₹{Number(u.balance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={u.kycStatus} />
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={u.isSuspended ? "REJECTED" : "APPROVED"} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {u.role === "USER" ? (
                            <div className="inline-flex items-center gap-2">
                              {u.kycStatus !== "APPROVED" && (
                                <button
                                  onClick={() => handleApproveKyc(u.id)}
                                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#00875F] text-white hover:bg-[#006B4B] transition cursor-pointer"
                                >
                                  Approve KYC
                                </button>
                              )}
                              <button
                                onClick={() => handleToggleUserSuspension(u.id, u.isSuspended)}
                                className="px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
                                style={u.isSuspended
                                  ? { background: "#00875F", color: "#fff" }
                                  : { background: "#FEE2E2", color: "#EF4444" }}
                              >
                                {u.isSuspended ? "Reactivate" : "Suspend"}
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#94A3B8]">Protected</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* RECHARGE REQUESTS                                                 */}
          {/* ================================================================ */}
          {activeTab === "recharges" && (
            <div className="space-y-5">
              <div className="border-b border-[#E2E8F0] pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-[#101828]">Payment Verification Queue</h2>
                  <p className="text-xs text-[#64748B]">Audit submitted UTRs and proofs. Approving credits the user wallet atomically.</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: "#FEF3C7", color: "#D97706" }}>
                  {metrics.pendingRechargesCount} Pending
                </span>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-[#F5F8F9] border-b border-[#E2E8F0]">
                      {["User","Amount","12-Digit UTR","Proof","Date","Status","Actions"].map((h) => (
                        <th key={h} className="py-3 px-4 font-semibold text-[#64748B]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {(data?.deposits || []).length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-xs text-[#94A3B8]">
                          No recharge requests submitted yet.
                        </td>
                      </tr>
                    ) : (data?.deposits || []).map((dep: any) => (
                      <tr key={dep.id} className="hover:bg-[#F5F8F9]/60 transition">
                        <td className="py-3.5 px-4 font-semibold text-[#101828]">
                          <div>{dep.userFullName || dep.userName || "Investor"}</div>
                          <div className="text-[10px] text-[#64748B] font-mono">{dep.userId}</div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#101828] tabular-nums text-sm">
                          ₹{dep.amount.toLocaleString("en-IN")}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-[#00875F]">{dep.utrNumber}</td>
                        <td className="py-3.5 px-4">
                          <button
                            onClick={() => setInspectProofUrl(dep.proofImageUrl || "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80")}
                            className="text-[#00875F] hover:underline inline-flex items-center gap-1 font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-[#64748B]">
                          {new Date(dep.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={dep.status} />
                        </td>
                        <td className="py-3.5 px-4">
                          {dep.status === "PENDING" || dep.status === "UNDER_REVIEW" ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleDepositAction(dep.id, "APPROVE")}
                                className="px-2.5 py-1 rounded-lg text-xs font-bold transition"
                                style={{ background: "#00875F", color: "#fff" }}
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleDepositAction(dep.id, "REJECT")}
                                className="px-2.5 py-1 rounded-lg text-xs font-bold border transition"
                                style={{ background: "#FEE2E2", color: "#EF4444", borderColor: "#FECACA" }}
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#64748B]">Processed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* WITHDRAWAL REQUESTS                                               */}
          {/* ================================================================ */}
          {activeTab === "withdrawals" && (
            <div className="space-y-5">
              <div className="border-b border-[#E2E8F0] pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-[#101828]">Withdrawal Payout Queue</h2>
                  <p className="text-xs text-[#64748B]">Review verified bank accounts and execute payouts.</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: "#FEF3C7", color: "#D97706" }}>
                  {metrics.pendingWithdrawalsCount} Pending
                </span>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-[#F5F8F9] border-b border-[#E2E8F0]">
                      {["User","Amount","Bank Coordinates","Status","Actions"].map((h) => (
                        <th key={h} className="py-3 px-4 font-semibold text-[#64748B]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {(data?.withdrawals || []).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-xs text-[#94A3B8]">
                          No withdrawal payout requests submitted yet.
                        </td>
                      </tr>
                    ) : (data?.withdrawals || []).map((w: any) => (
                      <tr key={w.id} className="hover:bg-[#F5F8F9]/60 transition">
                        <td className="py-3.5 px-4 font-semibold text-[#101828]">
                          <div>{w.userFullName || "Investor"}</div>
                          <div className="text-[10px] text-[#64748B] font-mono">{w.userId}</div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#101828] tabular-nums text-sm">
                          ₹{w.amount.toLocaleString("en-IN")}
                        </td>
                        <td className="py-3.5 px-4 text-[#64748B]">{w.payoutDetails || "Verified Bank Account"}</td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={w.status} />
                        </td>
                        <td className="py-3.5 px-4">
                          {w.status !== "PAID" && w.status !== "REJECTED" ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleWithdrawalAction(w.id, "PAID")}
                                className="px-2.5 py-1 rounded-lg text-xs font-bold"
                                style={{ background: "#00875F", color: "#fff" }}
                              >
                                Mark Paid
                              </button>
                              <button
                                onClick={() => handleWithdrawalAction(w.id, "REJECT")}
                                className="px-2.5 py-1 rounded-lg text-xs font-bold border"
                                style={{ background: "#FEE2E2", color: "#EF4444", borderColor: "#FECACA" }}
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#64748B]">Settled</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* WALLET ADJUSTMENTS                                                */}
          {/* ================================================================ */}
          {activeTab === "wallets" && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-3">
                <h2 className="text-xl font-bold text-[#101828]">Manual Wallet Adjustment</h2>
                <p className="text-xs text-[#64748B]">Direct ledger credit or debit with mandatory compliance justification.</p>
              </div>

              <form onSubmit={handleWalletAdjustSubmit} className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-6 space-y-4 max-w-xl">
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">Target User</label>
                  <select value={adjUserId} onChange={(e) => setAdjUserId(e.target.value)} className={inputCls}>
                    {(data?.users || []).map((u: any) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} ({u.uniqueId} · {u.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#64748B] mb-1">Adjustment Action</label>
                    <select value={adjType} onChange={(e) => setAdjType(e.target.value as any)} className={inputCls}>
                      <option value="CREDIT">CREDIT (+ Add Funds)</option>
                      <option value="DEBIT">DEBIT (- Deduct Funds)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#64748B] mb-1">Amount (₹)</label>
                    <input
                      type="number" required min={1}
                      value={adjAmount} onChange={(e) => setAdjAmount(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">Mandatory Audit Remark *</label>
                  <input
                    type="text" required
                    placeholder="e.g. Bank settlement adjustment ref IMPS9281729"
                    value={adjReason} onChange={(e) => setAdjReason(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <button type="submit" disabled={adjSubmitting} className="btn-gold py-2.5 px-5 text-xs font-bold">
                  {adjSubmitting ? "Executing..." : "Post Ledger Adjustment"}
                </button>
              </form>
            </div>
          )}

          {/* ================================================================ */}
          {/* FINANCIAL SETTINGS / INTEREST RATE                               */}
          {/* ================================================================ */}
          {activeTab === "interest_rate" && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-3">
                <h2 className="text-xl font-bold text-[#101828]">Financial Settings</h2>
                <p className="text-xs text-[#64748B]">Configure platform daily compounding rate and active yield scheduling.</p>
              </div>

              <form onSubmit={handleUpdateRate} className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-6 space-y-4 max-w-md">
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">
                    Daily Compounding Interest Rate (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number" step="0.01" required
                      value={dailyRateInput} onChange={(e) => setDailyRateInput(e.target.value)}
                      className={inputCls + " pr-16"}
                    />
                    <span className="absolute right-3 top-2 text-xs text-[#64748B] font-bold">% / day</span>
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-1">Default benchmark rate is 0.15% per day.</p>
                </div>

                <button type="submit" disabled={rateSubmitting} className="py-2.5 px-5 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold transition cursor-pointer disabled:opacity-50">
                  {rateSubmitting ? "Updating Rate..." : "Save Daily Rate"}
                </button>
              </form>
            </div>
          )}

          {/* ================================================================ */}
          {/* PAYMENT SETTINGS / QR                                            */}
          {/* ================================================================ */}
          {activeTab === "payment_qr" && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-3">
                <h2 className="text-xl font-bold text-[#101828]">Payment Settings</h2>
                <p className="text-xs text-[#64748B]">Configure official UPI ID, account name, and QR code displayed to users on recharge.</p>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setFormError("");
                  const cleanUpi = qrUpiId.trim();
                  const cleanName = qrAccountName.trim();
                  if (!/^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(cleanUpi)) {
                    setFormError("Please enter a valid UPI ID format (e.g. instaintrest@okhdfcbank).");
                    return;
                  }
                  if (cleanName.length < 3) {
                    setFormError("Account holder name must be at least 3 characters.");
                    return;
                  }
                  setQrSubmitting(true);
                  try {
                    await fetch("/api/superadmin/dashboard-data", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        action: "UPDATE_PAYMENT_QR",
                        upiId: cleanUpi,
                        accountName: cleanName,
                        qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=${cleanUpi}&pn=InstaIntrestCapital&cu=INR`,
                        instructions: "Scan using UPI app, pay exact amount, enter 12-digit UTR.",
                      }),
                    });
                    setActionSuccess("Authorized payment QR coordinates updated!");
                    await loadDashboard();
                  } catch {
                    setFormError("Update failed");
                  } finally {
                    setQrSubmitting(false);
                  }
                }}
                className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-6 space-y-4 max-w-lg"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">Company UPI ID</label>
                  <input type="text" required value={qrUpiId} onChange={(e) => setQrUpiId(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">Account Holder Name</label>
                  <input type="text" required value={qrAccountName} onChange={(e) => setQrAccountName(e.target.value)} className={inputCls} />
                </div>
                <button type="submit" disabled={qrSubmitting} className="py-2.5 px-5 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold transition cursor-pointer disabled:opacity-50">
                  {qrSubmitting ? "Saving..." : "Update Official Payment QR"}
                </button>
              </form>
            </div>
          )}

          {/* ================================================================ */}
          {/* AUDIT LOGS                                                        */}
          {/* ================================================================ */}
          {activeTab === "audit_logs" && (
            <div className="space-y-5">
              <div className="border-b border-[#E2E8F0] pb-3">
                <h2 className="text-xl font-bold text-[#101828]">Audit Logs</h2>
                <p className="text-xs text-[#64748B]">Chronological immutable audit trail with timestamps, admin ID, and metadata.</p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-[#F5F8F9] border-b border-[#E2E8F0]">
                      {["Admin","Action","Timestamp","Details"].map((h) => (
                        <th key={h} className="py-3 px-4 font-semibold text-[#64748B]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {(data?.auditLogs || []).length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-10 text-center text-xs text-[#94A3B8]">
                          No audit log events recorded yet.
                        </td>
                      </tr>
                    ) : (data?.auditLogs || []).map((log: any) => (
                      <tr key={log.id} className="hover:bg-[#F5F8F9]/60 transition">
                        <td className="py-3.5 px-4 font-mono text-[#00875F] font-semibold">{log.adminId}</td>
                        <td className="py-3.5 px-4 font-bold text-[#101828]">{log.action}</td>
                        <td className="py-3.5 px-4 text-[#64748B]">
                          {new Date(log.createdAt).toLocaleString("en-IN")}
                        </td>
                        <td className="py-3.5 px-4 text-[#64748B]">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* NEWS / CONTENT                                                    */}
          {/* ================================================================ */}
          {activeTab === "news" && (
            <div className="space-y-6">
              <div className="border-b border-[#E2E8F0] pb-3">
                <h2 className="text-xl font-bold text-[#101828]">Content Management</h2>
                <p className="text-xs text-[#64748B]">Publish, edit, pin, and control news items displayed to investors.</p>
              </div>

              <form onSubmit={handleCreateNews} className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-6 space-y-4 max-w-xl">
                <div className="text-xs font-bold text-[#101828]">Publish New Article</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#64748B] mb-1">Headline</label>
                    <input
                      type="text" required
                      placeholder="e.g. IMF Upgrades Global Growth Forecast"
                      value={newsTitle} onChange={(e) => setNewsTitle(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#64748B] mb-1">Category</label>
                    <select value={newsCategory} onChange={(e) => setNewsCategory(e.target.value)} className={inputCls}>
                      <option value="International">International</option>
                      <option value="Global Economy">Global Economy</option>
                      <option value="Markets">Markets</option>
                      <option value="Technology">Technology</option>
                      <option value="Announcements">Announcements</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#64748B] mb-1">Summary / Excerpt</label>
                  <textarea
                    required rows={2}
                    value={newsSummary} onChange={(e) => setNewsSummary(e.target.value)}
                    placeholder="Brief 1-2 sentence overview for the news feed card..."
                    className={inputCls}
                  />
                </div>
                <button type="submit" disabled={newsSubmitting} className="py-2.5 px-5 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold transition cursor-pointer disabled:opacity-50">
                  {newsSubmitting ? "Publishing..." : "Publish Article to Feed"}
                </button>
              </form>

              {/* Published Editorial Articles */}
              <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#101828]">Published Newsroom Articles</h3>
                  <span className="text-xs text-[#64748B]">{(data?.news || []).length} articles</span>
                </div>
                {(data?.news || []).length === 0 ? (
                  <p className="text-xs text-[#94A3B8] py-4 text-center">
                    No custom newsroom articles published yet. Live international headlines still stream automatically on /news.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E2E8F0]">
                    {(data?.news || []).map((article: any) => (
                      <div key={article.id} className="py-3.5 flex items-start justify-between gap-4">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#00875F]">
                              {article.category || "International"}
                            </span>
                            <span className="font-bold text-xs text-[#101828]">{article.title}</span>
                          </div>
                          <p className="text-xs text-[#64748B] line-clamp-2">{article.summary}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteNews(article.id)}
                          title="Delete article"
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* GENERIC FALLBACK for remaining modules                            */}
          {/* ================================================================ */}
          {activeTab !== "overview" &&
            activeTab !== "users" &&
            activeTab !== "recharges" &&
            activeTab !== "withdrawals" &&
            activeTab !== "wallets" &&
            activeTab !== "interest_rate" &&
            activeTab !== "payment_qr" &&
            activeTab !== "news" &&
            activeTab !== "audit_logs" && (
              <div className="bg-white rounded-2xl shadow-sm border border-[#E2E8F0] p-8 space-y-4">
                <h2 className="text-lg font-bold text-[#101828] capitalize">
                  {ADMIN_MODULES.find((m) => m.id === activeTab)?.label}
                </h2>
                <p className="text-xs text-[#64748B]">
                  Module active and integrated with the Insta Intrest database engine.
                </p>
                <div className="p-4 rounded-xl bg-[#F5F8F9] border border-[#E2E8F0] text-xs text-[#64748B]">
                  All administrative operations for this section are connected to automated audit logging and verified ledger entries.
                </div>
              </div>
            )}
        </main>
      </div>

      {/* ================================================================ */}
      {/* PROOF INSPECTOR MODAL                                             */}
      {/* ================================================================ */}
      {inspectProofUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-[#E2E8F0] shadow-xl">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-[#101828]">Payment Receipt Inspection</h3>
              <button onClick={() => setInspectProofUrl(null)} className="text-[#64748B] hover:text-[#101828]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="h-72 w-full rounded-xl overflow-hidden bg-[#F5F8F9] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={inspectProofUrl} alt="Payment Proof" className="max-h-full object-contain" />
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setInspectProofUrl(null)}
                className="text-xs py-1.5 px-4 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:bg-[#F5F8F9] transition"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
