/**
 * ui.tsx — Insta Intrest shared UI primitives
 * Import from "@/components/ui"
 *
 * All components use the CSS classes defined in globals.css.
 * Never repeat inline colour/style strings — use these instead.
 */

import React from "react";

/* ================================================================
   STATUS BADGE
   Usage: <StatusBadge status="APPROVED" />
   ================================================================ */

type StatusValue =
  | "APPROVED" | "VERIFIED" | "SUCCESS" | "CREDITED" | "COMPLETED" | "PAID"
  | "PENDING" | "UNDER_REVIEW" | "REVIEW"
  | "REJECTED" | "FAILED" | "ERROR"
  | "ACTIVE" | "PROCESSING"
  | "KYC_PENDING"
  | "OPEN" | "CLOSED"
  | string;

const STATUS_CLASS: Record<string, string> = {
  APPROVED:     "badge badge-approved",
  VERIFIED:     "badge badge-approved",
  SUCCESS:      "badge badge-approved",
  CREDITED:     "badge badge-approved",
  COMPLETED:    "badge badge-approved",
  PAID:         "badge badge-approved",
  PENDING:      "badge badge-pending",
  UNDER_REVIEW: "badge badge-review",
  REVIEW:       "badge badge-review",
  REJECTED:     "badge badge-rejected",
  FAILED:       "badge badge-rejected",
  ERROR:        "badge badge-error",
  ACTIVE:       "badge badge-active",
  PROCESSING:   "badge badge-processing",
  KYC_PENDING:  "badge badge-kyc-pending",
  OPEN:         "badge badge-processing",
  CLOSED:       "badge badge-neutral",
};

const STATUS_LABEL: Record<string, string> = {
  UNDER_REVIEW: "Under Review",
  KYC_PENDING:  "KYC Pending",
};

export function StatusBadge({
  status,
  className = "",
}: {
  status: StatusValue;
  className?: string;
}) {
  const upper = (status || "").toUpperCase().replace(/ /g, "_");
  const cls   = STATUS_CLASS[upper] ?? "badge badge-neutral";
  const label = STATUS_LABEL[upper] ?? status.replace(/_/g, " ");
  return (
    <span className={`${cls} ${className}`}>
      {label}
    </span>
  );
}

/* ================================================================
   TRANSACTION TYPE CHIP
   Usage: <TxnTypeChip type="CREDIT_DEPOSIT" />
   ================================================================ */

type TxnType =
  | "CREDIT_DEPOSIT" | "UPI" | "BANK"
  | "INVESTMENT_TRANSFER"
  | "INTEREST_CREDIT"
  | "WITHDRAWAL_DEBIT"
  | "WALLET_ADJUSTMENT"
  | string;

const TXN_CFG: Record<string, { label: string }> = {
  CREDIT_DEPOSIT:      { label: "Wallet Recharge"      },
  UPI:                 { label: "UPI Recharge"         },
  BANK:                { label: "Bank Transfer"        },
  INVESTMENT_TRANSFER: { label: "Investment Transfer"  },
  INTEREST_CREDIT:     { label: "Daily Interest Credit"},
  WITHDRAWAL_DEBIT:    { label: "Wallet Withdrawal"    },
  WALLET_ADJUSTMENT:   { label: "Wallet Adjustment"    },
};

export function TxnTypeChip({
  type,
  className = "",
}: {
  type: TxnType;
  className?: string;
}) {
  const upper = (type || "").toUpperCase().replace(/ /g, "_");
  const cfg   = TXN_CFG[upper];
  const label = cfg ? cfg.label : (type || "Transaction").replace(/_/g, " ");
  return (
    <span className={`text-[13px] font-bold text-[#101828] tracking-tight ${className}`}>
      {label}
    </span>
  );
}

/* ================================================================
   NEWS / ARTICLE CATEGORY TAG
   Usage: <CategoryTag label="WORLD ECONOMY" />
   ================================================================ */

const CATEGORY_CLASS: Record<string, string> = {
  "WORLD ECONOMY": "tag tag-world-economy",
  "WORLD_ECONOMY": "tag tag-world-economy",
  "INTERNATIONAL": "tag tag-international",
  "TECHNOLOGY":    "tag tag-technology",
  "MARKETS":       "tag tag-markets",
  "FINANCE":       "tag tag-finance",
  "INVESTING":     "tag tag-investing",
};

export function CategoryTag({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  const upper = (label || "").toUpperCase().trim();
  const cls   = CATEGORY_CLASS[upper] ?? "tag tag-default";
  return <span className={`${cls} ${className}`}>{label}</span>;
}

/* ================================================================
   KYC BADGE  — compact verified / pending
   ================================================================ */

export function KycBadge({ status }: { status: string }) {
  if (status === "APPROVED") {
    return (
      <span className="badge badge-approved inline-flex items-center gap-1">
        <svg className="w-2.5 h-2.5" viewBox="0 0 12 12" fill="none" aria-hidden>
          <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        KYC Verified
      </span>
    );
  }
  return <span className="badge badge-kyc-pending">KYC Pending</span>;
}

/* ================================================================
   STAT CARD
   Usage: <StatCard label="Available Wallet" value="₹5,000.00" icon={<Wallet />} />
   ================================================================ */

export function StatCard({
  label,
  value,
  sub,
  icon,
  positive,
  negative,
  className = "",
}: {
  label: string;
  value: string;
  sub?: string;
  icon?: React.ReactNode;
  positive?: boolean;
  negative?: boolean;
  className?: string;
}) {
  return (
    <div className={`stat-card ${className}`}>
      {icon && (
        <div className="w-8 h-8 rounded-lg bg-[#F0FDF8] flex items-center justify-center mb-2 text-[#00875F]">
          {icon}
        </div>
      )}
      <p className="stat-card-label">{label}</p>
      <p
        className={[
          "stat-card-value mt-0.5",
          positive  ? "amount-positive" :
          negative  ? "amount-negative" : "",
        ].join(" ")}
      >
        {value}
      </p>
      {sub && <p className="text-[11px] text-[#94A3B8] mt-0.5">{sub}</p>}
    </div>
  );
}

/* ================================================================
   INPUT FIELD wrapper
   ================================================================ */

export function InputField({
  label,
  hint,
  prefix,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  prefix?: string;
}) {
  return (
    <div className={className}>
      {label && <label className="form-label">{label}</label>}
      <div className={prefix ? "input-prefix-group" : undefined}>
        {prefix && <span className="input-prefix">{prefix}</span>}
        <input
          className={`input-field ${prefix ? "input-with-prefix" : ""}`}
          {...props}
        />
      </div>
      {hint && <p className="form-hint">{hint}</p>}
    </div>
  );
}

/* ================================================================
   AMOUNT display
   ================================================================ */

export function Amount({
  value,
  positive,
  negative,
  className = "",
}: {
  value: string;
  positive?: boolean;
  negative?: boolean;
  className?: string;
}) {
  const cls = positive
    ? "amount-positive"
    : negative
    ? "amount-negative"
    : "amount-neutral";
  return (
    <span className={`tabular-nums ${cls} ${className}`}>
      {positive ? "+" : negative ? "−" : ""}
      {value}
    </span>
  );
}

/* ================================================================
   SECTION HEADING (serif display)
   ================================================================ */

export function DisplayHeading({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h1 className={`font-display text-[#101828] ${className}`}>{children}</h1>
  );
}

/* ================================================================
   DEMO NOTICE banner
   ================================================================ */

export function DemoBanner({ text: _text }: { text?: string } = {}) {
  return null;
}
