"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "@/components/brand/Logo";
import UserBottomNav from "./UserBottomNav";
import {
  Bell,
  Wallet,
  ChevronDown,
  User,
  LogOut,
  Shield,
  Settings,
  LogIn,
  TrendingUp,
} from "lucide-react";

interface SessionUser {
  fullName: string;
  email: string;
  uniqueId?: string;
  role?: string;
}

const TOP_TABS = [
  { label: "News", href: "/news" },
  { label: "Invest & Earn", href: "/invest" },
  { label: "Account", href: "/profile" },
];

export default function UserAppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const [dailyRate, setDailyRate] = useState<number>(0.15);
  const [maintenanceMode, setMaintenanceMode] = useState<boolean>(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/auth/me", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
      fetch("/api/platform-config", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([d, cfg]) => {
        if (!active) return;
        if (d?.authenticated && d?.user) {
          setUser(d.user);
          if (d?.wallet && typeof d.wallet.balance === "number") {
            setBalance(d.wallet.balance);
          }
        } else {
          setUser(null);
          setBalance(null);
        }
        if (typeof d?.unreadNotifications === "number") {
          setUnreadCount(d.unreadNotifications);
        }
        if (cfg) {
          if (typeof cfg.dailyRate === "number") setDailyRate(cfg.dailyRate);
          setMaintenanceMode(Boolean(cfg.maintenanceMode));
        }
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setBalance(null);
    setMenuOpen(false);
    router.push("/login");
    router.refresh();
  };

  const initial = (user?.fullName?.[0] || "I").toUpperCase();

  return (
    <div className="min-h-screen bg-[#F4F5F8] text-[#111827] flex flex-col">
      {/* ── Upstox Signature Top Live Ticker Strip ── */}
      <div className="bg-[#1C122C] text-white/90 text-[11px] border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4 overflow-x-auto whitespace-nowrap">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span className="text-white/60">DAILY RATE</span>
              <span className="text-[#00D09C] font-bold tabular-nums flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" />
                +{dailyRate}%
              </span>
            </span>
            <span className="text-white/20">|</span>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span className="text-white/60">MIN INVEST</span>
              <span className="text-white font-bold tabular-nums">₹1,000</span>
            </span>
            <span className="hidden sm:inline text-white/20">|</span>
            <span className="hidden sm:inline-flex items-center gap-1.5 font-semibold">
              <span className="text-white/60">SETTLEMENT</span>
              <span className="text-white font-bold">23:59 IST</span>
            </span>
            <span className="hidden md:inline text-white/20">|</span>
            <span className="hidden md:inline-flex items-center gap-1.5 font-semibold">
              <span className="text-white/60">UPI / IMPS</span>
              <span className={maintenanceMode ? "text-amber-400 font-bold" : "text-[#00D09C] font-bold"}>
                ● {maintenanceMode ? "MAINTENANCE" : "LIVE"}
              </span>
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-[11px] text-white/70">
            <Link href="/invest?action=add" className="hover:text-white transition font-semibold">
              Add Funds
            </Link>
            <span className="text-white/25">·</span>
            <Link href="/profile?tab=support" className="hover:text-white transition font-semibold">
              Support
            </Link>
          </div>
        </div>
      </div>

      {/* ── Upstox Crisp White Main Navigation Bar ── */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-[60px] flex items-center justify-between gap-4">
          {/* Left: Brand Logo + 3 Upstox Horizontal Tabs */}
          <div className="flex items-center gap-8 h-full">
            <Logo href="/news" size="md" variant="default" />

            <nav
              className="hidden md:flex items-center gap-1 h-full"
              aria-label="Primary navigation"
            >
              {TOP_TABS.map((tab) => {
                const active =
                  pathname === tab.href ||
                  pathname.startsWith(tab.href + "/");
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative h-full px-4 flex items-center text-[13px] font-bold tracking-tight transition-colors ${
                      active
                        ? "text-[#5A298A]"
                        : "text-[#525866] hover:text-[#111827]"
                    }`}
                  >
                    {tab.label}
                    {active && (
                      <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t-full bg-[#5A298A]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Funds Pill + Bell + Profile / Login */}
          <div className="flex items-center gap-2.5">
            {balance !== null && (
              <Link
                href="/invest?action=add"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F6F1FC] hover:bg-[#ECE1FA] border border-[#E4D5F7] text-[#5A298A] text-xs font-bold transition tabular-nums"
                title="Available Funds"
              >
                <Wallet className="w-3.5 h-3.5 text-[#5A298A]" />
                <span>₹{balance.toLocaleString("en-IN")}</span>
              </Link>
            )}

            <Link
              href="/profile?tab=settings"
              className="relative p-2 rounded-md text-[#525866] hover:text-[#5A298A] hover:bg-[#F6F1FC] transition"
              aria-label="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" strokeWidth={1.8} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#5A298A]" />
              )}
            </Link>

            {!authChecked ? (
              <div className="w-24 h-8 rounded-md bg-[#F3F4F6] animate-pulse" />
            ) : user ? (
              <div ref={menuRef} className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-md border border-[#E5E7EB] hover:border-[#5A298A]/50 bg-white transition cursor-pointer"
                  aria-expanded={menuOpen}
                >
                  <span className="w-7 h-7 rounded bg-[#5A298A] text-white text-xs font-bold flex items-center justify-center">
                    {initial}
                  </span>
                  <span className="text-xs font-bold text-[#111827]">
                    Profile
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#6B7280] transition-transform ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-[#E5E7EB] shadow-lg py-1.5 z-50">
                    <div className="px-4 py-3 border-b border-[#F3F4F6]">
                      <p className="text-xs font-bold text-[#111827] truncate">
                        {user.fullName}
                      </p>
                      <p className="text-[11px] text-[#6B7280] truncate mt-0.5">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#374151] hover:bg-[#F6F1FC] hover:text-[#5A298A]"
                      >
                        <User className="w-3.5 h-3.5" />
                        Account &amp; KYC
                      </Link>
                      {(user.role === "ADMIN" || user.role === "SUPER_ADMIN") && (
                        <>
                          <Link
                            href="/admin"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#374151] hover:bg-[#F6F1FC] hover:text-[#5A298A]"
                          >
                            <Settings className="w-3.5 h-3.5" />
                            Admin CRM
                          </Link>
                          {user.role === "SUPER_ADMIN" && (
                            <Link
                              href="/super-admin"
                              onClick={() => setMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#374151] hover:bg-[#F6F1FC] hover:text-[#5A298A]"
                            >
                              <Shield className="w-3.5 h-3.5" />
                              Super Admin CRM
                            </Link>
                          )}
                        </>
                      )}
                    </div>

                    <div className="border-t border-[#F3F4F6] pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-[#EB5B3C] hover:bg-red-50 transition cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 pb-20 md:pb-10">{children}</main>

      {/* ── Clean Upstox-Style Minimal Footer ── */}
      <footer className="hidden md:block bg-white border-t border-[#E5E7EB] py-5">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B7280]">
          <div className="flex items-center gap-3">
            <Logo href="/news" size="sm" variant="default" />
            <span className="text-[#D1D5DB]">|</span>
            <span>© 2026 Insta Interest. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/terms" className="hover:text-[#5A298A] font-semibold transition">
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy" className="hover:text-[#5A298A] font-semibold transition">
              Privacy Policy
            </Link>
            <Link href="/profile?tab=support" className="hover:text-[#5A298A] font-semibold transition">
              Help &amp; Support
            </Link>
          </div>
        </div>
      </footer>

      {/* ── Mobile Bottom Nav (3 clean tabs) ── */}
      <UserBottomNav />
    </div>
  );
}
