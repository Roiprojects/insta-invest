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
    { label: "Payment Verification", href: "/admin/payments", icon: CreditCard },
    { label: "KYC Reviews", href: "/admin/kyc", icon: ShieldCheck },
    { label: "Users & Accounts", href: "/admin/users", icon: Users },
    { label: "Withdrawals", href: "/admin/withdrawals", icon: ArrowDownToLine },
    { label: "Wallet Adjustments", href: "/admin/wallet-adjustments", icon: Sliders },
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
    <aside
      className="w-64 text-white flex flex-col justify-between shrink-0 min-h-screen relative overflow-hidden select-none border-r border-white/10"
      style={{ background: "linear-gradient(180deg, #2D114D 0%, #3F1969 100%)" }}
    >
      <div className="absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-[#00E09E]/10 blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="px-6 py-5 border-b border-white/10">
          <Logo variant="light" href="/admin" />
          <p className="text-[10px] uppercase tracking-widest text-[#C4B5FD] font-bold mt-2">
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
                    ? "bg-[#5A298A] text-white font-bold shadow-xs border border-white/15"
                    : "text-white/75 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-[#00E09E]" : "text-[#C4B5FD]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-white/10 relative z-10 space-y-2">
        <Link
          href="/super-admin"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#FDE68A] hover:bg-white/10 transition"
        >
          <Crown className="w-4 h-4" />
          <span>Super Admin Console</span>
        </Link>

        <div className="flex items-center justify-between p-2 rounded-xl bg-black/20 border border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#5A298A] text-white font-bold text-xs flex items-center justify-center shrink-0">
              A
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">Operations Admin</div>
              <div className="text-[10px] text-white/60 truncate">admin@instaintrest.com</div>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
