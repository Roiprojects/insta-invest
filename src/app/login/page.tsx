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
    <div className="min-h-screen flex" style={{ background: "#F5F8F9" }}>
      {/* ── Left Panel (desktop only) ── */}
      <div
        className="hidden lg:flex lg:w-[45%] xl:w-[42%] flex-col justify-between p-10 relative overflow-hidden"
        style={{ background: "linear-gradient(160deg, #004D38 0%, #00875F 100%)" }}
      >
        {/* Decorative rings */}
        <div
          className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full border-2 opacity-10"
          style={{ borderColor: "#F5C451" }}
        />
        <div
          className="absolute -bottom-10 -left-10 w-52 h-52 rounded-full border opacity-10"
          style={{ borderColor: "#F5C451" }}
        />
        <div
          className="absolute top-1/3 -right-16 w-64 h-64 rounded-full border-2 opacity-10"
          style={{ borderColor: "rgba(255,255,255,0.4)" }}
        />
        <div
          className="absolute top-24 -right-8 w-36 h-36 rounded-full opacity-10"
          style={{ background: "rgba(255,255,255,0.15)" }}
        />

        {/* Top: Logo */}
        <div>
          <Logo variant="light" href="/" size="lg" />
        </div>

        {/* Middle: Tagline + bullets */}
        <div className="space-y-8">
          <div>
            <h2
              className="text-4xl xl:text-5xl font-bold leading-tight"
              style={{
                color: "#FFFFFF",
                fontFamily: "Georgia, 'Times New Roman', serif",
              }}
            >
              Grow your wealth with daily compounding
            </h2>
            <p className="mt-4 text-base" style={{ color: "rgba(255,255,255,0.72)" }}>
              Your money works for you — every single day.
            </p>
          </div>

          <ul className="space-y-4">
            {[
              { icon: TrendingUp, text: "Daily 0.15% compounding returns" },
              { icon: Sparkles, text: "Instant wallet top-up" },
              { icon: ShieldCheck, text: "Secure & transparent" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span
                  className="flex items-center justify-center w-9 h-9 rounded-full shrink-0"
                  style={{ background: "rgba(255,255,255,0.15)" }}
                >
                  <Icon className="w-4 h-4" style={{ color: "#F5C451" }} />
                </span>
                <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.90)" }}>
                  {text}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom: trust badge */}
        <div
          className="flex items-center gap-2 text-xs"
          style={{ color: "rgba(255,255,255,0.55)" }}
        >
          <ShieldCheck className="w-4 h-4" style={{ color: "#F5C451" }} />
          End-to-end encrypted · Immutable ledger
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div
        className="flex-1 flex flex-col items-center justify-center px-5 py-10 sm:px-10"
        style={{ background: "#FFFFFF" }}
      >
        <div className="w-full max-w-md space-y-7">
          {/* Mobile logo (hidden on desktop) */}
          <div className="flex justify-center lg:hidden">
            <Logo href="/" size="lg" />
          </div>

          {/* Heading */}
          <div className="text-center">
            <h1 className="text-3xl font-bold" style={{ color: "#101828" }}>
              {authMode === "user_otp" ? "Welcome back" : "Admin Portal"}
            </h1>
            <p className="mt-2 text-sm" style={{ color: "#64748B" }}>
              {authMode === "user_otp"
                ? "Sign in to your Insta Intrest account"
                : "Operations & governance · Authorized access only"}
            </p>
          </div>

          {/* Tabs */}
          <div
            className="grid grid-cols-2 p-1 rounded-xl"
            style={{ background: "#F5F8F9", border: "1px solid #E2E8F0" }}
          >
            <button
              type="button"
              onClick={() => { setAuthMode("user_otp"); setError(""); }}
              className="py-2.5 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-2"
              style={
                authMode === "user_otp"
                  ? { background: "#00875F", color: "#FFFFFF", boxShadow: "0 1px 4px rgba(0,135,95,0.25)" }
                  : { color: "#64748B" }
              }
            >
              <Mail className="w-3.5 h-3.5" />
              Investor Login
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode("admin_creds"); setError(""); }}
              className="py-2.5 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-2"
              style={
                authMode === "admin_creds"
                  ? { background: "#F5C451", color: "#101828", boxShadow: "0 1px 4px rgba(245,196,81,0.3)" }
                  : { color: "#64748B" }
              }
            >
              <KeyRound className="w-3.5 h-3.5" />
              Admin Login
            </button>
          </div>

          {/* Card */}
          <div
            className="rounded-2xl p-6 sm:p-8 space-y-5"
            style={{
              background: "#FFFFFF",
              border: "1px solid #E2E8F0",
              boxShadow: "0 1px 8px rgba(16,24,40,0.06)",
            }}
          >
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
                      className="w-full btn-emerald py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-60"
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
                      className="w-full btn-emerald py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-60"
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
                  className="w-full btn-emerald py-3 text-sm flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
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
