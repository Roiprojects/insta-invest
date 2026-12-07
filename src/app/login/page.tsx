"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import {
  ArrowRight,
  AlertCircle,
  Mail,
  ShieldCheck,
  Sparkles,
  KeyRound,
  CheckCircle2,
  RefreshCw,
  Lock,
  Eye,
  EyeOff,
  TrendingUp,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  // Mode: "user_otp" or "admin_creds"
  const [authMode, setAuthMode] = useState<"user_otp" | "admin_creds">("user_otp");

  // User OTP state
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(0);
  const [demoOtpNotice, setDemoOtpNotice] = useState<string | null>(null);

  // Admin Credentials state
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Shared state
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Input refs for 6-digit OTP fields
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Timer effect for 60s countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  // Handle OTP digit change & auto-advance
  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d+$/.test(value)) return;
    const newDigits = [...otpDigits];
    newDigits[index] = value.slice(-1);
    setOtpDigits(newDigits);
    setError("");
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle backspace navigation
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Handle Paste
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pastedData)) {
      const digits = pastedData.split("");
      setOtpDigits(digits);
      inputRefs.current[5]?.focus();
    }
  };

  // Send OTP
  const handleSendOtp = async (targetEmail?: string) => {
    const toEmail = (targetEmail || email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
      setError("Please enter a valid email address (e.g. name@example.com).");
      return;
    }

    setError("");
    setLoading(true);
    setSuccessMsg("");

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: toEmail }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send verification code.");
      }

      setOtpSent(true);
      setResendTimer(60);
      setSuccessMsg(data.message || `Code sent to ${toEmail}`);
      if (data.demoOtpPreview) {
        setDemoOtpNotice(data.demoOtpPreview);
      }
      setTimeout(() => inputRefs.current[0]?.focus(), 150);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to dispatch code.");
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const fullOtp = otpDigits.join("");
    if (fullOtp.length !== 6) {
      setError("Please enter all 6 digits of your verification code.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp: fullOtp }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Verification failed.");
      }

      setSuccessMsg("Verification successful! Opening your account...");
      setTimeout(() => {
        router.push(data.redirectUrl || "/news");
        router.refresh();
      }, 400);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication error.");
    } finally {
      setLoading(false);
    }
  };

  // Admin Credentials Login
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanEmail = adminEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid administrator email address.");
      return;
    }
    if (adminPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: cleanEmail, password: adminPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      if (data.user.role === "SUPER_ADMIN") {
        router.push("/super-admin");
      } else {
        router.push("/admin");
      }
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F8FA]">
      {/* ── Left Panel (Upstox Royal Purple Hero, desktop only) ── */}
      <div
        className="hidden lg:flex lg:w-[46%] xl:w-[44%] flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(145deg, #2D114D 0%, #5A298A 55%, #7337AD 100%)" }}
      >
        {/* Subtle ambient glows */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-20 w-80 h-80 rounded-full bg-[#00E09E]/15 blur-3xl pointer-events-none" />

        {/* Top: Logo */}
        <div className="relative z-10">
          <Logo variant="light" href="/" size="lg" />
        </div>

        {/* Middle: Tagline + Glass Highlight */}
        <div className="relative z-10 space-y-8">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider text-white/95">
              <span className="w-2 h-2 rounded-full bg-[#00E09E]" />
              Simple · Transparent · Daily Compounding
            </span>
            <h2 className="text-4xl xl:text-[42px] font-bold leading-[1.15] tracking-tight text-white">
              Smart wealth growth, simplified for every day.
            </h2>
            <p className="text-sm text-white/75 max-w-md leading-relaxed">
              Track global market headlines, add funds via UPI in seconds, and compound your capital daily with full ledger visibility.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-md">
            <div className="p-4 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15">
              <p className="text-[11px] font-semibold text-white/70 uppercase tracking-wider">Daily Rate</p>
              <p className="text-2xl font-bold text-[#00E09E] mt-1 tabular-nums">0.15%</p>
              <p className="text-[11px] text-white/65 mt-0.5">Compounded nightly</p>
            </div>
            <div className="p-4 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15">
              <p className="text-[11px] font-semibold text-white/70 uppercase tracking-wider">Min. Start</p>
              <p className="text-2xl font-bold text-white mt-1 tabular-nums">₹1,000</p>
              <p className="text-[11px] text-white/65 mt-0.5">Fast UPI top-ups</p>
            </div>
          </div>

          <ul className="space-y-3">
            {[
              { icon: TrendingUp, text: "Automated nightly compounding at 23:59 IST" },
              { icon: Sparkles, text: "12-digit UTR & receipt-verified wallet credits" },
              { icon: ShieldCheck, text: "Direct Indian bank payouts & audit trail" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/12 shrink-0">
                  <Icon className="w-4 h-4 text-[#00E09E]" />
                </span>
                <span className="text-xs font-medium text-white/90">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom: trust badge */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-white/60">
          <ShieldCheck className="w-4 h-4 text-[#00E09E]" />
          End-to-end encrypted sessions · Immutable double-entry ledger
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-10 sm:px-10 bg-white">
        <div className="w-full max-w-[420px] space-y-6">
          {/* Mobile logo (hidden on desktop) */}
          <div className="flex justify-center lg:hidden">
            <Logo href="/" size="lg" />
          </div>

          {/* Heading */}
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
              {authMode === "user_otp" ? "Sign in to Insta Interest" : "Admin Portal"}
            </h1>
            <p className="text-sm text-[#6B7280]">
              {authMode === "user_otp"
                ? "Enter your email for an instant 6-digit OTP"
                : "Operations & governance · Authorized access only"}
            </p>
          </div>

          {/* Segmented Upstox Pill Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => { setAuthMode("user_otp"); setError(""); }}
              className={`py-2.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-2 cursor-pointer ${
                authMode === "user_otp"
                  ? "bg-[#5A298A] text-white shadow-xs"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              Investor Login
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode("admin_creds"); setError(""); }}
              className={`py-2.5 text-xs font-bold rounded-lg transition flex items-center justify-center gap-2 cursor-pointer ${
                authMode === "admin_creds"
                  ? "bg-[#5A298A] text-white shadow-xs"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              Admin Login
            </button>
          </div>

          {/* Card */}
          <div className="rounded-2xl p-6 sm:p-7 space-y-5 bg-white border border-[#E8EBF0] shadow-[0_8px_30px_rgb(16,24,40,0.06)]">
            {/* Error & Success Alerts */}
            {error && (
              <div
                className="rounded-xl p-3.5 text-xs flex items-start gap-2.5"
                style={{
                  background: "#FEF2F2",
                  border: "1px solid #FECACA",
                  color: "#DC2626",
                }}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {successMsg && (
              <div
                className="rounded-xl p-3.5 text-xs flex items-start gap-2.5"
                style={{
                  background: "#F0FDF4",
                  border: "1px solid #BBF7D0",
                  color: "#15803D",
                }}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* ── INVESTOR OTP FLOW ── */}
            {authMode === "user_otp" && (
              <div className="space-y-5">
                {!otpSent ? (
                  <form
                    onSubmit={(e) => { e.preventDefault(); handleSendOtp(); }}
                    className="space-y-4"
                  >
                    <div>
                      <label
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: "#101828" }}
                      >
                        Email Address
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email address"
                          className="w-full rounded-xl px-4 py-3 pl-11 text-sm transition focus:outline-none focus:ring-2"
                          style={{
                            border: "1.5px solid #E2E8F0",
                            color: "#101828",
                            background: "#FFFFFF",
                          }}
                          onFocus={(e) => {
                            e.currentTarget.style.borderColor = "#00875F";
                          }}
                          onBlur={(e) => {
                            e.currentTarget.style.borderColor = "#E2E8F0";
                          }}
                        />
                        <Mail
                          className="w-4 h-4 absolute left-4 top-3.5"
                          style={{ color: "#64748B" }}
                        />
                      </div>
                      <p className="mt-1.5 text-[11px]" style={{ color: "#64748B" }}>
                        New users are automatically registered on first sign-in.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || !email}
                      className="w-full py-3 rounded-xl bg-[#5A298A] hover:bg-[#491E73] text-white text-sm font-bold transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-xs"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Sending OTP...
                        </>
                      ) : (
                        <>
                          Send OTP
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  /* OTP Entry */
                  <form onSubmit={handleVerifyOtp} className="space-y-5">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label
                          className="text-xs font-semibold"
                          style={{ color: "#101828" }}
                        >
                          Enter Verification Code
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setOtpSent(false);
                            setOtpDigits(["", "", "", "", "", ""]);
                            setError("");
                          }}
                          className="text-[11px] font-semibold hover:underline"
                          style={{ color: "#00875F" }}
                        >
                          Change Email
                        </button>
                      </div>

                      <p className="text-[12px] mb-3" style={{ color: "#64748B" }}>
                        Sent to:{" "}
                        <span className="font-semibold" style={{ color: "#101828" }}>
                          {email}
                        </span>
                      </p>

                      {/* 6 OTP Boxes */}
                      <div className="flex justify-between gap-2">
                        {otpDigits.map((digit, idx) => (
                          <input
                            key={idx}
                            ref={(el) => { inputRefs.current[idx] = el; }}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOtpChange(idx, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(idx, e)}
                            onPaste={handlePaste}
                            className="w-12 h-14 text-center text-xl font-bold rounded-xl transition focus:outline-none tabular-nums"
                            style={{
                              border: digit ? "2px solid #00875F" : "1.5px solid #E2E8F0",
                              color: "#101828",
                              background: digit ? "#F0FDF4" : "#FFFFFF",
                            }}
                          />
                        ))}
                      </div>

                      {/* Verification code helper */}
                      {demoOtpNotice && (
                        <div
                          className="mt-3 flex items-center justify-between p-3 rounded-xl text-xs"
                          style={{
                            background: "#F0FDF8",
                            border: "1px solid rgba(0, 135, 95, 0.2)",
                          }}
                        >
                          <span style={{ color: "#004D38" }}>
                            Verification code:{" "}
                            <span className="font-mono font-bold tracking-widest text-sm" style={{ color: "#00875F" }}>
                              {demoOtpNotice}
                            </span>
                          </span>
                        </div>
                      )}

                      <div
                        className="mt-3 flex items-center justify-between text-xs"
                        style={{ color: "#64748B" }}
                      >
                        <span>Code valid for 5 minutes</span>
                        {resendTimer > 0 ? (
                          <span>Resend in {resendTimer}s</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSendOtp(email)}
                            disabled={loading}
                            className="font-semibold hover:underline"
                            style={{ color: "#00875F" }}
                          >
                            Resend OTP
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || otpDigits.join("").length !== 6}
                      className="w-full py-3 rounded-xl bg-[#5A298A] hover:bg-[#491E73] text-white text-sm font-bold transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-xs"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4" />
                          Verify &amp; Sign in
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* ── ADMIN CREDENTIALS FLOW ── */}
            {authMode === "admin_creds" && (
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label
                    className="block text-xs font-semibold mb-1.5"
                    style={{ color: "#101828" }}
                  >
                    Admin Email
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@instaintrest.com"
                      className="w-full rounded-xl px-4 py-3 pl-11 text-sm transition focus:outline-none"
                      style={{
                        border: "1.5px solid #E2E8F0",
                        color: "#101828",
                        background: "#FFFFFF",
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = "#F5C451"; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = "#E2E8F0"; }}
                    />
                    <Mail
                      className="w-4 h-4 absolute left-4 top-3.5"
                      style={{ color: "#64748B" }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    className="block text-xs font-semibold mb-1.5"
                    style={{ color: "#101828" }}
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full rounded-xl px-4 py-3 pl-11 pr-11 text-sm transition focus:outline-none"
                      style={{
                        border: "1.5px solid #E2E8F0",
                        color: "#101828",
                        background: "#FFFFFF",
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = "#F5C451"; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = "#E2E8F0"; }}
                    />
                    <Lock
                      className="w-4 h-4 absolute left-4 top-3.5"
                      style={{ color: "#64748B" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-4 top-3.5"
                      style={{ color: "#64748B" }}
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !adminEmail || !adminPassword}
                  className="w-full py-3 rounded-xl bg-[#5A298A] hover:bg-[#491E73] text-white text-sm font-bold transition flex items-center justify-center gap-2 mt-2 disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      Sign in as Admin
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Footer */}
          <div
            className="text-center text-xs flex items-center justify-center gap-2"
            style={{ color: "#64748B" }}
          >
            <ShieldCheck className="w-4 h-4" style={{ color: "#00875F" }} />
            End-to-end encrypted session with immutable ledger logs.
          </div>

          <div className="text-center">
            <Link
              href="/"
              className="text-xs hover:underline"
              style={{ color: "#64748B" }}
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
