import React from "react";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import DemoBadge from "@/components/common/DemoBadge";

export default function FeesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#172C24]">
      <header className="border-b border-[#E1E3DB] px-6 py-4 flex items-center justify-between">
        <Logo variant="dark" href="/" />
        <DemoBadge />
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <div>
          <span className="text-xs font-bold text-[#A78A50] uppercase tracking-wider">Pricing & Tariff</span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-bold mt-1 text-[#172C24]">
            Transparent, Zero-Hidden Fee Structure
          </h1>
          <p className="text-sm text-[#6D746E] mt-3">
            Clear tariff schedule for wallet operations, trading, and fund maintenance.
          </p>
        </div>

        <div className="ivory-card overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#FAFAF8] border-b border-[#E1E3DB] text-[#6D746E]">
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Standard Fee</th>
                <th className="py-3 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBECE6]">
              <tr>
                <td className="py-3 px-4 font-semibold text-[#172C24]">Account Opening & Maintenance</td>
                <td className="py-3 px-4 font-bold text-[#16825D]">₹0 (Free)</td>
                <td className="py-3 px-4 text-[#6D746E]">No annual maintenance charges</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#172C24]">Wallet Deposit (Bank / UPI)</td>
                <td className="py-3 px-4 font-bold text-[#16825D]">₹0 (Free)</td>
                <td className="py-3 px-4 text-[#6D746E]">Zero surcharge on incoming NEFT/RTGS/UPI</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#172C24]">Wallet Withdrawal Payouts</td>
                <td className="py-3 px-4 font-bold text-[#16825D]">₹0 (Sample preview)</td>
                <td className="py-3 px-4 text-[#6D746E]">Direct RTGS/IMPS to verified bank account</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-[#172C24]">Statutory Charges (STT / Stamp Duty)</td>
                <td className="py-3 px-4 text-[#172C24]">At actuals</td>
                <td className="py-3 px-4 text-[#6D746E]">Government mandated statutory rates</td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
