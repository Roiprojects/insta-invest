"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import UserAppShell from "@/components/layout/UserAppShell";
import { StatusBadge, KycBadge } from "@/components/ui";
import BankNameAutocomplete from "@/components/common/BankNameAutocomplete";
import {
  ShieldCheck,
  Building2,
  Download,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Plus,
  Bell,
  Lock,
  HelpCircle,
  ChevronDown,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Upload,
  X,
} from "lucide-react";

function compressKycImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxW = 1400;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.90));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

type SimpleTab = "overview" | "transactions" | "bank" | "support" | "settings";

function mapLegacyTab(raw: string | null): SimpleTab {
  if (!raw) return "overview";
  const t = raw.toLowerCase();
  if (["wallet", "transactions", "recharges", "withdrawals", "investments", "statement"].includes(t)) {
    return "transactions";
  }
  if (t === "bank") return "bank";
  if (["support", "faq"].includes(t)) return "support";
  if (["settings", "notifications", "security", "terms", "privacy", "risk", "about"].includes(t)) {
    return "settings";
  }
  return "overview";
}

function fmt(n: number) {
  return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const FAQS = [
  {
    q: "How do I add money to my wallet?",
    a: "Open Invest & Earn, switch to the Add Money tab, transfer via UPI, and submit your 12-digit UTR number.",
  },
  {
    q: "What is the minimum investment?",
    a: "You can start investing with ₹1,000 once funds are available in your wallet.",
  },
  {
    q: "How do withdrawals work?",
    a: "Link your bank account under the Bank Accounts tab, then request a withdrawal (₹500–₹1,00,000) from Invest & Earn.",
  },
  {
    q: "How long does recharge verification take?",
    a: "Recharges are verified by our operations desk and credited directly to your wallet balance.",
  },
];

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");

  const [tab, setTab] = useState<SimpleTab>(mapLegacyTab(rawTab));
  const [txnFilter, setTxnFilter] = useState<"all" | "recharges" | "withdrawals" | "investments">("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(true);
  const [data, setData] = useState<any>(null);

  // KYC Verification state
  const kycFileRef = useRef<HTMLInputElement | null>(null);
  const [kycDocType, setKycDocType] = useState<"PAN" | "AADHAAR" | "PASSPORT" | "DRIVING_LICENSE">("PAN");
  const [kycDocNumber, setKycDocNumber] = useState("");
  const [kycFullName, setKycFullName] = useState("");
  const [kycDocUrl, setKycDocUrl] = useState("");
  const [kycFileName, setKycFileName] = useState("");
  const [kycSubmitting, setKycSubmitting] = useState(false);

  // Add Bank state
  const [bankName, setBankName] = useState("");
  const [ifscHint, setIfscHint] = useState("HDFC0000060");
  const [accNum, setAccNum] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [bankSubmitting, setBankSubmitting] = useState(false);

  // Support Ticket state
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketSubmitting, setTicketSubmitting] = useState(false);

  // Shared inline feedback
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    setTab(mapLegacyTab(rawTab));
  }, [rawTab]);

  const loadHub = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/profile-hub", { cache: "no-store" });
      if (res.status === 401) {
        setLoggedIn(false);
        return;
      }
      if (res.ok) {
        setLoggedIn(true);
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHub();
    const onFocus = () => loadHub();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadHub]);

  const user = data?.user || { fullName: "Investor", email: "", uniqueId: "", kycStatus: "PENDING" };
  const wallet = data?.wallet || { balance: 0, totalEarnings: 0 };
  const latestKyc = (data?.kycDocs && data.kycDocs[0]) || null;
  const bankAccounts = data?.bankAccounts || [];
  const deposits = data?.deposits || [];
  const withdrawals = data?.withdrawals || [];
  const investments = data?.investments || [];
  const ledger = data?.ledger || [];
  const tickets = data?.tickets || [];
  const notifications = data?.notifications || [];

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => { });
    router.push("/login");
    router.refresh();
  };

  const handleKycPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFeedback(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setFeedback({ type: "error", text: "Please upload a PNG, JPG, or WEBP photo of your ID." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: "error", text: "ID document image must be under 5 MB." });
      return;
    }
    try {
      const compressed = await compressKycImage(file);
      setKycDocUrl(compressed);
      setKycFileName(file.name);
    } catch {
      setFeedback({ type: "error", text: "Could not process image. Try another file." });
    }
  };

  const handleSubmitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const cleanName = (kycFullName || user.fullName || "").trim();
    const cleanNum = kycDocNumber.trim().toUpperCase().replace(/\s+/g, "");

    if (cleanName.length < 3) {
      setFeedback({ type: "error", text: "Enter your full name as printed on your ID (min 3 chars)." });
      return;
    }
    if (kycDocType === "PAN" && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(cleanNum)) {
      setFeedback({ type: "error", text: "Invalid PAN number. Format: 5 letters + 4 digits + 1 letter (e.g. ABCDE1234F)." });
      return;
    }
    if (kycDocType === "AADHAAR" && !/^\d{12}$/.test(cleanNum)) {
      setFeedback({ type: "error", text: "Invalid Aadhaar number. Must be exactly 12 digits." });
      return;
    }
    if (kycDocType === "PASSPORT" && !/^[A-Z][0-9]{7}$/.test(cleanNum)) {
      setFeedback({ type: "error", text: "Invalid Passport number (1 letter + 7 digits, e.g. Z1234567)." });
      return;
    }
    if (kycDocType === "DRIVING_LICENSE" && !/^[A-Z0-9-]{10,20}$/.test(cleanNum)) {
      setFeedback({ type: "error", text: "Invalid Driving License number (10–20 characters)." });
      return;
    }
    if (!kycDocUrl) {
      setFeedback({ type: "error", text: "Please attach a clear photo of your ID document." });
      return;
    }

    setKycSubmitting(true);
    try {
      const res = await fetch("/api/user/profile-hub", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SUBMIT_KYC",
          documentType: kycDocType,
          documentNumber: cleanNum,
          fullName: cleanName,
          documentUrl: kycDocUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "KYC submission failed.");
      setFeedback({ type: "success", text: `${kycDocType} (${cleanNum}) submitted for KYC verification.` });
      setKycDocNumber("");
      setKycDocUrl("");
      setKycFileName("");
      if (kycFileRef.current) kycFileRef.current.value = "";
      loadHub();
    } catch (err: unknown) {
      setFeedback({ type: "error", text: err instanceof Error ? err.message : "Failed to submit KYC." });
    } finally {
      setKycSubmitting(false);
    }
  };

  const handleAddBank = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const cleanBank = bankName.trim();
    const cleanAcc = accNum.trim();
    const cleanIfsc = ifsc.trim().toUpperCase();

    if (cleanBank.length < 3) {
      setFeedback({ type: "error", text: "Enter a valid bank name (min 3 characters)." });
      return;
    }
    if (!/^\d{9,18}$/.test(cleanAcc)) {
      setFeedback({ type: "error", text: "Account number must be 9 to 18 digits." });
      return;
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
      setFeedback({ type: "error", text: "Enter a valid IFSC code (e.g. HDFC0000060)." });
      return;
    }

    setBankSubmitting(true);
    try {
      const res = await fetch("/api/user/profile-hub", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ADD_BANK",
          bankName: cleanBank,
          accountNumber: cleanAcc,
          ifscCode: cleanIfsc,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not link bank account.");
      setFeedback({ type: "success", text: `${cleanBank} account linked successfully.` });
      setBankName("");
      setAccNum("");
      setIfsc("");
      loadHub();
    } catch (err: unknown) {
      setFeedback({ type: "error", text: err instanceof Error ? err.message : "Failed to link bank." });
    } finally {
      setBankSubmitting(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const subj = ticketSubject.trim();
    const msg = ticketMessage.trim();
    if (subj.length < 5) {
      setFeedback({ type: "error", text: "Subject must be at least 5 characters." });
      return;
    }
    if (msg.length < 15) {
      setFeedback({ type: "error", text: "Please describe your issue (min 15 characters)." });
      return;
    }

    setTicketSubmitting(true);
    try {
      const res = await fetch("/api/user/profile-hub", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CREATE_TICKET",
          subject: subj,
          message: msg,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not create ticket.");
      setFeedback({ type: "success", text: "Support ticket submitted. Our team will respond shortly." });
      setTicketSubject("");
      setTicketMessage("");
      loadHub();
    } catch (err: unknown) {
      setFeedback({ type: "error", text: err instanceof Error ? err.message : "Failed to submit ticket." });
    } finally {
      setTicketSubmitting(false);
    }
  };

  const handleDownloadCsv = () => {
    const rows = [
      ["Date", "Type", "Amount", "Status", "Reference"],
      ...deposits.map((d: any) => [d.createdAt, "Recharge", d.amount, d.status, d.utrNumber || d.id]),
      ...withdrawals.map((w: any) => [w.createdAt, "Withdrawal", w.amount, w.status, w.payoutDetails || w.id]),
      ...ledger.map((l: any) => [l.createdAt, l.type, l.amount, "COMPLETED", l.remarks || l.id]),
    ];
    const csv = rows.map((r: any[]) => r.map((v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `instaintrest-statement-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const combinedTxns = (() => {
    if (txnFilter === "recharges") {
      return deposits.map((d: any) => ({
        id: d.id,
        title: "Wallet Recharge",
        sub: d.utrNumber || d.id,
        amount: Number(d.amount),
        positive: true,
        status: d.status,
        date: d.createdAt,
      }));
    }
    if (txnFilter === "withdrawals") {
      return withdrawals.map((w: any) => ({
        id: w.id,
        title: "Bank Withdrawal",
        sub: w.payoutDetails || w.id,
        amount: Number(w.amount),
        positive: false,
        status: w.status,
        date: w.createdAt,
      }));
    }
    if (txnFilter === "investments") {
      return investments.map((i: any) => ({
        id: i.id,
        title: `Daily Plan (${i.dailyRate}%/day)`,
        sub: `Returns +${fmt(Number(i.accruedEarnings || 0))}`,
        amount: Number(i.principalAmount),
        positive: true,
        status: i.status,
        date: i.createdAt || i.startDate,
      }));
    }
    return [
      ...deposits.map((d: any) => ({
        id: `d-${d.id}`,
        title: "Wallet Recharge",
        sub: d.utrNumber || d.id,
        amount: Number(d.amount),
        positive: true,
        status: d.status,
        date: d.createdAt,
      })),
      ...withdrawals.map((w: any) => ({
        id: `w-${w.id}`,
        title: "Bank Withdrawal",
        sub: w.payoutDetails || w.id,
        amount: Number(w.amount),
        positive: false,
        status: w.status,
        date: w.createdAt,
      })),
      ...ledger.map((l: any) => ({
        id: `l-${l.id}`,
        title: (l.type || "Transaction").replace(/_/g, " "),
        sub: l.remarks || l.id,
        amount: Number(l.amount),
        positive: String(l.type || "").includes("CREDIT") || String(l.type || "").includes("DEPOSIT"),
        status: "COMPLETED",
        date: l.createdAt,
      })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  })();

  return (
    <UserAppShell>
      <div className="max-w-[980px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {!loggedIn ? (
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-10 text-center space-y-4">
            <h1 className="text-xl font-bold text-[#111827]">Sign in to view your account</h1>
            <p className="text-sm text-[#6B7280]">
              Access your wallet history, linked bank accounts, KYC status, and support tickets.
            </p>
            <Link
              href="/login"
              className="inline-flex px-6 py-2.5 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-sm font-bold transition"
            >
              Sign In
            </Link>
          </div>
        ) : (
          <>
            {/* ── Elevated Upstox Profile Summary Banner ── */}
            <div className="bg-white rounded-2xl border border-[#E8EBF0] shadow-[0_4px_20px_rgba(16,24,40,0.04)] overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-[#3A1660] via-[#5A298A] to-[#00B386]" />
              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#5A298A] to-[#7337AD] text-white text-lg font-bold flex items-center justify-center shrink-0 shadow-xs">
                    {(user.fullName?.[0] || "I").toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="text-lg font-bold text-[#111827]">{user.fullName}</h1>
                      <KycBadge status={user.kycStatus || "PENDING"} />
                    </div>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      {user.email} {user.uniqueId ? `· ${user.uniqueId}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:text-right">
                  <div className="px-3.5 py-2 rounded-xl bg-[#F4EFFA]/70 border border-[#E6DCF2]">
                    <p className="text-[10px] text-[#5A298A] font-bold uppercase tracking-wider">Wallet Balance</p>
                    <p className="text-base font-bold text-[#111827] tabular-nums">
                      {fmt(Number(wallet.balance || 0))}
                    </p>
                  </div>
                  <Link
                    href="/invest?action=add"
                    className="px-3.5 py-2.5 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold transition"
                  >
                    + Add Money
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] hover:bg-red-50 hover:border-red-200 hover:text-red-600 text-xs font-semibold text-[#4B5563] flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>

            {feedback && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${feedback.type === "success"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-red-50 text-red-700 border-red-200"
                  }`}
              >
                {feedback.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* ── 5 Clean Groww-style Horizontal Tabs ── */}
            <div className="flex items-center gap-6 border-b border-[#E5E7EB] overflow-x-auto">
              {(
                [
                  { id: "overview", label: "Overview & KYC" },
                  { id: "transactions", label: "Transactions" },
                  { id: "bank", label: "Bank Accounts" },
                  { id: "support", label: "Help & FAQs" },
                  { id: "settings", label: "Settings" },
                ] as const
              ).map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setTab(item.id);
                      setFeedback(null);
                    }}
                    className={`relative pb-3 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${active ? "text-[#5A298A]" : "text-[#6B7280] hover:text-[#111827]"
                      }`}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute bottom-0 inset-x-0 h-[3px] rounded-t-full bg-[#5A298A]" />
                    )}
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="bg-white rounded-2xl border border-[#E5E7EB] py-14 text-center text-xs text-[#6B7280]">
                Loading account details...
              </div>
            ) : (
              <>
                {/* ── TAB 1: OVERVIEW & KYC ── */}
                {tab === "overview" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
                      <h2 className="text-sm font-bold text-[#111827]">Account Details</h2>
                      <div className="divide-y divide-[#F3F4F6] text-xs">
                        <div className="py-3 flex justify-between">
                          <span className="text-[#6B7280]">Full Name</span>
                          <span className="font-semibold text-[#111827]">{user.fullName}</span>
                        </div>
                        <div className="py-3 flex justify-between">
                          <span className="text-[#6B7280]">Email Address</span>
                          <span className="font-semibold text-[#111827]">{user.email}</span>
                        </div>
                        <div className="py-3 flex justify-between">
                          <span className="text-[#6B7280]">Account ID</span>
                          <span className="font-mono font-semibold text-[#111827]">{user.uniqueId || "—"}</span>
                        </div>
                        <div className="py-3 flex justify-between">
                          <span className="text-[#6B7280]">Phone</span>
                          <span className="font-semibold text-[#111827]">{user.phone || "Not linked"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <h2 className="text-sm font-bold text-[#111827] flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-[#00875F]" />
                            KYC Verification
                          </h2>
                          <KycBadge status={user.kycStatus || "PENDING"} />
                        </div>
                        <p className="text-xs text-[#6B7280] leading-relaxed">
                          {user.kycStatus === "APPROVED"
                            ? "Your identity is verified. Full investment and withdrawal limits are enabled."
                            : user.kycStatus === "UNDER_REVIEW"
                            ? "Your KYC document is currently under compliance review."
                            : "Enter your government ID details and upload a clear photo to verify your account."}
                        </p>
                      </div>

                      {latestKyc && (user.kycStatus === "APPROVED" || user.kycStatus === "UNDER_REVIEW") ? (
                        <div className="p-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] space-y-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-[#6B7280]">Document Type</span>
                            <span className="font-bold text-[#111827]">{latestKyc.documentType}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#6B7280]">Document Number</span>
                            <span className="font-mono font-bold text-[#111827]">{latestKyc.documentNumber}</span>
                          </div>
                          {latestKyc.documentUrl && (
                            <div className="pt-2 flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={latestKyc.documentUrl}
                                alt="Submitted KYC document"
                                className="w-14 h-14 rounded-lg object-cover border border-[#E5E7EB] bg-white"
                              />
                              <span className="text-[11px] text-[#00875F] font-semibold">
                                Document photo attached ✓
                              </span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <form onSubmit={handleSubmitKyc} className="space-y-3.5 pt-1">
                          <div>
                            <label className="block text-xs font-semibold text-[#374151] mb-1">
                              Full Name (as on ID)
                            </label>
                            <input
                              type="text"
                              value={kycFullName}
                              onChange={(e) => setKycFullName(e.target.value)}
                              placeholder={user.fullName && user.fullName !== "Investor" ? user.fullName : "Enter your full legal name"}
                              className="w-full h-10 px-3 rounded-xl border border-[#D1D5DB] focus:border-[#5A298A] focus:outline-none text-sm"
                              required
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#374151] mb-1">
                              Document Type
                            </label>
                            <select
                              value={kycDocType}
                              onChange={(e) => {
                                setKycDocType(e.target.value as any);
                                setKycDocNumber("");
                              }}
                              className="w-full h-10 px-3 rounded-xl border border-[#D1D5DB] focus:border-[#5A298A] focus:outline-none text-xs font-semibold text-[#111827] bg-white"
                            >
                              <option value="PAN">PAN Card (10 Characters)</option>
                              <option value="AADHAAR">Aadhaar Card (12 Digits)</option>
                              <option value="PASSPORT">Indian Passport (8 Characters)</option>
                              <option value="DRIVING_LICENSE">Driving License</option>
                            </select>
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label className="text-xs font-semibold text-[#374151]">
                                Document Number
                              </label>
                              <span className="text-[11px] text-[#6B7280]">
                                {kycDocType === "PAN"
                                  ? "e.g. ABCDE1234F"
                                  : kycDocType === "AADHAAR"
                                  ? `${kycDocNumber.length}/12 digits`
                                  : kycDocType === "PASSPORT"
                                  ? "e.g. Z1234567"
                                  : "10–20 chars"}
                              </span>
                            </div>
                            <input
                              type="text"
                              inputMode={kycDocType === "AADHAAR" ? "numeric" : "text"}
                              maxLength={kycDocType === "PAN" ? 10 : kycDocType === "AADHAAR" ? 12 : kycDocType === "PASSPORT" ? 8 : 20}
                              value={kycDocNumber}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (kycDocType === "AADHAAR") {
                                  setKycDocNumber(val.replace(/\D/g, "").slice(0, 12));
                                } else {
                                  setKycDocNumber(val.toUpperCase().replace(/[^A-Z0-9-]/g, ""));
                                }
                              }}
                              placeholder={
                                kycDocType === "PAN"
                                  ? "Enter 10-character PAN (ABCDE1234F)"
                                  : kycDocType === "AADHAAR"
                                  ? "Enter 12-digit Aadhaar number"
                                  : kycDocType === "PASSPORT"
                                  ? "Enter Passport number (Z1234567)"
                                  : "Enter Driving License number"
                              }
                              className="w-full h-10 px-3 rounded-xl border border-[#D1D5DB] focus:border-[#5A298A] focus:outline-none text-sm font-mono uppercase"
                              required
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#374151] mb-1">
                              Upload ID Photo <span className="text-red-500">*</span>
                            </label>
                            <input
                              ref={kycFileRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              onChange={handleKycPhotoChange}
                              className="hidden"
                            />
                            {kycDocUrl ? (
                              <div className="p-2.5 rounded-xl border border-[#00875F]/30 bg-[#ECFDF5]/40 flex items-center gap-3">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={kycDocUrl}
                                  alt="ID preview"
                                  className="w-12 h-12 rounded-lg object-cover border border-[#E5E7EB] bg-white shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-bold text-[#111827] truncate">
                                    {kycFileName || "ID photo attached"}
                                  </p>
                                  <p className="text-[11px] text-[#00875F] font-semibold">Ready ✓</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setKycDocUrl("");
                                    setKycFileName("");
                                    if (kycFileRef.current) kycFileRef.current.value = "";
                                  }}
                                  className="p-1.5 rounded-lg text-[#6B7280] hover:text-red-600 cursor-pointer"
                                  aria-label="Remove ID photo"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => kycFileRef.current?.click()}
                                className="w-full py-3.5 px-4 rounded-xl border border-dashed border-[#C4B5FD] bg-[#F9FAFB] hover:bg-[#F4EFFA]/60 hover:border-[#5A298A] transition flex items-center justify-center gap-2 text-xs font-semibold text-[#5A298A] cursor-pointer"
                              >
                                <Upload className="w-4 h-4" />
                                Attach {kycDocType} Photo (PNG/JPG, max 5 MB)
                              </button>
                            )}
                          </div>

                          <button
                            type="submit"
                            disabled={kycSubmitting}
                            className="w-full py-2.5 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                          >
                            {kycSubmitting ? "Submitting KYC..." : "Submit KYC for Verification"}
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                )}

                {/* ── TAB 2: TRANSACTIONS ── */}
                {tab === "transactions" && (
                  <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden">
                    <div className="p-5 border-b border-[#F3F4F6] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        {(
                          [
                            { id: "all", label: "All" },
                            { id: "recharges", label: "Recharges" },
                            { id: "withdrawals", label: "Withdrawals" },
                            { id: "investments", label: "Investments" },
                          ] as const
                        ).map((f) => (
                          <button
                            key={f.id}
                            onClick={() => setTxnFilter(f.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${txnFilter === f.id
                              ? "bg-[#F4EFFA] text-[#5A298A]"
                              : "bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]"
                              }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={handleDownloadCsv}
                        className="px-3.5 py-1.5 rounded-lg border border-[#E5E7EB] hover:border-[#00875F] text-xs font-semibold text-[#374151] flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download CSV
                      </button>
                    </div>

                    <div className="p-5">
                      {combinedTxns.length === 0 ? (
                        <div className="py-12 text-center space-y-1">
                          <Receipt className="w-7 h-7 text-[#9CA3AF] mx-auto" />
                          <p className="text-sm font-semibold text-[#111827]">No transactions yet</p>
                          <p className="text-xs text-[#6B7280]">
                            Your wallet activity will appear here once you add funds or invest.
                          </p>
                        </div>
                      ) : (
                        <div className="divide-y divide-[#F3F4F6]">
                          {combinedTxns.map((item: any) => (
                            <div
                              key={item.id}
                              className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${item.positive
                                    ? "bg-[#ECFDF5] text-[#00875F]"
                                    : "bg-red-50 text-red-600"
                                    }`}
                                >
                                  {item.positive ? (
                                    <ArrowDownLeft className="w-4 h-4" />
                                  ) : (
                                    <ArrowUpRight className="w-4 h-4" />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#111827] truncate">
                                    {item.title}
                                  </p>
                                  <p className="text-xs text-[#6B7280] truncate">
                                    {item.sub} ·{" "}
                                    {item.date
                                      ? new Date(item.date).toLocaleDateString("en-IN", {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                      })
                                      : ""}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span
                                  className={`text-sm font-bold tabular-nums ${item.positive ? "text-[#00875F]" : "text-[#111827]"
                                    }`}
                                >
                                  {item.positive ? "+" : "-"}
                                  {fmt(item.amount)}
                                </span>
                                <StatusBadge status={item.status || "COMPLETED"} />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── TAB 3: BANK ACCOUNTS ── */}
                {tab === "bank" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
                      <h2 className="text-sm font-bold text-[#111827]">Linked Bank Accounts</h2>
                      {bankAccounts.length === 0 ? (
                        <div className="py-8 text-center space-y-1">
                          <Building2 className="w-7 h-7 text-[#9CA3AF] mx-auto" />
                          <p className="text-xs font-semibold text-[#111827]">No bank account linked</p>
                          <p className="text-xs text-[#6B7280]">
                            Add a bank account to withdraw funds directly to your bank.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {bankAccounts.map((b: any) => (
                            <div
                              key={b.id}
                              className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] flex items-center justify-between"
                            >
                              <div>
                                <p className="text-sm font-bold text-[#111827]">{b.bankName}</p>
                                <p className="text-xs font-mono text-[#6B7280] mt-0.5">
                                  •••• {String(b.accountNumber).slice(-4)} · {b.ifscCode}
                                </p>
                              </div>
                              <StatusBadge status="APPROVED" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <form
                      onSubmit={handleAddBank}
                      className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4"
                    >
                      <h2 className="text-sm font-bold text-[#111827] flex items-center gap-1.5">
                        <Plus className="w-4 h-4 text-[#00875F]" />
                        Link New Bank Account
                      </h2>

                      <div>
                        <label className="block text-xs font-semibold text-[#374151] mb-1">
                          Bank Name
                        </label>
                        <BankNameAutocomplete
                          value={bankName}
                          onChange={(name, bank) => {
                            setBankName(name);
                            if (bank) {
                              setIfscHint(`${bank.ifscPrefix}0001234`);
                              if (!ifsc.trim()) {
                                setIfsc(`${bank.ifscPrefix}0`);
                              }
                            }
                          }}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#374151] mb-1">
                          Account Number (9–18 digits)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={accNum}
                          onChange={(e) => setAccNum(e.target.value.replace(/\D/g, ""))}
                          placeholder="Enter account number"
                          className="w-full h-10 px-3 rounded-xl border border-[#D1D5DB] focus:border-[#5A298A] focus:outline-none text-sm font-mono"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#374151] mb-1">
                          IFSC Code
                        </label>
                        <input
                          type="text"
                          value={ifsc}
                          onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                          placeholder={`e.g. ${ifscHint}`}
                          maxLength={11}
                          className="w-full h-10 px-3 rounded-xl border border-[#D1D5DB] focus:border-[#5A298A] focus:outline-none text-sm font-mono uppercase"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={bankSubmitting}
                        className="w-full h-10 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                      >
                        {bankSubmitting ? "Linking..." : "Link Bank Account"}
                      </button>
                    </form>
                  </div>
                )}

                {/* ── TAB 4: HELP & FAQS ── */}
                {tab === "support" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-3">
                      <h2 className="text-sm font-bold text-[#111827] flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-[#00875F]" />
                        Frequently Asked Questions
                      </h2>
                      <div className="divide-y divide-[#F3F4F6]">
                        {FAQS.map((item, idx) => (
                          <div key={item.q} className="py-3">
                            <button
                              type="button"
                              onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                              className="w-full flex items-center justify-between text-left text-xs font-semibold text-[#111827] cursor-pointer"
                            >
                              <span>{item.q}</span>
                              <ChevronDown
                                className={`w-4 h-4 text-[#6B7280] shrink-0 transition-transform ${openFaq === idx ? "rotate-180" : ""
                                  }`}
                              />
                            </button>
                            {openFaq === idx && (
                              <p className="text-xs text-[#6B7280] mt-2 leading-relaxed">
                                {item.a}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-5">
                      <form
                        onSubmit={handleCreateTicket}
                        className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4"
                      >
                        <h2 className="text-sm font-bold text-[#111827]">Raise a Support Ticket</h2>
                        <div>
                          <label className="block text-xs font-semibold text-[#374151] mb-1">
                            Subject
                          </label>
                          <input
                            type="text"
                            value={ticketSubject}
                            onChange={(e) => setTicketSubject(e.target.value)}
                            placeholder="Brief summary (min 5 chars)"
                            className="w-full h-10 px-3 rounded-xl border border-[#D1D5DB] focus:border-[#00875F] focus:outline-none text-sm"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#374151] mb-1">
                            Message
                          </label>
                          <textarea
                            rows={3}
                            value={ticketMessage}
                            onChange={(e) => setTicketMessage(e.target.value)}
                            placeholder="Describe your question or issue (min 15 chars)..."
                            className="w-full p-3 rounded-xl border border-[#D1D5DB] focus:border-[#00875F] focus:outline-none text-sm resize-none"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={ticketSubmitting}
                          className="w-full h-10 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                        >
                          {ticketSubmitting ? "Submitting..." : "Submit Ticket"}
                        </button>
                      </form>

                      {tickets.length > 0 && (
                        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-3">
                          <h3 className="text-xs font-bold text-[#111827]">Your Tickets</h3>
                          <div className="divide-y divide-[#F3F4F6]">
                            {tickets.map((t: any) => (
                              <div key={t.id} className="py-2.5 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-[#111827] truncate">
                                    {t.subject}
                                  </p>
                                  <p className="text-[11px] text-[#6B7280]">{t.id}</p>
                                </div>
                                <StatusBadge status={t.status} />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── TAB 5: SETTINGS & LEGAL ── */}
                {tab === "settings" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-3">
                      <h2 className="text-sm font-bold text-[#111827] flex items-center gap-2">
                        <Bell className="w-4 h-4 text-[#00875F]" />
                        Notifications ({notifications.length})
                      </h2>
                      {notifications.length === 0 ? (
                        <p className="text-xs text-[#6B7280] py-4">No notifications right now.</p>
                      ) : (
                        <div className="divide-y divide-[#F3F4F6]">
                          {notifications.slice(0, 8).map((n: any) => (
                            <div key={n.id} className="py-3">
                              <p className="text-xs font-bold text-[#111827]">{n.title}</p>
                              <p className="text-xs text-[#6B7280] mt-0.5">{n.message}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
                      <h2 className="text-sm font-bold text-[#111827] flex items-center gap-2">
                        <Lock className="w-4 h-4 text-[#00875F]" />
                        Security &amp; Legal
                      </h2>
                      <p className="text-xs text-[#6B7280] leading-relaxed">
                        Your account is protected with OTP sign-in and encrypted session tokens.
                        All wallet transactions are recorded in an immutable ledger.
                      </p>
                      <div className="pt-2 border-t border-[#F3F4F6] text-xs text-[#6B7280] space-y-1.5">
                        <p>
                          By using Insta Intrest, you agree to our{" "}
                          <Link href="/terms" className="text-[#00875F] font-semibold hover:underline">
                            Terms of Service
                          </Link>
                          ,{" "}
                          <Link href="/privacy" className="text-[#00875F] font-semibold hover:underline">
                            Privacy Policy
                          </Link>
                          , and{" "}
                          <Link
                            href="/risk-disclosures"
                            className="text-[#00875F] font-semibold hover:underline"
                          >
                            Risk Disclosures
                          </Link>
                          .
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </UserAppShell>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <UserAppShell>
          <div className="max-w-[980px] mx-auto px-6 py-12 text-sm text-[#6B7280]">
            Loading Account...
          </div>
        </UserAppShell>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
