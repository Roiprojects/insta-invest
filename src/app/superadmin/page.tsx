"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { 
  Sliders, 
  TrendingUp, 
  ShieldCheck, 
  Save, 
  Play, 
  AlertCircle, 
  CheckCircle2, 
  UserPlus,
  Lock,
  Building2,
  RefreshCw
} from "lucide-react";

export default function SuperAdminPage() {
  const [settings, setSettings] = useState<any>({});
  const [metrics, setMetrics] = useState<any>({});
  const [admins, setAdmins] = useState<any[]>([]);
  const [dailyRate, setDailyRate] = useState("0.15");
  const [engineActive, setEngineActive] = useState(true);
  const [minDeposit, setMinDeposit] = useState("500");
  const [minWithdrawal, setMinWithdrawal] = useState("200");
  const [upiId, setUpiId] = useState("instainvest@upi");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cronRunning, setCronRunning] = useState(false);
  const [cronResult, setCronResult] = useState<any>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // New Admin Form
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [newAdminRole, setNewAdminRole] = useState("ADMIN");

  const fetchData = async () => {
    try {
      const [sRes, aRes] = await Promise.all([
        fetch("/api/superadmin/settings"),
        fetch("/api/superadmin/admins"),
      ]);

      if (sRes.ok) {
        const s = await sRes.json();
        setSettings(s.settings);
        setMetrics(s.metrics);
        setDailyRate(s.settings.DAILY_EARNINGS_RATE || "0.15");
        setEngineActive(s.settings.EARNINGS_ENGINE_ACTIVE !== "false");
        setMinDeposit(s.settings.MIN_DEPOSIT_AMOUNT || "500");
        setMinWithdrawal(s.settings.MIN_WITHDRAWAL_AMOUNT || "200");
        setUpiId(s.settings.COMPANY_UPI_ID || "instainvest@upi");
      }

      if (aRes.ok) {
        const a = await aRes.json();
        setAdmins(a.admins);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveSetting = async (key: string, value: string) => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const res = await fetch("/api/superadmin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleRunDailyCronNow = async () => {
    setCronRunning(true);
    setCronResult(null);
    try {
      const res = await fetch("/api/cron/daily-earnings", { method: "POST" });
      const data = await res.json();
      setCronResult(data);
      fetchData();
    } catch (e) {
      console.error(e);
    } finally {
      setCronRunning(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/superadmin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: newAdminName,
          email: newAdminEmail,
          password: newAdminPassword,
          role: newAdminRole,
        }),
      });

      if (res.ok) {
        alert("Administrator created successfully!");
        setNewAdminName("");
        setNewAdminEmail("");
        setNewAdminPassword("");
        fetchData();
      } else {
        const d = await res.json();
        alert(d.error || "Failed to create admin");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Super Admin Command Deck</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Global system configuration, financial risk parameters, and administrative privileges.
            </p>
          </div>
          <button
            onClick={() => { setLoading(true); fetchData(); }}
            className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold dark:border-zinc-800 dark:bg-zinc-900"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh State
          </button>
        </div>

        {/* Global Financial Exposure Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <span className="text-xs uppercase font-semibold text-zinc-500">Platform Users</span>
            <div className="mt-2 text-3xl font-bold">{metrics.totalUsers || 0}</div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <span className="text-xs uppercase font-semibold text-zinc-500">Total User Balance</span>
            <div className="mt-2 text-3xl font-bold">₹{(metrics.totalBalance || 0).toFixed(2)}</div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <span className="text-xs uppercase font-semibold text-emerald-600">Total Credited</span>
            <div className="mt-2 text-3xl font-bold text-emerald-600">₹{(metrics.totalCredited || 0).toFixed(2)}</div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <span className="text-xs uppercase font-semibold text-teal-600">Total Earnings Accrued</span>
            <div className="mt-2 text-3xl font-bold text-teal-600">₹{(metrics.totalEarnings || 0).toFixed(2)}</div>
          </div>
        </div>

        {saveSuccess && (
          <div className="rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            System parameter updated successfully.
          </div>
        )}

        {/* Configuration Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Settings */}
          <div className="lg:col-span-7 space-y-6">
            {/* Daily Earnings Parameters */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 space-y-5">
              <h2 className="text-base font-bold flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-teal-600" />
                Earnings Engine Parameters (Compliance Toggle)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Daily Earning Rate (% per day)
                  </label>
                  <div className="flex gap-2 mt-1.5">
                    <input
                      type="number"
                      step="0.01"
                      value={dailyRate}
                      onChange={(e) => setDailyRate(e.target.value)}
                      className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800 font-bold"
                    />
                    <button
                      onClick={() => handleSaveSetting("DAILY_EARNINGS_RATE", dailyRate)}
                      disabled={saving}
                      className="rounded-xl bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-500"
                    >
                      Update
                    </button>
                  </div>
                  <span className="text-[10px] text-zinc-400">Current baseline: 0.15% per day</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Global Engine State
                  </label>
                  <div className="mt-1.5 flex items-center justify-between rounded-xl border border-zinc-200 p-2 dark:border-zinc-700">
                    <span className={`text-xs font-bold ${engineActive ? "text-emerald-600" : "text-red-600"}`}>
                      {engineActive ? "ACTIVE (Accruing)" : "PAUSED (Halted)"}
                    </span>
                    <button
                      onClick={() => {
                        const next = !engineActive;
                        setEngineActive(next);
                        handleSaveSetting("EARNINGS_ENGINE_ACTIVE", next ? "true" : "false");
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold text-white ${
                        engineActive ? "bg-red-600 hover:bg-red-500" : "bg-emerald-600 hover:bg-emerald-500"
                      }`}
                    >
                      {engineActive ? "Pause Engine" : "Activate Engine"}
                    </button>
                  </div>
                  <span className="text-[10px] text-zinc-400">Emergency regulatory freeze toggle</span>
                </div>
              </div>

              {/* Manual Trigger Button */}
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 p-4 border border-teal-200 dark:border-teal-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-teal-900 dark:text-teal-200">
                    Manual Daily Accrual Trigger
                  </div>
                  <div className="text-[11px] text-teal-700 dark:text-teal-400">
                    Executes the daily 0.15% return credit across all eligible balances immediately.
                  </div>
                </div>
                <button
                  onClick={handleRunDailyCronNow}
                  disabled={cronRunning}
                  className="flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-600 disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  {cronRunning ? "Accruing..." : "Run Accrual Now"}
                </button>
              </div>

              {cronResult && (
                <div className="rounded-xl bg-zinc-100 dark:bg-zinc-800 p-3 text-xs font-mono">
                  Result: {cronResult.message || `Credited ${cronResult.creditedCount} users (₹${cronResult.totalAccrued?.toFixed(2)} total)`}
                </div>
              )}
            </div>

            {/* Financial Limits & Payment Setup */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 space-y-4">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Building2 className="h-5 w-5 text-indigo-600" />
                Limits & Company Payment Info
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Minimum Deposit Limit (₹)
                  </label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="number"
                      value={minDeposit}
                      onChange={(e) => setMinDeposit(e.target.value)}
                      className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
                    />
                    <button
                      onClick={() => handleSaveSetting("MIN_DEPOSIT_AMOUNT", minDeposit)}
                      className="rounded-xl bg-zinc-800 px-3 py-2 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      Save
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Minimum Withdrawal Limit (₹)
                  </label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="number"
                      value={minWithdrawal}
                      onChange={(e) => setMinWithdrawal(e.target.value)}
                      className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
                    />
                    <button
                      onClick={() => handleSaveSetting("MIN_WITHDRAWAL_AMOUNT", minWithdrawal)}
                      className="rounded-xl bg-zinc-800 px-3 py-2 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      Save
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Official Company UPI ID
                  </label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-mono dark:border-zinc-700 dark:bg-zinc-800"
                    />
                    <button
                      onClick={() => handleSaveSetting("COMPANY_UPI_ID", upiId)}
                      className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      Update UPI
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Admin Management */}
          <div className="lg:col-span-5 space-y-6">
            {/* Create Admin Form */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 space-y-4">
              <h2 className="text-base font-bold flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-purple-600" />
                Create Administrator
              </h2>

              <form onSubmit={handleCreateAdmin} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="Staff Full Name"
                    className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="staff@instainvest.com"
                    className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Role Tier
                  </label>
                  <select
                    value={newAdminRole}
                    onChange={(e) => setNewAdminRole(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-800"
                  >
                    <option value="ADMIN">Operations Admin</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-purple-600 py-2.5 text-xs font-semibold text-white hover:bg-purple-500 transition"
                >
                  Create Admin Account
                </button>
              </form>
            </div>

            {/* Existing Admins List */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="text-base font-bold mb-3">Authorised Staff List</h2>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {admins.map((a) => (
                  <div key={a.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold">{a.fullName}</div>
                      <div className="text-[11px] text-zinc-400">{a.email}</div>
                    </div>
                    <span className="rounded-md bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                      {a.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
