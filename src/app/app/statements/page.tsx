"use client";

import React from "react";
import { Download, FileText, Calendar } from "lucide-react";

export default function StatementsPage() {
  const statements = [
    { name: "Financial Ledger Statement - January 2025", period: "01 Jan 2025 – 31 Jan 2025", format: "PDF (340 KB)" },
    { name: "Financial Ledger Statement - December 2024", period: "01 Dec 2024 – 31 Dec 2024", format: "PDF (512 KB)" },
    { name: "Annual Capital Gains & Portfolio Report (FY 24-25)", period: "01 Apr 2024 – 31 Mar 2025", format: "PDF (1.2 MB)" },
    { name: "Audit Trail Ledger Export (Full Historical)", period: "All-Time Records", format: "CSV (98 KB)" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | TAXATION & AUDIT
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Account & Tax Statements
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Download legally binding transaction logs, profit/loss statements and ledger sheets.
        </p>
      </div>

      <div className="card p-5 sm:p-6 space-y-4">
        <div className="space-y-3">
          {statements.map((s, i) => (
            <div
              key={i}
              className="p-4 rounded-xl border border-[#E1E3DB] bg-[#FAFAF8] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#E7ECE2] text-[#153D32] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#172C24]">{s.name}</div>
                  <div className="text-[10px] text-[#6D746E]">{s.period} • {s.format}</div>
                </div>
              </div>
              <button
                onClick={() => alert(`Downloading ${s.name}`)}
                className="btn-emerald px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
