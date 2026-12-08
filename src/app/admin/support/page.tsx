"use client";

import React, { useState, useEffect } from "react";
import { Headphones, CheckCircle2, RefreshCw, AlertCircle, MessageSquare } from "lucide-react";

interface TicketItem {
  id: string;
  userId?: string;
  subject: string;
  category?: string;
  status: string;
  priority?: string;
  messages?: { sender: string; text: string; timestamp?: string }[];
  createdAt: string;
  updatedAt: string;
}

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyTarget, setReplyTarget] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setTickets(json.tickets || []);
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to load support tickets." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleResolve = async (ticketId: string) => {
    setActionLoading(ticketId);
    setFeedback(null);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "RESOLVE_TICKET",
          ticketId,
          reply: replyText.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not resolve ticket.");
      setFeedback({ type: "success", text: `Ticket ${ticketId} marked as resolved.` });
      setReplyTarget(null);
      setReplyText("");
      loadTickets();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Resolution failed.",
      });
    } finally {
      setActionLoading(null);
    }
  };

  const openCount = tickets.filter((t) => t.status !== "RESOLVED" && t.status !== "CLOSED").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#5A298A] tracking-wider uppercase">
            CLIENT SERVICE DESK
          </span>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight mt-0.5">
            Support Tickets ({openCount} Open)
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Review investor inquiries, send a response, and mark tickets resolved.
          </p>
        </div>

        <button
          onClick={loadTickets}
          className="btn-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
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
        <div className="card py-12 text-center text-xs text-[#64748B]">Loading support tickets...</div>
      ) : tickets.length === 0 ? (
        <div className="card py-14 text-center space-y-2">
          <Headphones className="w-9 h-9 text-[#5A298A] mx-auto" />
          <p className="text-sm font-bold text-[#0F172A]">No Support Tickets</p>
          <p className="text-xs text-[#64748B]">
            Investor support requests submitted from Help &amp; Support will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((t) => {
            const isOpen = t.status !== "RESOLVED" && t.status !== "CLOSED";
            const lastMsg = t.messages && t.messages.length > 0 ? t.messages[t.messages.length - 1] : null;
            return (
              <div key={t.id} className="card p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#64748B]">{t.id}</span>
                      <span className="font-bold text-sm text-[#0F172A]">{t.subject}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isOpen ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Category: {t.category || "General"} · Created{" "}
                      {new Date(t.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>

                  {isOpen && (
                    <button
                      onClick={() => {
                        setReplyTarget(replyTarget === t.id ? null : t.id);
                        setReplyText("");
                      }}
                      className="px-3.5 py-2 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Reply &amp; Resolve
                    </button>
                  )}
                </div>

                {lastMsg && (
                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#334155]">
                    <span className="font-semibold text-[#0F172A]">{lastMsg.sender}: </span>
                    {lastMsg.text}
                  </div>
                )}

                {replyTarget === t.id && (
                  <div className="pt-3 border-t border-[#E2E8F0] space-y-2.5">
                    <textarea
                      rows={2}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Optional response note sent to the user's notification inbox..."
                      className="input-field text-xs resize-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyTarget(null)}
                        className="btn-white px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResolve(t.id)}
                        disabled={actionLoading === t.id}
                        className="px-4 py-1.5 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold cursor-pointer disabled:opacity-50 transition"
                      >
                        {actionLoading === t.id ? "Resolving..." : "Confirm Resolve"}
                      </button>
                    </div>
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
