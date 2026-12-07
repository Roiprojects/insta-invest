"use client";

import React, { useState, useRef, useEffect } from "react";
import { Building2, ChevronDown, X } from "lucide-react";

export interface IndianBank {
  name: string;
  ifscPrefix: string;
  aliases: string[];
}

export const INDIAN_BANKS: IndianBank[] = [
  { name: "State Bank of India (SBI)", ifscPrefix: "SBIN", aliases: ["sbi", "state bank"] },
  { name: "Standard Chartered Bank", ifscPrefix: "SCBL", aliases: ["scb", "standard chartered"] },
  { name: "South Indian Bank", ifscPrefix: "SIBL", aliases: ["sib", "south indian"] },
  { name: "Saraswat Co-operative Bank", ifscPrefix: "SRCB", aliases: ["saraswat"] },
  { name: "Suryoday Small Finance Bank", ifscPrefix: "SURY", aliases: ["suryoday"] },
  { name: "HDFC Bank", ifscPrefix: "HDFC", aliases: ["hdfc"] },
  { name: "ICICI Bank", ifscPrefix: "ICIC", aliases: ["icici"] },
  { name: "Axis Bank", ifscPrefix: "UTIB", aliases: ["axis"] },
  { name: "Kotak Mahindra Bank", ifscPrefix: "KKBK", aliases: ["kotak"] },
  { name: "Punjab National Bank (PNB)", ifscPrefix: "PUNB", aliases: ["pnb", "punjab national"] },
  { name: "Bank of Baroda (BOB)", ifscPrefix: "BARB", aliases: ["bob", "baroda"] },
  { name: "Canara Bank", ifscPrefix: "CNRB", aliases: ["canara"] },
  { name: "Union Bank of India", ifscPrefix: "UBIN", aliases: ["ubi", "union bank"] },
  { name: "Bank of India (BOI)", ifscPrefix: "BKID", aliases: ["boi", "bank of india"] },
  { name: "Indian Bank", ifscPrefix: "IDIB", aliases: ["indian bank"] },
  { name: "Indian Overseas Bank (IOB)", ifscPrefix: "IOBA", aliases: ["iob", "indian overseas"] },
  { name: "Central Bank of India", ifscPrefix: "CBIN", aliases: ["cbi", "central bank"] },
  { name: "Bank of Maharashtra", ifscPrefix: "MAHB", aliases: ["bom", "maharashtra"] },
  { name: "UCO Bank", ifscPrefix: "UCBA", aliases: ["uco"] },
  { name: "Punjab & Sind Bank", ifscPrefix: "PSIB", aliases: ["psb", "punjab sind"] },
  { name: "IndusInd Bank", ifscPrefix: "INDB", aliases: ["indusind"] },
  { name: "IDFC FIRST Bank", ifscPrefix: "IDFB", aliases: ["idfc", "idfc first"] },
  { name: "Yes Bank", ifscPrefix: "YESB", aliases: ["yes bank"] },
  { name: "Federal Bank", ifscPrefix: "FDRL", aliases: ["federal"] },
  { name: "IDBI Bank", ifscPrefix: "IBKL", aliases: ["idbi"] },
  { name: "Bandhan Bank", ifscPrefix: "BDBL", aliases: ["bandhan"] },
  { name: "RBL Bank", ifscPrefix: "RATN", aliases: ["rbl", "ratnakar"] },
  { name: "Karnataka Bank", ifscPrefix: "KARB", aliases: ["karnataka"] },
  { name: "Karur Vysya Bank (KVB)", ifscPrefix: "KVBL", aliases: ["kvb", "karur vysya"] },
  { name: "City Union Bank (CUB)", ifscPrefix: "CIUB", aliases: ["cub", "city union"] },
  { name: "Tamilnad Mercantile Bank (TMB)", ifscPrefix: "TMBL", aliases: ["tmb", "tamilnad"] },
  { name: "DCB Bank", ifscPrefix: "DCBL", aliases: ["dcb"] },
  { name: "CSB Bank", ifscPrefix: "CSBK", aliases: ["csb", "catholic syrian"] },
  { name: "Dhanlaxmi Bank", ifscPrefix: "DLXB", aliases: ["dhanlaxmi"] },
  { name: "Jammu & Kashmir Bank", ifscPrefix: "JAKA", aliases: ["jk bank", "jammu kashmir"] },
  { name: "AU Small Finance Bank", ifscPrefix: "AUBL", aliases: ["au bank", "au small finance"] },
  { name: "Equitas Small Finance Bank", ifscPrefix: "ESFB", aliases: ["equitas"] },
  { name: "Ujjivan Small Finance Bank", ifscPrefix: "UJVN", aliases: ["ujjivan"] },
  { name: "Jana Small Finance Bank", ifscPrefix: "JSFB", aliases: ["jana"] },
  { name: "Utkarsh Small Finance Bank", ifscPrefix: "UTKS", aliases: ["utkarsh"] },
  { name: "ESAF Small Finance Bank", ifscPrefix: "ESMF", aliases: ["esaf"] },
  { name: "Airtel Payments Bank", ifscPrefix: "AIRP", aliases: ["airtel"] },
  { name: "Paytm Payments Bank", ifscPrefix: "PYTM", aliases: ["paytm"] },
  { name: "Jio Payments Bank", ifscPrefix: "JIOP", aliases: ["jio"] },
  { name: "India Post Payments Bank (IPPB)", ifscPrefix: "IPOS", aliases: ["ippb", "india post"] },
  { name: "HSBC India", ifscPrefix: "HSBC", aliases: ["hsbc"] },
  { name: "DBS Bank India", ifscPrefix: "DBSS", aliases: ["dbs"] },
  { name: "Citibank India", ifscPrefix: "CITI", aliases: ["citi", "citibank"] },
  { name: "Deutsche Bank", ifscPrefix: "DEUT", aliases: ["deutsche"] },
  { name: "Barclays Bank", ifscPrefix: "BARC", aliases: ["barclays"] },
];

