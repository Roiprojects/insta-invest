"use client";

import React, { useState } from "react";
import { User, ShieldCheck, Mail, Phone, MapPin, CheckCircle2 } from "lucide-react";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | INVESTOR IDENTITY
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Profile & Account Information
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Your personal investor profile, KYC identity and verified details.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-4 ivory-card p-6 text-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-[#D4B982] text-[#153D32] font-editorial text-3xl font-bold flex items-center justify-center mx-auto shadow-sm">
            A
          </div>
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#172C24]">Arjun Mehta</h2>
            <p className="text-xs text-[#6D746E]">arjun.mehta@instainvest.in</p>
            <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EAF6F0] text-[#16825D]">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified Investor
            </div>
          </div>
        </div>

        <div className="md:col-span-8 ivory-card p-6 space-y-4">
          <h3 className="font-editorial text-xl font-bold text-[#172C24]">
            Personal & Statutory Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <div className="text-[10px] text-[#6D746E]">Account Identifier</div>
              <div className="font-mono font-semibold text-[#172C24]">USR-0001</div>
            </div>
            <div>
              <div className="text-[10px] text-[#6D746E]">Mobile Number</div>
              <div className="font-mono font-semibold text-[#172C24]">+91 98765 43210</div>
            </div>
            <div>
              <div className="text-[10px] text-[#6D746E]">KYC Status</div>
              <div className="font-semibold text-[#16825D]">Verified (Tier 2 Full KYC)</div>
            </div>
            <div>
              <div className="text-[10px] text-[#6D746E]">Tax Residency</div>
              <div className="font-semibold text-[#172C24]">Resident Indian</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
