"use client";

import React, { useState } from "react";
import { Info } from "lucide-react";

interface DataPoint {
  date: string;
  value: number;
  change: string;
}

const TIMEFRAME_DATA: Record<string, { value: string; change: string; changePct: string; points: DataPoint[] }> = {
  "1D": {
    value: "₹2,40,000",
    change: "+₹1,450",
    changePct: "+0.61%",
    points: [
      { date: "09:15", value: 238550, change: "+0.0%" },
      { date: "10:30", value: 239100, change: "+0.23%" },
      { date: "11:45", value: 238800, change: "+0.10%" },
      { date: "13:00", value: 239400, change: "+0.36%" },
      { date: "14:15", value: 239900, change: "+0.57%" },
      { date: "15:30", value: 240000, change: "+0.61%" },
    ],
  },
  "1W": {
    value: "₹2,40,000",
    change: "+₹4,200",
    changePct: "+1.78%",
    points: [
      { date: "22 Jan", value: 235800, change: "+0.0%" },
      { date: "23 Jan", value: 237200, change: "+0.59%" },
      { date: "24 Jan", value: 236900, change: "+0.47%" },
      { date: "25 Jan", value: 238500, change: "+1.14%" },
      { date: "27 Jan", value: 239200, change: "+1.44%" },
      { date: "28 Jan", value: 240000, change: "+1.78%" },
    ],
  },
  "1M": {
    value: "₹2,40,000",
    change: "+₹11,500",
    changePct: "+5.03%",
    points: [
      { date: "28 Dec", value: 228500, change: "+0.0%" },
      { date: "04 Jan", value: 231200, change: "+1.18%" },
      { date: "11 Jan", value: 234100, change: "+2.45%" },
      { date: "18 Jan", value: 236800, change: "+3.63%" },
      { date: "25 Jan", value: 238900, change: "+4.55%" },
      { date: "28 Jan", value: 240000, change: "+5.03%" },
    ],
  },
  "3M": {
    value: "₹2,40,000",
    change: "+₹20,000",
    changePct: "+9.1%",
    points: [
      { date: "28 Oct", value: 202000, change: "+0.0%" },
      { date: "11 Nov", value: 209500, change: "+3.7%" },
      { date: "25 Nov", value: 218200, change: "+8.0%" },
      { date: "09 Dec", value: 215400, change: "+6.6%" },
      { date: "23 Dec", value: 226800, change: "+12.3%" },
      { date: "06 Jan", value: 231500, change: "+14.6%" },
      { date: "16 Jan", value: 236500, change: "+8.5%" },
      { date: "20 Jan", value: 235100, change: "+7.9%" },
      { date: "28 Jan", value: 240000, change: "+9.1%" },
    ],
  },
  "6M": {
    value: "₹2,40,000",
    change: "+₹32,000",
    changePct: "+15.4%",
    points: [
      { date: "Jul", value: 208000, change: "+0.0%" },
      { date: "Aug", value: 212500, change: "+2.1%" },
      { date: "Sep", value: 218000, change: "+4.8%" },
      { date: "Oct", value: 202000, change: "-2.8%" },
      { date: "Nov", value: 218200, change: "+4.9%" },
      { date: "Dec", value: 226800, change: "+9.0%" },
      { date: "Jan", value: 240000, change: "+15.4%" },
    ],
  },
  "1Y": {
    value: "₹2,40,000",
    change: "+₹48,000",
    changePct: "+25.0%",
    points: [
      { date: "Jan '24", value: 192000, change: "+0.0%" },
      { date: "Apr '24", value: 205000, change: "+6.7%" },
      { date: "Jul '24", value: 214000, change: "+11.4%" },
      { date: "Oct '24", value: 222000, change: "+15.6%" },
      { date: "Jan '25", value: 240000, change: "+25.0%" },
    ],
  },
  "All": {
    value: "₹2,40,000",
    change: "+₹65,000",
    changePct: "+37.1%",
    points: [
      { date: "2023", value: 175000, change: "+0.0%" },
      { date: "2024", value: 210000, change: "+20.0%" },
      { date: "2025", value: 240000, change: "+37.1%" },
    ],
  },
};

