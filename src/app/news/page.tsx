"use client";

import { useState, useEffect, useCallback } from "react";
import UserAppShell from "@/components/layout/UserAppShell";
import { Search, RefreshCw, ExternalLink, X, Clock, Newspaper } from "lucide-react";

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
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<NewsArticle | null>(null);

  const loadNews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/news");
      if (res.ok) {
        const json = await res.json();
        setArticles(json.articles || []);
      }
    } catch {
      // keep existing state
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
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* ── Simple Header Row ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#111827] tracking-tight">
              Market &amp; Global News
            </h1>
            <p className="text-sm text-[#6B7280] mt-1">
              Latest updates from international finance, business, and technology.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search headlines..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#00875F] transition"
              />
            </div>
            <button
              onClick={loadNews}
              title="Refresh news"
              className="h-9 px-3 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] text-[#4B5563] hover:text-[#111827] flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* ── Groww-style Underlined Category Tabs ── */}
        <div className="flex items-center gap-6 border-b border-[#E5E7EB] overflow-x-auto">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`relative pb-3 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "text-[#00875F]"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                {cat}
                {active && (
                  <span className="absolute bottom-0 inset-x-0 h-[2.5px] rounded-t-full bg-[#00875F]" />
                )}
              </button>
            );
          })}
        </div>

        {/* ── Clean News Grid ── */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="p-5 rounded-xl bg-white border border-[#E5E7EB] animate-pulse space-y-3"
              >
                <div className="h-3 w-20 bg-[#F3F4F6] rounded" />
                <div className="h-5 w-4/5 bg-[#F3F4F6] rounded" />
                <div className="h-3 w-full bg-[#F3F4F6] rounded" />
                <div className="h-3 w-2/3 bg-[#F3F4F6] rounded" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl bg-white border border-[#E5E7EB] py-16 text-center space-y-2">
            <Newspaper className="w-8 h-8 text-[#9CA3AF] mx-auto" />
            <p className="text-sm font-semibold text-[#111827]">No articles found</p>
            <p className="text-xs text-[#6B7280]">
              Try switching categories or clearing your search filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((article) => (
              <article
                key={article.id}
                onClick={() => setSelected(article)}
                className="group p-5 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#00875F]/50 hover:shadow-xs transition cursor-pointer flex gap-4 justify-between"
              >
                <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px] font-semibold">
                      <span className="text-[#00875F]">{article.category || "Global"}</span>
                      <span className="text-[#D1D5DB]">•</span>
                      <span className="text-[#6B7280] truncate">{article.source}</span>
                    </div>
                    <h2 className="text-[15px] font-bold text-[#111827] group-hover:text-[#00875F] transition-colors leading-snug line-clamp-2">
                      {article.title}
                    </h2>
                    <p className="text-xs text-[#6B7280] leading-relaxed line-clamp-2">
                      {article.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF]">
                    <Clock className="w-3 h-3" />
                    <span>{formatDate(article.publishedAt)}</span>
                  </div>
                </div>

                {article.imageUrl && (
                  <div className="w-24 h-24 rounded-lg overflow-hidden bg-[#F3F4F6] shrink-0 self-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={article.imageUrl}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      {/* ── Clean Minimal Reader Modal ── */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && setSelected(null)}
        >
          <div className="bg-white rounded-2xl border border-[#E5E7EB] max-w-xl w-full max-h-[85vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#F3F4F6] sticky top-0 bg-white">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="text-[#00875F]">{selected.category || "Global"}</span>
                <span className="text-[#D1D5DB]">•</span>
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
                <div className="w-full h-52 rounded-xl overflow-hidden bg-[#F3F4F6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selected.imageUrl}
                    alt={selected.title}
                    className="w-full h-full object-cover"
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
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00875F] hover:underline"
                  >
                    Read full story on {selected.source}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-[#9CA3AF]">{selected.source}</span>
                )}
                <button
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-lg bg-[#F3F4F6] hover:bg-[#E5E7EB] text-xs font-semibold text-[#111827] cursor-pointer"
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
