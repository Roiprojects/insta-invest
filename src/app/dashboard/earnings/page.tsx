"use client";

import { useEffect, useState } from "react";
import { TrendingUp, Calendar, Info, ShieldAlert, CheckCircle2 } from "lucide-react";

export default function EarningsPage() {
  const [wallet, setWallet] = useState<any>(null);
  const [earningsLedger, setEarningsLedger] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/user/wallet"),
      fetch("/api/user/transactions?type=CREDIT_EARNINGS"),
    ])
      .then(async ([wRes, tRes]) => {
        if (wRes.ok) {
          const wData = await wRes.json();
          setWallet(wData.wallet);
        }
        if (tRes.ok) {
          const tData = await tRes.json();
          setEarningsLedger(tData.transactions);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const balance = wallet ? wallet.balance : 0;
  const dailyRate = 0.15;
  const estimatedDaily = ((balance * dailyRate) / 100).toFixed(2);
  const estimatedMonthly = (((balance * dailyRate) / 100) * 30).toFixed(2);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Daily Earnings & Accruals</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Review your configured daily return metrics, calculation model, and past credit logs.
        </p>
      </div>

      {/* Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-teal-500/20 bg-gradient-to-br from-teal-500/10 via-transparent to-transparent p-6 shadow-sm dark:bg-zinc-900">
          <div className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            Current Configured Daily Rate
          </div>
          <div className="mt-3 text-4xl font-black text-teal-950 dark:text-teal-200">
            {dailyRate}% <span className="text-sm font-medium text-zinc-500">/ day</span>
          </div>
          <p className="mt-2 text-xs text-zinc-500">Calculated on active eligible wallet principal</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Projected Today&apos;s Return
          </div>
          <div className="mt-3 text-4xl font-bold text-zinc-900 dark:text-zinc-100">
            ₹{estimatedDaily}
          </div>
          <p className="mt-2 text-xs text-zinc-500">Estimated 30-day projection: ~₹{estimatedMonthly}</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Total Accrued Lifetime Earnings
          </div>
          <div className="mt-3 text-4xl font-bold text-emerald-600 dark:text-emerald-400">
            ₹{wallet ? wallet.totalEarnings.toFixed(2) : "0.00"}
          </div>
          <p className="mt-2 text-xs text-zinc-500">Cumulative earnings credited into wallet balance</p>
        </div>
      </div>

      {/* Regulatory & Calculation Info Box */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-6 dark:border-amber-900/50 dark:bg-amber-950/20">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed text-amber-900 dark:text-amber-300">
            <span className="font-bold">Earning Engine Mechanism:</span> Earnings are computed by the server-side cron engine once every 24 hours against your active wallet balance. As stipulated in the Insta Invest proposal, this mechanism is subject to legal compliance and can be configured or toggled by platform administrators.
          </div>
        </div>
      </div>

      {/* Historical Earnings Ledger */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-teal-600" />
          Daily Accrual Transaction Logs
        </h2>

        {earningsLedger.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-500">
            No daily earnings credits have been recorded yet. Credits run automatically on eligible balances.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
                <tr>
                  <th className="pb-2 font-medium">Timestamp</th>
                  <th className="pb-2 font-medium">Rate Applied</th>
                  <th className="pb-2 font-medium">Earnings Credited</th>
                  <th className="pb-2 font-medium">New Wallet Balance</th>
                  <th className="pb-2 font-medium">Ledger Audit Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {earningsLedger.map((tx) => (
                  <tr key={tx.id} className="py-2.5">
                    <td className="py-3 text-zinc-500">{new Date(tx.createdAt).toLocaleString()}</td>
                    <td className="py-3 font-medium text-teal-600">0.15%</td>
                    <td className="py-3 font-bold text-emerald-600">+₹{tx.amount.toFixed(2)}</td>
                    <td className="py-3 font-semibold">₹{tx.balanceAfter.toFixed(2)}</td>
                    <td className="py-3 text-zinc-500">{tx.remarks || "Daily yield distribution"}</td>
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