export default function PortfolioAreaChart() {
  const [activeRange, setActiveRange] = useState("3M");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(6); // Default highlight 16 Jan matching screenshot

  const current = TIMEFRAME_DATA[activeRange] || TIMEFRAME_DATA["3M"];
  const points = current.points;

  const minVal = 195000;
  const maxVal = 265000;

  const svgWidth = 600;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingY = 20;

  const getX = (index: number) => {
    return paddingX + (index / (points.length - 1)) * (svgWidth - paddingX * 2);
  };

  const getY = (val: number) => {
    const norm = (val - minVal) / (maxVal - minVal);
    return svgHeight - paddingY - norm * (svgHeight - paddingY * 2);
  };

  // Generate SVG path string
  let pathD = "";
  points.forEach((p, i) => {
    const x = getX(i);
    const y = getY(p.value);
    if (i === 0) {
      pathD += `M ${x} ${y}`;
    } else {
      const prevX = getX(i - 1);
      const prevY = getY(points[i - 1].value);
      const cp1X = prevX + (x - prevX) / 2;
      const cp1Y = prevY;
      const cp2X = prevX + (x - prevX) / 2;
      const cp2Y = y;
      pathD += ` C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${x} ${y}`;
    }
  });

  const areaD = `${pathD} L ${getX(points.length - 1)} ${svgHeight - paddingY} L ${getX(0)} ${svgHeight - paddingY} Z`;

  const activePoint = hoveredIdx !== null && points[hoveredIdx] ? points[hoveredIdx] : points[points.length - 1];
  const activeX = hoveredIdx !== null ? getX(hoveredIdx) : getX(points.length - 1);
  const activeY = hoveredIdx !== null ? getY(activePoint.value) : getY(activePoint.value);

  const ranges = ["1D", "1W", "1M", "3M", "6M", "1Y", "All"];

  return (
    <div className="ivory-card p-5 sm:p-6 flex flex-col justify-between relative">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#6D746E]">
            <span className="font-medium">Portfolio Value</span>
            <Info className="w-3.5 h-3.5 text-[#8E968F] cursor-pointer" />
          </div>
          <div className="flex items-baseline gap-2.5 mt-1">
            <span className="font-editorial text-2xl sm:text-3xl font-bold text-[#172C24] tabular-nums">
              {current.value}
            </span>
            <span className="inline-flex items-center text-xs font-semibold text-[#16825D] bg-[#EAF6F0] px-2 py-0.5 rounded-full">
              ↗ {current.changePct} ({current.change})
            </span>
          </div>
        </div>

        {/* Timeframe pills */}
        <div className="flex items-center gap-1 bg-[#F7F6F2] p-1 rounded-xl border border-[#E1E3DB] self-start sm:self-auto">
          {ranges.map((range) => {
            const isActive = activeRange === range;
            return (
              <button
                key={range}
                onClick={() => {
                  setActiveRange(range);
                  setHoveredIdx(null);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition ${
                  isActive
                    ? "bg-[#153D32] text-white shadow-xs"
                    : "text-[#6D746E] hover:text-[#172C24] hover:bg-[#E7ECE2]"
                }`}
              >
                {range}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Chart Canvas */}
      <div className="relative w-full overflow-hidden select-none">
        {/* Tooltip Card Overlay matching Image 2 */}
        {activePoint && (
          <div
            className="absolute z-10 pointer-events-none transition-all duration-75"
            style={{
              left: `${Math.min(Math.max((activeX / svgWidth) * 100, 18), 75)}%`,
              top: `${Math.max((activeY / svgHeight) * 100 - 32, 5)}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <div className="bg-white border border-[#E1E3DB] rounded-xl px-3 py-2 shadow-md text-xs min-w-[170px]">
              <div className="text-[11px] font-semibold text-[#172C24] mb-1">{activePoint.date}</div>
              <div className="flex justify-between items-center text-[#6D746E] text-[11px]">
                <span>Portfolio value</span>
                <span className="font-bold text-[#172C24] tabular-nums">
                  ₹{activePoint.value.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between items-center text-[#6D746E] text-[11px] mt-0.5">
                <span>Change ({activeRange})</span>
                <span className="font-semibold text-[#16825D] tabular-nums">{activePoint.change}</span>
              </div>
            </div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-48 sm:h-56 cursor-crosshair"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const normX = (mouseX / rect.width) * svgWidth;
            let closestIdx = 0;
            let closestDist = Infinity;
            points.forEach((p, idx) => {
              const dist = Math.abs(getX(idx) - normX);
              if (dist < closestDist) {
                closestDist = dist;
                closestIdx = idx;
              }
            });
            setHoveredIdx(closestIdx);
          }}
          onMouseLeave={() => setHoveredIdx(hoveredIdx)}
        >
          <defs>
            <linearGradient id="portfolioGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16825D" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#E7ECE2" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid Lines */}
          {[200000, 220000, 240000, 260000].map((level) => {
            const y = getY(level);
            return (
              <g key={level}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={svgWidth - paddingX}
                  y2={y}
                  stroke="#E1E3DB"
                  strokeDasharray="3 3"
                  strokeWidth="0.75"
                />
                <text
                  x={paddingX - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="#8E968F"
                  className="tabular-nums font-mono"
                >
                  {level.toLocaleString("en-IN")}
                </text>
              </g>
            );
          })}

          {/* Gradient Area Fill */}
          <path d={areaD} fill="url(#portfolioGradient)" />

          {/* Solid Curve Line */}
          <path d={pathD} fill="none" stroke="#16825D" strokeWidth="2.2" strokeLinecap="round" />

          {/* Active Highlight Line & Dot */}
          {activePoint && (
            <g>
              <line
                x1={activeX}
                y1={paddingY}
                x2={activeX}
                y2={svgHeight - paddingY}
                stroke="#16825D"
                strokeWidth="1.2"
                strokeDasharray="4 4"
                opacity="0.8"
              />
              <circle cx={activeX} cy={activeY} r="5" fill="#16825D" stroke="#FFFFFF" strokeWidth="2.5" />
            </g>
          )}

          {/* X-Axis labels */}
          {points.map((p, idx) => {
            // Show select labels to avoid crowding
            const shouldShow = points.length <= 7 || idx % Math.ceil(points.length / 6) === 0 || idx === points.length - 1;
            if (!shouldShow) return null;
            return (
              <text
                key={idx}
                x={getX(idx)}
                y={svgHeight - 4}
                textAnchor="middle"
                fontSize="9"
                fill="#6D746E"
              >
                {p.date}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Footer Subtitle */}
      <div className="flex items-center justify-between text-[10px] text-[#8E968F] pt-2 border-t border-[#E1E3DB] mt-2">
        <span>Illustrative history</span>
        <span>Concept preview · Sample data</span>
      </div>
    </div>
  );
}
