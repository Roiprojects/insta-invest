"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "@/components/brand/Logo";
import {
  Home,
  Users,
  ShieldCheck,
  CreditCard,
  Sliders,
  ArrowDownToLine,
  Scale,
  BarChart3,
  Headphones,
  Megaphone,
  LogOut,
  Crown,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { label: "Operations Queue", href: "/admin", icon: Home },
    { label: "Users & Accounts", href: "/admin/users", icon: Users },
    { label: "KYC Reviews", href: "/admin/kyc", icon: ShieldCheck },
    { label: "Payment Verification", href: "/admin/payments", icon: CreditCard },
    { label: "Wallet Adjustments", href: "/admin/wallet-adjustments", icon: Sliders },
    { label: "Withdrawals", href: "/admin/withdrawals", icon: ArrowDownToLine },
    { label: "Reconciliation", href: "/admin/reconciliation", icon: Scale },
    { label: "Reports & Export", href: "/admin/reports", icon: BarChart3 },
    { label: "Support Tickets", href: "/admin/support", icon: Headphones },
    { label: "Announcements", href: "/admin/announcements", icon: Megaphone },
  ];

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="w-64 bg-[#004D38] text-white flex flex-col justify-between shrink-0 min-h-screen relative overflow-hidden select-none border-r border-[#005C43]">
      <div className="absolute -bottom-16 -left-16 w-56 h-56 pointer-events-none opacity-10">
        <svg viewBox="0 0 200 200" fill="none" stroke="#FFFFFF" strokeWidth="2">
          <path d="M20 180 C 40 100, 100 40, 180 20 C 140 80, 100 140, 20 180 Z" />
          <path d="M20 180 C 80 120, 120 80, 180 20" />
        </svg>
      </div>

      <div>
        <div className="px-6 py-6 border-b border-[#005C43]/60">
          <Logo variant="light" href="/admin" />
          <p className="text-[10px] uppercase tracking-wider text-[#F5C451] font-semibold mt-2">
            Operations Control
          </p>
        </div>

        <nav className="px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/admin" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? "bg-[#00875F] text-white font-semibold shadow-xs"
                    : "text-[#D8E2D9] hover:text-white hover:bg-[#005C43]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-[#F5C451]" : "text-[#A9B8AB]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-[#005C43]/60 relative z-10 space-y-2">
        <Link
          href="/super-admin"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#F5C451] hover:bg-[#005C43] transition"
        >
          <Crown className="w-4 h-4" />
          <span>Super Admin Console</span>
        </Link>

        <div className="flex items-center justify-between p-2 rounded-xl bg-[#003F2E]/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#00875F] text-white font-bold text-xs flex items-center justify-center shrink-0">
              A
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">Operations Admin</div>
              <div className="text-[10px] text-[#A9B8AB] truncate">admin@instaintrest.com</div>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="p-1.5 rounded-lg text-[#D8E2D9] hover:text-white hover:bg-[#005C43] transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
