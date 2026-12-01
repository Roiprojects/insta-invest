"use client";

import { useState } from "react";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import DemoBadge from "@/components/common/DemoBadge";
import { KeyRound, ArrowRight } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#172C24]">
      <header className="border-b border-[#E1E3DB] px-6 py-4 flex items-center justify-between">
        <Logo variant="dark" href="/" />
        <DemoBadge />
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md card p-8 space-y-6">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#E7ECE2] text-[#153D32] flex items-center justify-center mx-auto mb-3">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="font-editorial text-3xl font-bold text-[#172C24]">
              Password Recovery
            </h1>
            <p className="text-xs text-[#6D746E] mt-1">
              Enter your registered email address to receive secure reset instructions.
            </p>
          </div>

          {submitted ? (
            <div className="p-4 rounded-xl bg-[#EAF6F0] border border-[#16825D]/30 text-xs text-[#16825D] space-y-2 text-center">
              <div className="font-bold">Password Reset Link Dispatched</div>
              <p>Please check your inbox at {email} for the link.</p>
              <Link href="/login" className="inline-block mt-2 font-bold text-[#153D32] underline">
                Return to Login
              </Link>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-[#172C24]">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@instainvest.com"
                  className="mt-1 w-full rounded-xl border border-[#E1E3DB] bg-white px-4 py-2.5 text-xs text-[#172C24] placeholder:text-[#8E968F] focus:border-[#153D32] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full btn-emerald py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                Send Recovery Instructions
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="text-center text-xs text-[#6D746E]">
            Remember your credentials?{" "}
            <Link href="/login" className="font-semibold text-[#153D32] hover:underline">
              Back to Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
