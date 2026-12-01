"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Logo from "@/components/brand/Logo";
import {
  Newspaper,
  TrendingUp,
  User,
  LayoutDashboard,
  HelpCircle,
  FileText,
  LogOut,
  Wallet,
  Layers,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  ShieldCheck,
  Building,
  Bell,
} from "lucide-react";

/* ─── Nav sections matching Reference Image 2 ──────────────── */

interface NavItemDef {
  label: string;
  href: string;
  href_path: string;
  tab?: string;
  exact?: boolean;
  badge?: number;
  icon: React.ElementType;
}

const MAIN_NAV: NavItemDef[] = [
  { label: "News",               href: "/news",                    href_path: "/news",    exact: false, icon: Newspaper     },
  { label: "Invest & Earn",      href: "/invest",                  href_path: "/invest",  exact: false, icon: TrendingUp    },
  { label: "My Wallet",          href: "/profile?tab=wallet",      href_path: "/profile", tab: "wallet",      icon: Wallet        },
  { label: "My Investments",     href: "/profile?tab=investments", href_path: "/profile", tab: "investments", icon: Layers        },
  { label: "Recharge History",   href: "/profile?tab=recharges",   href_path: "/profile", tab: "recharges",   icon: ArrowDownLeft },
  { label: "Withdrawal History", href: "/profile?tab=withdrawals", href_path: "/profile", tab: "withdrawals", icon: ArrowUpRight  },
  { label: "Transaction History",href: "/profile?tab=transactions",href_path: "/profile", tab: "transactions",icon: Receipt       },
];

const ACCOUNT_NAV: NavItemDef[] = [
  { label: "Profile",            href: "/profile?tab=profile",       href_path: "/profile", tab: "profile",       icon: User        },
  { label: "KYC Verification",   href: "/profile?tab=kyc",           href_path: "/profile", tab: "kyc",           icon: ShieldCheck },
  { label: "Bank Account",       href: "/profile?tab=bank",          href_path: "/profile", tab: "bank",          icon: Building    },
  { label: "Notifications",      href: "/profile?tab=notifications", href_path: "/profile", tab: "notifications", icon: Bell },
  { label: "Help & Support",     href: "/profile?tab=support",       href_path: "/profile", tab: "support",       icon: HelpCircle  },
  { label: "Terms & Privacy",    href: "/profile?tab=terms",         href_path: "/profile", tab: "terms",         icon: FileText    },
];

function checkActive(pathname: string, tab: string | null, item: NavItemDef) {
  if (item.tab) {
    if (item.tab === "profile" && pathname === "/profile" && !tab) return true;
    if (item.tab === "terms" && pathname === "/profile" && ["terms", "privacy", "risk", "faq", "about"].includes(tab || "")) return true;
    return pathname === item.href_path && tab === item.tab;
  }
  if (item.exact) return pathname === item.href_path;
  return pathname === item.href_path || pathname.startsWith(item.href_path + "/");
}

/* ─── Single item ──────────────────────────────────────────── */

function NavItem({ item, active }: { item: NavItemDef; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={["sidebar-item group", active ? "active" : ""].join(" ")}
    >
      <Icon
        className={[
          "w-4 h-4 flex-shrink-0 transition-colors",
          active ? "text-white" : "text-[#94A3B8] group-hover:text-[#00875F]",
        ].join(" ")}
        strokeWidth={active ? 2.3 : 1.7}
      />
      <span className="truncate flex-1">{item.label}</span>
      {item.badge && (
        <span
          className={[
            "text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none",
            active ? "bg-white text-[#00875F]" : "bg-[#00875F] text-white",
          ].join(" ")}
        >
          {item.badge}
        </span>
      )}
    </Link>
  );
}

/* ─── Inner content — uses useSearchParams, needs Suspense ─── */

function SidebarContent() {
  const pathname     = usePathname();
  const searchParams = useSearchParams();
  const tab          = searchParams.get("tab");

  return (
    <>
      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-4" aria-label="Sidebar navigation">
        <div>
          <ul className="space-y-0.5" role="list">
            {MAIN_NAV.map((item) => (
              <li key={item.label}>
                <NavItem item={item} active={checkActive(pathname, tab, item)} />
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-[#EEF2F7] pt-3">
          <ul className="space-y-0.5" role="list">
            {ACCOUNT_NAV.map((item) => (
              <li key={item.label}>
                <NavItem item={item} active={checkActive(pathname, tab, item)} />
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="flex-none px-4 pb-4" style={{ borderTop: "1px solid #EEF2F7" }}>
        <div className="pt-3">
          <Link
            href="/login"
            className="sidebar-item text-[#EF4444] hover:bg-red-50 hover:text-[#DC2626] group"
          >
            <LogOut className="w-4 h-4 shrink-0 text-[#EF4444] group-hover:text-[#DC2626]" strokeWidth={1.8} />
            <span>Log out</span>
          </Link>
        </div>
        <p className="mt-3 px-3 text-[10px] text-[#C1C9D2] leading-snug">
          &copy; {new Date().getFullYear()} Insta Intrest
        </p>
      </div>
    </>
  );
}

/* ─── Exported component ───────────────────────────────────── */

export default function DesktopSidebar() {
  return (
    <aside
      aria-label="Desktop navigation"
      className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 z-40 w-[240px] overflow-hidden"
      style={{
        background: "#FFFFFF",
        borderRight: "1px solid #EEF2F7",
        boxShadow: "2px 0 16px 0 rgba(16,24,40,0.05)",
      }}
    >
      {/* Logo */}
      <div className="flex-none px-5 py-5" style={{ borderBottom: "1px solid #EEF2F7" }}>
        <Logo href="/" size="md" variant="default" />
      </div>

      {/* useSearchParams needs Suspense */}
      <Suspense
        fallback={
          <div className="flex-1 flex items-center justify-center">
            <span className="sr-only">Loading…</span>
          </div>
        }
      >
        <SidebarContent />
      </Suspense>
    </aside>
  );
}
