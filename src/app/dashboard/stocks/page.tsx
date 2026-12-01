"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import GrowwIndicesStrip from "@/components/GrowwIndicesStrip";
import GrowwStockModal from "@/components/GrowwStockModal";
import { 
  TrendingUp, 
  TrendingDown, 
  Star, 
  Search, 
  Plus, 
  Flame, 
  Sparkles, 
  ArrowUpRight,
  Briefcase,
  Layers,
  RefreshCw,
  ChevronRight
} from "lucide-react";

export default function StocksMarketPage() {
  const [stocks, setStocks] = useState<any[]>([]);
  const [portfolio, setPortfolio] = useState<any>(null);
  const [mostBought, setMostBought] = useState<any[]>([]);
  const [topGainers, setTopGainers] = useState<any[]>([]);
  const [topLosers, setTopLosers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"ALL" | "SAVED" | "INVESTED" | "TECH" | "BANKING" | "AUTO">("ALL");
  const [gainersLosersTab, setGainersLosersTab] = useState<"GAINERS" | "LOSERS">("GAINERS");

  // Selected Stock for Groww Modal
  const [selectedStock, setSelectedStock] = useState<any>(null);

  const fetchData = async () => {
    try {
      const [stocksRes, portRes] = await Promise.all([
        fetch("/api/stocks"),
        fetch("/api/stocks/portfolio"),
      ]);

      if (stocksRes.ok) {
        const sData = await stocksRes.json();
        setStocks(sData.stocks || []);
        setMostBought(sData.mostBought || []);
        setTopGainers(sData.topGainers || []);
        setTopLosers(sData.topLosers || []);

        // Update selected stock reference if open
        if (selectedStock) {
          const fresh = (sData.stocks || []).find((s: any) => s.symbol === selectedStock.symbol);
          if (fresh) setSelectedStock(fresh);
        }
      }

      if (portRes.ok) {
        const pData = await portRes.json();
        setPortfolio(pData.portfolio);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4500);
    return () => clearInterval(interval);
  }, []);

  const handleToggleWatchlist = async (symbol: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch("/api/stocks/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol }),
      });
      if (res.ok) {
        setStocks((prev) =>
          prev.map((s) => (s.symbol === symbol ? { ...s, isSaved: !s.isSaved } : s))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredStocks = stocks.filter((s) => {
    const q = search.toLowerCase();
    const matches = s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q);
    if (!matches) return false;

    if (activeTab === "SAVED") return s.isSaved;
    if (activeTab === "INVESTED") return s.sharesOwned > 0;
    if (["TECH", "BANKING", "AUTO"].includes(activeTab)) return s.category === activeTab;
    return true;
  });

  const cash = portfolio ? portfolio.cashBalance : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-white">
      <Navbar />
      
      {/* Signature Groww Indices Strip */}
      <GrowwIndicesStrip />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-10">
        
        {/* Top Header & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2">
              Stocks & Markets
              <span className="text-[10px] font-bold tracking-widest uppercase bg-[#00D09C]/15 text-[#00D09C] border border-[#00D09C]/30 px-2.5 py-0.5 rounded-full">
                Groww Mode
              </span>
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Explore equities, evaluate fundamentals, and execute instant zero-brokerage orders.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search stocks (e.g. Tata Motors, Infosys)..."
                className="w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#00D09C] focus:outline-none"
              />
            </div>
            <button
              onClick={() => { setLoading(true); fetchData(); }}
              className="p-2.5 rounded-xl border border-white/10 bg-white/5 text-zinc-400 hover:text-white"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Section 1: Most Bought on Groww (Signature Horizontal Cards) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-400" />
              <h2 className="text-base font-bold text-white tracking-tight">Most Bought on Groww</h2>
            </div>
            <span className="text-xs text-zinc-400">High retail volume today</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mostBought.map((stock) => {
              const isUp = stock.change >= 0;
              return (
                <div
                  key={stock.symbol}
                  onClick={() => setSelectedStock(stock)}
                  className="glass-panel p-5 rounded-3xl hover:border-[#00D09C]/40 transition-all duration-300 cursor-pointer group space-y-3 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between">
                    <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-teal-400/20 border border-emerald-500/30 flex items-center justify-center font-black text-xs text-emerald-400">
                      {stock.symbol.slice(0, 2)}
                    </div>
                    <button
                      onClick={(e) => handleToggleWatchlist(stock.symbol, e)}
                      className={`p-1.5 rounded-lg ${stock.isSaved ? "text-amber-400" : "text-zinc-600 hover:text-zinc-300"}`}
                    >
                      <Star className={`h-4 w-4 ${stock.isSaved ? "fill-amber-400" : ""}`} />
                    </button>
                  </div>

                  <div>
                    <div className="font-bold text-sm text-white group-hover:text-[#00D09C] transition">
                      {stock.symbol}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">{stock.name}</div>
                  </div>

                  <div className="flex items-baseline justify-between pt-2 border-t border-white/5">
                    <span className="font-mono font-black text-sm text-white">
                      ₹{stock.price.toFixed(2)}
                    </span>
                    <span
                      className={`font-mono text-xs font-bold ${
                        isUp ? "text-[#00D09C]" : "text-[#EB5B56]"
                      }`}
                    >
                      {isUp ? "+" : ""}{stock.changePercent.toFixed(2)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 2: Top Gainers & Top Losers Tabs */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setGainersLosersTab("GAINERS")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  gainersLosersTab === "GAINERS"
                    ? "bg-[#00D09C]/20 text-[#00D09C] border border-[#00D09C]/40 shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <TrendingUp className="h-4 w-4" />
                Top Gainers (Large Cap)
              </button>
              <button
                onClick={() => setGainersLosersTab("LOSERS")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  gainersLosersTab === "LOSERS"
                    ? "bg-[#EB5B56]/20 text-[#EB5B56] border border-[#EB5B56]/40 shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <TrendingDown className="h-4 w-4" />
                Top Losers
              </button>
            </div>
            <span className="text-[11px] text-zinc-500 font-mono">Market Movers Today</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(gainersLosersTab === "GAINERS" ? topGainers : topLosers).map((stock) => {
              const isUp = stock.change >= 0;
              return (
                <div
                  key={stock.symbol}
                  onClick={() => setSelectedStock(stock)}
                  className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 hover:border-white/20 transition cursor-pointer space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs text-white">{stock.symbol}</span>
                    <span className="text-[10px] text-zinc-500 font-mono">{stock.exchange}</span>
                  </div>
                  <div className="flex items-baseline justify-between font-mono">
                    <span className="text-sm font-black text-white">₹{stock.price.toFixed(2)}</span>
                    <span
                      className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                        isUp ? "bg-[#00D09C]/15 text-[#00D09C]" : "bg-[#EB5B56]/15 text-[#EB5B56]"
                      }`}
                    >
                      {isUp ? "+" : ""}{stock.changePercent.toFixed(2)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 3: All Market Equities Data Table */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { label: "All Equities", value: "ALL" },
                { label: `⭐ Saved Watchlist (${stocks.filter((s) => s.isSaved).length})`, value: "SAVED" },
                { label: `💼 My Holdings (${stocks.filter((s) => s.sharesOwned > 0).length})`, value: "INVESTED" },
                { label: "Tech", value: "TECH" },
                { label: "Banking", value: "BANKING" },
                { label: "Auto", value: "AUTO" },
              ].map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value as any)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                    activeTab === tab.value
                      ? "bg-[#00D09C] text-black shadow-md shadow-[#00D09C]/25"
                      : "glass-panel text-zinc-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-zinc-400 font-mono">
              Available Cash: <strong className="text-white">₹{cash.toFixed(2)}</strong>
            </div>
          </div>

          {/* Table */}
          <div className="glass-panel rounded-3xl overflow-hidden shadow-2xl border border-white/10">
            {filteredStocks.length === 0 ? (
              <div className="py-16 text-center text-xs text-zinc-500">
                No stocks match your active search or filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 bg-white/[0.02] text-zinc-500">
                    <tr>
                      <th className="py-4 px-4 font-semibold">Company / Stock</th>
                      <th className="py-4 px-4 font-semibold">Market Price</th>
                      <th className="py-4 px-4 font-semibold">Today&apos;s Range</th>
                      <th className="py-4 px-4 font-semibold">52W Range</th>
                      <th className="py-4 px-4 font-semibold">P/E Ratio</th>
                      <th className="py-4 px-4 font-semibold">Your Holdings</th>
                      <th className="py-4 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredStocks.map((stock) => {
                      const isUp = stock.change >= 0;
                      const hasHolding = stock.sharesOwned > 0;

                      return (
                        <tr
                          key={stock.symbol}
                          onClick={() => setSelectedStock(stock)}
                          className="hover:bg-white/[0.03] transition cursor-pointer group"
                        >
                          {/* Symbol & Name */}
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={(e) => handleToggleWatchlist(stock.symbol, e)}
                                className={`p-1.5 rounded-lg ${
                                  stock.isSaved
                                    ? "text-amber-400 bg-amber-400/10"
                                    : "text-zinc-600 hover:text-zinc-300"
                                }`}
                              >
                                <Star className={`h-4 w-4 ${stock.isSaved ? "fill-amber-400" : ""}`} />
                              </button>
                              <div>
                                <div className="font-bold text-white group-hover:text-[#00D09C] transition flex items-center gap-2">
                                  <span>{stock.symbol}</span>
                                  <span className="rounded bg-white/10 px-1 py-0.2 text-[9px] font-mono text-zinc-400">
                                    {stock.exchange}
                                  </span>
                                </div>
                                <div className="text-[11px] text-zinc-400">{stock.name}</div>
                              </div>
                            </div>
                          </td>

                          {/* Price & Change */}
                          <td className="py-4 px-4">
                            <div className="font-mono font-black text-white text-sm">
                              ₹{stock.price.toFixed(2)}
                            </div>
                            <div
                              className={`text-[11px] font-mono font-bold ${
                                isUp ? "text-[#00D09C]" : "text-[#EB5B56]"
                              }`}
                            >
                              {isUp ? "+" : ""}{stock.change.toFixed(2)} ({isUp ? "+" : ""}{stock.changePercent.toFixed(2)}%)
                            </div>
                          </td>

                          {/* Today's Range */}
                          <td className="py-4 px-4 font-mono text-[11px] text-zinc-400">
                            <div>L: ₹{stock.dayLow.toFixed(2)}</div>
                            <div>H: ₹{stock.dayHigh.toFixed(2)}</div>
                          </td>

                          {/* 52W Range */}
                          <td className="py-4 px-4 font-mono text-[11px] text-zinc-500">
                            <div>L: ₹{stock.week52Low.toFixed(2)}</div>
                            <div>H: ₹{stock.week52High.toFixed(2)}</div>
                          </td>

                          {/* P/E Ratio */}
                          <td className="py-4 px-4 font-mono font-bold text-white">
                            {stock.peRatio}
                          </td>

                          {/* Holdings */}
                          <td className="py-4 px-4">
                            {hasHolding ? (
                              <div>
                                <span className="font-bold font-mono text-[#00D09C]">
                                  {stock.sharesOwned} Shares
                                </span>
                                <div className={`text-[10px] font-mono ${stock.pnl >= 0 ? "text-[#00D09C]" : "text-[#EB5B56]"}`}>
                                  {stock.pnl >= 0 ? "+" : ""}₹{stock.pnl.toFixed(2)}
                                </div>
                              </div>
                            ) : (
                              <span className="text-zinc-600">—</span>
                            )}
                          </td>

                          {/* Action Button */}
                          <td className="py-4 px-4 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedStock(stock);
                              }}
                              className="rounded-xl bg-[#00D09C] px-3.5 py-1.5 text-xs font-bold text-black hover:brightness-110 transition shadow-md shadow-[#00D09C]/20"
                            >
                              Details & Trade
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Signature Groww Stock Modal */}
      {selectedStock && (
        <GrowwStockModal
          stock={selectedStock}
          onClose={() => setSelectedStock(null)}
          onTradeSuccess={fetchData}
          cashBalance={cash}
        />
      )}
    </div>
  );
}
