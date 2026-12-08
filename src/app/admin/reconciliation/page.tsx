"use client";

import React, { useState, useEffect } from "react";
import { Scale, CheckCircle2, RefreshCw, AlertTriangle } from "lucide-react";

interface ReconData {
  metrics: {
    totalLiabilities: number;
    totalWalletBalances: number;
    totalInvestedPrincipal: number;
    totalAccruedReturns: number;
    reconciliationExceptions: number;
    systemHealth: string;
  };
  ledger: any[];
}

export default function AdminReconciliationPage() {
  const [data, setData] = useState<ReconData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const m = data?.metrics;
  const exceptions = m?.reconciliationExceptions || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#5A298A] tracking-wider uppercase">
            TREASURY AUDIT
          </span>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight mt-0.5">
            Ledger Reconciliation
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Real-time verification of approved deposits, available wallets, active principal, and ledger balance integrity.
          </p>
        </div>

        <button
          onClick={loadData}
          className="btn-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Re-run Check
        </button>
      </div>

      {/* Integrity Banner */}
      <div
        className={`card p-5 flex items-center justify-between gap-4 border ${
          exceptions === 0
            ? "border-emerald-200 bg-emerald-50/50"
            : "border-red-200 bg-red-50/50"
        }`}
      >
        <div className="flex items-center gap-3">
          {exceptions === 0 ? (
            <CheckCircle2 className="w-6 h-6 text-[#00875F] shrink-0" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-red-600 shrink-0" />
          )}
          <div>
            <p className="text-sm font-bold text-[#0F172A]">
              {exceptions === 0
                ? "All Wallets & Ledger Entries Balanced"
                : `${exceptions} Reconciliation Exception(s) Detected`}
            </p>
            <p className="text-xs text-[#64748B]">
              {exceptions === 0
                ? "Zero negative balances or unbalanced entries found across the ledger."
                : "Review manual wallet adjustments or pending settlement queues immediately."}
            </p>
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold ${
            exceptions === 0 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
          }`}
        >
          {m?.systemHealth || "OPTIMAL"}
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs text-[#64748B]">Approved Deposits</p>
          <p className="text-xl font-bold text-[#0F172A] tabular-nums mt-1">
            ₹{(m?.totalLiabilities || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-[#64748B]">Available Wallet Sum</p>
          <p className="text-xl font-bold text-[#00875F] tabular-nums mt-1">
            ₹{(m?.totalWalletBalances || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-[#64748B]">Active Invested Principal</p>
          <p className="text-xl font-bold text-[#0F172A] tabular-nums mt-1">
            ₹{(m?.totalInvestedPrincipal || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-[#64748B]">Accrued Returns</p>
          <p className="text-xl font-bold text-[#00875F] tabular-nums mt-1">
            ₹{(m?.totalAccruedReturns || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {/* Recent Ledger Entries */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#5A298A]" />
            Recent Ledger Entries
          </h2>
          <span className="text-xs text-[#64748B]">{data?.ledger?.length || 0} entries</span>
        </div>
        {loading ? (
          <div className="py-12 text-center text-xs text-[#64748B]">Loading ledger...</div>
        ) : !data?.ledger || data.ledger.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#64748B]">
            No ledger transactions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] text-[11px] uppercase">
                <tr>
                  <th className="py-3 px-4 font-semibold">Timestamp</th>
                  <th className="py-3 px-4 font-semibold">Type</th>
                  <th className="py-3 px-4 font-semibold">Amount</th>
                  <th className="py-3 px-4 font-semibold">Balance After</th>
                  <th className="py-3 px-4 font-semibold">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {data.ledger.slice(0, 25).map((entry: any) => (
                  <tr key={entry.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 text-[#64748B] whitespace-nowrap">
                      {new Date(entry.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#0F172A]">{entry.type}</td>
                    <td className="py-3 px-4 font-bold tabular-nums text-[#00875F]">
                      ₹{Number(entry.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 tabular-nums text-[#334155]">
                      ₹{Number(entry.balanceAfter).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-[#64748B]">{entry.remarks || "—"}</td>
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
