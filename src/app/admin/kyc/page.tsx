"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  AlertCircle,
  FileCheck2,
  Eye,
  X,
} from "lucide-react";

interface KycUser {
  id: string;
  uniqueId: string;
  fullName: string;
  email: string;
  role: string;
  kycStatus: string;
  createdAt: string;
}

interface KycDoc {
  id: string;
  userId: string;
  documentType?: string;
  documentNumber?: string;
  documentUrl?: string;
  fullName?: string;
  status: string;
  createdAt: string;
}

export default function AdminKycPage() {
  const [users, setUsers] = useState<KycUser[]>([]);
  const [docs, setDocs] = useState<KycDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [inspectDoc, setInspectDoc] = useState<{ user: KycUser; doc: KycDoc } | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setUsers((json.users || []).filter((u: KycUser) => u.role === "USER"));
        setDocs(json.kycDocuments || []);
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to load KYC queue." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const onFocus = () => loadData();
    window.addEventListener("focus", onFocus);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") loadData();
    }, 20000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(timer);
    };
  }, []);

  const pendingUsers = users.filter((u) => u.kycStatus !== "APPROVED");

  const handleApprove = async (user: KycUser) => {
    setActionLoading(user.id);
    setFeedback(null);
    const matchingDoc = docs.find((d) => d.userId === user.id);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "APPROVE_KYC",
          userId: user.id,
          kycDocId: matchingDoc?.id,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Approval failed.");
      setFeedback({ type: "success", text: `KYC approved for ${user.fullName}.` });
      setInspectDoc(null);
      loadData();
    } catch (err: unknown) {
      setFeedback({ type: "error", text: err instanceof Error ? err.message : "Approval failed." });
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (user: KycUser) => {
    const cleanReason = rejectReason.trim();
    if (cleanReason.length < 5) {
      setFeedback({ type: "error", text: "Please enter a clear rejection reason (minimum 5 characters)." });
      return;
    }
    setActionLoading(user.id);
    setFeedback(null);
    const matchingDoc = docs.find((d) => d.userId === user.id);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REJECT_KYC",
          userId: user.id,
          kycDocId: matchingDoc?.id,
          reason: cleanReason,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Rejection failed.");
      setFeedback({ type: "success", text: `KYC rejected for ${user.fullName}.` });
      setRejectTarget(null);
      setRejectReason("");
      setInspectDoc(null);
      loadData();
    } catch (err: unknown) {
      setFeedback({ type: "error", text: err instanceof Error ? err.message : "Rejection failed." });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#5A298A] tracking-wider uppercase">
            COMPLIANCE QUEUE
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight mt-0.5">
            KYC Verification Reviews
          </h1>
          <p className="text-xs text-[#6B7280] mt-1">
            {pendingUsers.length} pending verification · {users.length - pendingUsers.length} verified investors.
          </p>
        </div>

        <button
          onClick={loadData}
          className="h-9 px-3.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#5A298A]/40 text-xs font-semibold text-[#4B5563] hover:text-[#5A298A] flex items-center gap-2 self-start sm:self-auto cursor-pointer transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Queue
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
            feedback.type === "success"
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

      {loading ? (
        <div className="bg-white rounded-xl border border-[#E8EBF0] py-12 text-center text-xs text-[#6B7280]">
          Loading KYC queue...
        </div>
      ) : pendingUsers.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E8EBF0] py-14 text-center space-y-2">
          <FileCheck2 className="w-9 h-9 text-[#5A298A] mx-auto" />
          <p className="text-sm font-bold text-[#111827]">KYC Queue is Clear</p>
          <p className="text-xs text-[#6B7280]">
            There are no pending investor KYC applications requiring review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingUsers.map((user) => {
            const doc = docs.find((d) => d.userId === user.id);
            return (
              <div key={user.id} className="bg-white rounded-xl border border-[#E8EBF0] p-5 space-y-4 shadow-[0_2px_8px_rgba(16,24,40,0.03)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {doc?.documentUrl && (
                      <button
                        type="button"
                        onClick={() => setInspectDoc({ user, doc })}
                        className="w-16 h-16 rounded-xl border border-[#E5E7EB] overflow-hidden bg-[#F9FAFB] shrink-0 cursor-pointer hover:border-[#5A298A] transition"
                        title="Click to inspect full ID"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={doc.documentUrl}
                          alt="KYC ID Thumbnail"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    )}

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-[#111827]">
                          {doc?.fullName || user.fullName}
                        </span>
                        <span className="text-[11px] font-mono text-[#6B7280]">{user.uniqueId}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            user.kycStatus === "REJECTED"
                              ? "bg-red-50 text-red-700"
                              : user.kycStatus === "UNDER_REVIEW"
                              ? "bg-[#F4EFFA] text-[#5A298A]"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {user.kycStatus || "PENDING"}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B7280]">
                        {user.email} · Joined {new Date(user.createdAt).toLocaleDateString("en-IN")}
                      </p>
                      {doc ? (
                        <div className="flex items-center gap-3 flex-wrap pt-0.5">
                          <span className="px-2 py-0.5 rounded bg-[#F4EFFA] text-[#5A298A] text-[11px] font-bold">
                            {doc.documentType || "ID Proof"}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#111827]">
                            {doc.documentNumber}
                          </span>
                          {doc.documentUrl && (
                            <button
                              type="button"
                              onClick={() => setInspectDoc({ user, doc })}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A298A] hover:underline cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Inspect Full ID
                            </button>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-amber-700 font-medium pt-0.5">
                          No document uploaded by investor yet.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleApprove(user)}
                      disabled={actionLoading === user.id}
                      className="px-3.5 py-2 rounded-lg bg-[#00875F] hover:bg-[#006E4E] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Approve KYC
                    </button>
                    <button
                      onClick={() => {
                        setRejectTarget(rejectTarget === user.id ? null : user.id);
                        setRejectReason("");
                      }}
                      className="px-3.5 py-2 rounded-lg text-xs font-bold border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>

                {rejectTarget === user.id && (
                  <div className="pt-3 border-t border-[#F3F4F6] flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Enter rejection reason (min 5 characters)..."
                      className="h-9 px-3 rounded-lg border border-[#D1D5DB] focus:border-red-500 focus:outline-none text-xs flex-1"
                    />
                    <button
                      onClick={() => handleReject(user)}
                      disabled={actionLoading === user.id}
                      className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer disabled:opacity-50"
                    >
                      Confirm Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Full-Size ID Inspection Modal */}
      {inspectDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setInspectDoc(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#E8EBF0] max-w-lg w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F3F4F6] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#111827]">
                  {inspectDoc.doc.documentType} · {inspectDoc.doc.documentNumber}
                </h3>
                <p className="text-xs text-[#6B7280]">
                  {inspectDoc.doc.fullName || inspectDoc.user.fullName} ({inspectDoc.user.email})
                </p>
              </div>
              <button
                onClick={() => setInspectDoc(null)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inspectDoc.doc.documentUrl && (
              <div className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-2 flex items-center justify-center max-h-[440px] overflow-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={inspectDoc.doc.documentUrl}
                  alt="Full KYC ID"
                  className="max-h-[420px] w-auto object-contain"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setInspectDoc(null)}
                className="px-4 py-2 rounded-lg bg-[#F3F4F6] text-[#374151] text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => handleApprove(inspectDoc.user)}
                disabled={actionLoading === inspectDoc.user.id}
                className="px-4 py-2 rounded-lg bg-[#00875F] hover:bg-[#006E4E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Approve KYC
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
