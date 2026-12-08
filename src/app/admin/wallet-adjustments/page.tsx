"use client";

import React, { useState, useEffect } from "react";
import { Sliders, CheckCircle2, AlertCircle, RefreshCw, ShieldAlert } from "lucide-react";

interface UserOption {
  id: string;
  uniqueId: string;
  fullName: string;
  email: string;
  role: string;
  balance: number;
}

export default function AdminWalletAdjustmentsPage() {
  const [users, setUsers] = useState<UserOption[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [userId, setUserId] = useState("");
  const [type, setType] = useState<"CREDIT" | "DEBIT">("CREDIT");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        const investorList = (json.users || []).filter((u: UserOption) => u.role === "USER");
        setUsers(investorList);
        if (investorList.length > 0 && !userId) {
          setUserId(investorList[0].id);
        }
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to load investor list." });
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const selectedUser = users.find((u) => u.id === userId);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!userId) {
      setFeedback({ type: "error", text: "Please select an investor account." });
      return;
    }

    const numAmt = Number(amount);
    if (!Number.isFinite(numAmt) || numAmt < 1 || numAmt > 10000000) {
      setFeedback({ type: "error", text: "Amount must be between ₹1 and ₹1,00,00,000." });
      return;
    }

    if (type === "DEBIT" && selectedUser && numAmt > selectedUser.balance) {
      setFeedback({
        type: "error",
        text: `Cannot debit ₹${numAmt.toLocaleString("en-IN")}. User's available balance is ₹${selectedUser.balance.toLocaleString("en-IN")}.`,
      });
      return;
    }

    const cleanReason = reason.trim();
    if (cleanReason.length < 5) {
      setFeedback({ type: "error", text: "Audit remark must be at least 5 characters." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          type,
          amount: numAmt,
          reason: cleanReason,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Wallet adjustment failed.");
      }
      setFeedback({
        type: "success",
        text: `${type === "CREDIT" ? "Credited" : "Debited"} ₹${numAmt.toLocaleString("en-IN")} successfully. New wallet balance: ₹${Number(json.newBalance).toLocaleString("en-IN")}.`,
      });
      setAmount("");
      setReason("");
      fetchUsers();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to execute adjustment.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#5A298A] tracking-wider uppercase">
            LEDGER CONTROL
          </span>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight mt-0.5">
            Manual Wallet Adjustments
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Execute audited manual credits or debits directly to an investor&apos;s wallet ledger.
          </p>
        </div>
        <button
          onClick={fetchUsers}
          className="btn-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingUsers ? "animate-spin" : ""}`} />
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

      {!loadingUsers && users.length === 0 ? (
        <div className="card p-10 text-center space-y-2">
          <ShieldAlert className="w-8 h-8 text-[#94A3B8] mx-auto" />
          <p className="text-sm font-bold text-[#0F172A]">No Investor Accounts Yet</p>
          <p className="text-xs text-[#64748B]">
            Wallet adjustments become available as soon as investors sign up on the platform.
          </p>
        </div>
      ) : (
        <form onSubmit={handleAdjust} className="card p-6 space-y-5">
          <div>
            <label className="form-label">Select Investor Account</label>
            <select
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="input-field text-xs"
              required
            >
              <option value="">-- Choose an investor --</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName} ({u.email}) — Available: ₹{(u.balance || 0).toLocaleString("en-IN")}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Adjustment Type</label>
              <div className="grid grid-cols-2 gap-2">
                {(["CREDIT", "DEBIT"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      type === t
                        ? t === "CREDIT"
                          ? "bg-[#00875F] text-white border-[#00875F]"
                          : "bg-red-600 text-white border-red-600"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    {t === "CREDIT" ? "+ Credit" : "- Debit"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="form-label">Amount (₹)</label>
              <input
                type="number"
                min={1}
                max={10000000}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Min ₹1, Max ₹1,00,00,000"
                className="input-field text-xs tabular-nums"
                required
              />
            </div>
          </div>

          <div>
            <label className="form-label">Mandatory Audit Remark</label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this adjustment is being applied (min 5 characters)..."
              className="input-field text-xs resize-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !userId}
            className="w-full py-3 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition"
          >
            <Sliders className="w-4 h-4" />
            {submitting ? "Posting Ledger Entry..." : `Execute ${type} Adjustment`}
          </button>
        </form>
      )}
    </div>
  );
}
