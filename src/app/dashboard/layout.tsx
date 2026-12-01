import Navbar from "@/components/Navbar";
import Link from "next/link";
import { Wallet, PlusCircle, TrendingUp, ArrowDownLeft, FileText } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="py-6 text-center text-xs text-zinc-500 border-t border-zinc-200 dark:border-zinc-800">
        Insta Invest • Auditable Financial Ledger & Wallet Platform
      </footer>
    </div>
  );
}
