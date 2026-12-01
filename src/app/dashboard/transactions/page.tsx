"use client";

import { useEffect, useState } from "react";
import { FileText, Download, Filter, ArrowUpRight, ArrowDownLeft, TrendingUp, Sliders } from "lucide-react";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async (type?: string) => {
    setLoading(true);
    try {
      const url = type && type !== "ALL" 
        ? `/api/user/transactions?type=${type}`
        : "/api/user/transactions";
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(filter);
  }, [filter]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Financial Statement & Ledger</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Tamper-proof chronological records of all wallet credits, daily accruals, and disbursements.
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
        >
          <Download className="h-4 w-4" />
          Download / Print Statement
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "All Transactions", value: "ALL" },
          { label: "Deposits", value: "CREDIT_DEPOSIT" },
          { label: "Earnings Credits", value: "CREDIT_EARNINGS" },
          { label: "Withdrawals", value: "DEBIT_WITHDRAWAL" },
          { label: "Adjustments", value: "ADMIN_ADJUSTMENT_CREDIT" },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === tab.value
                ? "bg-emerald-600 text-white"
                : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Ledger Table */}
      <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-zinc-500">Loading ledger data...</div>
        ) : transactions.length === 0 ? (
          <div className="py-12 text-center text-xs text-zinc-500">No records found for this filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 dark:bg-zinc-800/40 dark:border-zinc-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">Date & Time</th>
                  <th className="py-3 px-4 font-semibold">Transaction Type</th>
                  <th className="py-3 px-4 font-semibold">Balance Before</th>
                  <th className="py-3 px-4 font-semibold">Amount</th>
                  <th className="py-3 px-4 font-semibold">Balance After</th>
                  <th className="py-3 px-4 font-semibold">Audit Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {transactions.map((t) => {
                  const isCredit = t.type.startsWith("CREDIT") || t.type.includes("CREDIT");
                  return (
                    <tr key={t.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20">
                      <td className="py-3 px-4 text-zinc-500 whitespace-nowrap">
                        {new Date(t.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-medium">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                            isCredit
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                          }`}
                        >
                          {isCredit ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownLeft className="h-3 w-3" />}
                          {t.type.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-zinc-500 font-mono">
                        ₹{t.balanceBefore.toFixed(2)}
                      </td>
                      <td className={`py-3 px-4 font-bold font-mono ${isCredit ? "text-emerald-600" : "text-zinc-900 dark:text-zinc-100"}`}>
                        {isCredit ? "+" : "-"}₹{t.amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 font-bold font-mono text-zinc-900 dark:text-zinc-100">
                        ₹{t.balanceAfter.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-zinc-500 max-w-xs truncate">
                        {t.remarks || "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
