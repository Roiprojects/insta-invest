"use client";

import React, { useState } from "react";
import { FileText, Search, ShieldCheck } from "lucide-react";

export default function AuditLogsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const logs = [
    { id: "aud-01", admin: "SA (Super Admin)", action: "Reviewed payment (₹50,000)", ref: "PAY-20250124-0038", time: "24 Jan 2025, 11:26 AM" },
    { id: "aud-02", admin: "SA (Super Admin)", action: "Approved payout (₹1,25,000)", ref: "PAYOUT-20250124-0012", time: "24 Jan 2025, 10:47 AM" },
    { id: "aud-03", admin: "SA (Super Admin)", action: "Updated permission (Finance reviewer)", ref: "PERM-20250124-0007", time: "24 Jan 2025, 09:18 AM" },
    { id: "aud-04", admin: "ADM (Operations Admin)", action: "Verified deposit UTR (₹25,000)", ref: "DEP-20250123-0881", time: "23 Jan 2025, 04:15 PM" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | FORENSIC AUDIT TRAIL
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Platform Administrative Audit Trail
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Cryptographically chained records of all administrative overrides, approvals and settings calibrations.
        </p>
      </div>

      <div className="ivory-card p-5 sm:p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E3DB] text-[#6D746E] font-medium bg-[#FAFAF8]">
                <th className="py-2.5 px-3">Administrator</th>
                <th className="py-2.5 px-3">Action Description</th>
                <th className="py-2.5 px-3">Audit Reference</th>
                <th className="py-2.5 px-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBECE6]">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-[#F7F6F2] transition">
                  <td className="py-3 px-3 font-semibold text-[#172C24]">{l.admin}</td>
                  <td className="py-3 px-3 text-[#172C24]">{l.action}</td>
                  <td className="py-3 px-3 font-mono text-[#6D746E]">{l.ref}</td>
                  <td className="py-3 px-3 text-right text-[#6D746E] whitespace-nowrap">{l.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
