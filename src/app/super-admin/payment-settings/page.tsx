"use client";

import React, { useState } from "react";
import { CreditCard, QrCode } from "lucide-react";

export default function SuperAdminPaymentSettingsPage() {
  const [upiId, setUpiId] = useState("instainvest@okhdfcbank");
  const [bankName, setBankName] = useState("HDFC Bank");
  const [accountNumber, setAccountNumber] = useState("50200098765432");
  const [ifsc, setIfsc] = useState("HDFC0001234");
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | RECEIVING ACCOUNTS
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Company Payment Destinations
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Configure company bank accounts and UPI handles displayed to users on the Add Money screen.
        </p>
      </div>

      <div className="max-w-2xl card p-6 space-y-5">
        {saved && (
          <div className="p-3 rounded-xl bg-[#EAF6F0] text-[#16825D] text-xs font-semibold border border-[#16825D]/30">
            Payment destinations saved and verified.
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSaved(true);
            setTimeout(() => setSaved(false), 4000);
          }}
          className="space-y-4 text-xs"
        >
          <div>
            <label className="block font-semibold text-[#172C24] mb-1">Company UPI Handle</label>
            <input
              type="text"
              required
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full px-3 py-2 border rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-[#172C24] mb-1">Bank Name</label>
              <input
                type="text"
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#172C24] mb-1">Account Number</label>
              <input
                type="text"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#172C24] mb-1">IFSC Code</label>
              <input
                type="text"
                required
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl"
              />
            </div>
          </div>

          <button type="submit" className="btn-emerald px-6 py-2.5 rounded-xl font-bold cursor-pointer">
            Update Receiving Details
          </button>
        </form>
      </div>
    </div>
  );
}
