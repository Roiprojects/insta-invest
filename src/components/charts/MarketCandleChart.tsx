"use client";

import React, { useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";

interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const SAMPLE_CANDLES: Candle[] = [
  { time: "09:30", open: 1230.0, high: 1238.0, low: 1228.0, close: 1235.0, volume: 180 },
  { time: "09:45", open: 1235.0, high: 1239.5, low: 1232.0, close: 1234.0, volume: 140 },
  { time: "10:00", open: 1234.0, high: 1242.0, low: 1233.0, close: 1240.5, volume: 220 },
  { time: "10:15", open: 1240.5, high: 1245.0, low: 1239.0, close: 1243.0, volume: 195 },
  { time: "10:30", open: 1243.0, high: 1244.0, low: 1238.0, close: 1239.0, volume: 160 },
  { time: "10:45", open: 1239.0, high: 1246.0, low: 1238.5, close: 1245.5, volume: 210 },
  { time: "11:00", open: 1245.5, high: 1252.0, low: 1244.0, close: 1250.0, volume: 280 },
  { time: "11:15", open: 1250.0, high: 1255.0, low: 1248.0, close: 1254.0, volume: 240 },
  { time: "11:30", open: 1254.0, high: 1256.0, low: 1250.0, close: 1251.5, volume: 175 },
  { time: "11:45", open: 1251.5, high: 1258.0, low: 1250.0, close: 1256.0, volume: 210 },
  { time: "12:00", open: 1256.0, high: 1262.0, low: 1255.0, close: 1260.0, volume: 310 },
  { time: "12:15", open: 1260.0, high: 1261.0, low: 1252.0, close: 1254.0, volume: 190 },
  { time: "12:30", open: 1254.0, high: 1255.0, low: 1246.0, close: 1248.0, volume: 250 },
  { time: "12:45", open: 1248.0, high: 1253.0, low: 1247.0, close: 1252.0, volume: 160 },
  { time: "13:00", open: 1252.0, high: 1258.0, low: 1251.0, close: 1257.0, volume: 220 },
  { time: "13:15", open: 1257.0, high: 1265.0, low: 1256.0, close: 1263.5, volume: 340 },
  { time: "13:30", open: 1263.5, high: 1268.0, low: 1261.0, close: 1266.0, volume: 390 },
  { time: "13:45", open: 1266.0, high: 1272.0, low: 1265.0, close: 1270.0, volume: 420 },
  { time: "14:00", open: 1270.0, high: 1275.0, low: 1268.0, close: 1273.5, volume: 460 },
  { time: "14:15", open: 1273.5, high: 1274.0, low: 1264.0, close: 1265.0, volume: 290 },
  { time: "14:30", open: 1265.0, high: 1266.0, low: 1256.0, close: 1258.0, volume: 310 },
  { time: "14:45", open: 1258.0, high: 1262.0, low: 1254.0, close: 1255.0, volume: 220 },
  { time: "15:00", open: 1255.0, high: 1257.0, low: 1246.0, close: 1248.5, volume: 380 },
  { time: "15:15", open: 1248.5, high: 1251.0, low: 1245.0, close: 1247.0, volume: 270 },
  { time: "15:30", open: 1247.0, high: 1250.0, low: 1246.0, close: 1248.5, volume: 350 },
];

interface MarketCandleChartProps {
  symbol?: string;
  name?: string;
  price?: number;
  change?: number;
  changePercent?: number;
}

export default function MarketCandleChart({
  symbol = "Sample Equity A",
  name = "SAMPLE A • Equity • Sample Sector",
  price = 1248.5,
  change = 18.5,
  changePercent = 1.5,
}: MarketCandleChartProps) {
  const [viewMode, setViewMode] = useState<"candles" | "line">("candles");
  const [activeRange, setActiveRange] = useState("1D");
  const [isWatchlisted, setIsWatchlisted] = useState(false);
  const [hoveredCandle, setHoveredCandle] = useState<Candle | null>(null);

  const minPrice = 1180.0;
  const maxPrice = 1285.0;

  const svgWidth = 620;
  const svgHeight = 270;
  const priceAreaHeight = 200;
  const volumeAreaHeight = 50;
  const paddingX = 35;
  const paddingRight = 65;

  const getX = (idx: number) => {
    return paddingX + (idx / (SAMPLE_CANDLES.length - 1)) * (svgWidth - paddingX - paddingRight);
  };

  const getY = (val: number) => {
    const norm = (val - minPrice) / (maxPrice - minPrice);
    return priceAreaHeight - norm * priceAreaHeight + 15;
  };

  const getVolumeY = (vol: number) => {
    const maxVol = 500;
    const h = (vol / maxVol) * volumeAreaHeight;
    return svgHeight - h - 18;
  };

  // Line path generator
  let linePath = "";
  SAMPLE_CANDLES.forEach((c, i) => {
    const x = getX(i);
    const y = getY(c.close);
    if (i === 0) linePath += `M ${x} ${y}`;
    else linePath += ` L ${x} ${y}`;
  });

  const priceLevels = [1280.0, 1260.0, 1248.5, 1240.0, 1220.0, 1200.0, 1180.0];

  return (
    <div className="ivory-card p-5 sm:p-6 flex flex-col justify-between">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#172C24]">
              {symbol}
            </h2>
            <button
              onClick={() => setIsWatchlisted(!isWatchlisted)}
              className="p-1 rounded-md text-[#6D746E] hover:text-[#153D32] transition"
              title="Toggle Watchlist"
            >
              {isWatchlisted ? (
                <BookmarkCheck className="w-4 h-4 text-[#153D32]" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>
          </div>
          <p className="text-xs text-[#6D746E] mt-0.5">{name}</p>

          {/* Main Price & Tag */}
          <div className="flex flex-wrap items-baseline gap-3 mt-2">
            <span className="font-editorial text-3xl font-bold text-[#172C24] tabular-nums">
              ₹{price.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </span>
            <span className="inline-flex items-center text-xs font-semibold text-[#16825D] bg-[#EAF6F0] px-2 py-0.5 rounded-full">
              ↗ +₹{change.toFixed(2)} (+{changePercent.toFixed(2)}%)
            </span>
            <span className="text-[11px] text-[#8E968F]">Illustrative quote • Not live</span>
          </div>
        </div>

        {/* Right Controls: Timeframe & Candles/Line Switch */}
        <div className="flex flex-col sm:items-end gap-2">
          <div className="text-[11px] text-[#6D746E]">Today, 03:30 PM IST</div>
          <div className="flex items-center gap-2">
            {/* Timeframe */}
            <div className="flex items-center gap-1 bg-[#F7F6F2] p-1 rounded-xl border border-[#E1E3DB]">
              {["1D", "1W", "1M", "1Y"].map((range) => (
                <button
                  key={range}
                  onClick={() => setActiveRange(range)}
                  className={`px-2 py-1 text-xs font-medium rounded-lg transition ${
                    activeRange === range
                      ? "bg-[#153D32] text-white"
                      : "text-[#6D746E] hover:text-[#172C24]"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>

            {/* Mode switch */}
            <div className="flex items-center gap-1 bg-[#F7F6F2] p-1 rounded-xl border border-[#E1E3DB]">
              <button
                onClick={() => setViewMode("line")}
                className={`px-2 py-1 text-xs font-medium rounded-lg transition ${
                  viewMode === "line"
                    ? "bg-[#153D32] text-white"
                    : "text-[#6D746E] hover:text-[#172C24]"
                }`}
              >
                ~ Line
              </button>
              <button
                onClick={() => setViewMode("candles")}
                className={`px-2 py-1 text-xs font-medium rounded-lg transition ${
                  viewMode === "candles"
                    ? "bg-[#153D32] text-white"
                    : "text-[#6D746E] hover:text-[#172C24]"
                }`}
              >
                🕯 Candles
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="relative w-full overflow-hidden select-none">
        {/* Hover Inspector Tooltip */}
        {hoveredCandle && (
          <div className="absolute top-2 left-10 bg-white/95 border border-[#E1E3DB] rounded-lg px-3 py-1.5 shadow-sm text-[10px] text-[#172C24] flex gap-3 z-10">
            <div><span className="text-[#6D746E]">Time: </span>{hoveredCandle.time}</div>
            <div><span className="text-[#6D746E]">O: </span>{hoveredCandle.open.toFixed(2)}</div>
            <div><span className="text-[#6D746E]">H: </span>{hoveredCandle.high.toFixed(2)}</div>
            <div><span className="text-[#6D746E]">L: </span>{hoveredCandle.low.toFixed(2)}</div>
            <div><span className="text-[#6D746E]">C: </span>{hoveredCandle.close.toFixed(2)}</div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-64 sm:h-72 cursor-crosshair"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const normX = (mouseX / rect.width) * svgWidth;
            let closestIdx = 0;
            let closestDist = Infinity;
            SAMPLE_CANDLES.forEach((c, idx) => {
              const dist = Math.abs(getX(idx) - normX);
              if (dist < closestDist) {
                closestDist = dist;
                closestIdx = idx;
              }
            });
            setHoveredCandle(SAMPLE_CANDLES[closestIdx]);
          }}
          onMouseLeave={() => setHoveredCandle(null)}
        >
          {/* Horizontal Grid lines and Price Axis */}
          {priceLevels.map((lvl) => {
            const y = getY(lvl);
            const isCurrent = lvl === 1248.5;
            return (
              <g key={lvl}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={svgWidth - paddingRight}
                  y2={y}
                  stroke={isCurrent ? "#16825D" : "#E1E3DB"}
                  strokeDasharray={isCurrent ? "4 3" : "2 3"}
                  strokeWidth={isCurrent ? "1" : "0.75"}
                />
                {isCurrent ? (
                  // Active Green Tag on Price Axis
                  <g>
                    <rect
                      x={svgWidth - paddingRight + 4}
                      y={y - 9}
                      width="54"
                      height="18"
                      rx="4"
                      fill="#153D32"
                    />
                    <text
                      x={svgWidth - paddingRight + 31}
                      y={y + 3.5}
                      textAnchor="middle"
                      fontSize="9"
                      fill="#FFFFFF"
                      fontWeight="bold"
                      className="font-mono tabular-nums"
                    >
                      {lvl.toFixed(2)}
                    </text>
                  </g>
                ) : (
                  <text
                    x={svgWidth - paddingRight + 6}
                    y={y + 3}
                    fontSize="9"
                    fill="#8E968F"
                    className="font-mono tabular-nums"
                  >
                    {lvl.toFixed(2)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Volume Label & Divider */}
          <line
            x1={paddingX}
            y1={priceAreaHeight + 15}
            x2={svgWidth - paddingRight}
            y2={priceAreaHeight + 15}
            stroke="#E1E3DB"
            strokeWidth="1"
          />
          <text
            x={paddingX}
            y={priceAreaHeight + 28}
            fontSize="8"
            fill="#8E968F"
            fontWeight="500"
          >
            Volume (sample) 2.36 M
          </text>

          {/* Volume Bars */}
          {SAMPLE_CANDLES.map((c, i) => {
            const x = getX(i);
            const isGreen = c.close >= c.open;
            const y = getVolumeY(c.volume);
            const h = svgHeight - 18 - y;
            return (
              <rect
                key={`vol-${i}`}
                x={x - 3}
                y={y}
                width="6"
                height={Math.max(h, 2)}
                fill={isGreen ? "#16825D" : "#C53030"}
                opacity="0.35"
                rx="1"
              />
            );
          })}

          {/* Render Mode: Candles vs Line */}
          {viewMode === "candles" ? (
            SAMPLE_CANDLES.map((c, i) => {
              const x = getX(i);
              const isGreen = c.close >= c.open;
              const highY = getY(c.high);
              const lowY = getY(c.low);
              const openY = getY(c.open);
              const closeY = getY(c.close);
              const topBody = Math.min(openY, closeY);
              const bodyHeight = Math.max(Math.abs(closeY - openY), 2);

              return (
                <g key={`candle-${i}`}>
                  {/* Wick */}
                  <line
                    x1={x}
                    y1={highY}
                    x2={x}
                    y2={lowY}
                    stroke={isGreen ? "#16825D" : "#C53030"}
                    strokeWidth="1.2"
                  />
                  {/* Body */}
                  <rect
                    x={x - 3.5}
                    y={topBody}
                    width="7"
                    height={bodyHeight}
                    fill={isGreen ? "#16825D" : "#C53030"}
                    rx="1"
                  />
                </g>
              );
            })
          ) : (
            <path d={linePath} fill="none" stroke="#153D32" strokeWidth="2.2" strokeLinecap="round" />
          )}

          {/* Time Axis Labels */}
          {["09:30", "10:30", "11:30", "12:30", "13:30", "14:30", "15:30"].map((t) => {
            const candleIdx = SAMPLE_CANDLES.findIndex((c) => c.time === t);
            if (candleIdx === -1) return null;
            const x = getX(candleIdx);
            return (
              <text
                key={t}
                x={x}
                y={svgHeight - 4}
                textAnchor="middle"
                fontSize="9"
                fill="#6D746E"
              >
                {t}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
