"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import Logo from "@/components/brand/Logo";

interface UserData {
  fullName: string;
  email:    string;
  uniqueId: string;
}

const DEFAULT_USER: UserData = {
  fullName: "Investor",
  email:    "",
  uniqueId: "II-0000",
};

/**
 * UserNavHeader — mobile-only sticky header (hidden lg+).
 * Frosted-glass effect, 60px height.
 */
export default function UserNavHeader() {
  const pathname = usePathname();
  const [user, setUser] = useState<UserData>(DEFAULT_USER);
  const [hasNotif, setHasNotif] = useState(false);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data?.user) {
            setUser({
              fullName: data.user.fullName ?? DEFAULT_USER.fullName,
              email:    data.user.email    ?? DEFAULT_USER.email,
              uniqueId: data.user.uniqueId ?? DEFAULT_USER.uniqueId,
            });
          }
          if (data?.unreadNotifications > 0) setHasNotif(true);
        }
      } catch {
        /* ignore */
      }
    }
    loadUser();
  }, [pathname]);

  const initial = (user.fullName?.[0] ?? "A").toUpperCase();

  return (
    <header
      className={[
        "lg:hidden",
        "fixed top-0 inset-x-0 z-40",
        "h-[60px]",
        "flex items-center justify-between px-4",
      ].join(" ")}
      style={{
        background: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(16px) saturate(180%)",
        WebkitBackdropFilter: "blur(16px) saturate(180%)",
        borderBottom: "1px solid rgba(226,232,240,0.8)",
        boxShadow: "0 1px 8px 0 rgba(16,24,40,0.05)",
      }}
      aria-label="App header"
    >
      {/* ── Logo ──────────────────────────────────────────── */}
      <Logo href="/" size="sm" variant="default" />

      {/* ── Right actions ─────────────────────────────────── */}
      <div className="flex items-center gap-2">
        {/* Bell */}
        <Link
          href="/profile?tab=notifications"
          className="relative flex items-center justify-center rounded-xl text-[#64748B] transition-all duration-150 hover:bg-[#F0FDF8] hover:text-[#00875F] active:scale-95"
          style={{ width: 36, height: 36 }}
          aria-label="Notifications"
        >
          <Bell className="w-[18px] h-[18px]" strokeWidth={1.8} />
          {hasNotif && (
            <span
              className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-[1.5px] ring-white"
              aria-hidden="true"
            />
          )}
        </Link>

        {/* Avatar */}
        <Link
          href="/profile"
          aria-label={`Go to profile – ${user.fullName}`}
          className="flex items-center justify-center rounded-full text-white font-bold text-sm select-none transition-all duration-150 hover:scale-105 active:scale-95"
          style={{
            width: 36,
            height: 36,
            background: "linear-gradient(135deg, #00A878 0%, #004D38 100%)",
            boxShadow: "0 2px 8px 0 rgba(0,135,95,0.28)",
            fontSize: 13,
            letterSpacing: "-0.02em",
          }}
        >
          {initial}
        </Link>
      </div>
    </header>
  );
}
