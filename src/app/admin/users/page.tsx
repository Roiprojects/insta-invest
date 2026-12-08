"use client";

import React, { useState, useEffect } from "react";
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
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // KYC Inspection Modal state
  const [inspectUser, setInspectUser] = useState<UserRecord | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setUsers(json.users || []);
        setKycDocs(json.kycDocuments || []);
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to load user directory." });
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
      setInspectUser(null);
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
      setFeedback({ type: "error", text: "Please enter a clear rejection reason (min 5 characters)." });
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
      setInspectUser(null);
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

  const filtered = users.filter((u) => {
    if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.fullName || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.uniqueId || "").toLowerCase().includes(q)
    );
  });

  const investorCount = users.filter((u) => u.role === "USER").length;
  const inspectedDoc = inspectUser ? getKycForUser(inspectUser.id) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#5A298A] tracking-wider uppercase">
            USER DIRECTORY
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight mt-0.5">
            Platform Accounts ({users.length})
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            {investorCount} investor accounts · Inspect KYC documents before approving and manage account access.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="h-9 px-3.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#5A298A]/40 text-xs font-semibold text-[#4B5563] hover:text-[#5A298A] flex items-center gap-2 self-start sm:self-auto cursor-pointer transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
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

      {/* Filters */}
      <div className="bg-white rounded-xl border border-[#E8EBF0] p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or user ID..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#E5E7EB] focus:border-[#5A298A] focus:outline-none text-xs"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {["ALL", "USER", "ADMIN", "SUPER_ADMIN"].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                roleFilter === r
                  ? "bg-[#5A298A] text-white"
                  : "bg-[#F3F4F6] text-[#4B5563] hover:bg-[#F4EFFA] hover:text-[#5A298A]"
              }`}
            >
              {r === "ALL" ? "All Roles" : r.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#E8EBF0] overflow-hidden shadow-[0_2px_10px_rgba(16,24,40,0.03)]">
        {loading ? (
          <div className="py-12 text-center text-xs text-[#6B7280]">Loading accounts...</div>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center space-y-2">
            <Users className="w-8 h-8 text-[#9CA3AF] mx-auto" />
            <p className="text-sm font-semibold text-[#111827]">No matching accounts</p>
            <p className="text-xs text-[#6B7280]">
              New investor accounts appear here automatically after OTP sign-in.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9FAFB] border-b border-[#EAECEF] text-[#6B7280] text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Wallet Balance</th>
                  <th className="py-3 px-4 font-semibold">KYC Status</th>
                  <th className="py-3 px-4 font-semibold">Account State</th>
                  <th className="py-3 px-4 font-semibold text-right">Quick Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {filtered.map((u) => {
                  const doc = getKycForUser(u.id);
                  return (
                    <tr key={u.id} className="hover:bg-[#FAFAFC] transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#111827]">{u.fullName}</div>
                        <div className="text-[11px] text-[#6B7280]">
                          {u.email} · <span className="font-mono">{u.uniqueId}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#F3F4F6] text-[#374151]">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold tabular-nums text-[#00875F]">
                        ₹{(u.balance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col items-start gap-0.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              u.kycStatus === "APPROVED"
                                ? "bg-emerald-50 text-emerald-700"
                                : u.kycStatus === "REJECTED"
                                ? "bg-red-50 text-red-700"
                                : u.kycStatus === "UNDER_REVIEW"
                                ? "bg-[#F4EFFA] text-[#5A298A]"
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
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.isSuspended
                              ? "bg-red-50 text-red-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {u.isSuspended ? "SUSPENDED" : "ACTIVE"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {u.role === "USER" ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setInspectUser(u);
                                setShowRejectBox(false);
                                setRejectReason("");
                              }}
                              className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-[#5A298A] hover:bg-[#491E73] text-white inline-flex items-center gap-1.5 cursor-pointer transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Review KYC
                            </button>
                            <button
                              onClick={() => handleToggleSuspend(u)}
                              disabled={actionLoading === u.id}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                                u.isSuspended
                                  ? "bg-[#00875F] text-white hover:bg-[#006E4E]"
                                  : "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                              }`}
                            >
                              <Ban className="w-3 h-3" />
                              {u.isSuspended ? "Reactivate" : "Suspend"}
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#9CA3AF]">Protected Staff</span>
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

      {/* ── KYC Document Inspection Modal ── */}
      {inspectUser && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setInspectUser(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#E8EBF0] max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#F3F4F6] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#5A298A]" />
                <h2 className="text-sm font-bold text-[#111827]">KYC Verification Details</h2>
              </div>
              <button
                onClick={() => setInspectUser(null)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs">
              <div className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Account Holder</span>
                  <span className="font-bold text-[#111827]">{inspectedDoc?.fullName || inspectUser.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Email / ID</span>
                  <span className="font-semibold text-[#111827]">{inspectUser.email} ({inspectUser.uniqueId})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Current KYC Status</span>
                  <span className="font-bold text-[#5A298A]">{inspectUser.kycStatus || "PENDING"}</span>
                </div>
              </div>

              {inspectedDoc ? (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[#E6DCF2] bg-[#F4EFFA]/40 p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">Document Type</span>
                      <span className="font-bold text-[#5A298A]">{inspectedDoc.documentType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">Document Number</span>
                      <span className="font-mono font-bold text-[#111827] text-sm">
                        {inspectedDoc.documentNumber}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">Submitted On</span>
                      <span className="text-[#374151]">
                        {new Date(inspectedDoc.createdAt).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  {inspectedDoc.documentUrl && (
                    <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3">
                      <p className="text-[11px] font-semibold text-[#6B7280] mb-2">Uploaded ID Photo</p>
                      <div className="max-h-[420px] flex items-center justify-center overflow-auto rounded-lg bg-white border border-[#E5E7EB] p-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={inspectedDoc.documentUrl}
                          alt="KYC Document"
                          className="max-h-[400px] w-auto object-contain"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
                  <strong>No KYC document uploaded yet.</strong> Ask the investor to submit their PAN/Aadhaar and ID photo under Account → Overview &amp; KYC.
                </div>
              )}

              {showRejectBox && (
                <div className="space-y-2 pt-2 border-t border-[#F3F4F6]">
                  <label className="block font-semibold text-[#374151]">Rejection Reason</label>
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="e.g. Blurry document photo or mismatched PAN number"
                    className="w-full h-10 px-3 rounded-lg border border-[#D1D5DB] focus:border-red-500 focus:outline-none text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowRejectBox(false)}
                      className="px-3 py-1.5 rounded-lg bg-[#F3F4F6] text-[#4B5563] font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectKyc(inspectUser)}
                      disabled={actionLoading === `kyc-${inspectUser.id}`}
                      className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer disabled:opacity-50"
                    >
                      Confirm Reject
                    </button>
                  </div>
                </div>
              )}

              {inspectUser.kycStatus !== "APPROVED" && !showRejectBox && (
                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#F3F4F6]">
                  <button
                    type="button"
                    onClick={() => setShowRejectBox(true)}
                    className="px-4 py-2 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject KYC
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApproveKyc(inspectUser)}
                    disabled={actionLoading === `kyc-${inspectUser.id}`}
                    className="px-4 py-2 rounded-lg bg-[#00875F] hover:bg-[#006E4E] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Approve KYC
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
