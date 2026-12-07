"use client";

import React, { useState } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/layout/AdminSidebar";
import { Menu, X, ExternalLink } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#F7F8FA] overflow-hidden text-[#111827]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0">
        <AdminSidebar />
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-[80vw] bg-[#2D114D] z-10 shadow-2xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-white/80 p-1 rounded-lg z-20"
            >
              <X className="w-5 h-5" />
            </button>
            <AdminSidebar />
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Upstox-Style Clean White Operations Header */}
        <header className="h-16 bg-white/95 backdrop-blur-md border-b border-[#EAECEF] px-4 sm:px-8 flex items-center justify-between shrink-0 shadow-[0_1px_4px_rgba(16,24,40,0.03)]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#111827] hover:bg-[#F4EFFA] transition"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="inline-flex items-center px-3 py-1 rounded-lg text-[11px] font-bold tracking-wider uppercase text-[#5A298A] bg-[#F4EFFA] border border-[#E6DCF2]">
              Admin Operations
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/news"
              className="text-xs font-semibold text-[#6B7280] hover:text-[#5A298A] inline-flex items-center gap-1 transition"
            >
              User View
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <div className="flex items-center gap-2 pl-3 border-l border-[#EAECEF]">
              <div className="w-7 h-7 rounded-lg bg-[#5A298A] text-white font-bold text-xs flex items-center justify-center">
                A
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-[#111827]">Admin</span>
            </div>
          </div>
        </header>

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto px-5 py-7 sm:px-10 sm:py-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
