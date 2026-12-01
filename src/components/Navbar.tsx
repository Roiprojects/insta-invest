"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { 
  TrendingUp, 
  LogOut, 
  Sliders, 
  ShieldCheck, 
  Menu, 
  X,
  Sparkles,
  Wallet,
  ArrowDownLeft,
  FileText,
  LineChart,
  Star
} from "lucide-react";

interface UserSession {
  userId: string;
  fullName: string;
  email?: string;
  phone?: string;
  role: "USER" | "ADMIN" | "SUPER_ADMIN";
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserSession | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/logout", { method: "GET" })
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null));
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#07090e]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 text-white shadow-lg shadow-emerald-500/25 transition group-hover:scale-105 group-hover:shadow-emerald-500/40">
            <TrendingUp className="h-5 w-5" />
            <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tight text-white">
                INSTA<span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">INVEST</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                <Sparkles className="h-2.5 w-2.5 text-emerald-400 animate-spin" />
                Wealth & Stocks
              </span>
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center gap-1.5 md:flex">
          {user ? (
            <>
              {user.role === "USER" && (
                <>
                  <Link
                    href="/dashboard"
                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      pathname === "/dashboard"
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm"
                        : "text-zinc-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Portfolio
                  </Link>

                  <Link
                    href="/dashboard/stocks"
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                      pathname === "/dashboard/stocks"
                        ? "bg-gradient-to-r from-emerald-500/20 to-teal-400/20 text-emerald-300 border border-emerald-500/40"
                        : "text-emerald-400 hover:bg-emerald-500/10"
                    }`}
                  >
                    <LineChart className="h-3.5 w-3.5 text-emerald-400" />
                    Stocks & Markets
                  </Link>

                  <Link
                    href="/dashboard/deposit"
                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      pathname === "/dashboard/deposit"
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm"
                        : "text-zinc-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Add Money
                  </Link>
                  <Link
                    href="/dashboard/earnings"
                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      pathname === "/dashboard/earnings"
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm"
                        : "text-zinc-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Daily Yield
                  </Link>
                  <Link
                    href="/dashboard/withdraw"
                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      pathname === "/dashboard/withdraw"
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm"
                        : "text-zinc-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Withdraw
                  </Link>
                  <Link
                    href="/dashboard/transactions"
                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      pathname === "/dashboard/transactions"
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm"
                        : "text-zinc-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Ledger
                  </Link>
                </>
              )}

              {(user.role === "ADMIN" || user.role === "SUPER_ADMIN") && (
                <>
                  <Link
                    href="/admin"
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      pathname === "/admin"
                        ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30"
                        : "text-zinc-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Operations Deck
                  </Link>
                  <Link
                    href="/admin/deposits"
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      pathname === "/admin/deposits"
                        ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30"
                        : "text-zinc-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Deposit Queue
                  </Link>
                  <Link
                    href="/admin/withdrawals"
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      pathname === "/admin/withdrawals"
                        ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30"
                        : "text-zinc-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Payouts
                  </Link>
                  <Link
                    href="/admin/users"
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      pathname === "/admin/users"
                        ? "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30"
                        : "text-zinc-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Users & Ledger
                  </Link>
                </>
              )}

              {user.role === "SUPER_ADMIN" && (
                <Link
                  href="/superadmin"
                  className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    pathname === "/superadmin"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/40"
                      : "text-purple-400 hover:bg-purple-500/10"
                  }`}
                >
                  <Sliders className="h-3.5 w-3.5" />
                  Super Admin
                </Link>
              )}
            </>
          ) : (
            <>
              <Link
                href="/dashboard/stocks"
                className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-emerald-400 hover:bg-emerald-500/10 transition"
              >
                <LineChart className="h-3.5 w-3.5" />
                Live Stock Market
              </Link>
              <Link
                href="/#features"
                className="rounded-xl px-3.5 py-2 text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition"
              >
                Features
              </Link>
              <Link
                href="/#calculator"
                className="rounded-xl px-3.5 py-2 text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition"
              >
                Calculator
              </Link>
            </>
          )}
        </nav>

        {/* Right Action / Profile */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <div className="text-xs font-bold text-white tracking-wide">
                  {user.fullName}
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                  {user.role}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:text-white hover:bg-white/5"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="relative flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-emerald-500/25 transition hover:brightness-110 active:scale-95"
              >
                Get Started
                <Sparkles className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-xl p-2 text-zinc-400 hover:bg-white/10 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-white/10 bg-[#0c101a] px-4 py-4 md:hidden space-y-2 text-sm">
          {user ? (
            <div className="space-y-2">
              <div className="pb-2 border-b border-white/10 flex justify-between items-center">
                <span className="font-bold text-white">{user.fullName}</span>
                <span className="text-xs text-emerald-400 font-mono font-bold uppercase">{user.role}</span>
              </div>
              {user.role === "USER" && (
                <>
                  <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-zinc-300">Portfolio</Link>
                  <Link href="/dashboard/stocks" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-emerald-400 font-bold">Stocks & Markets</Link>
                  <Link href="/dashboard/deposit" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-zinc-300">Add Money</Link>
                  <Link href="/dashboard/earnings" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-zinc-300">Daily Yield</Link>
                  <Link href="/dashboard/withdraw" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-zinc-300">Withdraw</Link>
                  <Link href="/dashboard/transactions" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-zinc-300">Audit Ledger</Link>
                </>
              )}
              {(user.role === "ADMIN" || user.role === "SUPER_ADMIN") && (
                <>
                  <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-indigo-400">Operations Deck</Link>
                  <Link href="/admin/deposits" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-zinc-300">Deposit Queue</Link>
                  <Link href="/admin/withdrawals" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-zinc-300">Payouts</Link>
                  <Link href="/admin/users" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-zinc-300">Users & Ledger</Link>
                </>
              )}
              {user.role === "SUPER_ADMIN" && (
                <Link href="/superadmin" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-purple-400 font-bold">Super Admin Deck</Link>
              )}
              <button onClick={handleLogout} className="block w-full text-left py-2 text-red-400 font-bold pt-2 border-t border-white/10">Sign Out</button>
            </div>
          ) : (
            <div className="space-y-2">
              <Link href="/dashboard/stocks" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-emerald-400 font-bold">Live Stock Market</Link>
              <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-zinc-300">Sign In</Link>
              <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-emerald-400 font-bold">Create Account</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
