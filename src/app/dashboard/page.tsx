"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StockTicker from "@/components/StockTicker";
import { 
  Wallet, 
  TrendingUp, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Clock, 
  PlusCircle, 
  FileText,
  Sparkles,
  RefreshCw,
  LineChart,
  Star,
  ArrowRight
} from "lucide-react";

export default function UserDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [portfolio, setPortfolio] = useState<any>(null);
  const [recentLedger, setRecentLedger] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [walletRes, portRes, ledgerRes] = await Promise.all([
        fetch("/api/user/wallet"),
        fetch("/api/stocks/portfolio"),
        fetch("/api/user/transactions?limit=5"),
      ]);

      if (walletRes.ok) {
        const wData = await walletRes.json();
        setStats(wData.wallet);
      }
      if (portRes.ok) {
        const pData = await portRes.json();
        setPortfolio(pData.portfolio);
      }
      if (ledgerRes.ok) {
        const lData = await ledgerRes.json();
        setRecentLedger(lData.transactions.slice(0, 5));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const cashBalance = stats ? stats.balance : 0;
  const stockInvested = portfolio ? portfolio.totalInvestedValue : 0;
  const stockCurrent = portfolio ? portfolio.totalCurrentValue : 0;
  const netWorth = cashBalance + stockCurrent;
  const stockPnl = portfolio ? portfolio.totalPnl : 0;
  const stockPnlPercent = portfolio ? portfolio.totalPnlPercent : 0;

  return (
    <div className="space-y-8">
      {/* Live Market Ticker */}
      <StockTicker />

      {/* Top Portfolio Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">Wealth & Stock Portfolio</h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Trading
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Track your combined Net Worth across digital wallet cash and invested stock holdings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/stocks"
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-4 py-2.5 text-xs font-bold text-black shadow-lg shadow-emerald-500/20 hover:brightness-110 transition"
          >
            <LineChart className="h-4 w-4" />
            Trade Stocks
          </Link>
          <Link
            href="/dashboard/deposit"
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition"
          >
            <PlusCircle className="h-4 w-4" />
            Add Money
          </Link>
          <button
            onClick={() => { setLoading(true); fetchDashboardData(); }}
            className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-zinc-400 hover:text-white hover:bg-white/10 transition"
            title="Refresh Portfolio"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Metal Digital Card & Net Worth Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Metal Card */}
        <div className="lg:col-span-7 metal-card rounded-3xl p-6 sm:p-8 relative overflow-hidden glow-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-emerald-400 text-black font-black text-xs flex items-center justify-center">
                II
              </div>
              <span className="font-bold text-xs tracking-wider text-white">INSTA INVEST PRIME</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-mono text-emerald-300">
              <Sparkles className="h-2.5 w-2.5 text-emerald-400" />
              WALLET & STOCKS UNIFIED
            </div>
          </div>

          <div className="mt-8">
            <div className="text-xs uppercase font-medium text-emerald-300/80 tracking-wider">
              Total Combined Net Worth
            </div>
            <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-white mt-1">
              ₹{netWorth.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
            <div className="mt-2 flex flex-wrap gap-4 text-xs font-mono">
              <span className="text-zinc-400">
                Wallet Cash: <strong className="text-white">₹{cashBalance.toFixed(2)}</strong>
              </span>
              <span className="text-zinc-400">
                Stock Equity: <strong className="text-emerald-400">₹{stockCurrent.toFixed(2)}</strong>
              </span>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between pt-4 border-t border-white/10 text-xs">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-zinc-400">Cardholder</div>
              <div className="font-bold text-white mt-0.5">ROHIT SHARMA</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-widest text-zinc-400">0.15% Daily Yield Accrual</div>
              <div className="font-mono text-emerald-400 font-bold mt-0.5">+₹{((cashBalance * 0.15) / 100).toFixed(2)} / day</div>
            </div>
          </div>
        </div>

        {/* Invested Stocks Telemetry */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-semibold text-zinc-400">Stock Market Position</span>
              <Link href="/dashboard/stocks" className="text-xs text-emerald-400 font-bold hover:underline">
                View All Markets →
              </Link>
            </div>
            <div className="mt-4">
              <div className="text-xs text-zinc-400">Total Unrealized Stock Returns</div>
              <div className={`text-3xl font-black font-mono mt-1 ${stockPnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {stockPnl >= 0 ? "+" : ""}₹{stockPnl.toFixed(2)}
              </div>
              <div className={`text-xs font-mono font-bold mt-1 ${stockPnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {stockPnl >= 0 ? "+" : ""}{stockPnlPercent.toFixed(2)}% Overall Returns
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/10 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-zinc-400">Total Capital Invested</span>
              <span className="font-bold text-white">₹{stockInvested.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Current Market Equity</span>
              <span className="font-bold text-emerald-400">₹{stockCurrent.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400">Active Stock Positions</span>
              <span className="font-bold text-white">{portfolio ? portfolio.holdingsCount : 0} Companies</span>
            </div>
          </div>
        </div>
      </div>

      {/* Invested Stocks Live Holdings Table */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="text-base font-bold text-white">Your Invested Stocks (Holdings)</h2>
            <p className="text-xs text-zinc-400">Live positions with real-time market value & unrealized P&L</p>
          </div>
          <Link
            href="/dashboard/stocks"
            className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
          >
            Trade More Stocks
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {portfolio && portfolio.holdings && portfolio.holdings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-zinc-500">
                <tr>
                  <th className="pb-3 font-semibold">Stock</th>
                  <th className="pb-3 font-semibold">Shares Owned</th>
                  <th className="pb-3 font-semibold">Avg Price</th>
                  <th className="pb-3 font-semibold">Live Price</th>
                  <th className="pb-3 font-semibold">Invested Value</th>
                  <th className="pb-3 font-semibold">Current Value</th>
                  <th className="pb-3 font-semibold text-right">Total P&L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {portfolio.holdings.map((h: any) => {
                  const isUp = h.pnl >= 0;
                  return (
                    <tr key={h.id} className="hover:bg-white/[0.02] transition">
                      <td className="py-3.5 font-bold text-white">
                        <div>{h.symbol}</div>
                        <div className="text-[10px] text-zinc-400 font-normal">{h.name}</div>
                      </td>
                      <td className="py-3.5 font-mono text-zinc-200">{h.shares}</td>
                      <td className="py-3.5 font-mono text-zinc-400">₹{h.averagePrice.toFixed(2)}</td>
                      <td className="py-3.5 font-mono font-bold text-white">₹{h.currentPrice.toFixed(2)}</td>
                      <td className="py-3.5 font-mono text-zinc-300">₹{h.investedValue.toFixed(2)}</td>
                      <td className="py-3.5 font-mono font-bold text-emerald-400">₹{h.currentValue.toFixed(2)}</td>
                      <td className="py-3.5 text-right font-mono font-bold">
                        <span className={isUp ? "text-emerald-400" : "text-rose-400"}>
                          {isUp ? "+" : ""}₹{h.pnl.toFixed(2)} ({isUp ? "+" : ""}{h.pnlPercent.toFixed(2)}%)
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-zinc-500 space-y-3">
            <div>You haven&apos;t bought any stocks yet. Use your wallet cash to purchase blue-chip equities!</div>
            <Link
              href="/dashboard/stocks"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-black hover:bg-emerald-400 transition"
            >
              Explore Stocks Market
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          href="/dashboard/stocks"
          className="glass-panel p-5 rounded-2xl transition hover:border-emerald-500/40 group text-center"
        >
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition mb-3">
            <LineChart className="h-5 w-5" />
          </div>
          <div className="text-sm font-bold text-white">Stock Market</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Real-Time Quotes</div>
        </Link>

        <Link
          href="/dashboard/deposit"
          className="glass-panel p-5 rounded-2xl transition hover:border-teal-500/40 group text-center"
        >
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-300 group-hover:scale-110 transition mb-3">
            <PlusCircle className="h-5 w-5" />
          </div>
          <div className="text-sm font-bold text-white">Add Money</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">UPI & Bank Transfer</div>
        </Link>

        <Link
          href="/dashboard/withdraw"
          className="glass-panel p-5 rounded-2xl transition hover:border-indigo-500/40 group text-center"
        >
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition mb-3">
            <ArrowDownLeft className="h-5 w-5" />
          </div>
          <div className="text-sm font-bold text-white">Withdraw</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Bank IMPS / UPI</div>
        </Link>

        <Link
          href="/dashboard/transactions"
          className="glass-panel p-5 rounded-2xl transition hover:border-purple-500/40 group text-center"
        >
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 group-hover:scale-110 transition mb-3">
            <FileText className="h-5 w-5" />
          </div>
          <div className="text-sm font-bold text-white">Audit Ledger</div>
          <div className="text-[11px] text-zinc-400 mt-0.5">Statement & History</div>
        </Link>
      </div>

      {/* Recent Ledger Activity */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="text-base font-bold text-white">Recent Ledger Transactions</h2>
            <p className="text-xs text-zinc-400">Auditable append-only financial records</p>
          </div>
          <Link
            href="/dashboard/transactions"
            className="text-xs font-semibold text-emerald-400 hover:underline"
          >
            Full Statement →
          </Link>
        </div>

        {recentLedger.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-500">
            No transactions found yet.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {recentLedger.map((tx) => {
              const isCredit = tx.type.startsWith("CREDIT") || tx.type.includes("CREDIT");
              return (
                <div key={tx.id} className="py-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white">
                      {tx.type === "CREDIT_DEPOSIT" && "Deposit Credited"}
                      {tx.type === "CREDIT_EARNINGS" && "Daily Yield Accrued"}
                      {tx.type === "DEBIT_WITHDRAWAL" && "Withdrawal / Stock Buy"}
                      {tx.type.startsWith("ADMIN_ADJUSTMENT") && "Authorized Adjustment"}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      {new Date(tx.createdAt).toLocaleString()} • {tx.remarks || "No remarks"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-xs font-mono font-bold ${isCredit ? "text-emerald-400" : "text-zinc-200"}`}>
                      {isCredit ? "+" : "-"}₹{Number(tx.amount).toFixed(2)}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-500 mt-0.5">
                      Bal: ₹{Number(tx.balanceAfter).toFixed(2)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
