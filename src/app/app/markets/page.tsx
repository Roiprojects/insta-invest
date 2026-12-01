"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  MoreVertical,
  CheckCircle2,
  Info,
  TrendingUp,
  TrendingDown,
  Layers,
  FileText,
  ShieldAlert,
  Percent,
} from "lucide-react";
import MarketCandleChart from "@/components/charts/MarketCandleChart";

interface WatchlistItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  isPositive: boolean;
  sector: string;
  marketCap: string;
}

export default function MarketsPage() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([
    {
      symbol: "Sample Equity A",
      name: "SAMPLE A",
      price: 1248.5,
      change: 18.5,
      changePercent: 1.5,
      isPositive: true,
      sector: "Sample Sector",
      marketCap: "₹1,20,000 Cr",
    },
    {
      symbol: "Sample Equity B",
      name: "SAMPLE B",
      price: 732.2,
      change: -6.8,
      changePercent: -0.92,
      isPositive: false,
      sector: "Automotive (Sample)",
      marketCap: "₹65,000 Cr",
    },
    {
      symbol: "Sample Fund C",
      name: "SAMPLE FUND C",
      price: 105.36,
      change: 0.84,
      changePercent: 0.8,
      isPositive: true,
      sector: "Large Cap Index (Sample)",
      marketCap: "₹45,000 Cr",
    },
  ]);

  const [selectedStock, setSelectedStock] = useState<WatchlistItem>(watchlist[0]);
  const [activeTab, setActiveTab] = useState<"holdings" | "orders" | "recurring">("holdings");
  const [productTab, setProductTab] = useState<"info" | "risk" | "fees" | "docs">("info");

  const [orderType, setOrderType] = useState<"BUY" | "SELL">("BUY");
  const [orderQty, setOrderQty] = useState(10);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const estimatedAmount = (orderQty * selectedStock.price).toFixed(2);

  const handleOrderSubmit = () => {
    setOrderSuccess(true);
    setTimeout(() => setOrderSuccess(false), 4000);
  };

  const holdings = [
    {
      asset: "Sample Equity A",
      qty: 10,
      invested: 12300.0,
      current: 12485.0,
      pnl: 185.0,
      pnlPercent: 1.5,
      isPositive: true,
    },
    {
      asset: "Sample Equity B",
      qty: 25,
      invested: 18750.0,
      current: 18305.0,
      pnl: -445.0,
      pnlPercent: -2.37,
      isPositive: false,
    },
    {
      asset: "Sample Fund C",
      qty: 100,
      invested: 10000.0,
      current: 10536.0,
      pnl: 536.0,
      pnlPercent: 5.36,
      isPositive: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold text-[#A78A50] tracking-wider uppercase mb-1">
            | MARKETS AND PORTFOLIO
          </div>
          <h1 className="font-editorial text-3xl font-bold text-[#172C24]">
            Market Explorer & Orders
          </h1>
        </div>

        {/* Equities search bar */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8E968F]" />
          <input
            type="text"
            placeholder="Search equities, funds, etc."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#E1E3DB] bg-white text-xs text-[#172C24] placeholder:text-[#8E968F] focus:outline-none focus:border-[#153D32]"
          />
        </div>
      </div>

      {/* Main 3-Column Layout matching Image 5 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Watchlist (3 cols) */}
        <div className="lg:col-span-3 card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-lg font-bold text-[#172C24]">Watchlist</h3>
            <button className="text-[#8E968F] hover:text-[#172C24] p-1">
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
          <div className="text-[11px] text-[#8E968F]">Sample quotes</div>

          {/* Watchlist Items */}
          <div className="space-y-2">
            {watchlist.map((item) => {
              const isSelected = selectedStock.symbol === item.symbol;
              return (
                <div
                  key={item.symbol}
                  onClick={() => setSelectedStock(item)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? "border-[#153D32] bg-[#FAFAF8] shadow-xs"
                      : "border-[#E1E3DB] hover:border-[#B5BDB2] bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-xs text-[#172C24]">{item.symbol}</div>
                      <div className="text-[10px] text-[#6D746E]">{item.name}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-[#172C24] tabular-nums">
                        ₹{item.price.toFixed(2)}
                      </div>
                      <div
                        className={`text-[10px] font-semibold flex items-center justify-end gap-0.5 ${
                          item.isPositive ? "text-[#16825D]" : "text-[#C53030]"
                        }`}
                      >
                        {item.isPositive ? "↗" : "↘"} {item.isPositive ? "+" : ""}
                        {item.change.toFixed(2)} ({item.changePercent.toFixed(2)}%)
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => {
              alert("New stock added to sample watchlist");
            }}
            className="w-full py-2 px-3 rounded-xl border border-dashed border-[#153D32]/40 text-[#153D32] text-xs font-semibold hover:bg-[#E7ECE2] transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add to watchlist
          </button>
        </div>

        {/* CENTER COLUMN: Stock Candle Chart + Holdings/Orders Tabs (6 cols) */}
        <div className="lg:col-span-6 space-y-5">
          {/* Candle/Line Chart */}
          <MarketCandleChart
            symbol={selectedStock.symbol}
            name={`${selectedStock.name} • Equity • ${selectedStock.sector}`}
            price={selectedStock.price}
            change={selectedStock.change}
            changePercent={selectedStock.changePercent}
          />

          {/* Bottom Tabs Card matching Image 5 */}
          <div className="card p-5 space-y-4">
            <div className="flex items-center gap-4 border-b border-[#E1E3DB] pb-2">
              <button
                onClick={() => setActiveTab("holdings")}
                className={`text-xs font-bold pb-2 -mb-2.5 transition border-b-2 ${
                  activeTab === "holdings"
                    ? "border-[#153D32] text-[#153D32]"
                    : "border-transparent text-[#6D746E] hover:text-[#172C24]"
                }`}
              >
                Holdings
              </button>
              <button
                onClick={() => setActiveTab("orders")}
                className={`text-xs font-bold pb-2 -mb-2.5 transition border-b-2 ${
                  activeTab === "orders"
                    ? "border-[#153D32] text-[#153D32]"
                    : "border-transparent text-[#6D746E] hover:text-[#172C24]"
                }`}
              >
                Orders
              </button>
              <button
                onClick={() => setActiveTab("recurring")}
                className={`text-xs font-bold pb-2 -mb-2.5 transition border-b-2 ${
                  activeTab === "recurring"
                    ? "border-[#153D32] text-[#153D32]"
                    : "border-transparent text-[#6D746E] hover:text-[#172C24]"
                }`}
              >
                Recurring
              </button>
            </div>

            {/* Tab content */}
            {activeTab === "holdings" && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E1E3DB] text-[#6D746E] font-medium">
                      <th className="pb-2">Asset (Sample)</th>
                      <th className="pb-2 text-right">Quantity</th>
                      <th className="pb-2 text-right">Invested (₹)</th>
                      <th className="pb-2 text-right">Current value (₹)</th>
                      <th className="pb-2 text-right">P&L (₹)</th>
                      <th className="pb-2 text-right">P&L (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBECE6]">
                    {holdings.map((h, i) => (
                      <tr key={i} className="hover:bg-[#F7F6F2] transition">
                        <td className="py-2.5 font-semibold text-[#172C24]">{h.asset}</td>
                        <td className="py-2.5 text-right text-[#6D746E] tabular-nums">{h.qty}</td>
                        <td className="py-2.5 text-right text-[#6D746E] tabular-nums">
                          {h.invested.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-2.5 text-right font-semibold text-[#172C24] tabular-nums">
                          {h.current.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </td>
                        <td
                          className={`py-2.5 text-right font-bold tabular-nums ${
                            h.isPositive ? "text-[#16825D]" : "text-[#C53030]"
                          }`}
                        >
                          {h.isPositive ? "+" : ""}
                          {h.pnl.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </td>
                        <td
                          className={`py-2.5 text-right font-bold tabular-nums ${
                            h.isPositive ? "text-[#16825D]" : "text-[#C53030]"
                          }`}
                        >
                          {h.isPositive ? "+" : ""}
                          {h.pnlPercent.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="text-xs text-[#6D746E] py-4 text-center">
                All previous executed stock and ETF transactions are catalogued in the append-only ledger.
              </div>
            )}

            {activeTab === "recurring" && (
              <div className="text-xs text-[#6D746E] py-4 text-center">
                No active monthly SIP / recurring investment plans configured.
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Product Info & Order Preview (3 cols) */}
        <div className="lg:col-span-3 space-y-5">
          {/* Product Info Card matching Image 5 */}
          <div className="card p-5 space-y-4">
            {/* Tabs */}
            <div className="flex items-center justify-between border-b border-[#E1E3DB] pb-2 text-[11px]">
              <button
                onClick={() => setProductTab("info")}
                className={`font-semibold pb-1.5 -mb-2 transition border-b-2 ${
                  productTab === "info"
                    ? "border-[#153D32] text-[#153D32]"
                    : "border-transparent text-[#6D746E]"
                }`}
              >
                Product info
              </button>
              <button
                onClick={() => setProductTab("risk")}
                className={`font-semibold pb-1.5 -mb-2 transition border-b-2 ${
                  productTab === "risk"
                    ? "border-[#153D32] text-[#153D32]"
                    : "border-transparent text-[#6D746E]"
                }`}
              >
                Risk details
              </button>
              <button
                onClick={() => setProductTab("fees")}
                className={`font-semibold pb-1.5 -mb-2 transition border-b-2 ${
                  productTab === "fees"
                    ? "border-[#153D32] text-[#153D32]"
                    : "border-transparent text-[#6D746E]"
                }`}
              >
                Fees
              </button>
              <button
                onClick={() => setProductTab("docs")}
                className={`font-semibold pb-1.5 -mb-2 transition border-b-2 ${
                  productTab === "docs"
                    ? "border-[#153D32] text-[#153D32]"
                    : "border-transparent text-[#6D746E]"
                }`}
              >
                Documents
              </button>
            </div>

            {/* Info Table */}
            {productTab === "info" && (
              <div className="space-y-2 text-xs divide-y divide-[#EBECE6]">
                <div className="flex justify-between py-1">
                  <span className="text-[#6D746E]">Product type</span>
                  <span className="font-semibold text-[#172C24]">Equity (Sample)</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#6D746E]">Sector</span>
                  <span className="font-semibold text-[#172C24]">{selectedStock.sector}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#6D746E]">Market cap (sample)</span>
                  <span className="font-semibold text-[#172C24]">{selectedStock.marketCap}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#6D746E]">Lot size</span>
                  <span className="font-semibold text-[#172C24]">1 share</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#6D746E]">Exchange</span>
                  <span className="font-semibold text-[#172C24]">NSE/BSE (Sample)</span>
                </div>
              </div>
            )}

            {productTab === "risk" && (
              <div className="p-3 bg-[#FEF8E7] rounded-xl text-xs text-[#B7791F]">
                Standard equity volatility risk. Past performance does not guarantee future results.
              </div>
            )}

            {productTab === "fees" && (
              <div className="text-xs text-[#6D746E] space-y-1">
                <div>Brokerage: ₹0 for delivery</div>
                <div>STT/CTT: Standard statutory rates</div>
              </div>
            )}

            {productTab === "docs" && (
              <div className="text-xs text-[#6D746E] space-y-1">
                <a href="#" className="text-[#153D32] hover:underline flex items-center gap-1">
                  <FileText className="w-3 h-3" /> Key Information Memorandum
                </a>
              </div>
            )}
          </div>

          {/* Order Preview Card matching Image 5 */}
          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#172C24]">
                Order preview
              </h3>
              <span className="text-[10px] text-[#8E968F] flex items-center gap-1">
                Sample only (concept) <Info className="w-2.5 h-2.5" />
              </span>
            </div>

            {/* Buy / Sell Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#F7F6F2] rounded-xl border border-[#E1E3DB]">
              <button
                onClick={() => setOrderType("BUY")}
                className={`py-1.5 text-xs font-semibold rounded-lg transition ${
                  orderType === "BUY"
                    ? "bg-[#153D32] text-[#101828]"
                    : "text-[#6D746E] hover:text-[#172C24]"
                }`}
              >
                Buy
              </button>
              <button
                onClick={() => setOrderType("SELL")}
                className={`py-1.5 text-xs font-semibold rounded-lg transition ${
                  orderType === "SELL"
                    ? "bg-[#C53030] text-[#101828]"
                    : "text-[#6D746E] hover:text-[#172C24]"
                }`}
              >
                Sell
              </button>
            </div>

            {/* Inputs */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#6D746E] mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={orderQty}
                  onChange={(e) => setOrderQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-3 py-2 rounded-xl border border-[#E1E3DB] bg-white text-xs font-bold text-[#172C24] focus:outline-none focus:border-[#153D32]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6D746E] mb-1">Price</label>
                <select className="w-full px-3 py-2 rounded-xl border border-[#E1E3DB] bg-white text-xs font-semibold text-[#172C24] focus:outline-none">
                  <option>At market</option>
                  <option>Limit order</option>
                </select>
              </div>

              <div className="flex justify-between items-baseline pt-2 border-t border-[#E1E3DB]">
                <span className="text-xs text-[#6D746E]">Estimated amount</span>
                <span className="font-editorial text-2xl font-bold text-[#172C24] tabular-nums">
                  ₹{Number(estimatedAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Button */}
            <button
              onClick={handleOrderSubmit}
              className="w-full btn-emerald py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              {orderSuccess ? "Simulated Order Placed ✔" : "Review order →"}
            </button>
          </div>
        </div>
      </div>

      {/* Footer Banner matching Image 5 */}
      <div className="p-3 rounded-xl bg-[#FAFAF8] border border-[#E1E3DB] flex items-center justify-center text-xs text-[#6D746E] gap-2 text-center">
        <span>🌱 Product discovery, trading and recurring investments: proposed integrations • Concept preview • Sample data</span>
      </div>
    </div>
  );
}
