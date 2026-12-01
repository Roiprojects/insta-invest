"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import DemoBadge from "@/components/common/DemoBadge";
import { ShieldCheck, ArrowRight } from "lucide-react";

export default function VerifyPage() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [verified, setVerified] = useState(false);

  const handleChange = (val: string, index: number) => {
    if (val.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#172C24]">
      <header className="border-b border-[#E1E3DB] px-6 py-4 flex items-center justify-between">
        <Logo variant="dark" href="/" />
        <DemoBadge />
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md card p-8 space-y-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#E7ECE2] text-[#153D32] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-editorial text-3xl font-bold text-[#172C24]">
            Two-Step Verification
          </h1>
          <p className="text-xs text-[#6D746E]">
            Enter the 6-digit verification code sent to your registered mobile or email.
          </p>

          <div className="flex justify-center gap-2">
            {otp.map((digit, i) => (
              <input
                key={i}
                id={`otp-${i}`}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(e.target.value, i)}
                className="w-11 h-12 text-center text-lg font-bold rounded-xl border border-[#E1E3DB] bg-white text-[#172C24] focus:border-[#153D32] focus:outline-none"
              />
            ))}
          </div>

          <button
            onClick={() => setVerified(true)}
            className="w-full btn-emerald py-3 rounded-xl text-xs font-bold"
          >
            {verified ? "Verification Confirmed ✔" : "Confirm Verification"}
          </button>

          <div className="text-xs text-[#6D746E]">
            Didn&apos;t receive code?{" "}
            <button className="text-[#153D32] font-semibold hover:underline">Resend code</button>
          </div>
        </div>
      </div>
    </div>
  );
}
