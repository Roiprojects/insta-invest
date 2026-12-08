"use client";

import React, { useState, useEffect } from "react";
import { BarChart3, Download, RefreshCw, CheckCircle2 } from "lucide-react";

export default function AdminReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exported, setExported] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", { cache: "no-store" });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const downloadCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvLines = [
      headers.join(","),
      ...rows.map((r) =>
        r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
      ),
    ];
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    setExported(`Downloaded ${filename} (${rows.length} rows).`);
  };

  const handleExportLedger = () => {
    const entries = data?.ledger || [];
    downloadCsv(
      `instaintrest-ledger-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Timestamp", "UserID", "Type", "Amount", "BalanceBefore", "BalanceAfter", "Remarks"],
      entries.map((e: any) => [
        e.id,
        e.createdAt,
        e.userId,
        e.type,
        e.amount,
        e.balanceBefore,
        e.balanceAfter,
        e.remarks || "",
      ])
    );
  };

  const handleExportUsers = () => {
    const users = data?.users || [];
    downloadCsv(
      `instaintrest-users-${new Date().toISOString().slice(0, 10)}.csv`,
      ["UniqueID", "FullName", "Email", "Role", "KYCStatus", "Suspended", "WalletBalance", "CreatedAt"],
      users.map((u: any) => [
        u.uniqueId,
        u.fullName,
        u.email,
        u.role,
        u.kycStatus,
        u.isSuspended ? "YES" : "NO",
        u.balance || 0,
        u.createdAt,
      ])
    );
  };

  const m = data?.metrics;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#5A298A] tracking-wider uppercase">
            FINANCIAL REPORTING
          </span>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight mt-0.5">
            Reports &amp; CSV Exports
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Live financial summary and downloadable CSV exports for accounting and compliance.
          </p>
        </div>

        <button
          onClick={loadData}
          className="btn-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {exported && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{exported}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs text-[#64748B]">Total Approved Deposits</p>
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
            ₹{(m?.totalLiabilities || 0).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-[#64748B]">Active Invested Principal</p>
          <p className="text-2xl font-bold text-[#00875F] tabular-nums mt-1">
            ₹{(m?.totalInvestedPrincipal || 0).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-[#64748B]">Pending Recharges</p>
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
            ₹{(m?.pendingRechargesTotal || 0).toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-[#64748B] mt-0.5">{m?.pendingRechargesCount || 0} requests</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-[#64748B]">Pending Withdrawals</p>
          <p className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
            ₹{(m?.pendingWithdrawalsTotal || 0).toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-[#64748B] mt-0.5">{m?.pendingWithdrawalsCount || 0} requests</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#5A298A]">
              <BarChart3 className="w-5 h-5" />
              <h2 className="text-base font-bold text-[#0F172A]">Complete Ledger Export</h2>
            </div>
            <p className="text-xs text-[#64748B]">
              Download all recorded wallet ledger entries ({data?.ledger?.length || 0} rows) as a spreadsheet-ready CSV file.
            </p>
          </div>
          <button
            onClick={handleExportLedger}
            className="px-4 py-2.5 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Download className="w-4 h-4" />
            Download Ledger CSV
          </button>
        </div>

        <div className="card p-6 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#5A298A]">
              <BarChart3 className="w-5 h-5" />
              <h2 className="text-base font-bold text-[#0F172A]">Account Directory Export</h2>
            </div>
            <p className="text-xs text-[#64748B]">
              Download all platform accounts ({data?.users?.length || 0} rows) with KYC status and current wallet balances.
            </p>
          </div>
          <button
            onClick={handleExportUsers}
            className="px-4 py-2.5 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Download className="w-4 h-4" />
            Download Users CSV
          </button>
        </div>
      </div>
    </div>
  );
}
