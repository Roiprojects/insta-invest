"use client";

import React, { useState } from "react";
import { ShieldCheck, Lock, Smartphone, Key } from "lucide-react";

export default function SecurityPage() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | ACCOUNT INTEGRITY
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Security & Access Controls
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Manage two-factor authentication, cryptographic sessions and password policies.
        </p>
      </div>

      <div className="card p-6 space-y-6">
        <div className="flex items-center justify-between p-4 rounded-xl bg-[#FAFAF8] border border-[#E1E3DB]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E7ECE2] text-[#153D32] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-[#153D32]" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#172C24]">Two-Factor Authentication (2FA)</div>
              <div className="text-[11px] text-[#6D746E]">Enforce OTP on logins and withdrawal authorizations.</div>
            </div>
          </div>
          <button
            onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              twoFactorEnabled ? "bg-[#EAF6F0] text-[#16825D]" : "bg-[#F7F6F2] text-[#6D746E]"
            }`}
          >
            {twoFactorEnabled ? "Enabled ✔" : "Disabled"}
          </button>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#E1E3DB]">
          <h3 className="font-editorial text-xl font-bold text-[#172C24]">Change Password</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#6D746E] mb-1">Current Password</label>
              <input type="password" placeholder="••••••••" className="w-full px-3 py-2 border rounded-xl" />
            </div>
            <div>
              <label className="block text-[#6D746E] mb-1">New Password</label>
              <input type="password" placeholder="••••••••" className="w-full px-3 py-2 border rounded-xl" />
            </div>
          </div>
          <button
            onClick={() => alert("Password updated successfully.")}
            className="btn-emerald px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Update Password
          </button>
        </div>
      </div>
    </div>
  );
}
