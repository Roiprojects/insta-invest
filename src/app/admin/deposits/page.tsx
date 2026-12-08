"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Search, ExternalLink, AlertCircle, RefreshCw } from "lucide-react";

export default function AdminDepositsPage() {
  const [deposits, setDeposits] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchDeposits = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/deposits", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setDeposits(data.deposits || []);
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to load deposits." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeposits();
  }, []);

  const handleAction = async (depositId: string, action: "APPROVE" | "REJECT", reason = "") => {
    if (action === "REJECT" && reason.trim().length < 5) {
      setFeedback({ type: "error", text: "Please enter a rejection reason (minimum 5 characters)." });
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
          rejectionReason: reason.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Action failed");
      }

      setFeedback({
        type: "success",
        text:
          action === "APPROVE"
            ? "Deposit approved and user wallet credited via atomic ledger."
            : "Deposit rejected.",
      });
      setRejectId(null);
      setRejectReason("");
      fetchDeposits();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Error executing action",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = deposits.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (d.utrNumber || "").toLowerCase().includes(q) ||
      (d.userFullName && d.userFullName.toLowerCase().includes(q)) ||
      (d.userEmail && d.userEmail.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-widest uppercase text-[#5A298A] mb-1">
            PAYMENT OPERATIONS
          </p>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight">
            Manual Deposit Verification Queue
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Review submitted UTR references against bank statements and credit wallets with an immutable audit record.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by UTR or user..."
              className="input-field pl-9 py-2 text-xs"
            />
          </div>
          <button
            onClick={fetchDeposits}
            className="btn-white p-2 rounded-xl cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl p-3.5 text-xs font-semibold flex items-center gap-2 border ${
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

      <div className="card overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-[#64748B]">Loading deposits queue...</div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#64748B]">
            No deposit records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Amount</th>
                  <th className="py-3 px-4 font-semibold">UTR Reference</th>
                  <th className="py-3 px-4 font-semibold">Proof</th>
                  <th className="py-3 px-4 font-semibold">Submitted</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F8FAFC] transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#0F172A]">{d.userFullName || "Investor"}</div>
                      <div className="text-[#64748B] text-[11px]">{d.userEmail || d.userPhone}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-[#00875F] tabular-nums text-sm">
                      ₹{Number(d.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#0F172A]">
                      {d.utrNumber}
                    </td>
                    <td className="py-3 px-4">
                      {d.proofImageUrl ? (
                        <a
                          href={d.proofImageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#00875F] hover:underline"
                        >
                          View Receipt
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-[#64748B]">None</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#64748B] whitespace-nowrap">
                      {new Date(d.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          d.status === "APPROVED"
                            ? "bg-emerald-50 text-emerald-700"
                            : d.status === "PENDING"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {d.status === "PENDING" ? (
                        rejectId === d.id ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <input
                              type="text"
                              value={rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              placeholder="Reason (min 5 chars)"
                              className="input-field py-1 px-2 text-[11px] w-40"
                            />
                            <button
                              onClick={() => handleAction(d.id, "REJECT", rejectReason)}
                              disabled={actionLoading === d.id}
                              className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700 cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => {
                                setRejectId(null);
                                setRejectReason("");
                              }}
                              className="rounded-lg bg-[#F1F5F9] px-2 py-1 text-[11px] font-semibold text-[#475569] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleAction(d.id, "APPROVE")}
                              disabled={actionLoading === d.id}
                              className="btn-emerald rounded-lg px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50 transition cursor-pointer inline-flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                setRejectId(d.id);
                                setRejectReason("");
                              }}
                              disabled={actionLoading === d.id}
                              className="rounded-lg bg-red-50 border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100 transition disabled:opacity-50 cursor-pointer inline-flex items-center gap-1"
                            >
                              <XCircle className="w-3 h-3" />
                              Reject
                            </button>
                          </div>
                        )
                      ) : (
                        <span className="text-[11px] text-[#64748B]">
                          {d.verifiedBy ? `By ${d.verifiedBy}` : "Completed"}
                        </span>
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
