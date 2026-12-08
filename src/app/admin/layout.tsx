"use client";

import React, { useState } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/layout/AdminSidebar";
import { Menu, X, ExternalLink, ShieldCheck } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#F4F5F8] overflow-hidden text-[#111827]">
      {/* Desktop Upstox Partner CRM Left Rail */}
      <div className="hidden lg:block shrink-0">
        <AdminSidebar />
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-[248px] max-w-[82vw] bg-white z-10 shadow-2xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-[#6B7280] p-1 rounded-lg z-20"
            >
              <X className="w-5 h-5" />
            </button>
            <AdminSidebar />
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Upstox CRM Top Bar */}
        <header className="h-[60px] bg-white border-b border-[#E5E7EB] px-4 sm:px-7 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md text-[#111827] hover:bg-[#F6F1FC] transition"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase text-[#5A298A] bg-[#F6F1FC] border border-[#E4D5F7]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Upstox-Style Ops CRM
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/news"
              className="text-xs font-semibold text-[#525866] hover:text-[#5A298A] inline-flex items-center gap-1 transition"
            >
              Investor App
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <div className="flex items-center gap-2 pl-3 border-l border-[#E5E7EB]">
              <div className="w-7 h-7 rounded bg-[#5A298A] text-white font-bold text-xs flex items-center justify-center">
                A
              </div>
              <span className="hidden sm:inline text-xs font-bold text-[#111827]">Admin Desk</span>
            </div>
          </div>
        </header>

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-7">
          <div className="max-w-[1260px] mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
