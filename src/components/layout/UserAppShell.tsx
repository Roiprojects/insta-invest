import React from "react";
import UserNavHeader from "./UserNavHeader";
import UserBottomNav from "./UserBottomNav";
import DesktopSidebar from "./DesktopSidebar";

// ─── Component ───────────────────────────────────────────────────────────────

/**
 * UserAppShell
 * Responsive shell for authenticated user pages.
 *
 * Mobile  (< lg):
 *   • Fixed top header  — 60px
 *   • Scrollable main   — full height, padded top (60px) + bottom (68px)
 *   • Fixed bottom nav  — 68px + safe-area inset
 *
 * Desktop (≥ lg):
 *   • Fixed left sidebar — 240px wide
 *   • Scrollable main    — flex-1, padded left (240px), no bottom nav
 */
export default function UserAppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F5F8F9] text-[#101828]">
      {/* ── Mobile header (hidden lg+) ─────────────────────────────── */}
      <UserNavHeader />

      {/* ── Desktop sidebar (hidden below lg) ─────────────────────── */}
      <DesktopSidebar />

      {/* ── Main content ──────────────────────────────────────────── */}
      <main
        className={[
          /*
           * Mobile:
           *   pt-[60px]  — clear the fixed top header
           *   pb-[68px]  — clear the fixed bottom nav
           *
           * Desktop (lg+):
           *   pt-0       — no top header
           *   pb-0       — no bottom nav
           *   pl-[240px] — offset by sidebar width
           */
          "min-h-screen",
          "pt-[60px] lg:pt-0",
          "pb-[68px] lg:pb-0",
          "lg:pl-[240px]",
        ].join(" ")}
      >
        {children}
      </main>

      {/* ── Mobile bottom nav (hidden lg+) ────────────────────────── */}
      <UserBottomNav />
    </div>
  );
}
