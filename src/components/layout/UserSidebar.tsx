"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/brand/Logo";
import {
  Home,
  Briefcase,
  TrendingUp,
  Star,
  Wallet,
  Coins,
  ArrowLeftRight,
  ArrowDownToLine,
  User,
  Headphones,
  ChevronDown,
} from "lucide-react";

export default function UserSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Overview", href: "/app/overview", icon: Home },
    { label: "Portfolio", href: "/app/portfolio", icon: Briefcase },
    { label: "Markets", href: "/app/markets", icon: TrendingUp },
    { label: "Watchlist", href: "/app/watchlist", icon: Star },
    { label: "Wallet", href: "/app/wallet", icon: Wallet },
    { label: "Earnings", href: "/app/earnings", icon: Coins },
    { label: "Transactions", href: "/app/transactions", icon: ArrowLeftRight },
    { label: "Withdrawals", href: "/app/withdrawals", icon: ArrowDownToLine },
    { label: "Profile", href: "/app/profile", icon: User },
    { label: "Support", href: "/app/support", icon: Headphones },
  ];

  return (
    <aside className="w-64 bg-[#153D32] text-white flex flex-col justify-between shrink-0 min-h-screen relative overflow-hidden select-none border-r border-[#1C4E40]">
      {/* Delicate botanical background illustration leaf watermark in bottom corner */}
      <div className="absolute -bottom-16 -left-16 w-56 h-56 pointer-events-none opacity-10">
        <svg viewBox="0 0 200 200" fill="none" stroke="#FFFFFF" strokeWidth="2">
          <path d="M20 180 C 40 100, 100 40, 180 20 C 140 80, 100 140, 20 180 Z" />
          <path d="M20 180 C 80 120, 120 80, 180 20" />
        </svg>
      </div>

      <div>
        {/* Brand Logo Header */}
        <div className="px-6 py-6 border-b border-[#245B47]/60">
          <Logo variant="light" href="/app/overview" />
        </div>

        {/* Navigation list */}
        <nav className="px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/app/overview" && pathname.startsWith(item.href));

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

      {/* User Profile Footer */}
      <div className="p-3 border-t border-[#245B47]/60 relative z-10">
        <Link
          href="/app/profile"
          className="flex items-center justify-between p-2 rounded-xl hover:bg-[#1E4E40] transition group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#D4B982] text-[#153D32] font-bold text-xs flex items-center justify-center shrink-0">
              A
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">Arjun Mehta</div>
              <div className="text-[10px] text-[#A9B8AB] truncate">arjun.mehta@instainvest.in</div>
            </div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-[#A9B8AB] group-hover:text-white shrink-0" />
        </Link>
      </div>
    </aside>
  );
}
