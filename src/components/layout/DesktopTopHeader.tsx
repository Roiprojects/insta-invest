"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Bell, ChevronDown, LogOut, User, Settings, Shield } from "lucide-react";

interface UserInfo {
  fullName: string;
  email: string;
  uniqueId: string;
}

const DEFAULT_USER: UserInfo = {
  fullName: "Investor",
  email: "",
  uniqueId: "II-0000",
};

export default function DesktopTopHeader() {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo>(DEFAULT_USER);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user);
        if (typeof d?.unreadNotifications === "number") setNotifCount(d.unreadNotifications);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.push("/login");
  };

  const initial = (user.fullName?.[0] ?? "U").toUpperCase();

  return (
    <header
      className="hidden lg:flex items-center gap-4 px-6 sticky top-0 z-30"
      style={{
        height: 60,
        background: "rgba(255,255,255,0.95)",
        backdropFilter: "blur(16px) saturate(180%)",
        WebkitBackdropFilter: "blur(16px) saturate(180%)",
        borderBottom: "1px solid #EEF2F7",
        boxShadow: "0 1px 8px 0 rgba(16,24,40,0.05)",
      }}
    >
      {/* ── Search ─────────────────────────────────────────── */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push("/news#all-news");
        }}
        className="flex-1 max-w-md relative"
      >
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
          style={{ color: "#94A3B8" }}
          strokeWidth={1.75}
        />
        <input
          type="search"
          placeholder="Search news, investments, transactions..."
          className="input-field pl-9"
          style={{
            height: 36,
            background: "#F8FAFC",
            borderColor: "#EEF2F7",
            fontSize: "0.8125rem",
            borderRadius: "0.625rem",
            padding: "0 0.75rem 0 2.25rem",
          }}
        />
      </form>

      {/* ── Right: Bell + User ─────────────────────────────── */}
      <div className="flex items-center gap-2 ml-auto">
        {/* Bell */}
        <Link
          href="/profile?tab=notifications"
          className="relative flex items-center justify-center rounded-xl text-[#64748B] transition-all duration-150 hover:bg-[#F0FDF8] hover:text-[#00875F]"
          style={{ width: 36, height: 36 }}
          aria-label="Notifications"
        >
          <Bell className="w-[18px] h-[18px]" strokeWidth={1.8} />
          {notifCount > 0 && (
            <span
              className="absolute top-1 right-1 min-w-[14px] h-[14px] rounded-full text-[9px] font-bold text-white flex items-center justify-center px-0.5"
              style={{ background: "#DC2626", lineHeight: 1 }}
            >
              {notifCount}
            </span>
          )}
        </Link>

        {/* Thin divider */}
        <div className="w-px h-5 bg-[#E2E8F0]" aria-hidden="true" />

        {/* User dropdown */}
        <div ref={dropdownRef} className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl transition-all duration-150 hover:bg-[#F8FAFC] border border-transparent hover:border-[#E2E8F0]"
            aria-expanded={dropdownOpen}
            aria-haspopup="true"
          >
            {/* Avatar */}
            <span
              className="flex items-center justify-center rounded-full text-white font-bold"
              style={{
                width: 30,
                height: 30,
                fontSize: 12,
                background: "linear-gradient(135deg, #00A878 0%, #004D38 100%)",
                boxShadow: "0 2px 8px 0 rgba(0,135,95,0.25)",
                letterSpacing: "-0.02em",
              }}
            >
              {initial}
            </span>

            <div className="text-left hidden xl:block">
              <p className="text-[12px] font-semibold text-[#101828] leading-tight">{user.fullName}</p>
              <p className="text-[10px] text-[#94A3B8] leading-tight font-medium">{user.uniqueId}</p>
            </div>

            <ChevronDown
              className={`w-3.5 h-3.5 text-[#94A3B8] transition-transform duration-150 ${dropdownOpen ? "rotate-180" : ""}`}
            />
          </button>

          {/* Dropdown panel */}
          {dropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-[#EEF2F7] py-1.5 z-50 animate-slide-up"
              style={{ boxShadow: "0 8px 24px -4px rgba(16,24,40,0.12), 0 2px 8px -2px rgba(16,24,40,0.06)" }}
            >
              {/* User info header */}
              <div className="px-4 py-3 border-b border-[#EEF2F7]">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex items-center justify-center rounded-full text-white font-bold text-xs"
                    style={{
                      width: 32,
                      height: 32,
                      background: "linear-gradient(135deg, #00A878 0%, #004D38 100%)",
                    }}
                  >
                    {initial}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#101828]">{user.fullName}</p>
                    <p className="text-[10px] text-[#64748B] truncate">{user.email}</p>
                  </div>
                </div>
              </div>

              {/* Links */}
              <div className="py-1">
                <Link
                  href="/profile"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-[12px] font-medium text-[#101828] hover:bg-[#F8FAFC] transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-[#64748B]" strokeWidth={1.8} />
                  My Profile
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-[12px] font-medium text-[#101828] hover:bg-[#F8FAFC] transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-[#64748B]" strokeWidth={1.8} />
                  Admin Panel
                </Link>
                <Link
                  href="/super-admin"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-[12px] font-medium text-[#101828] hover:bg-[#F8FAFC] transition-colors"
                >
                  <Shield className="w-3.5 h-3.5 text-[#64748B]" strokeWidth={1.8} />
                  Super Admin
                </Link>
              </div>

              <div className="border-t border-[#EEF2F7] mt-0.5 pt-0.5">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-[12px] font-semibold hover:bg-[#FEF2F2] transition-colors text-[#DC2626]"
                >
                  <LogOut className="w-3.5 h-3.5" strokeWidth={1.8} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
