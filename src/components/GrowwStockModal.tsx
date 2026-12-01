"use client";

import { useState } from "react";
import { 
  X, 
  Star, 
  TrendingUp, 
  TrendingDown, 
  Info, 
  Layers, 
  CheckCircle2, 
  AlertCircle,
  Plus,
  Minus
} from "lucide-react";

interface StockModalProps {
  stock: any;
  onClose: () => void;
  onTradeSuccess: () => void;
  cashBalance: number;
}

export default function GrowwStockModal({
  stock,
  onClose,
  onTradeSuccess,
  cashBalance,
}: StockModalProps) {
  const [activeTab, setActiveTab] = useState<"1D" | "1W" | "1M" | "1Y" | "ALL">("1D");
  const [productType, setProductType] = useState<"DELIVERY" | "INTRADAY">("DELIVERY");
  const [orderType, setOrderType] = useState<"MARKET" | "LIMIT">("MARKET");
  const [shares, setShares] = useState(1);
  const [action, setAction] = useState<"BUY" | "SELL">("BUY");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  if (!stock) return null;

  const isUp = stock.change >= 0;
  const currentPrice = stock.price;
  const totalCost = currentPrice * shares;

  // Range Slider Calculation for Today's Low/High
  const dayRangeTotal = stock.dayHigh - stock.dayLow;
  const dayPositionPercent = dayRangeTotal > 0 ? Math.min(100, Math.max(0, ((currentPrice - stock.dayLow) / dayRangeTotal) * 100)) : 50;

  // Range Slider Calculation for 52-Week Low/High
  const week52RangeTotal = stock.week52High - stock.week52Low;
  const week52PositionPercent = week52RangeTotal > 0 ? Math.min(100, Math.max(0, ((currentPrice - stock.week52Low) / week52RangeTotal) * 100)) : 50;

  const handleTrade = async (chosenAction: "BUY" | "SELL") => {
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/stocks/trade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: stock.symbol,
          type: chosenAction,
          shares,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Trade failed");
      }

      setFeedback({ type: "success", text: data.message });
      onTradeSuccess();
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Error executing order",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#0a0d16] border border-white/10 rounded-3xl shadow-2xl text-white glow-card flex flex-col my-auto">
        
        {/* Top Header */}
        <div className="sticky top-0 z-20 bg-[#0a0d16]/95 backdrop-blur px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-black font-black flex items-center justify-center text-sm shadow-md">
              {stock.symbol.slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">{stock.symbol}</h2>
                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-zinc-300">
                  {stock.exchange}
                </span>
                <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                  {stock.category}
                </span>
              </div>
              <div className="text-xs text-zinc-400">{stock.name}</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="rounded-full p-2 text-zinc-400 hover:text-white hover:bg-white/10 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Left Analytics + Right Groww Order Box */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column (7 cols): Charts, Performance Slider, Fundamentals */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Live Price Header */}
            <div>
              <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-white">
                ₹{currentPrice.toFixed(2)}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 font-mono text-xs font-bold px-2 py-0.5 rounded-md ${
                    isUp
                      ? "bg-[#00D09C]/15 text-[#00D09C] border border-[#00D09C]/30"
                      : "bg-[#EB5B56]/15 text-[#EB5B56] border border-[#EB5B56]/30"
                  }`}
                >
                  {isUp ? "+" : ""}{stock.change.toFixed(2)} ({isUp ? "+" : ""}{stock.changePercent.toFixed(2)}%)
                </span>
                <span className="text-[11px] text-zinc-500 font-medium">1D Market Change</span>
              </div>
            </div>

            {/* Interactive SVG Chart Simulation with Timeframes */}
            <div className="rounded-2xl border border-white/10 bg-black/40 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-400">Price Trend</span>
                <div className="flex gap-1">
                  {(["1D", "1W", "1M", "1Y", "ALL"] as const).map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setActiveTab(tf)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        activeTab === tf
                          ? "bg-emerald-500 text-black"
                          : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chart Line Visual */}
              <div className="h-44 w-full flex items-end justify-between gap-1 pt-6 px-2">
                {stock.sparkline.map((val: number, idx: number) => {
                  const min = Math.min(...stock.sparkline);
                  const max = Math.max(...stock.sparkline);
                  const range = max - min || 1;
                  const heightPercent = Math.max(15, Math.min(95, ((val - min) / range) * 100));

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-[20px] rounded-t transition-all duration-300 ${
                          isUp
                            ? "bg-gradient-to-t from-emerald-500/20 to-emerald-400 group-hover:brightness-125"
                            : "bg-gradient-to-t from-rose-500/20 to-rose-400 group-hover:brightness-125"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Signature Groww Performance Range Sliders */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 space-y-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Performance Range (Groww Style)
              </h3>

              {/* Today's Low / High Slider */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <div>
                    <span className="text-[10px] text-zinc-500 block uppercase">Today&apos;s Low</span>
                    <span className="font-bold text-white">₹{stock.dayLow.toFixed(2)}</span>
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] text-emerald-400 block uppercase font-bold">LTP</span>
                    <span className="font-bold text-emerald-400">₹{currentPrice.toFixed(2)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-zinc-500 block uppercase">Today&apos;s High</span>
                    <span className="font-bold text-white">₹{stock.dayHigh.toFixed(2)}</span>
                  </div>
                </div>

                {/* Range Bar */}
                <div className="relative h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full w-full opacity-60" />
                </div>
                {/* Pointer marker */}
                <div
                  className="w-2.5 h-2.5 bg-white border-2 border-emerald-500 rounded-full -mt-2.5 relative shadow-md"
                  style={{ left: `calc(${dayPositionPercent}% - 5px)` }}
                />
              </div>

              {/* 52-Week Low / High Slider */}
              <div className="pt-2 border-t border-white/5">
                <div className="flex justify-between text-xs font-mono mb-2">
                  <div>
                    <span className="text-[10px] text-zinc-500 block uppercase">52W Low</span>
                    <span className="font-bold text-white">₹{stock.week52Low.toFixed(2)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-zinc-500 block uppercase">52W High</span>
                    <span className="font-bold text-white">₹{stock.week52High.toFixed(2)}</span>
                  </div>
                </div>

                <div className="relative h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full w-full opacity-40" />
                </div>
                <div
                  className="w-2.5 h-2.5 bg-white border-2 border-teal-400 rounded-full -mt-2.5 relative shadow-md"
                  style={{ left: `calc(${week52PositionPercent}% - 5px)` }}
                />
              </div>

              {/* Open, Prev Close, Volume */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/5 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-zinc-500 block">Open</span>
                  <span className="text-zinc-200 font-semibold">₹{stock.open.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">Prev. Close</span>
                  <span className="text-zinc-200 font-semibold">₹{stock.prevClose.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">Volume</span>
                  <span className="text-zinc-200 font-semibold">{stock.volume}</span>
                </div>
              </div>
            </div>

            {/* Fundamentals Grid */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Company Fundamentals
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-zinc-500 block">Market Cap</span>
                  <span className="font-bold text-white">{stock.marketCap}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">P/E Ratio</span>
                  <span className="font-bold text-white">{stock.peRatio}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">P/B Ratio</span>
                  <span className="font-bold text-white">{stock.pbRatio}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">Industry P/E</span>
                  <span className="font-bold text-white">{stock.industryPE}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">ROE</span>
                  <span className="font-bold text-emerald-400">{stock.roe}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">Div. Yield</span>
                  <span className="font-bold text-white">{stock.dividendYield}%</span>
                </div>
              </div>
            </div>

            {/* Market Depth (Order Book) */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold uppercase tracking-wider text-zinc-400">Market Depth</span>
                <span className="text-[10px] text-zinc-500 font-mono">Live Bids & Asks</span>
              </div>

              {/* Buy vs Sell Percentage Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-mono">
                  <span className="text-[#00D09C] font-bold">Buy 55%</span>
                  <span className="text-[#EB5B56] font-bold">Sell 45%</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-800 rounded-full flex overflow-hidden">
                  <div className="h-full bg-[#00D09C]" style={{ width: "55%" }} />
                  <div className="h-full bg-[#EB5B56]" style={{ width: "45%" }} />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Groww-style Buy/Sell Execution Card */}
          <div className="lg:col-span-5 space-y-5">
            <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-5 sticky top-24">
              
              {/* Delivery vs Intraday */}
              <div className="grid grid-cols-2 p-1 bg-black/40 rounded-xl border border-white/5">
                <button
                  type="button"
                  onClick={() => setProductType("DELIVERY")}
                  className={`py-2 text-xs font-bold rounded-lg transition ${
                    productType === "DELIVERY"
                      ? "bg-white/10 text-white shadow"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  Delivery (CNC)
                </button>
                <button
                  type="button"
                  onClick={() => setProductType("INTRADAY")}
                  className={`py-2 text-xs font-bold rounded-lg transition ${
                    productType === "INTRADAY"
                      ? "bg-white/10 text-white shadow"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  Intraday (MIS)
                </button>
              </div>

              {/* Quantity Stepper */}
              <div>
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Quantity (Shares)
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShares(Math.max(1, shares - 1))}
                    className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={shares}
                    onChange={(e) => setShares(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="flex-1 h-10 rounded-xl border border-white/10 bg-white/5 text-center font-mono font-bold text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShares(shares + 1)}
                    className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Price Type */}
              <div className="flex justify-between items-center text-xs pt-1">
                <span className="text-zinc-400">Order Price</span>
                <span className="font-mono font-bold text-white">Market (₹{currentPrice.toFixed(2)})</span>
              </div>

              {/* Calculation Summary */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-2 text-xs font-mono">
                <div className="flex justify-between text-zinc-400">
                  <span>Balance Required</span>
                  <span className="font-bold text-emerald-400 text-sm">₹{totalCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Available Cash Balance</span>
                  <span className="text-zinc-200">₹{cashBalance.toFixed(2)}</span>
                </div>
                {stock.sharesOwned > 0 && (
                  <div className="flex justify-between text-zinc-400 pt-2 border-t border-white/5">
                    <span>Shares Currently Owned</span>
                    <span className="font-bold text-white">{stock.sharesOwned} Shares</span>
                  </div>
                )}
              </div>

              {feedback && (
                <div
                  className={`flex items-center gap-2 rounded-xl p-3 text-xs border ${
                    feedback.type === "success"
                      ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                      : "bg-red-500/10 text-red-400 border-red-500/30"
                  }`}
                >
                  {feedback.type === "success" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              {/* Groww Signature Dual Buy & Sell Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleTrade("BUY")}
                  disabled={loading || cashBalance < totalCost}
                  className="w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider bg-[#00D09C] text-black shadow-lg shadow-[#00D09C]/25 hover:brightness-110 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading ? "Processing..." : `BUY (${shares})`}
                </button>

                <button
                  type="button"
                  onClick={() => handleTrade("SELL")}
                  disabled={loading || stock.sharesOwned < shares}
                  className="w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider bg-[#EB5B56] text-white shadow-lg shadow-[#EB5B56]/25 hover:brightness-110 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading ? "Processing..." : `SELL (${shares})`}
                </button>
              </div>

              {cashBalance < totalCost && (
                <div className="text-[11px] text-amber-400 text-center">
                  Insufficient balance for purchase. Please deposit cash to proceed.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
