"use client";

import React, { useState } from "react";
import { Info } from "lucide-react";

interface AllocationSegment {
  name: string;
  percentage: number;
  amount: number;
  color: string;
}

export default function PortfolioAllocationDonut() {
  const [hovered, setHovered] = useState<AllocationSegment | null>(null);

  const segments: AllocationSegment[] = [
    { name: "Equity", percentage: 62, amount: 148800, color: "#153D32" },
    { name: "Mutual Funds", percentage: 20, amount: 48000, color: "#7B9B88" },
    { name: "Debt", percentage: 12, amount: 28800, color: "#D4B982" },
    { name: "Others", percentage: 6, amount: 14400, color: "#D1D5DB" },
  ];

  const totalValue = 240000;

  // Donut geometry
  const size = 160;
  const strokeWidth = 24;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;

  return (
    <div className="ivory-card p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1.5 text-xs text-[#6D746E]">
          <span className="font-medium text-[#172C24]">Portfolio Allocation</span>
          <Info className="w-3.5 h-3.5 text-[#8E968F] cursor-pointer" />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Donut SVG with Center Text */}
        <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
          <svg className="w-40 h-40 transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
            {segments.map((seg) => {
              const strokeDasharray = `${(seg.percentage / 100) * circumference} ${circumference}`;
              const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
              accumulatedPercent += seg.percentage;

              const isSelected = hovered?.name === seg.name;

              return (
                <circle
                  key={seg.name}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth={isSelected ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHovered(seg)}
                  onMouseLeave={() => setHovered(null)}
                />
              );
            })}
          </svg>

          {/* Center Text inside Donut */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
            <span className="font-editorial text-lg sm:text-xl font-bold text-[#172C24] tabular-nums leading-tight">
              {hovered ? `₹${hovered.amount.toLocaleString("en-IN")}` : `₹${totalValue.toLocaleString("en-IN")}`}
            </span>
            <span className="text-[10px] text-[#6D746E] font-medium leading-none mt-0.5">
              {hovered ? hovered.name : "Investment Value"}
            </span>
          </div>
        </div>

        {/* Legend List */}
        <div className="flex-1 w-full space-y-2.5">
          {segments.map((seg) => {
            const isHovered = hovered?.name === seg.name;
            return (
              <div
                key={seg.name}
                onMouseEnter={() => setHovered(seg)}
                onMouseLeave={() => setHovered(null)}
                className={`flex items-center justify-between text-xs p-1.5 rounded-lg transition cursor-pointer ${
                  isHovered ? "bg-[#E7ECE2]" : "hover:bg-[#F7F6F2]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="text-[#172C24] font-medium">{seg.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[#6D746E] tabular-nums">{seg.percentage}%</span>
                  <span className="font-semibold text-[#172C24] tabular-nums min-w-[70px] text-right">
                    ₹{seg.amount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
