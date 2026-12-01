"use client";

import { useEffect, useState } from "react";
import { 
  QrCode, 
  Copy, 
  Check, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Building2,
  Smartphone
} from "lucide-react";

export default function DepositPage() {
  const [amount, setAmount] = useState("");
  const [utrNumber, setUtrNumber] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [companyPayment, setCompanyPayment] = useState<any>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const fetchDeposits = async () => {
    try {
      const res = await fetch("/api/user/deposit");
      if (res.ok) {
        const data = await res.json();
        setDeposits(data.deposits);
        setCompanyPayment(data.companyPayment);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchDeposits();
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch("/api/user/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(amount),
          utrNumber,
          proofImageUrl: proofUrl || "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=400&q=80",
          paymentMethod,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Deposit submission failed");
      }

      setMessage({
        type: "success",
        text: "Payment proof submitted! An operations administrator will verify your UTR and credit your balance shortly.",
      });
      setAmount("");
      setUtrNumber("");
      setProofUrl("");
      fetchDeposits();
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Submission error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">Add Money to Portfolio</h1>
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-mono text-emerald-400">
            Manual Bank & UPI
          </span>
        </div>
        <p className="text-xs text-zinc-400 mt-1">
          Complete the transfer via your banking app, then enter the 12-digit UTR reference number.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Official Company Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <QrCode className="h-4 w-4 text-emerald-400" />
              Company Bank & UPI Destination
            </h2>

            {/* Simulated UPI QR Card */}
            <div className="flex flex-col items-center justify-center rounded-2xl bg-black/40 p-6 border border-white/10">
              <div className="h-48 w-48 rounded-2xl bg-white p-3 shadow-2xl flex flex-col items-center justify-center">
                <div className="font-mono text-[10px] font-black text-black tracking-wider uppercase">INSTA INVEST</div>
                <div className="my-2 text-4xl">📱</div>
                <div className="text-[10px] text-zinc-600 font-bold">BHIM • PhonePe • GPay • Paytm</div>
              </div>

              <div className="mt-4 w-full">
                <div className="text-[11px] text-zinc-400 mb-1">Official UPI ID:</div>
                <div className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-mono font-bold border border-white/10">
                  <span className="text-emerald-300">{companyPayment?.upiId || "instainvest@okhdfcbank"}</span>
                  <button
                    onClick={() => copyToClipboard(companyPayment?.upiId || "instainvest@okhdfcbank", "upi")}
                    className="text-zinc-400 hover:text-white"
                  >
                    {copied === "upi" ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* NEFT / RTGS Bank Details */}
            {companyPayment?.bankDetails && (
              <div className="space-y-2.5 pt-4 border-t border-white/10 text-xs">
                <div className="text-zinc-400 font-semibold mb-2">NEFT / RTGS Transfer Details:</div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-500">Bank Name</span>
                  <span className="font-bold text-white">{companyPayment.bankDetails.bankName}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-500">Account Number</span>
                  <span className="font-mono font-bold text-emerald-400">{companyPayment.bankDetails.accountNumber}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-zinc-500">IFSC Code</span>
                  <span className="font-mono font-bold text-white">{companyPayment.bankDetails.ifsc}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-500">Account Name</span>
                  <span className="font-medium text-white">{companyPayment.bankDetails.accountHolder}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: UTR Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-5">
            <h2 className="text-sm font-bold text-white">Submit UTR Reference</h2>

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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Transfer Amount (₹ INR)
                </label>
                <input
                  type="number"
                  min="100"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 10000"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  12-Digit UTR / Transaction Reference
                </label>
                <input
                  type="text"
                  required
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  placeholder="e.g. 432109876543"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-mono text-emerald-300 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Payment Mode
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#0c101a] px-4 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="UPI">UPI (GPay, PhonePe, Paytm)</option>
                  <option value="IMPS">IMPS Immediate Transfer</option>
                  <option value="NEFT">NEFT / RTGS</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Payment Screenshot Proof URL
                </label>
                <input
                  type="text"
                  value={proofUrl}
                  onChange={(e) => setProofUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3 text-xs font-bold text-black shadow-lg shadow-emerald-500/25 hover:brightness-110 disabled:opacity-50 transition"
              >
                {loading ? "Submitting Proof..." : "Submit Proof for Verification"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Deposit Requests Table */}
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <h2 className="text-sm font-bold text-white">Deposit Submission History</h2>
            {deposits.length === 0 ? (
              <div className="py-6 text-center text-xs text-zinc-500">No deposit submissions recorded.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-zinc-500">
                    <tr>
                      <th className="pb-2 font-medium">Date</th>
                      <th className="pb-2 font-medium">Amount</th>
                      <th className="pb-2 font-medium">UTR</th>
                      <th className="pb-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {deposits.map((d) => (
                      <tr key={d.id} className="py-2">
                        <td className="py-2.5 text-zinc-400">{new Date(d.createdAt).toLocaleDateString()}</td>
                        <td className="py-2.5 font-bold font-mono text-emerald-400">₹{d.amount.toFixed(2)}</td>
                        <td className="py-2.5 font-mono text-zinc-300">{d.utrNumber}</td>
                        <td className="py-2.5">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                              d.status === "APPROVED"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                : d.status === "PENDING"
                                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                : "bg-red-500/20 text-red-300 border border-red-500/30"
                            }`}
                          >
                            {d.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
