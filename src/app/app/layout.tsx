"use client";

import React, { useState } from "react";
import UserSidebar from "@/components/layout/UserSidebar";
import DemoBadge from "@/components/common/DemoBadge";
import RoleSwitcher from "@/components/common/RoleSwitcher";
import { Bell, Calendar, Menu, X } from "lucide-react";
import Link from "next/link";

export default function UserAppLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#F7F6F2] overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0">
        <UserSidebar />
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-[80vw] bg-[#153D32] z-10 shadow-2xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-white/80 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <UserSidebar />
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-14 sm:h-16 bg-[#F7F6F2] border-b border-[#E1E3DB] px-4 sm:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#172C24] hover:bg-[#E7ECE2] transition"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Top Tag */}
            <div className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase text-[#172C24] bg-[#E7ECE2] border border-[#D5DDCB]">
              USER DASHBOARD
            </div>
          </div>

          {/* Right Notification & Info Strip matching Screenshot */}
          <div className="flex items-center gap-3 sm:gap-4 text-xs">
            {/* Live review alert */}
            <Link
              href="/app/wallet"
              className="hidden md:flex items-center gap-1.5 text-[#172C24] hover:text-[#153D32] transition"
            >
              <Bell className="w-3.5 h-3.5 text-[#B7791F]" />
              <span className="font-medium">Your payment of ₹10,000 is under review.</span>
            </Link>

            <span className="hidden md:inline text-[#E1E3DB]">|</span>

            {/* Date */}
            <div className="hidden sm:flex items-center gap-1.5 text-[#6D746E]">
              <Calendar className="w-3.5 h-3.5" />
              <span>Tue, 28 Jan 2025</span>
            </div>

            <span className="hidden sm:inline text-[#E1E3DB]">|</span>

            <DemoBadge />
            <RoleSwitcher />
          </div>
        </header>

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto px-5 py-8 sm:px-10 sm:py-10">
          <div className="max-w-7xl mx-auto space-y-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
