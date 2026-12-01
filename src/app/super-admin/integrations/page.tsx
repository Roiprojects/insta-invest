"use client";

import React, { useState } from "react";
import { Database, ShieldCheck, Cpu, CheckCircle2, AlertCircle } from "lucide-react";

export default function IntegrationsPage() {
  const [supabaseConnected, setSupabaseConnected] = useState(true);
  const [nseConnected, setNseConnected] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | CONNECTIVITY & ADAPTERS
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          External Service Integrations
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Monitor PostgreSQL ledger state, Supabase private document storage, and market data feeds.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Supabase Storage Adapter */}
        <div className="ivory-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-[#153D32]" />
              <span className="font-bold text-xs text-[#172C24]">Supabase Private Storage</span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF6F0] text-[#16825D]">
              Configured & Ready
            </span>
          </div>
          <p className="text-xs text-[#6D746E]">
            Encrypted storage bucket for user deposit payment proofs and KYC verification identity documents.
          </p>
        </div>

        {/* Market Data Provider Adapter */}
        <div className="ivory-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#153D32]" />
              <span className="font-bold text-xs text-[#172C24]">NSE/BSE Market Data Adapter</span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FEF8E7] text-[#B7791F]">
              Demo Sample Mode
            </span>
          </div>
          <p className="text-xs text-[#6D746E]">
            Operating under seeded sample quote baselines. Awaiting regulated financial provider API credentials.
          </p>
        </div>
      </div>
    </div>
  );
}
