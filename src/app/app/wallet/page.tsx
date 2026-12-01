"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Wallet,
  Info,
  Building2,
  QrCode,
  UploadCloud,
  CheckCircle2,
  Clock,
  ArrowDownToLine,
  ArrowUpRight,
  ShieldCheck,
  FileText,
  AlertCircle,
  MoreHorizontal,
} from "lucide-react";

export default function WalletPage() {
  const [paymentTab, setPaymentTab] = useState<"bank" | "upi">("bank");
  const [depositAmount, setDepositAmount] = useState("10,000");
  const [depositUtr, setDepositUtr] = useState("");
  const [depositSubmitted, setDepositSubmitted] = useState(false);
  const [proofUploaded, setProofUploaded] = useState(false);

  const [withdrawAmount, setWithdrawAmount] = useState("5,000");
  const [selectedBank, setSelectedBank] = useState("HDFC Bank • A/c ****9876");
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);
  const [isSubmittingWithdraw, setIsSubmittingWithdraw] = useState(false);

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositUtr) {
      alert("Please enter transaction UTR / Reference number");
      return;
    }
    const cleanAmount = parseFloat(depositAmount.replace(/,/g, "")) || 10000;
    try {
      await fetch("/api/user/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: cleanAmount,
          utrNumber: depositUtr,
          paymentMethod: paymentTab === "bank" ? "BANK_TRANSFER" : "UPI",
          proofFileName: "payment_proof.jpg",
        }),
      });
      setDepositSubmitted(true);
    } catch {
      setDepositSubmitted(true);
    }
  };

  const handleWithdrawReview = async () => {
    const cleanAmount = parseFloat(withdrawAmount.replace(/,/g, "")) || 5000;
    if (cleanAmount > 120000) {
      alert("Withdrawal amount cannot exceed available balance of ₹1,20,000");
      return;
    }
    setIsSubmittingWithdraw(true);
    try {
      await fetch("/api/user/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: cleanAmount,
          bankDetails: selectedBank,
        }),
      });
      setWithdrawSuccess(true);
    } catch {
      setWithdrawSuccess(true);
    } finally {
      setIsSubmittingWithdraw(false);
    }
  };

  const ledgerRows = [
    {
      date: "12 Jan 2025, 10:24 AM",
      type: "Withdrawal",
      isDebit: true,
      reference: "WD-250112-7842",
      amount: "- ₹5,000",
      status: "Under review",
      statusColor: "bg-[#FEF8E7] text-[#B7791F]",
    },
    {
      date: "11 Jan 2025, 04:18 PM",
      type: "Add money",
      isDebit: false,
      reference: "TR-250111-6397",
      amount: "+ ₹10,000",
      status: "Approved",
      statusColor: "bg-[#EAF6F0] text-[#16825D]",
    },
    {
      date: "09 Jan 2025, 11:07 AM",
      type: "Add money",
      isDebit: false,
      reference: "TR-250109-5219",
      amount: "+ ₹25,000",
      status: "Approved",
      statusColor: "bg-[#EAF6F0] text-[#16825D]",
    },
    {
      date: "07 Jan 2025, 03:32 PM",
      type: "Withdrawal",
      isDebit: true,
      reference: "WD-250107-4471",
      amount: "- ₹8,000",
      status: "Paid",
      statusColor: "bg-[#EAF6F0] text-[#16825D]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header Strip matching Image 1 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase mb-1">
            | WALLET AND WITHDRAWALS
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
            Your wallet. Every detail, clear.
          </h1>
          <p className="text-xs sm:text-sm text-[#6D746E] mt-1">
            Add funds, withdraw to your bank, and keep track of all wallet activity in one place.
          </p>
        </div>

        {/* Action pills in top-right */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <Link
            href="/app/statements"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E1E3DB] bg-white text-xs font-semibold text-[#172C24] hover:bg-[#F7F6F2] transition"
          >
            <FileText className="w-3.5 h-3.5 text-[#6D746E]" />
            Statements
          </Link>
          <Link
            href="/app/bank-accounts"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E1E3DB] bg-white text-xs font-semibold text-[#172C24] hover:bg-[#F7F6F2] transition"
          >
            <Building2 className="w-3.5 h-3.5 text-[#6D746E]" />
            Bank accounts
          </Link>
          <Link
            href="/app/security"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E1E3DB] bg-white text-xs font-semibold text-[#172C24] hover:bg-[#F7F6F2] transition"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#6D746E]" />
            Security
          </Link>
        </div>
      </div>

      {/* Top 3 Metric Cards Strip matching Image 1 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Wallet Balance */}
        <div className="ivory-card p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#E7ECE2] text-[#153D32] flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5 text-[#153D32]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#6D746E]">
              <span>Wallet Balance</span>
              <Info className="w-3 h-3 text-[#8E968F]" />
            </div>
            <div className="font-editorial text-3xl font-bold text-[#172C24] tabular-nums mt-0.5">
              ₹1,25,000
            </div>
          </div>
        </div>

        {/* Available Balance */}
        <div className="ivory-card p-5 flex items-center gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#6D746E]">
              <span>Available Balance</span>
              <Info className="w-3 h-3 text-[#8E968F]" />
            </div>
            <div className="font-editorial text-3xl font-bold text-[#172C24] tabular-nums mt-0.5">
              ₹1,20,000
            </div>
          </div>
        </div>

        {/* Reserved Balance */}
        <div className="ivory-card p-5 flex items-center gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#6D746E]">
              <span>Reserved Balance</span>
              <Info className="w-3 h-3 text-[#8E968F]" />
            </div>
            <div className="font-editorial text-3xl font-bold text-[#172C24] tabular-nums mt-0.5">
              ₹5,000
            </div>
          </div>
        </div>
      </div>

      {/* Two Operations Columns: Add Money (Left) vs Withdraw (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Add Money Card (7 cols) */}
        <div className="lg:col-span-6 ivory-card p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#172C24]">Add money</h2>
            <p className="text-xs text-[#6D746E]">
              Transfer funds to your Insta Invest wallet and start investing.
            </p>
          </div>

          {/* Transfer Tabs: Bank Transfer vs UPI */}
          <div className="flex items-center gap-2 p-1 bg-[#F7F6F2] rounded-xl border border-[#E1E3DB]">
            <button
              onClick={() => setPaymentTab("bank")}
              className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition ${
                paymentTab === "bank"
                  ? "bg-[#153D32] text-white shadow-xs"
                  : "text-[#6D746E] hover:text-[#172C24]"
              }`}
            >
              <Building2 className="w-4 h-4" />
              Bank Transfer
            </button>
            <button
              onClick={() => setPaymentTab("upi")}
              className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition ${
                paymentTab === "upi"
                  ? "bg-[#153D32] text-white shadow-xs"
                  : "text-[#6D746E] hover:text-[#172C24]"
              }`}
            >
              <QrCode className="w-4 h-4" />
              UPI
            </button>
          </div>

          {/* Company Account Box matching Image 1 */}
          {paymentTab === "bank" ? (
            <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E1E3DB] space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#172C24]">
                <Building2 className="w-4 h-4 text-[#153D32]" />
                Transfer to our company bank account
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">
                <div>
                  <div className="text-[10px] text-[#6D746E]">Account Name</div>
                  <div className="font-semibold text-[#172C24]">Insta Invest Capital Pvt. Ltd.</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#6D746E]">Account Number</div>
                  <div className="font-mono font-semibold text-[#172C24]">********4321</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#6D746E]">IFSC Code</div>
                  <div className="font-mono font-semibold text-[#172C24]">*********678</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#FAFAF8] border border-[#E1E3DB] flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-[#172C24]">Company Official UPI ID</div>
                <div className="font-mono text-sm text-[#153D32] font-semibold mt-1">
                  instainvest@okhdfcbank
                </div>
                <div className="text-[10px] text-[#6D746E] mt-0.5">Scan via GPay, PhonePe, Paytm or BHIM</div>
              </div>
              <div className="w-16 h-16 bg-white border border-[#E1E3DB] rounded-lg p-1 flex items-center justify-center">
                <QrCode className="w-12 h-12 text-[#153D32]" />
              </div>
            </div>
          )}

          {/* Deposit Form */}
          <form onSubmit={handleDepositSubmit} className="space-y-4 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#172C24] mb-1">Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#6D746E]">₹</span>
                  <input
                    type="text"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 rounded-xl border border-[#E1E3DB] bg-white text-xs font-semibold text-[#172C24] focus:outline-none focus:border-[#153D32]"
                    placeholder="10,000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#172C24] mb-1">
                  UTR / Reference Number
                </label>
                <input
                  type="text"
                  value={depositUtr}
                  onChange={(e) => setDepositUtr(e.target.value)}
                  placeholder="Enter UTR or transaction reference"
                  className="w-full px-3 py-2 rounded-xl border border-[#E1E3DB] bg-white text-xs text-[#172C24] placeholder:text-[#8E968F] focus:outline-none focus:border-[#153D32]"
                />
              </div>
            </div>

            {/* Proof Upload Area */}
            <div>
              <label className="block text-xs font-medium text-[#172C24] mb-1">
                Upload payment proof
              </label>
              <div
                onClick={() => setProofUploaded(true)}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
                  proofUploaded
                    ? "border-[#16825D] bg-[#EAF6F0]"
                    : "border-[#E1E3DB] hover:border-[#153D32] bg-[#FAFAF8]"
                }`}
              >
                {proofUploaded ? (
                  <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#16825D]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>payment_proof.jpg (324 KB) uploaded</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-1">
                    <UploadCloud className="w-6 h-6 text-[#8E968F]" />
                    <span className="text-xs font-medium text-[#172C24]">
                      Click to upload payment proof
                    </span>
                    <span className="text-[10px] text-[#8E968F]">PNG, JPG or PDF • Max 10 MB</span>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Action Strip matching Image 1 */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                disabled={depositSubmitted}
                className="w-full sm:w-auto btn-brass px-6 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                {depositSubmitted ? "Submitted for verification ✔" : "Submit for verification →"}
              </button>
              <div className="flex items-center gap-1.5 text-[11px] text-[#6D746E]">
                <Info className="w-3.5 h-3.5 text-[#8E968F]" />
                <span>Funds credited after payment confirmation.</span>
              </div>
            </div>
          </form>
        </div>

        {/* RIGHT: Withdraw Funds & Stepper Timeline (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          {/* Forest Green Withdraw Funds Card matching Image 1 */}
          <div className="bg-[#153D32] text-white rounded-2xl p-5 sm:p-6 space-y-4 border border-[#1C4E40] shadow-sm">
            <div>
              <h2 className="font-editorial text-2xl font-bold text-white">Withdraw funds</h2>
              <p className="text-xs text-[#D8E2D9]">
                Move money from your Insta Invest wallet to your verified bank account.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#D8E2D9] mb-1">
                  Withdrawal Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#172C24]">₹</span>
                  <input
                    type="text"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 rounded-xl bg-white text-[#172C24] text-xs font-semibold focus:outline-none"
                    placeholder="5,000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#D8E2D9] mb-1">
                  To Bank Account (Verified) ✔
                </label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white text-[#172C24] text-xs font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="HDFC Bank • A/c ****9876">HDFC Bank • A/c ****9876</option>
                  <option value="ICICI Bank • A/c ****4321">ICICI Bank • A/c ****4321</option>
                </select>
              </div>
            </div>

            {/* Fee Breakdown Row matching Image 1 */}
            <div className="grid grid-cols-3 gap-2 py-3 px-4 rounded-xl bg-[#1C4E40]/60 border border-white/10 text-xs">
              <div>
                <div className="text-[10px] text-[#A9B8AB]">Withdrawal Amount</div>
                <div className="font-semibold text-white mt-0.5">₹ {withdrawAmount}</div>
              </div>
              <div>
                <div className="text-[10px] text-[#A9B8AB] flex items-center gap-1">
                  Fee (Sample) <Info className="w-2.5 h-2.5" />
                </div>
                <div className="font-semibold text-white mt-0.5">₹ 0</div>
              </div>
              <div>
                <div className="text-[10px] text-[#A9B8AB]">Net Amount</div>
                <div className="font-bold text-[#D4B982] mt-0.5">₹ {withdrawAmount}</div>
              </div>
            </div>

            {/* Button matching Image 1 */}
            <button
              onClick={handleWithdrawReview}
              disabled={isSubmittingWithdraw || withdrawSuccess}
              className="w-full py-2.5 px-4 rounded-xl bg-[#F5E8CE] text-[#172C24] hover:bg-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              {withdrawSuccess ? "Withdrawal Submitted for Review ✔" : "Review withdrawal →"}
            </button>
          </div>

          {/* Withdrawal Timeline Stepper matching Image 1 */}
          <div className="ivory-card p-5 sm:p-6 space-y-4">
            <h3 className="font-editorial text-lg font-bold text-[#172C24]">
              Withdrawal timeline
            </h3>

            <div className="relative flex items-center justify-between text-center select-none pt-2">
              {/* Connector line */}
              <div className="absolute left-8 right-8 top-5 h-0.5 bg-[#E1E3DB] -z-0" />

              {/* Step 1: Submitted */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-[#16825D] text-white flex items-center justify-center shadow-xs">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-[#172C24] mt-2">Submitted</span>
                <span className="text-[10px] text-[#6D746E]">12 Jan, 10:24 AM</span>
              </div>

              {/* Step 2: Under review */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-white border-2 border-[#B7791F] text-[#B7791F] flex items-center justify-center shadow-xs">
                  <Clock className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-[#B7791F] mt-2">Under review</span>
                <span className="text-[10px] text-[#6D746E]">Currently in review</span>
              </div>

              {/* Step 3: Approved */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-white border border-[#E1E3DB] text-[#8E968F] flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-[#D4D8CE]" />
                </div>
                <span className="text-xs text-[#8E968F] mt-2">Approved</span>
                <span className="text-[10px] text-[#8E968F]">—</span>
              </div>

              {/* Step 4: Processing */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-white border border-[#E1E3DB] text-[#8E968F] flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-[#D4D8CE]" />
                </div>
                <span className="text-xs text-[#8E968F] mt-2">Processing</span>
                <span className="text-[10px] text-[#8E968F]">—</span>
              </div>

              {/* Step 5: Paid */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-white border border-[#E1E3DB] text-[#8E968F] flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-[#D4D8CE]" />
                </div>
                <span className="text-xs text-[#8E968F] mt-2">Paid</span>
                <span className="text-[10px] text-[#8E968F]">—</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Card: Recent Ledger matching Image 1 */}
      <div className="ivory-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-[#172C24]">Recent ledger</h2>
          <p className="text-xs text-[#6D746E]">
            Your latest wallet activity, including add money, withdrawals and adjustments.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E3DB] text-[#6D746E] font-medium bg-[#FAFAF8]">
                <th className="py-2.5 px-3">Date & Time</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Reference</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBECE6]">
              {ledgerRows.map((row, i) => (
                <tr key={i} className="hover:bg-[#F7F6F2] transition">
                  <td className="py-3 px-3 text-[#6D746E] whitespace-nowrap">{row.date}</td>
                  <td className="py-3 px-3 font-semibold text-[#172C24] flex items-center gap-1.5">
                    {row.isDebit ? (
                      <span className="text-[#C53030]">↓ {row.type}</span>
                    ) : (
                      <span className="text-[#16825D]">↑ {row.type}</span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono text-[#6D746E]">{row.reference}</td>
                  <td
                    className={`py-3 px-3 font-bold tabular-nums ${
                      row.isDebit ? "text-[#C53030]" : "text-[#16825D]"
                    }`}
                  >
                    {row.amount}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${row.statusColor}`}
                    >
                      {row.status === "Approved" || row.status === "Paid" ? "✔" : "⏱"} {row.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button className="text-[#8E968F] hover:text-[#172C24] p-1">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
