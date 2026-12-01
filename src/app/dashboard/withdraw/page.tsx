"use client";

import { useEffect, useState } from "react";
import { ArrowDownLeft, Clock, CheckCircle2, AlertCircle, Building2, Smartphone } from "lucide-react";

export default function WithdrawPage() {
  const [wallet, setWallet] = useState<any>(null);
  const [amount, setAmount] = useState("");
  const [payoutMethod, setPayoutMethod] = useState<"UPI" | "BANK_TRANSFER">("UPI");
  const [upiId, setUpiId] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);

  const fetchWithdrawals = async () => {
    try {
      const [wRes, withRes] = await Promise.all([
        fetch("/api/user/wallet"),
        fetch("/api/user/withdraw"),
      ]);

      if (wRes.ok) {
        const wData = await wRes.json();
        setWallet(wData.wallet);
      }
      if (withRes.ok) {
        const withData = await withRes.json();
        setWithdrawals(withData.withdrawals);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    const payoutDetails =
      payoutMethod === "UPI"
        ? { upiId }
        : { bankName, accountNumber, ifsc, accountHolder };

    try {
      const res = await fetch("/api/user/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(amount),
          payoutMethod,
          payoutDetails,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Withdrawal request failed");
      }

      setMessage({
        type: "success",
        text: "Withdrawal request created! The requested funds are held and will be disbursed by the administrator.",
      });
      setAmount("");
      fetchWithdrawals();
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Error initiating withdrawal",
      });
    } finally {
      setLoading(false);
    }
  };

  const balance = wallet ? wallet.balance : 0;
  const heldBalance = wallet ? wallet.heldBalance : 0;

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">Disbursements & Withdrawals</h1>
          <span className="rounded-full bg-indigo-500/10 border border-indigo-500/30 px-2.5 py-0.5 text-[11px] font-mono text-indigo-400">
            Automated Fund Holding
          </span>
        </div>
        <p className="text-xs text-zinc-400 mt-1">
          Request payouts to your verified Bank Account (IMPS) or UPI ID.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <span className="text-[11px] uppercase font-bold text-zinc-400">Available For Withdrawal</span>
                <div className="text-3xl font-black font-mono text-emerald-400 mt-1">
                  ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </div>
              </div>
              {heldBalance > 0 && (
                <div className="text-right">
                  <span className="text-[11px] uppercase font-bold text-amber-400">Held in Pending</span>
                  <div className="text-lg font-mono font-bold text-amber-400 mt-1">
                    ₹{heldBalance.toFixed(2)}
                  </div>
                </div>
              )}
            </div>

            {message && (
              <div
                className={`flex items-center gap-2 rounded-xl p-3 text-xs border ${
                  message.type === "success"
                    ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                    : "bg-red-500/10 text-red-400 border-red-500/30"
                }`}
              >
                {message.type === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
                <span>{message.text}</span>
              </div>
            )}

            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Withdrawal Amount (₹ INR)
                </label>
                <input
                  type="number"
                  min="200"
                  max={balance}
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Min ₹200"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-mono text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                  Payout Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPayoutMethod("UPI")}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-bold transition ${
                      payoutMethod === "UPI"
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        : "border-white/10 hover:bg-white/5 text-zinc-400"
                    }`}
                  >
                    <Smartphone className="h-4 w-4" />
                    UPI Transfer
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayoutMethod("BANK_TRANSFER")}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-xs font-bold transition ${
                      payoutMethod === "BANK_TRANSFER"
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        : "border-white/10 hover:bg-white/5 text-zinc-400"
                    }`}
                  >
                    <Building2 className="h-4 w-4" />
                    Bank IMPS
                  </button>
                </div>
              </div>

              {payoutMethod === "UPI" ? (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Your UPI ID
                  </label>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. yourname@okhdfcbank"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-mono text-emerald-300 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400">Bank Name</label>
                    <input
                      type="text"
                      required
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="e.g. State Bank of India"
                      className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400">Account Number</label>
                    <input
                      type="text"
                      required
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="Account Number"
                      className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400">IFSC Code</label>
                    <input
                      type="text"
                      required
                      value={ifsc}
                      onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                      placeholder="e.g. SBIN0001234"
                      className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-mono text-white"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || balance < 200}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3 text-xs font-bold text-black shadow-lg shadow-emerald-500/25 hover:brightness-110 disabled:opacity-50 transition"
              >
                {loading ? "Processing..." : "Submit Withdrawal Request"}
                <ArrowDownLeft className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Status Tracking */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-4">
            <h2 className="text-sm font-bold text-white">Disbursement Status Tracker</h2>
            {withdrawals.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500">No withdrawal requests on record.</div>
            ) : (
              <div className="space-y-3">
                {withdrawals.map((w) => (
                  <div key={w.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-bold font-mono text-white">₹{w.amount.toFixed(2)}</div>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          w.status === "PAID"
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : w.status === "PROCESSING"
                            ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                            : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {w.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400">Method: {w.payoutMethod}</div>
                    {w.payoutReference && (
                      <div className="text-[11px] font-mono text-emerald-400">Ref: {w.payoutReference}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
