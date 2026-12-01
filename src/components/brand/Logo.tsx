import React from "react";
import Link from "next/link";

/* ─── Types ──────────────────────────────────────────────────────────── */

type LogoSize    = "sm" | "md" | "lg";
type LogoVariant = "default" | "dark" | "light" | "gold" | "white";

interface LogoProps {
  href?:     string;
  className?: string;
  size?:     LogoSize;
  /**
   * "default" / "dark" — "Insta" in #101828, "Intrest" in #00875F  (light bg)
   * "light" / "gold" / "white" — both words white                    (dark/emerald bg)
   */
  variant?:  LogoVariant;
  subtitle?: boolean;
}

/* ─── Size presets ───────────────────────────────────────────────────── */

const sizeMap: Record<LogoSize, { icon: number; instaSize: string; intrestSize: string }> = {
  sm: { icon: 26, instaSize: "13px", intrestSize: "13px" },
  md: { icon: 32, instaSize: "15px", intrestSize: "15px" },
  lg: { icon: 40, instaSize: "19px", intrestSize: "19px" },
};

/* ─── Component ──────────────────────────────────────────────────────── */

export default function Logo({
  href      = "/",
  className = "",
  size      = "md",
  variant   = "default",
  subtitle  = false,
}: LogoProps) {
  const { icon, instaSize, intrestSize } = sizeMap[size];

  const isOnDark    = variant === "light" || variant === "gold" || variant === "white";
  const instaColor  = isOnDark ? "#FFFFFF" : "#101828";
  const intrestColor = isOnDark ? "rgba(255,255,255,0.88)" : "#00875F";
  const subtitleColor = isOnDark ? "rgba(255,255,255,0.5)" : "#94A3B8";

  const logoContent = (
    <span
      className={`inline-flex items-center gap-2 select-none ${className}`}
      aria-label="Insta Intrest"
    >
      {/* ── SVG Icon: ascending bar chart + gold trend arrow ── */}
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        {/* Bar 1 — short left */}
        <rect x="2"  y="22" width="8"  height="12" rx="2" fill="#00C875" />
        {/* Bar 2 — medium middle */}
        <rect x="14" y="14" width="8"  height="20" rx="2" fill="#00875F" />
        {/* Bar 3 — tallest right */}
        <rect x="26" y="6"  width="8"  height="28" rx="2" fill="#004D38" />

        {/* Gold trend line + arrowhead */}
        <path
          d="M5 25 L17 16 L28 10"
          stroke="#F5C451"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M24 8.5 L30 9 L29 15"
          stroke="#F5C451"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>

      {/* ── Wordmark ── */}
      <span className="flex flex-col leading-none">
        <span
          style={{
            fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
            fontWeight: 800,
            letterSpacing: "-0.025em",
            lineHeight: 1,
          }}
        >
          <span style={{ color: instaColor, fontSize: instaSize }}>Insta</span>
          <span style={{ color: intrestColor, fontSize: intrestSize }}> Intrest</span>
        </span>

        {subtitle && (
          <span
            style={{
              color: subtitleColor,
              fontSize: "9px",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginTop: "3px",
            }}
          >
            Daily Compounding
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return logoContent;

  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#00875F]"
    >
      {logoContent}
    </Link>
  );
}
