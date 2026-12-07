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
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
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
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => { });
    setUser(null);
    setBalance(null);
    setMenuOpen(false);
    router.push("/login");
    router.refresh();
  };

  const initial = (user?.fullName?.[0] || "I").toUpperCase();

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] flex flex-col">
      {/* ── Upstox-Style Clean Frosted White Top Navbar ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EAECEF] shadow-[0_1px_6px_rgba(16,24,40,0.04)]">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Logo + 3 Horizontal Tabs */}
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
                    className={`relative h-full px-4 flex items-center text-sm font-semibold transition-colors ${active
                        ? "text-[#5A298A]"
                        : "text-[#6B7280] hover:text-[#111827]"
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

          {/* Right: Wallet Pill + Bell + Profile / Login */}
          <div className="flex items-center gap-2.5">
            {balance !== null && (
              <Link
                href="/invest?action=add"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F4EFFA] hover:bg-[#EAE0F6] border border-[#E6DCF2] text-[#5A298A] text-xs font-bold transition tabular-nums"
                title="Wallet Balance"
              >
                <Wallet className="w-3.5 h-3.5 text-[#5A298A]" />
                <span>₹{balance.toLocaleString("en-IN")}</span>
              </Link>
            )}

            <Link
              href="/profile?tab=settings"
              className="relative p-2 rounded-lg text-[#6B7280] hover:text-[#5A298A] hover:bg-[#F4EFFA] transition"
              aria-label="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" strokeWidth={1.8} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#5A298A]" />
              )}
            </Link>

            {!authChecked ? (
              <div className="w-24 h-9 rounded-lg bg-[#F3F4F6] animate-pulse" />
            ) : user ? (
              <div ref={menuRef} className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-lg border border-[#E5E7EB] hover:border-[#5A298A]/40 bg-white transition cursor-pointer"
                  aria-expanded={menuOpen}
                >
                  <span className="w-7 h-7 rounded-md bg-[#5A298A] text-white text-xs font-bold flex items-center justify-center">
                    {initial}
                  </span>
                  <span className="text-xs font-semibold text-[#111827]">
                    Profile
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#6B7280] transition-transform ${menuOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-[#E8EBF0] shadow-lg py-1.5 z-50">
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
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#374151] hover:bg-[#F4EFFA] hover:text-[#5A298A]"
                      >
                        <User className="w-3.5 h-3.5" />
                        Account &amp; KYC
                      </Link>
                      {(user.role === "ADMIN" || user.role === "SUPER_ADMIN") && (
                        <>
                          <Link
                            href="/admin"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#374151] hover:bg-[#F4EFFA] hover:text-[#5A298A]"
                          >
                            <Settings className="w-3.5 h-3.5" />
                            Admin Panel
                          </Link>
                          {user.role === "SUPER_ADMIN" && (
                            <Link
                              href="/super-admin"
                              onClick={() => setMenuOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#374151] hover:bg-[#F4EFFA] hover:text-[#5A298A]"
                            >
                              <Shield className="w-3.5 h-3.5" />
                              Super Admin
                            </Link>
                          )}
                        </>
                      )}
                    </div>

                    <div className="border-t border-[#F3F4F6] pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-semibold transition"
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
      <footer className="hidden md:block bg-white border-t border-[#EAECEF] py-6">
        <div className="max-w-[1180px] mx-auto px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6B7280]">
          <div className="flex items-center gap-3">
            <Logo href="/news" size="sm" variant="default" />
            <span className="text-[#D1D5DB]">|</span>
            <span>© 2026 Insta Interest. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/terms" className="hover:text-[#5A298A] font-medium transition">
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy" className="hover:text-[#5A298A] font-medium transition">
              Privacy Policy
            </Link>
            <Link href="/profile?tab=support" className="hover:text-[#5A298A] font-medium transition">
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
