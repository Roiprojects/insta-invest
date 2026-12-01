"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Newspaper, TrendingUp, User } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: "News",          href: "/news",    Icon: Newspaper  },
  { label: "Invest & Earn", href: "/invest",  Icon: TrendingUp },
  { label: "Profile",       href: "/profile", Icon: User       },
];

export default function UserBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="lg:hidden bottom-nav-bar"
      aria-label="Main navigation"
    >
      <div className="grid grid-cols-3" style={{ height: 68 }}>
        {NAV_ITEMS.map(({ label, href, Icon }) => {
          const active = pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={[
                "relative flex flex-col items-center justify-center gap-[3px] px-2",
                "transition-all duration-150 outline-none select-none",
                "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00875F]",
                active ? "text-[#00875F]" : "text-[#94A3B8]",
              ].join(" ")}
            >
              {/* Active pill indicator at the very top */}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 h-[3px] rounded-full bg-[#00875F] transition-all duration-200"
                  style={{ width: 28 }}
                />
              )}

              {/* Icon container — slightly elevated when active */}
              <span
                className={[
                  "flex items-center justify-center rounded-xl transition-all duration-150",
                  active
                    ? "bg-[#ECFDF5] text-[#00875F] scale-105"
                    : "text-[#94A3B8]",
                ].join(" ")}
                style={{ width: 36, height: 28 }}
              >
                <Icon
                  className="w-[20px] h-[20px]"
                  strokeWidth={active ? 2.3 : 1.7}
                />
              </span>

              {/* Label */}
              <span
                className={[
                  "text-[10px] leading-none font-semibold tracking-wide",
                  active ? "text-[#00875F]" : "text-[#94A3B8]",
                ].join(" ")}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
