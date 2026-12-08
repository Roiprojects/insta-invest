"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "@/components/brand/Logo";
import {
  LayoutGrid,
  Users,
  ShieldCheck,
  CreditCard,
  Sliders,
  ArrowDownToLine,
  Scale,
  BarChart3,
  Headphones,
  Megaphone,
  LogOut,
  Crown,
} from "lucide-react";

interface BadgeCounts {
  payments: number;
  kyc: number;
  withdrawals: number;
  tickets: number;
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [counts, setCounts] = useState<BadgeCounts>({
    payments: 0,
    kyc: 0,
    withdrawals: 0,
    tickets: 0,
  });

  useEffect(() => {
    let active = true;
    const loadCounts = () => {
      fetch("/api/superadmin/dashboard-data", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!active || !d) return;
          const deposits = d.deposits || [];
          const withdrawals = d.withdrawals || [];
          const users = d.users || [];
          const tickets = d.tickets || [];
          setCounts({
            payments: deposits.filter(
              (x: any) => x.status === "PENDING" || x.status === "UNDER_REVIEW"
            ).length,
            kyc: users.filter((u: any) => u.role === "USER" && u.kycStatus !== "APPROVED").length,
            withdrawals: withdrawals.filter(
              (w: any) => w.status !== "PAID" && w.status !== "REJECTED"
            ).length,
            tickets: tickets.filter((t: any) => t.status === "OPEN").length,
          });
        })
        .catch(() => {});
    };
    loadCounts();
    window.addEventListener("focus", loadCounts);
    return () => {
      active = false;
      window.removeEventListener("focus", loadCounts);
    };
  }, [pathname]);

  const sections = [
    {
      title: "WORKSPACE",
      items: [
        { label: "Dashboard & Queues", href: "/admin", icon: LayoutGrid, badge: 0 },
        { label: "Clients & 360° CRM", href: "/admin/users", icon: Users, badge: 0 },
        { label: "KYC Verification", href: "/admin/kyc", icon: ShieldCheck, badge: counts.kyc },
      ],
    },
    {
      title: "FUNDS & PAYOUTS",
      items: [
        { label: "Deposit Approvals", href: "/admin/payments", icon: CreditCard, badge: counts.payments },
        { label: "Withdrawal Payouts", href: "/admin/withdrawals", icon: ArrowDownToLine, badge: counts.withdrawals },
        { label: "Wallet Adjustments", href: "/admin/wallet-adjustments", icon: Sliders, badge: 0 },
        { label: "Reconciliation", href: "/admin/reconciliation", icon: Scale, badge: 0 },
      ],
    },
    {
      title: "DESK & REPORTS",
      items: [
        { label: "Support Desk", href: "/admin/support", icon: Headphones, badge: counts.tickets },
        { label: "Reports & CSV", href: "/admin/reports", icon: BarChart3, badge: 0 },
        { label: "Announcements", href: "/admin/announcements", icon: Megaphone, badge: 0 },
      ],
    },
  ];

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="w-[248px] bg-white text-[#111827] flex flex-col justify-between shrink-0 min-h-screen select-none border-r border-[#E5E7EB]">
      <div>
        {/* Upstox Partner CRM Brand Header */}
        <div className="h-[60px] px-5 border-b border-[#E5E7EB] flex items-center justify-between">
          <Logo variant="default" size="sm" href="/admin" />
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#F6F1FC] text-[#5A298A] border border-[#E4D5F7]">
            CRM
          </span>
        </div>

        {/* Grouped Navigation */}
        <nav className="px-3 py-4 space-y-5 overflow-y-auto">
          {sections.map((section) => (
            <div key={section.title} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#9CA3AF]">
                {section.title}
              </p>
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/admin" && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-[12.5px] transition-all ${
                      isActive
                        ? "bg-[#F6F1FC] text-[#5A298A] font-bold"
                        : "text-[#4B5563] hover:text-[#111827] hover:bg-[#F4F5F8] font-medium"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#5A298A]" />
                    )}
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-[#5A298A]" : "text-[#9CA3AF]"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#5A298A] text-white leading-none tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Footer Switcher & Admin Profile */}
      <div className="p-3 border-t border-[#E5E7EB] space-y-2 bg-[#FAFAFC]">
        <Link
          href="/super-admin"
          className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-bold bg-[#5A298A] hover:bg-[#491E73] text-white transition"
        >
          <Crown className="w-3.5 h-3.5 text-[#FDE68A]" />
          <span>Super Admin Console</span>
        </Link>

        <div className="flex items-center justify-between p-2 rounded-lg border border-[#E5E7EB] bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded bg-[#5A298A] text-white font-bold text-xs flex items-center justify-center shrink-0">
              A
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#111827] truncate">Operations Admin</div>
              <div className="text-[10px] text-[#6B7280] truncate">admin@instaintrest.com</div>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            title="Sign out"
            className="p-1.5 rounded text-[#6B7280] hover:text-[#EB5B3C] hover:bg-red-50 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
