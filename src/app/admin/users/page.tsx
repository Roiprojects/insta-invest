"use client";

import React, { useState, useEffect } from "react";
import { Search, RefreshCw, ShieldCheck, Ban, CheckCircle2, Users, AlertCircle } from "lucide-react";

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

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data");
      if (res.ok) {
        const json = await res.json();
        setUsers(json.users || []);
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to load user directory." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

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
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE_KYC", userId: user.id }),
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#00875F] tracking-wider uppercase">
            USER DIRECTORY
          </span>
          <h1 className="font-editorial text-3xl font-bold text-[#0F172A] mt-0.5">
            Platform Accounts ({users.length})
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            {investorCount} investor accounts · Manage KYC approvals and account status in one click.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="btn-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 self-start sm:self-auto cursor-pointer"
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
      <div className="card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or user ID..."
            className="input-field pl-9 text-xs py-2"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {["ALL", "USER", "ADMIN", "SUPER_ADMIN"].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                roleFilter === r
                  ? "bg-[#004D38] text-white"
                  : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
              }`}
            >
              {r === "ALL" ? "All Roles" : r.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-[#64748B]">Loading accounts...</div>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center space-y-2">
            <Users className="w-8 h-8 text-[#94A3B8] mx-auto" />
            <p className="text-sm font-semibold text-[#0F172A]">No matching accounts</p>
            <p className="text-xs text-[#64748B]">
              New investor accounts will appear here automatically after OTP sign-in.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Wallet Balance</th>
                  <th className="py-3 px-4 font-semibold">KYC Status</th>
                  <th className="py-3 px-4 font-semibold">Account State</th>
                  <th className="py-3 px-4 font-semibold text-right">Quick Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F8FAFC] transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#0F172A]">{u.fullName}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {u.email} · <span className="font-mono">{u.uniqueId}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#F1F5F9] text-[#334155]">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold tabular-nums text-[#00875F]">
                      ₹{(u.balance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.kycStatus === "APPROVED"
                            ? "bg-emerald-50 text-emerald-700"
                            : u.kycStatus === "REJECTED"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {u.kycStatus || "PENDING"}
                      </span>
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
                          {u.kycStatus !== "APPROVED" && (
                            <button
                              onClick={() => handleApproveKyc(u)}
                              disabled={actionLoading === `kyc-${u.id}`}
                              className="btn-emerald px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <ShieldCheck className="w-3 h-3" />
                              Approve KYC
                            </button>
                          )}
                          <button
                            onClick={() => handleToggleSuspend(u)}
                            disabled={actionLoading === u.id}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                              u.isSuspended
                                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                : "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                            }`}
                          >
                            <Ban className="w-3 h-3" />
                            {u.isSuspended ? "Reactivate" : "Suspend"}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#94A3B8]">Protected Staff</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
