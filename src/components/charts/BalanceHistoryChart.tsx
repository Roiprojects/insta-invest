"use client";

import React, { useState } from "react";
import { Info } from "lucide-react";

export default function BalanceHistoryChart() {
  const [hovered, setHovered] = useState<{ month: string; amount: number } | null>({
    month: "28 Jan 2025",
    amount: 365000,
  });

  const data = [
    { label: "Oct", amount: 150000, x: 50, y: 170 },
    { label: "Nov", amount: 210000, x: 120, y: 135 },
    { label: "Dec", amount: 260000, x: 190, y: 105 },
    { label: "Jan", amount: 365000, x: 270, y: 45 },
  ];

  const svgWidth = 320;
  const svgHeight = 220;
  const paddingX = 45;
  const paddingY = 25;

  return (
    <div className="ivory-card p-5 sm:p-6 flex flex-col justify-between">
      {/* Header */}
      <div>
        <div className="flex items-center gap-1.5 text-xs text-[#6D746E]">
          <span className="font-medium text-[#172C24]">Balance History</span>
          <Info className="w-3.5 h-3.5 text-[#8E968F] cursor-pointer" />
        </div>
        <p className="text-[11px] text-[#8E968F] mt-0.5">
          Includes cash flows (deposits & withdrawals)
        </p>
      </div>

      {/* Interactive Graphic */}
      <div className="relative mt-2">
        {/* Tooltip on Jan */}
        {hovered && (
          <div className="absolute top-2 right-4 bg-white border border-[#E1E3DB] rounded-xl px-2.5 py-1.5 shadow-xs text-right pointer-events-none">
            <div className="text-[10px] text-[#6D746E]">{hovered.month}</div>
            <div className="text-xs font-bold text-[#172C24] tabular-nums">
              ₹{hovered.amount.toLocaleString("en-IN")}
            </div>
          </div>
        )}

        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-44 select-none">
          <defs>
            <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16825D" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines */}
          {[150000, 200000, 250000, 300000, 350000, 400000].map((val) => {
            const norm = (val - 150000) / 250000;
            const y = svgHeight - paddingY - norm * (svgHeight - paddingY * 2);
            return (
              <g key={val}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={svgWidth - 15}
                  y2={y}
                  stroke="#E1E3DB"
                  strokeDasharray="2 3"
                  strokeWidth="0.75"
                />
                <text
                  x={paddingX - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="8"
                  fill="#8E968F"
                  className="font-mono tabular-nums"
                >
                  {val.toLocaleString("en-IN")}
                </text>
              </g>
            );
          })}

          {/* Stepped area curve */}
          <path
            d="M 50 170 L 100 170 L 120 135 L 170 135 L 190 105 L 240 105 L 270 45 L 270 195 L 50 195 Z"
            fill="url(#balanceGrad)"
          />

          {/* Stepped line */}
          <path
            d="M 50 170 L 100 170 L 120 135 L 170 135 L 190 105 L 240 105 L 270 45"
            fill="none"
            stroke="#16825D"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Data point dots */}
          <circle cx="270" cy="45" r="4.5" fill="#16825D" stroke="#FFFFFF" strokeWidth="2" />

          {/* Month labels */}
          {data.map((item) => (
            <text
              key={item.label}
              x={item.x}
              y={svgHeight - 6}
              textAnchor="middle"
              fontSize="9"
              fill="#6D746E"
            >
              {item.label}
            </text>
          ))}
        </svg>
      </div>

      <div className="text-[10px] text-[#8E968F] pt-2 border-t border-[#E1E3DB] flex justify-between">
        <span>Verified Ledger Accruals</span>
        <span>Monthly Reconciled</span>
      </div>
    </div>
  );
}
