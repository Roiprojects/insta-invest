"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/brand/Logo";
import {
  Home,
  Users,
  Key,
  Sliders,
  CreditCard,
  FileText,
  BarChart3,
  Layers,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";

export default function SuperAdminSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Platform overview", href: "/super-admin", icon: Home },
    { label: "Administrators", href: "/super-admin/administrators", icon: Users },
    { label: "Permissions", href: "/super-admin/permissions", icon: Key },
    { label: "Financial settings", href: "/super-admin/financial-settings", icon: Sliders },
    { label: "Payment settings", href: "/super-admin/payment-settings", icon: CreditCard },
    { label: "Audit logs", href: "/super-admin/audit-logs", icon: FileText },
    { label: "Reports", href: "/super-admin/reports", icon: BarChart3 },
    { label: "Content", href: "/super-admin/content", icon: Layers },
    { label: "Security", href: "/super-admin/security", icon: ShieldCheck },
  ];

  return (
    <aside className="w-64 bg-[#153D32] text-white flex flex-col justify-between shrink-0 min-h-screen relative overflow-hidden select-none border-r border-[#1C4E40]">
      {/* Decorative leaf watermark */}
      <div className="absolute -bottom-16 -left-16 w-56 h-56 pointer-events-none opacity-10">
        <svg viewBox="0 0 200 200" fill="none" stroke="#FFFFFF" strokeWidth="2">
          <path d="M20 180 C 40 100, 100 40, 180 20 C 140 80, 100 140, 20 180 Z" />
          <path d="M20 180 C 80 120, 120 80, 180 20" />
        </svg>
      </div>

      <div>
        {/* Brand Header */}
        <div className="px-6 py-6 border-b border-[#245B47]/60">
          <Logo variant="light" href="/super-admin" />
        </div>

        {/* Navigation list */}
        <nav className="px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/super-admin" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? "bg-[#245B47] text-white font-semibold shadow-xs"
                    : "text-[#D8E2D9] hover:text-white hover:bg-[#1E4E40]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? "text-[#D4B982]" : "text-[#A9B8AB]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Super Admin Profile Footer */}
      <div className="p-3 border-t border-[#245B47]/60 relative z-10">
        <div className="flex items-center justify-between p-2 rounded-xl hover:bg-[#1E4E40] transition">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#A78A50] text-[#153D32] font-bold text-xs flex items-center justify-center shrink-0">
              SA
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">Super Admin</div>
              <div className="text-[10px] text-[#A9B8AB] truncate">superadmin@instainvest.com</div>
            </div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-[#A9B8AB]" />
        </div>
      </div>
    </aside>
  );
}
