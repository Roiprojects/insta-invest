"use client";

import React, { useState } from "react";
import { Users, Shield, Plus, Key } from "lucide-react";

export default function SuperAdminAdministratorsPage() {
  const [admins, setAdmins] = useState([
    { id: "sa-1", name: "Super Admin", email: "superadmin@instainvest.com", role: "SUPER_ADMIN", status: "Active" },
    { id: "adm-1", name: "Operations Admin", email: "admin@instainvest.com", role: "ADMIN", status: "Active" },
    { id: "adm-2", name: "Finance Reviewer Desk", email: "finance@instainvest.com", role: "FINANCE_REVIEWER", status: "Active" },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase">
            | GOVERNANCE STAFF
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#172C24]">
            Administrative Staff (3)
          </h1>
          <p className="text-xs text-[#6D746E] mt-1">
            Assign operations personnel, maker-checker roles and platform management permissions.
          </p>
        </div>

        <button
          onClick={() => alert("Invite administrator modal")}
          className="btn-emerald px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Administrator
        </button>
      </div>

      <div className="card p-5 sm:p-6 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E3DB] text-[#6D746E] font-medium bg-[#FAFAF8]">
                <th className="py-2.5 px-3">Administrator</th>
                <th className="py-2.5 px-3">Role Designation</th>
                <th className="py-2.5 px-3">Access State</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBECE6]">
              {admins.map((a) => (
                <tr key={a.id} className="hover:bg-[#F7F6F2] transition">
                  <td className="py-3 px-3">
                    <div className="font-semibold text-[#172C24]">{a.name}</div>
                    <div className="text-[10px] text-[#6D746E]">{a.email}</div>
                  </td>
                  <td className="py-3 px-3 font-mono font-semibold text-[#153D32]">{a.role}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EAF6F0] text-[#16825D]">
                      {a.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => alert(`Editing permissions for: ${a.name}`)}
                      className="px-2.5 py-1 rounded-lg border border-[#E1E3DB] bg-white text-xs font-semibold text-[#172C24] hover:bg-[#E7ECE2]"
                    >
                      Configure
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
