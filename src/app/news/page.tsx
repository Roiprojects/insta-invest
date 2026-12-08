"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import UserAppShell from "@/components/layout/UserAppShell";
import {
  Search,
  RefreshCw,
  ExternalLink,
  X,
  Clock,
  Newspaper,
  ArrowRight,
  Globe,
  TrendingUp,
} from "lucide-react";

interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content?: string;
  category: string;
  imageUrl?: string;
  source: string;
  sourceUrl?: string | null;
  isPinned?: boolean;
  publishedAt: string;
}

const CATEGORIES = ["All", "World", "Business", "Markets", "Technology"];

function formatDate(iso: string) {
  if (!iso) return "Today";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "Today";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [dailyRate, setDailyRate] = useState<number>(0.15);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<NewsArticle | null>(null);

  const loadNews = useCallback(async () => {
    setLoading(true);
    try {
      const [res, cfgRes] = await Promise.all([
        fetch("/api/news", { cache: "no-store" }),
        fetch("/api/platform-config", { cache: "no-store" }),
      ]);
      if (res.ok) {
        const json = await res.json();
        setArticles(json.articles || []);
      }
      if (cfgRes.ok) {
        const cfg = await cfgRes.json();
        if (typeof cfg.dailyRate === "number") setDailyRate(cfg.dailyRate);
      }
    } catch {
      // keep current state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const filtered = articles.filter((a) => {
    const matchesCat =
      category === "All" ||
      (a.category || "").toLowerCase().includes(category.toLowerCase());
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      (a.source || "").toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <UserAppShell>
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* ── Upstox-Style Hero Banner ── */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#3A1660] via-[#5A298A] to-[#7439B0] text-white p-6 sm:p-8 shadow-sm">
          {/* Subtle decorative glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 w-72 h-72 rounded-full bg-white/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-24 -bottom-24 w-56 h-56 rounded-full bg-[#00C896]/20 blur-2xl"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-[#00E09E] animate-pulse" />
                Live Global Market Wire
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
                Stay ahead of global markets, economy &amp; tech moves.
              </h1>

              <p className="text-sm text-white/80 leading-relaxed max-w-xl">
                Real-time curated international headlines from leading financial desks — built for informed everyday investors on Insta Interest.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/invest"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-[#5A298A] hover:bg-[#F4EFFA] text-xs font-bold transition"
                >
                  <TrendingUp className="w-4 h-4 text-[#00875F]" />
                  Explore Invest &amp; Earn
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 text-xs font-semibold text-white/90">
                  <Globe className="w-3.5 h-3.5 text-[#00E09E]" />
                  {articles.length} Live Stories Today
                </span>
              </div>
            </div>

            {/* Clean Right Highlight Card */}
            <div className="hidden lg:flex flex-col justify-between bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl p-5 w-64 shrink-0 space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-white/70">
                Daily Compounding
              </div>
              <div>
                <div className="text-2xl font-bold text-[#00E09E] tabular-nums">
                  {dailyRate}% / day
                </div>
                <p className="text-xs text-white/75 mt-1">
                  Start investing from ₹1,000 with transparent ledger tracking.
                </p>
              </div>
              <Link
                href="/invest?action=add"
                className="text-xs font-bold text-white hover:underline inline-flex items-center gap-1"
              >
                Add funds via UPI →
              </Link>
            </div>
          </div>
        </section>

        {/* ── Filter Bar: Upstox Underlined Tabs + Search ── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EAECEF] pb-0">
          <div className="flex items-center gap-6 overflow-x-auto">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`relative pb-3 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "text-[#5A298A]"
                      : "text-[#6B7280] hover:text-[#111827]"
                  }`}
                >
                  {cat}
                  {active && (
                    <span className="absolute bottom-0 inset-x-0 h-[3px] rounded-t-full bg-[#5A298A]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 pb-3 md:pb-2.5">
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search headlines..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#5A298A] transition"
              />
            </div>
            <button
              onClick={loadNews}
              title="Refresh news"
              className="h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#5A298A]/40 text-[#4B5563] hover:text-[#5A298A] flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* ── Clean Upstox News Grid ── */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="p-5 rounded-xl bg-white border border-[#E8EBF0] animate-pulse space-y-3"
              >
                <div className="h-3 w-20 bg-[#F3F4F6] rounded" />
                <div className="h-5 w-4/5 bg-[#F3F4F6] rounded" />
                <div className="h-3 w-full bg-[#F3F4F6] rounded" />
                <div className="h-3 w-2/3 bg-[#F3F4F6] rounded" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl bg-white border border-[#E8EBF0] py-16 text-center space-y-2">
            <Newspaper className="w-8 h-8 text-[#9CA3AF] mx-auto" />
            <p className="text-sm font-semibold text-[#111827]">No articles found</p>
            <p className="text-xs text-[#6B7280]">
              Try switching categories or clearing your search filter.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* ── Featured Lead Story (when viewing All with no search filter) ── */}
            {category === "All" && !search.trim() && filtered.length > 0 && (
              <article
                onClick={() => setSelected(filtered[0])}
                className="group rounded-2xl bg-white border border-[#E8EBF0] hover:border-[#5A298A]/50 shadow-[0_2px_12px_rgba(16,24,40,0.04)] hover:shadow-[0_10px_28px_rgba(90,41,138,0.09)] transition-all duration-200 cursor-pointer overflow-hidden grid grid-cols-1 md:grid-cols-12"
              >
                {filtered[0].imageUrl && (
                  <div className="md:col-span-5 h-60 md:h-auto min-h-[240px] bg-[#F3F4F6] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={filtered[0].imageUrl}
                      alt={filtered[0].title}
                      loading="eager"
                      decoding="async"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                <div className={`${filtered[0].imageUrl ? "md:col-span-7" : "md:col-span-12"} p-6 sm:p-7 flex flex-col justify-between space-y-4`}>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#5A298A] text-white text-[10px] font-bold uppercase tracking-wider">
                        Top Story
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#F4EFFA] text-[#5A298A] text-[11px]">
                        {filtered[0].category || "Global"}
                      </span>
                      <span className="text-[#6B7280]">{filtered[0].source}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111827] group-hover:text-[#5A298A] transition-colors leading-snug">
                      {filtered[0].title}
                    </h2>
                    <p className="text-sm text-[#4B5563] leading-relaxed line-clamp-3">
                      {filtered[0].summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#F3F4F6]">
                    <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatDate(filtered[0].publishedAt)}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5A298A] group-hover:translate-x-0.5 transition-transform">
                      Read brief
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            )}

            {/* ── Crisp 2-Column Editorial Grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(category === "All" && !search.trim() ? filtered.slice(1) : filtered).map((article) => (
                <article
                  key={article.id}
                  onClick={() => setSelected(article)}
                  className="group p-5 rounded-xl bg-white border border-[#E8EBF0] hover:border-[#5A298A]/45 shadow-[0_1px_3px_rgba(16,24,40,0.03)] hover:shadow-[0_8px_24px_rgba(90,41,138,0.08)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex gap-4 justify-between"
                >
                  <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2.5">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-[11px] font-semibold">
                        <span className="px-2 py-0.5 rounded bg-[#F4EFFA] text-[#5A298A]">
                          {article.category || "Global"}
                        </span>
                        <span className="text-[#6B7280] truncate">{article.source}</span>
                      </div>
                      <h2 className="text-[15px] font-bold text-[#111827] group-hover:text-[#5A298A] transition-colors leading-snug line-clamp-2">
                        {article.title}
                      </h2>
                      <p className="text-xs text-[#6B7280] leading-relaxed line-clamp-2">
                        {article.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF]">
                        <Clock className="w-3 h-3" />
                        <span>{formatDate(article.publishedAt)}</span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#5A298A] opacity-0 group-hover:opacity-100 transition-opacity">
                        Read →
                      </span>
                    </div>
                  </div>

                  {article.imageUrl && (
                    <div className="w-28 h-24 sm:w-32 sm:h-24 rounded-xl overflow-hidden bg-[#F3F4F6] shrink-0 self-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={article.imageUrl}
                        alt={article.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Clean Reader Modal ── */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setSelected(null)}
        >
          <div className="bg-white rounded-2xl border border-[#E8EBF0] max-w-xl w-full max-h-[85vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#F3F4F6] sticky top-0 bg-white">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="px-2 py-0.5 rounded bg-[#F4EFFA] text-[#5A298A]">
                  {selected.category || "Global"}
                </span>
                <span className="text-[#6B7280]">{selected.source}</span>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {selected.imageUrl && (
                <div className="w-full h-64 rounded-xl overflow-hidden bg-[#F3F4F6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selected.imageUrl}
                    alt={selected.title}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              )}

              <h2 className="text-xl font-bold text-[#111827] leading-snug">
                {selected.title}
              </h2>

              <p className="text-xs text-[#9CA3AF]">
                Published {formatDate(selected.publishedAt)}
              </p>

              <p className="text-sm text-[#374151] leading-relaxed whitespace-pre-line">
                {selected.content || selected.summary}
              </p>

              <div className="pt-4 border-t border-[#F3F4F6] flex items-center justify-between">
                {selected.sourceUrl ? (
                  <a
                    href={selected.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A298A] hover:underline"
                  >
                    Read full story on {selected.source}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-[#9CA3AF]">{selected.source}</span>
                )}
                <button
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-lg bg-[#F4EFFA] hover:bg-[#EAE0F6] text-xs font-semibold text-[#5A298A] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </UserAppShell>
  );
}
