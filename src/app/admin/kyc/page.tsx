"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, CheckCircle2, XCircle, RefreshCw, AlertCircle, FileCheck2 } from "lucide-react";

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
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data");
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
          <span className="text-[11px] font-bold text-[#00875F] tracking-wider uppercase">
            COMPLIANCE QUEUE
          </span>
          <h1 className="font-editorial text-3xl font-bold text-[#0F172A] mt-0.5">
            KYC Verification Reviews
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            {pendingUsers.length} pending verification · {users.length - pendingUsers.length} verified investors.
          </p>
        </div>

        <button
          onClick={loadData}
          className="btn-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 self-start sm:self-auto cursor-pointer"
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
        <div className="card py-12 text-center text-xs text-[#64748B]">Loading KYC queue...</div>
      ) : pendingUsers.length === 0 ? (
        <div className="card py-14 text-center space-y-2">
          <FileCheck2 className="w-9 h-9 text-[#00875F] mx-auto" />
          <p className="text-sm font-bold text-[#0F172A]">KYC Queue is Clear</p>
          <p className="text-xs text-[#64748B]">
            There are no pending investor KYC applications requiring review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingUsers.map((user) => {
            const doc = docs.find((d) => d.userId === user.id);
            return (
              <div key={user.id} className="card p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#0F172A]">{user.fullName}</span>
                      <span className="text-[11px] font-mono text-[#64748B]">{user.uniqueId}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          user.kycStatus === "REJECTED"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {user.kycStatus || "PENDING"}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B]">
                      {user.email} · Joined {new Date(user.createdAt).toLocaleDateString("en-IN")}
                    </p>
                    {doc && (
                      <div className="mt-2 flex items-center gap-3 flex-wrap">
                        <p className="text-xs text-[#334155] font-medium">
                          Document: <span className="font-bold">{doc.documentType || "ID Proof"}</span> ·{" "}
                          <span className="font-mono font-semibold">{doc.documentNumber || "Uploaded"}</span>
                        </p>
                        {doc.documentUrl && (
                          <a
                            href={doc.documentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-[#5A298A] hover:underline"
                          >
                            View ID Image →
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApprove(user)}
                      disabled={actionLoading === user.id}
                      className="btn-emerald px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Approve KYC
                    </button>
                    <button
                      onClick={() => {
                        setRejectTarget(rejectTarget === user.id ? null : user.id);
                        setRejectReason("");
                      }}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>

                {rejectTarget === user.id && (
                  <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Enter rejection reason (min 5 characters)..."
                      className="input-field text-xs flex-1"
                    />
                    <button
                      onClick={() => handleReject(user)}
                      disabled={actionLoading === user.id}
                      className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer disabled:opacity-50"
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
    </div>
  );
}
