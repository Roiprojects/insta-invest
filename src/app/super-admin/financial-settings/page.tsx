"use client";

import React, { useState } from "react";
import { Sliders, CheckCircle2 } from "lucide-react";

export default function SuperAdminFinancialSettingsPage() {
  const [dailyRate, setDailyRate] = useState("0.15");
  const [minDeposit, setMinDeposit] = useState("500");
  const [maxDeposit, setMaxDeposit] = useState("500000");
  const [minWithdraw, setMinWithdraw] = useState("500");
  const [maxWithdraw, setMaxWithdraw] = useState("100000");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 4000);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | MONETARY POLICY & THRESHOLDS
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Financial & Limits Configuration
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Calibrate platform limits, daily return rates, and reserve thresholds.
        </p>
      </div>

      <div className="max-w-2xl card p-6 space-y-6">
        {saved && (
          <div className="p-3 rounded-xl bg-[#EAF6F0] text-[#16825D] text-xs font-semibold border border-[#16825D]/30">
            System settings updated and applied across platform ledger engines.
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#172C24] mb-1">
              Configured Daily Earnings Rate (% per 24 hours)
            </label>
            <input
              type="text"
              required
              value={dailyRate}
              onChange={(e) => setDailyRate(e.target.value)}
              className="w-full px-3 py-2 border rounded-xl"
            />
            <span className="text-[10px] text-[#6D746E]">
              Governed rate applied to principal balance upon nightly ledger cron execution.
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#172C24] mb-1">Minimum Deposit (₹)</label>
              <input
                type="text"
                value={minDeposit}
                onChange={(e) => setMinDeposit(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#172C24] mb-1">Maximum Deposit (₹)</label>
              <input
                type="text"
                value={maxDeposit}
                onChange={(e) => setMaxDeposit(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#172C24] mb-1">Minimum Withdrawal (₹)</label>
              <input
                type="text"
                value={minWithdraw}
                onChange={(e) => setMinWithdraw(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#172C24] mb-1">Maximum Withdrawal (₹)</label>
              <input
                type="text"
                value={maxWithdraw}
                onChange={(e) => setMaxWithdraw(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
              />
            </div>
          </div>

          <button type="submit" className="btn-emerald px-6 py-2.5 rounded-xl font-bold cursor-pointer">
            Save Financial Settings
          </button>
        </form>
      </div>
    </div>
  );
}
