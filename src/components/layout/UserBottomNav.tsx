"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Newspaper, TrendingUp, User } from "lucide-react";

const NAV_ITEMS = [
  { label: "News", href: "/news", Icon: Newspaper },
  { label: "Invest & Earn", href: "/invest", Icon: TrendingUp },
  { label: "Account", href: "/profile", Icon: User },
];

export default function UserBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#EAECEF]"
      aria-label="Main navigation"
    >
      <div className="grid grid-cols-3 h-16">
        {NAV_ITEMS.map(({ label, href, Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
                active ? "text-[#5A298A]" : "text-[#6B7280]"
              }`}
            >
              {active && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-b-full bg-[#5A298A]" />
              )}
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.7} />
              <span className="text-[11px] font-semibold">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
