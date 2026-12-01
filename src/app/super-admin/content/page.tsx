"use client";

import React, { useState } from "react";
import { Layers, CheckCircle2 } from "lucide-react";

export default function SuperAdminContentPage() {
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
          | STATUTORY CONTENT
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
          Regulatory Content & Disclosures
        </h1>
        <p className="text-xs text-[#6D746E] mt-1">
          Configure public policy versions, terms of service and risk advisory wording.
        </p>
      </div>

      <div className="max-w-2xl card p-6 space-y-4">
        {saved && (
          <div className="p-3 rounded-xl bg-[#EAF6F0] text-[#16825D] text-xs font-semibold border border-[#16825D]/30">
            Public policy contents published successfully.
          </div>
        )}

        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#172C24] mb-1">Company Registered Legal Entity Name</label>
            <input type="text" defaultValue="Insta Invest Capital Private Limited" className="w-full px-3 py-2 border rounded-xl" />
          </div>

          <div>
            <label className="block font-semibold text-[#172C24] mb-1">Risk Warning Header Text</label>
            <textarea rows={3} defaultValue="Securities and equity investments are subject to market risks. Read all scheme related documents carefully before investing." className="w-full px-3 py-2 border rounded-xl" />
          </div>

          <button
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 4000);
            }}
            className="btn-emerald px-6 py-2.5 rounded-xl font-bold cursor-pointer"
          >
            Save Disclosures
          </button>
        </div>
      </div>
    </div>
  );
}
