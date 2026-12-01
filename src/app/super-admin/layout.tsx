import React from "react";

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F5F8F9] text-[#101828]">
      {children}
    </div>
  );
}
