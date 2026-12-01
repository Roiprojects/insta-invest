"use client";

import React, { useState } from "react";
import { ShieldCheck, Lock, Smartphone } from "lucide-react";

export default function SuperAdminSecurityPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | PLATFORM DEFENSE
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Super Admin Security Controls
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Manage hardware tokens, mandatory administrator 2FA, session timeouts and IP whitelists.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="ivory-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-[#172C24]">Enforce Mandatory 2FA for Staff</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF6F0] text-[#16825D]">Enforced</span>
          </div>
          <p className="text-xs text-[#6D746E]">
            All administrators and finance reviewers must provide hardware or authenticator OTP before accessing queues.
          </p>
        </div>

        <div className="ivory-card p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-[#172C24]">Idle Session Timeout</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF6F0] text-[#16825D]">15 Minutes</span>
          </div>
          <p className="text-xs text-[#6D746E]">
            Sessions expire automatically after 15 minutes of inactivity to protect sensitive financial interfaces.
          </p>
        </div>
      </div>
    </div>
  );
}
