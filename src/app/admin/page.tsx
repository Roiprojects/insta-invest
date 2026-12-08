"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import {
  CreditCard,
  ShieldCheck,
  Coins,
  Headphones,
  CheckCircle2,
  Eye,
  ChevronRight,
  FileCheck,
  RefreshCw,
  X,
  Copy,
  AlertCircle,
  XCircle,
} from "lucide-react";

export default function AdminWorkspacePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Deposit Review Modal state
  const [inspectDeposit, setInspectDeposit] = useState<any | null>(null);
  const [depositRejectReason, setDepositRejectReason] = useState("");
  const [showDepositReject, setShowDepositReject] = useState(false);
  const [copiedUtr, setCopiedUtr] = useState(false);

  // Inline withdrawal reject state
  const [rejectWithdrawalId, setRejectWithdrawalId] = useState<string | null>(null);
  const [withdrawalRejectReason, setWithdrawalRejectReason] = useState("");

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
    const onFocus = () => loadAdminData();
    window.addEventListener("focus", onFocus);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") loadAdminData();
    }, 20000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(timer);
    };
  }, [loadAdminData]);

  const deposits = data?.deposits || [];
  const withdrawals = data?.withdrawals || [];
  const tickets = data?.tickets || [];
  const users = data?.users || [];

  const pendingDepositsCount = deposits.filter(
    (d: any) => d.status === "PENDING" || d.status === "UNDER_REVIEW"
  ).length;
  const pendingWithdrawalsCount = withdrawals.filter(
    (w: any) => w.status === "PENDING" || w.status === "UNDER_REVIEW" || w.status === "PROCESSING"
  ).length;
  const pendingKycCount = users.filter(
    (u: any) => u.role === "USER" && u.kycStatus !== "APPROVED"
  ).length;
  const openTicketsCount = tickets.filter((t: any) => t.status === "OPEN").length;

  const summaryCards = [
    { label: "Payment reviews", count: pendingDepositsCount, href: "/admin/payments", icon: CreditCard },
    { label: "KYC reviews", count: pendingKycCount, href: "/admin/kyc", icon: ShieldCheck },
    { label: "Pending payouts", count: pendingWithdrawalsCount, href: "/admin/withdrawals", icon: Coins },
    { label: "Open tickets", count: openTicketsCount, href: "/admin/support", icon: Headphones },
  ];

  const handleDepositAction = async (depositId: string, action: "APPROVE" | "REJECT", reason?: string) => {
    if (action === "REJECT" && (!reason || reason.trim().length < 5)) {
      setFeedback({ type: "error", text: "Enter a rejection reason (min 5 characters)." });
      return;
    }

    setActionLoading(depositId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/deposits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          depositId,
          action,
          rejectionReason: reason?.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to process deposit.");
      setFeedback({
        type: "success",
        text:
          action === "APPROVE"
            ? `Deposit approved and credited to the investor's wallet!`
            : `Deposit rejected and user notified.`,
      });
      setInspectDeposit(null);
      setShowDepositReject(false);
      setDepositRejectReason("");
      await loadAdminData();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to process payment review.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleWithdrawalAction = async (withdrawalId: string, action: "PAID" | "REJECT", reason?: string) => {
    if (action === "REJECT" && (!reason || reason.trim().length < 5)) {
      setFeedback({ type: "error", text: "Enter a rejection reason (min 5 characters)." });
      return;
    }

    setActionLoading(withdrawalId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          withdrawalId,
          action,
          payoutReference: action === "PAID" ? `IMPS-${withdrawalId}` : undefined,
          rejectionReason: reason?.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update withdrawal.");
      setFeedback({
        type: "success",
        text: `Withdrawal marked as ${action}.`,
      });
      setRejectWithdrawalId(null);
      setWithdrawalRejectReason("");
      await loadAdminData();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to process withdrawal action.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-widest uppercase text-[#5A298A] mb-1">
            ADMIN OPERATIONS
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
            Operations Control Center
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Inspect payment screenshots &amp; 12-digit UTRs, credit user wallets, and process bank withdrawals.
          </p>
        </div>

        <button
          onClick={loadAdminData}
          className="h-9 px-3.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#5A298A]/40 text-xs font-semibold text-[#4B5563] hover:text-[#5A298A] flex items-center gap-1.5 cursor-pointer transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Action Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white rounded-xl border border-[#E8EBF0] p-5 flex items-center justify-between hover:border-[#5A298A]/45 shadow-[0_2px_8px_rgba(16,24,40,0.03)] transition group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#F4EFFA] text-[#5A298A] border border-[#E6DCF2] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-[#6B7280] font-medium">{card.label}</div>
                  <div className="text-2xl font-extrabold text-[#111827] tabular-nums mt-0.5">
                    {card.count}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#5A298A] transition" />
            </Link>
          );
        })}
      </div>

      {/* Payment Verification Queue */}
      <div className="bg-white rounded-xl border border-[#E8EBF0] shadow-[0_2px_10px_rgba(16,24,40,0.03)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EAECEF] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#111827]">Payment Verification Queue</h2>
            <p className="text-xs text-[#6B7280]">
              Click &quot;Inspect &amp; Verify&quot; to view the uploaded UPI screenshot &amp; 12-digit UTR before crediting the wallet.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#F4EFFA] text-[#5A298A] text-xs font-bold">
            {pendingDepositsCount} Pending
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAECEF] text-[#6B7280] font-semibold bg-[#F9FAFB] text-[11px] uppercase">
                <th className="py-3 px-4">Investor</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">12-Digit UTR</th>
                <th className="py-3 px-4">Receipt</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {deposits.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-[#9CA3AF]">
                    No deposit verification requests yet. Investor UPI recharges will appear here.
                  </td>
                </tr>
              ) : (
                deposits.map((item: any) => (
                  <tr key={item.id} className="hover:bg-[#FAFAFC] transition">
                    <td className="py-3.5 px-4 font-semibold text-[#111827]">
                      <div>{item.userFullName || item.userName || "Investor"}</div>
                      <div className="text-[10px] text-[#6B7280] font-mono">{item.userEmail || item.userId}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#00875F] tabular-nums text-sm">
                      ₹{Number(item.amount).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#5A298A]">
                      {item.utrNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.proofImageUrl ? (
                        <button
                          onClick={() => {
                            setInspectDeposit(item);
                            setShowDepositReject(false);
                            setDepositRejectReason("");
                          }}
                          className="text-[#5A298A] hover:underline inline-flex items-center gap-1 font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> View Screenshot
                        </button>
                      ) : (
                        <span className="text-[#9CA3AF]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#6B7280] whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {item.status === "PENDING" || item.status === "UNDER_REVIEW" ? (
                        <button
                          onClick={() => {
                            setInspectDeposit(item);
                            setShowDepositReject(false);
                            setDepositRejectReason("");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect &amp; Verify
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#9CA3AF]">Processed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Withdrawal Payout Queue */}
      <div className="bg-white rounded-xl border border-[#E8EBF0] shadow-[0_2px_10px_rgba(16,24,40,0.03)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EAECEF] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#111827]">Withdrawal Payout Queue</h2>
            <p className="text-xs text-[#6B7280]">
              Execute bank settlements for verified user withdrawal requests.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#F4EFFA] text-[#5A298A] text-xs font-bold">
            {pendingWithdrawalsCount} Pending
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAECEF] text-[#6B7280] font-semibold bg-[#F9FAFB] text-[11px] uppercase">
                <th className="py-3 px-4">Investor</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Bank Destination</th>
                <th className="py-3 px-4">Requested On</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {withdrawals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-[#9CA3AF]">
                    No withdrawal payout requests in queue.
                  </td>
                </tr>
              ) : (
                withdrawals.map((w: any) => (
                  <tr key={w.id} className="hover:bg-[#FAFAFC] transition">
                    <td className="py-3.5 px-4 font-semibold text-[#111827]">
                      <div>{w.userFullName || "Investor"}</div>
                      <div className="text-[10px] text-[#6B7280] font-mono">{w.userId}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#111827] tabular-nums">
                      ₹{Number(w.amount).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4 text-[#4B5563]">
                      {w.payoutDetails || "Verified Bank Account"}
                    </td>
                    <td className="py-3.5 px-4 text-[#6B7280] whitespace-nowrap">
                      {new Date(w.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={w.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {w.status !== "PAID" && w.status !== "REJECTED" ? (
                        rejectWithdrawalId === w.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <input
                              type="text"
                              value={withdrawalRejectReason}
                              onChange={(e) => setWithdrawalRejectReason(e.target.value)}
                              placeholder="Reason (min 5 chars)"
                              className="h-7 px-2 rounded-md border border-[#D1D5DB] text-[11px] w-40"
                            />
                            <button
                              onClick={() => handleWithdrawalAction(w.id, "REJECT", withdrawalRejectReason)}
                              disabled={actionLoading === w.id}
                              className="px-2.5 py-1 rounded-md bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setRejectWithdrawalId(null)}
                              className="px-2 py-1 rounded-md bg-[#F3F4F6] text-[#4B5563] text-[11px] font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => handleWithdrawalAction(w.id, "PAID")}
                              disabled={actionLoading === w.id}
                              className="px-3 py-1 rounded-lg bg-[#00875F] hover:bg-[#006E4E] text-white text-xs font-bold cursor-pointer transition"
                            >
                              Mark Paid
                            </button>
                            <button
                              onClick={() => {
                                setRejectWithdrawalId(w.id);
                                setWithdrawalRejectReason("");
                              }}
                              className="px-3 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        )
                      ) : (
                        <span className="text-[11px] text-[#9CA3AF]">Settled</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Audit Notice */}
      <div className="p-4 rounded-xl bg-white border border-[#E8EBF0] flex items-center gap-2.5 text-xs text-[#6B7280]">
        <FileCheck className="w-4 h-4 text-[#5A298A] shrink-0" />
        <span>
          All deposit approvals, rejections, and bank settlements are recorded in the immutable audit ledger.
        </span>
      </div>

      {/* ── Deposit Receipt Inspection & Approval Modal ── */}
      {inspectDeposit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
          onClick={() => setInspectDeposit(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-[#E8EBF0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#F3F4F6] flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-[#111827]">Verify Payment &amp; Credit Wallet</h3>
                <p className="text-xs text-[#6B7280]">
                  Match the 12-digit UTR and screenshot against your UPI bank statement.
                </p>
              </div>
              <button
                onClick={() => setInspectDeposit(null)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs">
              {/* Details Box */}
              <div className="rounded-xl bg-[#F4EFFA]/50 border border-[#E6DCF2] p-4 space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-[#6B7280]">Deposit Amount</span>
                  <span className="text-lg font-extrabold text-[#00875F] tabular-nums">
                    ₹{Number(inspectDeposit.amount).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#6B7280]">12-Digit UTR</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-sm text-[#5A298A]">
                      {inspectDeposit.utrNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(String(inspectDeposit.utrNumber || ""));
                        setCopiedUtr(true);
                        setTimeout(() => setCopiedUtr(false), 1500);
                      }}
                      className="p-1 rounded bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-[#5A298A] cursor-pointer"
                      title="Copy UTR"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    {copiedUtr && <span className="text-[10px] text-[#00875F] font-bold">Copied</span>}
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Investor</span>
                  <span className="font-semibold text-[#111827]">
                    {inspectDeposit.userFullName || inspectDeposit.userEmail || inspectDeposit.userId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Submitted</span>
                  <span className="text-[#374151]">
                    {new Date(inspectDeposit.createdAt).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Screenshot Preview */}
              {inspectDeposit.proofImageUrl ? (
                <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3">
                  <p className="text-[11px] font-semibold text-[#6B7280] mb-2">
                    Attached Payment Screenshot
                  </p>
                  <div className="max-h-[420px] flex items-center justify-center overflow-auto rounded-lg bg-white border border-[#E5E7EB] p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={inspectDeposit.proofImageUrl}
                      alt="Payment Receipt"
                      className="max-h-[400px] w-auto object-contain"
                    />
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800">
                  No payment screenshot attached to this request.
                </div>
              )}

              {/* Reject Box */}
              {showDepositReject && (
                <div className="space-y-2 pt-2 border-t border-[#F3F4F6]">
                  <label className="block font-semibold text-[#374151]">Rejection Reason</label>
                  <input
                    type="text"
                    value={depositRejectReason}
                    onChange={(e) => setDepositRejectReason(e.target.value)}
                    placeholder="e.g. UTR not found on bank statement or amount mismatch"
                    className="w-full h-10 px-3 rounded-lg border border-[#D1D5DB] focus:border-red-500 focus:outline-none text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowDepositReject(false)}
                      className="px-3 py-1.5 rounded-lg bg-[#F3F4F6] text-[#4B5563] font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleDepositAction(inspectDeposit.id, "REJECT", depositRejectReason)
                      }
                      disabled={actionLoading === inspectDeposit.id}
                      className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer disabled:opacity-50"
                    >
                      Confirm Reject
                    </button>
                  </div>
                </div>
              )}

              {/* Primary Approve / Reject Action Buttons */}
              {(inspectDeposit.status === "PENDING" || inspectDeposit.status === "UNDER_REVIEW") &&
                !showDepositReject && (
                  <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#F3F4F6]">
                    <button
                      type="button"
                      onClick={() => setShowDepositReject(true)}
                      className="px-4 py-2.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject Deposit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDepositAction(inspectDeposit.id, "APPROVE")}
                      disabled={actionLoading === inspectDeposit.id}
                      className="px-5 py-2.5 rounded-lg bg-[#00875F] hover:bg-[#006E4E] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {actionLoading === inspectDeposit.id
                        ? "Crediting..."
                        : "Approve & Credit Wallet"}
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
