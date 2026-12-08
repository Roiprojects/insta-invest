"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  RefreshCw,
  ShieldCheck,
  Ban,
  CheckCircle2,
  Users,
  AlertCircle,
  Eye,
  X,
  XCircle,
  FileText,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Sliders,
} from "lucide-react";

interface UserRecord {
  id: string;
  uniqueId: string;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  kycStatus: string;
  isActive: boolean;
  isSuspended: boolean;
  balance: number;
  createdAt: string;
}

interface KycDoc {
  id: string;
  userId: string;
  documentType?: string;
  documentNumber?: string;
  fullName?: string;
  documentUrl?: string;
  status: string;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [kycDocs, setKycDocs] = useState<KycDoc[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [investments, setInvestments] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [kycFilter, setKycFilter] = useState("ALL");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Client 360° Slide-Over Drawer state
  const [selectedClient, setSelectedClient] = useState<UserRecord | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        const nextUsers: UserRecord[] = json.users || [];
        setUsers(nextUsers);
        setKycDocs(json.kycDocuments || []);
        setDeposits(json.deposits || []);
        setWithdrawals(json.withdrawals || []);
        setInvestments(json.investments || []);
        if (selectedClient) {
          const refreshed = nextUsers.find((u) => u.id === selectedClient.id);
          if (refreshed) setSelectedClient(refreshed);
        }
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to load client directory." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    const onFocus = () => fetchUsers();
    window.addEventListener("focus", onFocus);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") fetchUsers();
    }, 20000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(timer);
    };
  }, []);

  const getKycForUser = (userId: string) =>
    kycDocs.find((d) => d.userId === userId) || null;

  const handleToggleSuspend = async (user: UserRecord) => {
    setActionLoading(user.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TOGGLE_USER_SUSPENSION",
          userId: user.id,
          isSuspended: !user.isSuspended,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update user status.");
      setFeedback({
        type: "success",
        text: `${user.fullName} has been ${user.isSuspended ? "reactivated" : "suspended"}.`,
      });
      fetchUsers();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Action failed.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleApproveKyc = async (user: UserRecord) => {
    setActionLoading(`kyc-${user.id}`);
    setFeedback(null);
    const doc = getKycForUser(user.id);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "APPROVE_KYC",
          userId: user.id,
          kycDocId: doc?.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to approve KYC.");
      setFeedback({ type: "success", text: `KYC approved for ${user.fullName}.` });
      fetchUsers();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "KYC action failed.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectKyc = async (user: UserRecord) => {
    const cleanReason = rejectReason.trim();
    if (cleanReason.length < 5) {
      setFeedback({ type: "error", text: "Enter a rejection reason (minimum 5 characters)." });
      return;
    }
    setActionLoading(`kyc-${user.id}`);
    setFeedback(null);
    const doc = getKycForUser(user.id);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REJECT_KYC",
          userId: user.id,
          kycDocId: doc?.id,
          reason: cleanReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to reject KYC.");
      setFeedback({ type: "success", text: `KYC rejected for ${user.fullName}.` });
      setRejectReason("");
      setShowRejectBox(false);
      fetchUsers();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Rejection failed.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const investors = users.filter((u) => u.role === "USER");
  const kycApprovedCount = investors.filter((u) => u.kycStatus === "APPROVED").length;
  const kycPendingCount = investors.filter((u) => u.kycStatus !== "APPROVED").length;
  const totalWalletAum = investors.reduce((s, u) => s + Number(u.balance || 0), 0);

  const filtered = users.filter((u) => {
    if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
    if (kycFilter === "APPROVED" && u.kycStatus !== "APPROVED") return false;
    if (kycFilter === "PENDING" && u.kycStatus === "APPROVED") return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.fullName || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.uniqueId || "").toLowerCase().includes(q)
    );
  });

  // Client 360° computed data
  const clientDoc = selectedClient ? getKycForUser(selectedClient.id) : null;
  const clientDeposits = selectedClient
    ? deposits.filter((d) => d.userId === selectedClient.id)
    : [];
  const clientWithdrawals = selectedClient
    ? withdrawals.filter((w) => w.userId === selectedClient.id)
    : [];
  const clientInvestments = selectedClient
    ? investments.filter((i) => i.userId === selectedClient.id)
    : [];
  const clientInvestedTotal = clientInvestments
    .filter((i) => i.status === "ACTIVE")
    .reduce((s, i) => s + Number(i.principalAmount || 0), 0);
  const clientApprovedDeposits = clientDeposits
    .filter((d) => d.status === "APPROVED")
    .reduce((s, d) => s + Number(d.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#5A298A] tracking-wider uppercase">
            CLIENT 360° CRM
          </span>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight mt-0.5">
            Client Directory &amp; Accounts
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            Click any client to inspect their full 360° profile, KYC ID photo, wallet balance, and deposit history.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="h-9 px-3.5 rounded-md bg-white border border-[#E5E7EB] hover:border-[#5A298A]/50 text-xs font-bold text-[#4B5563] hover:text-[#5A298A] flex items-center gap-2 self-start sm:self-auto cursor-pointer transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Sync CRM
        </button>
      </div>

      {/* 4 Upstox CRM KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
            Total Clients
          </p>
          <p className="text-2xl font-extrabold text-[#111827] tabular-nums mt-1">
            {investors.length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
            KYC Verified
          </p>
          <p className="text-2xl font-extrabold text-[#00B386] tabular-nums mt-1">
            {kycApprovedCount}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
            KYC Pending
          </p>
          <p className="text-2xl font-extrabold text-[#5A298A] tabular-nums mt-1">
            {kycPendingCount}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
            Client Wallet AUM
          </p>
          <p className="text-2xl font-extrabold text-[#111827] tabular-nums mt-1">
            ₹{totalWalletAum.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-lg text-xs font-semibold flex items-center gap-2 border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-red-50 text-red-700 border-red-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client by name, email, or account ID..."
            className="w-full h-9 pl-9 pr-3 rounded-md border border-[#E5E7EB] focus:border-[#5A298A] focus:outline-none text-xs"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {["ALL", "USER", "ADMIN", "SUPER_ADMIN"].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition cursor-pointer ${
                roleFilter === r
                  ? "bg-[#5A298A] text-white"
                  : "bg-[#F4F5F8] text-[#4B5563] hover:bg-[#F6F1FC] hover:text-[#5A298A]"
              }`}
            >
              {r === "ALL" ? "All Accounts" : r.replace("_", " ")}
            </button>
          ))}
          <span className="text-[#D1D5DB] hidden sm:inline">|</span>
          {[
            { id: "ALL", label: "Any KYC" },
            { id: "PENDING", label: "KYC Pending" },
            { id: "APPROVED", label: "Verified" },
          ].map((k) => (
            <button
              key={k.id}
              onClick={() => setKycFilter(k.id)}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                kycFilter === k.id
                  ? "bg-[#F6F1FC] text-[#5A298A] border border-[#E4D5F7]"
                  : "bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>
      </div>

      {/* Client Table */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-[#6B7280]">Loading CRM directory...</div>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center space-y-2">
            <Users className="w-8 h-8 text-[#9CA3AF] mx-auto" />
            <p className="text-sm font-bold text-[#111827]">No matching clients</p>
            <p className="text-xs text-[#6B7280]">
              New investor signups sync automatically into this CRM.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAFC] border-b border-[#E5E7EB] text-[#6B7280] text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 font-bold">Client</th>
                  <th className="py-3 px-4 font-bold">Role</th>
                  <th className="py-3 px-4 font-bold">Wallet</th>
                  <th className="py-3 px-4 font-bold">KYC Status</th>
                  <th className="py-3 px-4 font-bold">State</th>
                  <th className="py-3 px-4 font-bold text-right">CRM Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {filtered.map((u) => {
                  const doc = getKycForUser(u.id);
                  return (
                    <tr
                      key={u.id}
                      onClick={() => {
                        if (u.role === "USER") {
                          setSelectedClient(u);
                          setShowRejectBox(false);
                          setRejectReason("");
                        }
                      }}
                      className={`hover:bg-[#F6F1FC]/40 transition ${
                        u.role === "USER" ? "cursor-pointer" : ""
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-md bg-[#F6F1FC] text-[#5A298A] font-bold text-xs flex items-center justify-center shrink-0">
                            {(u.fullName?.[0] || "U").toUpperCase()}
                          </span>
                          <div>
                            <div className="font-bold text-[#111827]">{u.fullName}</div>
                            <div className="text-[11px] text-[#6B7280]">
                              {u.email} · <span className="font-mono">{u.uniqueId}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#F4F5F8] text-[#374151]">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold tabular-nums text-[#00B386]">
                        ₹{(u.balance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col items-start gap-0.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              u.kycStatus === "APPROVED"
                                ? "bg-emerald-50 text-[#00B386]"
                                : u.kycStatus === "REJECTED"
                                ? "bg-red-50 text-[#EB5B3C]"
                                : u.kycStatus === "UNDER_REVIEW"
                                ? "bg-[#F6F1FC] text-[#5A298A]"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {u.kycStatus || "PENDING"}
                          </span>
                          {doc && (
                            <span className="text-[10px] text-[#6B7280] font-mono">
                              {doc.documentType}: {doc.documentNumber}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            u.isSuspended
                              ? "bg-red-50 text-[#EB5B3C]"
                              : "bg-emerald-50 text-[#00B386]"
                          }`}
                        >
                          {u.isSuspended ? "SUSPENDED" : "ACTIVE"}
                        </span>
                      </td>
                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {u.role === "USER" ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setSelectedClient(u);
                                setShowRejectBox(false);
                                setRejectReason("");
                              }}
                              className="px-3 py-1.5 rounded-md text-[11px] font-bold bg-[#5A298A] hover:bg-[#491E73] text-white inline-flex items-center gap-1.5 cursor-pointer transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Client 360°
                            </button>
                            <button
                              onClick={() => handleToggleSuspend(u)}
                              disabled={actionLoading === u.id}
                              className={`px-2.5 py-1.5 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                                u.isSuspended
                                  ? "bg-[#00B386] text-white hover:bg-[#009A73]"
                                  : "bg-red-50 text-[#EB5B3C] hover:bg-red-100 border border-red-200"
                              }`}
                            >
                              <Ban className="w-3 h-3" />
                              {u.isSuspended ? "Reactivate" : "Suspend"}
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#9CA3AF]">Staff Account</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Upstox Client 360° Slide-Over CRM Drawer ── */}
      {selectedClient && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex justify-end"
          onClick={() => setSelectedClient(null)}
        >
          <div
            className="w-full max-w-xl bg-white h-full overflow-y-auto shadow-2xl border-l border-[#E5E7EB] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-[#E5E7EB] px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#5A298A] text-white font-bold text-sm flex items-center justify-center">
                  {(selectedClient.fullName?.[0] || "U").toUpperCase()}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#111827]">
                    {clientDoc?.fullName || selectedClient.fullName}
                  </h2>
                  <p className="text-[11px] text-[#6B7280]">
                    {selectedClient.email} · <span className="font-mono">{selectedClient.uniqueId}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedClient(null)}
                className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F4F5F8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 space-y-6 text-xs flex-1">
              {/* 4 Client Financial Tiles */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg bg-[#F6F1FC] border border-[#E4D5F7]">
                  <p className="text-[10px] font-bold uppercase text-[#5A298A]">Wallet Balance</p>
                  <p className="text-lg font-extrabold text-[#111827] tabular-nums mt-0.5">
                    ₹{(selectedClient.balance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200">
                  <p className="text-[10px] font-bold uppercase text-[#00875F]">Active Principal</p>
                  <p className="text-lg font-extrabold text-[#00875F] tabular-nums mt-0.5">
                    ₹{clientInvestedTotal.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#FAFAFC] border border-[#E5E7EB]">
                  <p className="text-[10px] font-bold uppercase text-[#6B7280]">Approved Deposits</p>
                  <p className="text-base font-bold text-[#111827] tabular-nums mt-0.5">
                    ₹{clientApprovedDeposits.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#FAFAFC] border border-[#E5E7EB]">
                  <p className="text-[10px] font-bold uppercase text-[#6B7280]">Withdrawal Requests</p>
                  <p className="text-base font-bold text-[#111827] tabular-nums mt-0.5">
                    {clientWithdrawals.length}
                  </p>
                </div>
              </div>

              {/* Quick CRM Actions */}
              <div className="flex items-center gap-2">
                <Link
                  href="/admin/wallet-adjustments"
                  className="flex-1 py-2 px-3 rounded-md bg-[#F6F1FC] hover:bg-[#ECE1FA] text-[#5A298A] font-bold text-center inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  Credit / Debit Wallet
                </Link>
                <button
                  onClick={() => handleToggleSuspend(selectedClient)}
                  disabled={actionLoading === selectedClient.id}
                  className={`flex-1 py-2 px-3 rounded-md font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    selectedClient.isSuspended
                      ? "bg-[#00B386] text-white"
                      : "bg-red-50 text-[#EB5B3C] border border-red-200 hover:bg-red-100"
                  }`}
                >
                  <Ban className="w-3.5 h-3.5" />
                  {selectedClient.isSuspended ? "Reactivate Account" : "Suspend Account"}
                </button>
              </div>

              {/* KYC Verification Block */}
              <div className="rounded-xl border border-[#E5E7EB] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#111827] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#5A298A]" />
                    KYC Verification Profile
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#F6F1FC] text-[#5A298A] text-[10px] font-bold">
                    {selectedClient.kycStatus || "PENDING"}
                  </span>
                </div>

                {clientDoc ? (
                  <div className="space-y-3">
                    <div className="rounded-lg bg-[#FAFAFC] border border-[#E5E7EB] p-3 space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-[#6B7280]">Document Type</span>
                        <span className="font-bold text-[#5A298A]">{clientDoc.documentType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6B7280]">Document Number</span>
                        <span className="font-mono font-bold text-[#111827]">
                          {clientDoc.documentNumber}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6B7280]">Uploaded On</span>
                        <span className="text-[#374151]">
                          {new Date(clientDoc.createdAt).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    {clientDoc.documentUrl && (
                      <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={clientDoc.documentUrl}
                          alt="KYC Document"
                          className="max-h-[360px] w-auto mx-auto object-contain rounded"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
                    No KYC document submitted by this client yet.
                  </div>
                )}

                {showRejectBox && (
                  <div className="space-y-2 pt-2 border-t border-[#F3F4F6]">
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Rejection reason (min 5 chars)..."
                      className="w-full h-9 px-3 rounded-md border border-[#D1D5DB] focus:border-red-500 focus:outline-none text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRejectBox(false)}
                        className="px-3 py-1.5 rounded-md bg-[#F3F4F6] text-[#4B5563] font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectKyc(selectedClient)}
                        disabled={actionLoading === `kyc-${selectedClient.id}`}
                        className="px-3.5 py-1.5 rounded-md bg-[#EB5B3C] text-white font-bold cursor-pointer"
                      >
                        Confirm Reject
                      </button>
                    </div>
                  </div>
                )}

                {selectedClient.kycStatus !== "APPROVED" && !showRejectBox && (
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowRejectBox(true)}
                      className="px-3.5 py-2 rounded-md bg-red-50 hover:bg-red-100 border border-red-200 text-[#EB5B3C] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproveKyc(selectedClient)}
                      disabled={actionLoading === `kyc-${selectedClient.id}`}
                      className="px-4 py-2 rounded-md bg-[#00B386] hover:bg-[#009A73] text-white font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Approve KYC
                    </button>
                  </div>
                )}
              </div>

              {/* Client Recent Activity Timeline */}
              <div className="rounded-xl border border-[#E5E7EB] p-4 space-y-3">
                <h3 className="font-bold text-[#111827] flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-[#5A298A]" />
                  Recent Client Activity
                </h3>
                {clientDeposits.length === 0 && clientWithdrawals.length === 0 ? (
                  <p className="text-[#6B7280] text-center py-4">
                    No deposit or withdrawal activity for this client yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F3F4F6]">
                    {[
                      ...clientDeposits.map((d) => ({
                        id: `d-${d.id}`,
                        label: `Deposit · UTR ${d.utrNumber}`,
                        amount: Number(d.amount),
                        status: d.status,
                        positive: true,
                        date: d.createdAt,
                      })),
                      ...clientWithdrawals.map((w) => ({
                        id: `w-${w.id}`,
                        label: `Withdrawal · ${w.payoutDetails || "Bank"}`,
                        amount: Number(w.amount),
                        status: w.status,
                        positive: false,
                        date: w.createdAt,
                      })),
                    ]
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 8)
                      .map((ev) => (
                        <div key={ev.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-6 h-6 rounded flex items-center justify-center shrink-0 ${
                                ev.positive
                                  ? "bg-emerald-50 text-[#00B386]"
                                  : "bg-red-50 text-[#EB5B3C]"
                              }`}
                            >
                              {ev.positive ? (
                                <ArrowDownLeft className="w-3.5 h-3.5" />
                              ) : (
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#111827] truncate">{ev.label}</p>
                              <p className="text-[10px] text-[#6B7280]">
                                {new Date(ev.date).toLocaleString("en-IN")}
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p
                              className={`font-bold tabular-nums ${
                                ev.positive ? "text-[#00B386]" : "text-[#111827]"
                              }`}
                            >
                              {ev.positive ? "+" : "-"}₹{ev.amount.toLocaleString("en-IN")}
                            </p>
                            <p className="text-[10px] font-bold text-[#5A298A]">{ev.status}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
