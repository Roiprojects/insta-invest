"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { UserCheck, Shield, Award, Globe, LogOut, ArrowRightLeft } from "lucide-react";

export default function RoleSwitcher() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleSwitch = async (role: "USER" | "ADMIN" | "SUPER_ADMIN", targetPath: string) => {
    try {
      let email = "user@instainvest.com";
      if (role === "ADMIN") email = "admin@instainvest.com";
      if (role === "SUPER_ADMIN") email = "superadmin@instainvest.com";

      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: email, password: "Password@123" }),
      });

      setOpen(false);
      router.push(targetPath);
      router.refresh();
    } catch (e) {
      console.error(e);
      router.push(targetPath);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  const isUserArea = pathname.startsWith("/app");
  const isAdminArea = pathname.startsWith("/admin");
  const isSuperAdminArea = pathname.startsWith("/super-admin") || pathname.startsWith("/superadmin");

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[#E7ECE2] text-[#153D32] hover:bg-[#DCE3D5] transition border border-[#D5DDCB]"
      >
        <ArrowRightLeft className="w-3 h-3 text-[#153D32]" />
        <span className="hidden sm:inline">Role:</span>
        <span className="font-semibold">
          {isSuperAdminArea ? "Super Admin" : isAdminArea ? "Admin Ops" : isUserArea ? "Investor" : "Visitor"}
        </span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#E1E3DB] shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
            <div className="px-3 py-2 border-b border-[#E1E3DB] mb-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6D746E]">
                Switch Workspace View
              </div>
              <div className="text-xs text-[#172C24] font-medium">1-Click Instant Preview</div>
            </div>

            <div className="space-y-1">
              <button
                onClick={() => handleSwitch("USER", "/app/overview")}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition ${
                  isUserArea ? "bg-[#E7ECE2] text-[#153D32] font-bold" : "text-[#172C24] hover:bg-[#F7F6F2]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#16825D]" />
                  <div>
                    <div className="font-semibold">Investor (Arjun Mehta)</div>
                    <div className="text-[10px] text-[#6D746E]">Portfolio, Wallet & Markets</div>
                  </div>
                </div>
                {isUserArea && <span className="w-1.5 h-1.5 rounded-full bg-[#153D32]" />}
              </button>

              <button
                onClick={() => handleSwitch("ADMIN", "/admin")}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition ${
                  isAdminArea ? "bg-[#E7ECE2] text-[#153D32] font-bold" : "text-[#172C24] hover:bg-[#F7F6F2]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#153D32]" />
                  <div>
                    <div className="font-semibold">Operations Admin</div>
                    <div className="text-[10px] text-[#6D746E]">Verify UTRs & Payouts</div>
                  </div>
                </div>
                {isAdminArea && <span className="w-1.5 h-1.5 rounded-full bg-[#153D32]" />}
              </button>

              <button
                onClick={() => handleSwitch("SUPER_ADMIN", "/super-admin")}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition ${
                  isSuperAdminArea ? "bg-[#E7ECE2] text-[#153D32] font-bold" : "text-[#172C24] hover:bg-[#F7F6F2]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#A78A50]" />
                  <div>
                    <div className="font-semibold">Super Admin</div>
                    <div className="text-[10px] text-[#6D746E]">Platform Oversight & Ledger</div>
                  </div>
                </div>
                {isSuperAdminArea && <span className="w-1.5 h-1.5 rounded-full bg-[#153D32]" />}
              </button>

              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2 text-[#172C24] hover:bg-[#F7F6F2] transition"
              >
                <Globe className="w-4 h-4 text-[#6D746E]" />
                <div>
                  <div className="font-semibold">Public Website</div>
                  <div className="text-[10px] text-[#6D746E]">Landing, Features & Docs</div>
                </div>
              </Link>
            </div>

            <div className="border-t border-[#E1E3DB] mt-2 pt-1">
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2 text-[#C53030] hover:bg-[#FDF0F0] transition font-medium"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
