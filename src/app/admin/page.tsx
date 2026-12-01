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
} from "lucide-react";

export default function AdminWorkspacePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [inspectProofUrl, setInspectProofUrl] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data");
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
  const pendingKycCount = users.filter((u: any) => u.kycStatus === "PENDING").length;
  const openTicketsCount = tickets.filter((t: any) => t.status === "OPEN").length;

  const summaryCards = [
    { label: "Payment reviews", count: pendingDepositsCount, href: "/admin/payments", icon: CreditCard },
    { label: "KYC reviews", count: pendingKycCount, href: "/admin/kyc", icon: ShieldCheck },
    { label: "Pending payouts", count: pendingWithdrawalsCount, href: "/admin/withdrawals", icon: Coins },
    { label: "Open tickets", count: openTicketsCount, href: "/admin/support", icon: Headphones },
  ];

  const handleDepositAction = async (depositId: string, action: "APPROVE" | "REJECT") => {
    const reason =
      action === "REJECT"
        ? prompt("Enter rejection reason for customer notification:", "UTR mismatch or invalid payment receipt")
        : undefined;
    if (action === "REJECT" && !reason) return;

    try {
      const res = await fetch("/api/admin/deposits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          depositId,
          action,
          rejectionReason: reason,
        }),
      });
      if (res.ok) {
        setActionMessage(
          `Recharge ${depositId} has been ${action === "APPROVE" ? "approved and credited to user wallet" : "rejected"}.`
        );
        await loadAdminData();
      }
    } catch {
      setActionMessage("Failed to process payment review.");
    }
  };

  const handleWithdrawalAction = async (withdrawalId: string, action: "PAID" | "REJECT") => {
    const reason =
      action === "REJECT" ? prompt("Enter rejection reason:", "Bank details could not be verified") : undefined;
    if (action === "REJECT" && !reason) return;

    try {
      const res = await fetch("/api/admin/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          withdrawalId,
          action,
          payoutReference: action === "PAID" ? `IMPS-${withdrawalId}` : undefined,
          rejectionReason: reason,
        }),
      });
      if (res.ok) {
        setActionMessage(`Withdrawal ${withdrawalId} marked as ${action}.`);
        await loadAdminData();
      }
    } catch {
      setActionMessage("Failed to process withdrawal action.");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-widest uppercase text-[#00875F] mb-1">
            ADMIN OPERATIONS
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#101828] tracking-tight">
            Operations Control Center
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Verify user recharges, execute withdrawal payouts, and manage support inquiries.
          </p>
        </div>

        <button onClick={loadAdminData} className="btn-white text-xs py-2 px-3.5">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#00875F]" : ""}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Action Feedback Banner */}
      {actionMessage && (
        <div className="p-4 rounded-xl bg-[#F0FDF8] border border-[#00875F]/25 text-xs text-[#00875F] font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{actionMessage}</span>
          </div>
          <button onClick={() => setActionMessage(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="card p-5 flex items-center justify-between hover:border-[#00875F]/40 transition group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#F0FDF8] text-[#00875F] border border-[#00875F]/15 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#00875F]" />
                </div>
                <div>
                  <div className="text-xs text-[#64748B] font-medium">{card.label}</div>
                  <div className="text-2xl font-extrabold text-[#101828] tabular-nums mt-0.5">
                    {card.count}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#00875F] transition" />
            </Link>
          );
        })}
      </div>

      {/* Payment Verification Queue */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#101828]">Payment Verification Queue</h2>
            <p className="text-xs text-[#64748B]">
              Verify submitted UTR references and credit user wallets atomically.
            </p>
          </div>
          <span className="badge badge-pending">{pendingDepositsCount} Pending</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B] font-semibold bg-[#F8FAFC]">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">UTR Reference</th>
                <th className="py-3 px-4">Proof</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7]">
              {deposits.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-xs text-[#94A3B8]">
                    No payment verification requests in queue.
                  </td>
                </tr>
              ) : (
                deposits.map((item: any) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC] transition">
                    <td className="py-3.5 px-4 font-semibold text-[#101828]">
                      <div>{item.userFullName || item.userName || "Investor"}</div>
                      <div className="text-[10px] text-[#64748B] font-mono">{item.userId}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#101828] tabular-nums">
                      ₹{Number(item.amount).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#00875F]">
                      {item.utrNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.proofImageUrl ? (
                        <button
                          onClick={() => setInspectProofUrl(item.proofImageUrl)}
                          className="text-[#00875F] hover:underline inline-flex items-center gap-1 font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                      ) : (
                        <span className="text-[#94A3B8]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#64748B]">
                      {new Date(item.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {item.status === "PENDING" || item.status === "UNDER_REVIEW" ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleDepositAction(item.id, "APPROVE")}
                            className="btn-emerald text-xs py-1 px-3"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleDepositAction(item.id, "REJECT")}
                            className="px-3 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#94A3B8]">Processed</span>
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
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#101828]">Withdrawal Payout Queue</h2>
            <p className="text-xs text-[#64748B]">
              Execute bank settlements for verified user withdrawal requests.
            </p>
          </div>
          <span className="badge badge-pending">{pendingWithdrawalsCount} Pending</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-[#64748B] font-semibold bg-[#F8FAFC]">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Bank Destination</th>
                <th className="py-3 px-4">Requested On</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7]">
              {withdrawals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-[#94A3B8]">
                    No withdrawal payout requests in queue.
                  </td>
                </tr>
              ) : (
                withdrawals.map((w: any) => (
                  <tr key={w.id} className="hover:bg-[#F8FAFC] transition">
                    <td className="py-3.5 px-4 font-semibold text-[#101828]">
                      <div>{w.userFullName || "Investor"}</div>
                      <div className="text-[10px] text-[#64748B] font-mono">{w.userId}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#101828] tabular-nums">
                      ₹{Number(w.amount).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4 text-[#64748B]">
                      {w.payoutDetails || "Verified Bank Account"}
                    </td>
                    <td className="py-3.5 px-4 text-[#64748B]">
                      {new Date(w.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={w.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {w.status !== "PAID" && w.status !== "REJECTED" ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleWithdrawalAction(w.id, "PAID")}
                            className="btn-emerald text-xs py-1 px-3"
                          >
                            Mark Paid
                          </button>
                          <button
                            onClick={() => handleWithdrawalAction(w.id, "REJECT")}
                            className="px-3 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#94A3B8]">Settled</span>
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
      <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] flex items-center gap-2.5 text-xs text-[#64748B]">
        <FileCheck className="w-4 h-4 text-[#00875F] shrink-0" />
        <span>
          All financial actions are recorded in the immutable ledger with administrator ID, timestamp, and reference metadata.
        </span>
      </div>

      {/* Proof Modal */}
      {inspectProofUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setInspectProofUrl(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-[#E2E8F0] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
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
          </div>
        </div>
      )}
    </div>
  );
}
