"use client";

import React, { useState, useEffect } from "react";
import { Megaphone, Send, Trash2, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";

interface AnnouncementItem {
  id: string;
  title: string;
  summary: string;
  category?: string;
  source?: string;
  publishedAt: string;
}

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setAnnouncements(json.news || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const cleanTitle = title.trim();
    const cleanMessage = message.trim();

    if (cleanTitle.length < 8) {
      setFeedback({ type: "error", text: "Announcement title must be at least 8 characters." });
      return;
    }
    if (cleanMessage.length < 20) {
      setFeedback({ type: "error", text: "Announcement message must be at least 20 characters." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/superadmin/dashboard-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "BROADCAST_ANNOUNCEMENT",
          title: cleanTitle,
          message: cleanMessage,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Broadcast failed.");
      setFeedback({
        type: "success",
        text: "Announcement published to the News feed and dispatched to investor notifications.",
      });
      setTitle("");
      setMessage("");
      loadAnnouncements();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to publish announcement.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setFeedback(null);
    try {
      const res = await fetch(`/api/news?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove announcement.");
      setFeedback({ type: "success", text: "Announcement removed." });
      loadAnnouncements();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold text-[#5A298A] tracking-wider uppercase">
            BROADCAST MESSAGING
          </span>
          <h1 className="text-2xl font-bold text-[#111827] tracking-tight mt-0.5">
            Platform Announcements
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Publish maintenance windows, settlement updates, or official notices directly to investors.
          </p>
        </div>

        <button
          onClick={loadAnnouncements}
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

      {/* Compose Announcement */}
      <form onSubmit={handleBroadcast} className="card p-6 space-y-4 max-w-2xl">
        <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-[#5A298A]" />
          Broadcast New Announcement
        </h2>

        <div>
          <label className="form-label">Announcement Headline</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Scheduled Banking Settlement Maintenance Notice (min 8 chars)"
            className="input-field text-xs"
            required
          />
        </div>

        <div>
          <label className="form-label">Message Details</label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Provide clear details for investors (min 20 characters)..."
            className="input-field text-xs resize-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg bg-[#5A298A] hover:bg-[#491E73] text-white text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50 transition"
        >
          <Send className="w-3.5 h-3.5" />
          {submitting ? "Publishing..." : "Publish & Notify Investors"}
        </button>
      </form>

      {/* Published List */}
      <div className="card p-5 sm:p-6 space-y-3">
        <h2 className="text-sm font-bold text-[#0F172A]">Published Notices &amp; Editorial Posts</h2>
        {loading ? (
          <div className="py-8 text-center text-xs text-[#64748B]">Loading notices...</div>
        ) : announcements.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#64748B]">
            No platform announcements published yet.
          </div>
        ) : (
          <div className="space-y-3">
            {announcements.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[#0F172A]">{item.title}</span>
                    <span className="text-[10px] text-[#64748B]">
                      {new Date(item.publishedAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569]">{item.summary}</p>
                </div>
                <button
                  onClick={() => handleDelete(item.id)}
                  title="Delete announcement"
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
