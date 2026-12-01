"use client";

import React, { useState } from "react";
import AdminSidebar from "@/components/layout/AdminSidebar";
import DemoBadge from "@/components/common/DemoBadge";
import RoleSwitcher from "@/components/common/RoleSwitcher";
import { Search, Bell, Menu, X } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#F5F8F9] overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0">
        <AdminSidebar />
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-[80vw] bg-[#004D38] z-10 shadow-2xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-white/80 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
            <AdminSidebar />
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Operations Header */}
        <header className="h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#101828] hover:bg-[#F5F8F9] transition"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase text-[#101828] bg-[#F5F8F9] border border-[#E2E8F0]">
              ADMIN OPERATIONS
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Search Input */}
            <div className="relative hidden md:block w-80">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                placeholder="Search users by name, user ID or reference... ⌘K"
                className="w-full pl-9 pr-4 py-1.5 rounded-xl border border-[#E2E8F0] bg-[#F5F8F9] text-xs text-[#101828] placeholder:text-[#64748B] focus:outline-none focus:border-[#00875F]"
              />
            </div>

            <button className="relative p-2 rounded-xl text-[#64748B] hover:text-[#101828] hover:bg-[#F5F8F9] transition">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#00875F]" />
            </button>

            <div className="flex items-center gap-2 pl-2 border-l border-[#E2E8F0]">
              <div className="w-7 h-7 rounded-full bg-[#00875F] text-white font-bold text-xs flex items-center justify-center">
                A
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-[#101828]">Admin</span>
              <span className="hidden sm:inline text-xs text-[#64748B]">▼</span>
            </div>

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