interface BankNameAutocompleteProps {
  value: string;
  onChange: (bankName: string, bank?: IndianBank) => void;
  placeholder?: string;
  required?: boolean;
}

export default function BankNameAutocomplete({
  value,
  onChange,
  placeholder = "Start typing bank name (e.g. SBI, HDFC, Standard Chartered)",
  required = true,
}: BankNameAutocompleteProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const query = value.trim().toLowerCase();

  // Rank prefix matches first (e.g., typing "s" puts SBI, Standard Chartered, South Indian first!)
  const filtered = (() => {
    if (!query) return INDIAN_BANKS.slice(0, 12);
    const startsWith: IndianBank[] = [];
    const contains: IndianBank[] = [];

    for (const bank of INDIAN_BANKS) {
      const nameLower = bank.name.toLowerCase();
      const aliasStart = bank.aliases.some((a) => a.startsWith(query));
      const aliasMatch = bank.aliases.some((a) => a.includes(query));
      const prefixMatch = bank.ifscPrefix.toLowerCase().startsWith(query);

      if (nameLower.startsWith(query) || aliasStart || prefixMatch) {
        startsWith.push(bank);
      } else if (nameLower.includes(query) || aliasMatch) {
        contains.push(bank);
      }
    }
    return [...startsWith, ...contains].slice(0, 10);
  })();

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const selectBank = (bank: IndianBank) => {
    onChange(bank.name, bank);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (!open || filtered.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      selectBank(filtered[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="relative">
        <Building2 className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          required={required}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          className="w-full h-10 pl-9 pr-14 rounded-xl border border-[#D1D5DB] focus:border-[#5A298A] focus:outline-none text-sm text-[#111827] bg-white transition"
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(true);
              }}
              className="p-1 rounded text-[#9CA3AF] hover:text-[#4B5563] cursor-pointer"
              aria-label="Clear bank name"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="p-1 rounded text-[#9CA3AF] hover:text-[#5A298A] cursor-pointer"
            aria-label="Toggle bank list"
          >
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-[#E5E7EB] shadow-[0_12px_32px_rgba(16,24,40,0.12)] max-h-60 overflow-y-auto z-50 py-1"
        >
          {filtered.length === 0 ? (
            <div className="px-3.5 py-2.5 text-xs text-[#6B7280]">
              No matching preset bank — you can continue typing &quot;{value}&quot; manually.
            </div>
          ) : (
            filtered.map((bank, idx) => {
              const isHighlighted = idx === activeIndex;
              return (
                <button
                  key={bank.name}
                  type="button"
                  role="option"
                  aria-selected={isHighlighted}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectBank(bank);
                  }}
                  className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 text-xs transition cursor-pointer ${
                    isHighlighted
                      ? "bg-[#F4EFFA] text-[#5A298A] font-semibold"
                      : "text-[#111827] hover:bg-[#F9FAFB]"
                  }`}
                >
                  <span className="truncate">{bank.name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[10px] shrink-0 ${
                      isHighlighted
                        ? "bg-[#5A298A] text-white"
                        : "bg-[#F3F4F6] text-[#6B7280]"
                    }`}
                  >
                    {bank.ifscPrefix}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
