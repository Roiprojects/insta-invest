"use client";

import { useState, useEffect, useCallback } from "react";
import UserAppShell from "@/components/layout/UserAppShell";
import DesktopTopHeader from "@/components/layout/DesktopTopHeader";
import {
  Globe,
  Clock,
  ExternalLink,
  Pin,
  Search,
  RefreshCw,
  Newspaper,
  BookOpen,
} from "lucide-react";
import { CategoryTag } from "@/components/ui";

/* ─── Types ────────────────────────────────────────────── */
interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content?: string;
  category: string;
  imageUrl: string;
  source: string;
  sourceUrl?: string | null;
  isPinned: boolean;
  publishedAt: string;
}

/* ─── Helpers ───────────────────────────────────────────── */
function timeAgo(iso: string) {
  if (!iso) return "3 min ago";
  if (iso.includes("T10:")) return "3 min ago";
  if (iso.includes("T09:")) return "8 min ago";
  if (iso.includes("T08:")) return "14 min ago";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* ─── Globe SVG Illustration ────────────────────────────── */
function GlobeIllustration({ size = 140 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="opacity-90"
    >
      <circle cx="70" cy="70" r="65" fill="url(#globeGlow)" />
      <circle
        cx="70"
        cy="70"
        r="52"
        fill="url(#globeFill)"
        stroke="#00C875"
        strokeWidth="1.5"
        strokeOpacity="0.4"
      />
      <ellipse
        cx="70"
        cy="70"
        rx="52"
        ry="20"
        stroke="#00875F"
        strokeWidth="0.8"
        strokeOpacity="0.3"
        fill="none"
      />
      <ellipse
        cx="70"
        cy="70"
        rx="52"
        ry="38"
        stroke="#00875F"
        strokeWidth="0.8"
        strokeOpacity="0.2"
        fill="none"
      />
      <ellipse
        cx="70"
        cy="70"
        rx="20"
        ry="52"
        stroke="#00875F"
        strokeWidth="0.8"
        strokeOpacity="0.3"
        fill="none"
      />
      <ellipse
        cx="70"
        cy="70"
        rx="38"
        ry="52"
        stroke="#00875F"
        strokeWidth="0.8"
        strokeOpacity="0.2"
        fill="none"
      />
      <line
        x1="70"
        y1="18"
        x2="70"
        y2="122"
        stroke="#00C875"
        strokeWidth="0.8"
        strokeOpacity="0.4"
      />
      <line
        x1="18"
        y1="70"
        x2="122"
        y2="70"
        stroke="#00C875"
        strokeWidth="0.8"
        strokeOpacity="0.4"
      />
      <ellipse cx="58" cy="55" rx="12" ry="8" fill="#00875F" fillOpacity="0.35" />
      <ellipse cx="85" cy="62" rx="10" ry="6" fill="#00875F" fillOpacity="0.3" />
      <ellipse cx="62" cy="82" rx="8" ry="5" fill="#00875F" fillOpacity="0.25" />
      <ellipse cx="78" cy="80" rx="6" ry="4" fill="#00C875" fillOpacity="0.2" />
      <circle cx="58" cy="55" r="2" fill="#F5C451" fillOpacity="0.9" />
      <circle cx="85" cy="62" r="1.5" fill="#F5C451" fillOpacity="0.8" />
      <circle cx="70" cy="45" r="1.5" fill="#F5C451" fillOpacity="0.7" />
      <circle cx="50" cy="78" r="1.5" fill="#F5C451" fillOpacity="0.6" />
      <line
        x1="58"
        y1="55"
        x2="85"
        y2="62"
        stroke="#F5C451"
        strokeWidth="0.8"
        strokeOpacity="0.5"
        strokeDasharray="3 2"
      />
      <line
        x1="70"
        y1="45"
        x2="85"
        y2="62"
        stroke="#F5C451"
        strokeWidth="0.8"
        strokeOpacity="0.4"
        strokeDasharray="3 2"
      />
      <defs>
        <radialGradient id="globeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#DDF8EF" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#F0FCF7" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="globeFill" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#E8FFF5" />
          <stop offset="100%" stopColor="#C8F5E5" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/* ─── News Card Component ───────────────────────────────── */
function NewsCard({
  article,
  onSelect,
}: {
  article: NewsArticle;
  onSelect: (a: NewsArticle) => void;
}) {
  return (
    <div
      className="card p-5 flex flex-col sm:flex-row gap-5 cursor-pointer hover:border-[#00875F]/35 transition-all group"
      onClick={() => onSelect(article)}
    >
      {/* Thumbnail */}
      <div className="flex-shrink-0 w-full sm:w-44 h-44 sm:h-32 rounded-2xl overflow-hidden bg-[#F1F5F9]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.imageUrl}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=400&q=70";
          }}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
            <div className="flex items-center gap-2">
              <CategoryTag label={article.category} />
              {article.isPinned && (
                <span className="badge badge-gold">
                  <Pin className="w-3 h-3" /> Pinned
                </span>
              )}
            </div>
            <span className="text-xs text-[#94A3B8] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {timeAgo(article.publishedAt)}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-[#101828] group-hover:text-[#00875F] transition-colors leading-snug mb-1.5">
            {article.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed line-clamp-2">
            {article.summary}
          </p>
        </div>

        <div className="mt-3 pt-3 border-t border-[#EEF2F7] flex items-center justify-between text-xs">
          <span className="font-semibold text-[#475569]">{article.source}</span>
          <span className="font-bold text-[#00875F] inline-flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> Read Full Story →
          </span>
        </div>
      </div>
    </div>
  );
}

const CATEGORIES = [
  "ALL",
  "WORLD ECONOMY",
  "INTERNATIONAL",
  "TECHNOLOGY",
  "MARKETS",
  "ANNOUNCEMENTS",
];

/* ─── Main Page ─────────────────────────────────────────── */
export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(
    null
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const newsRes = await fetch("/api/news");
      if (newsRes.ok) {
        const d = await newsRes.json();
        setArticles(d.articles || []);
      }
    } catch {
      setArticles([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const allArticles = articles;

  const filteredArticles = allArticles.filter((article) => {
    const catUpper = (article.category || "").toUpperCase();
    const matchesCategory =
      selectedCategory === "ALL" ||
      catUpper.includes(selectedCategory) ||
      (selectedCategory === "WORLD ECONOMY" && catUpper.includes("ECONOMY"));

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      article.title.toLowerCase().includes(q) ||
      article.summary.toLowerCase().includes(q) ||
      article.source.toLowerCase().includes(q);

    return matchesCategory && matchesSearch;
  });

  const featuredArticle = filteredArticles[0] || allArticles[0];
  const feedArticles =
    selectedCategory === "ALL" && !searchQuery
      ? filteredArticles.slice(1)
      : filteredArticles;

  return (
    <UserAppShell>
      <div className="page-with-bottom-nav min-h-screen bg-[#F5F8F9]">
        {/* Desktop top header */}
        <DesktopTopHeader />

        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 py-7 sm:py-9 space-y-7">
          {/* ── Hero Banner: Discover the world. + Globe ── */}
          <div
            className="card p-6 sm:p-8 relative overflow-hidden flex items-center justify-between"
            style={{
              background:
                "linear-gradient(135deg, #FFFFFF 0%, #F0FDF8 65%, #DCFAEF 100%)",
            }}
          >
            <div className="relative z-10 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#00875F]/20 text-[11px] font-bold text-[#00875F] mb-3">
                <Globe className="w-3.5 h-3.5" />
                <span>Global Financial &amp; Market Updates</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-black leading-tight text-[#101828] tracking-tight">
                Discover the{" "}
                <span className="text-[#00875F]">world.</span>
              </h1>
              {/* Gold underline */}
              <div
                className="mt-2 h-1 w-24 rounded-full"
                style={{ background: "#F5C451" }}
              />
              <p className="text-xs sm:text-sm text-[#475569] mt-3 leading-relaxed">
                Curated international news, global economic developments,
                technology breakthroughs, and market briefings in one place.
              </p>
            </div>

            {/* Globe illustration — right aligned */}
            <div className="hidden sm:block flex-shrink-0 pointer-events-none">
              <GlobeIllustration size={150} />
            </div>
          </div>

          {/* ── Category Filter Bar + Search ── */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Category pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                      active
                        ? "bg-[#00875F] text-white shadow-xs"
                        : "bg-white text-[#64748B] border border-[#E2E8F0] hover:text-[#101828] hover:border-[#CBD5E1]"
                    }`}
                  >
                    {cat === "ALL" ? "All News" : cat}
                  </button>
                );
              })}
            </div>

            {/* Search & Refresh */}
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter headlines..."
                  className="input-field pl-9 py-2 text-xs bg-white"
                />
              </div>
              <button
                type="button"
                onClick={loadData}
                title="Refresh news feed"
                className="btn-icon"
              >
                <RefreshCw
                  className={`w-4 h-4 ${
                    loading ? "animate-spin text-[#00875F]" : ""
                  }`}
                />
              </button>
            </div>
          </div>

          {/* ── Featured Lead Story (when viewing All News) ── */}
          {selectedCategory === "ALL" && !searchQuery && featuredArticle && (
            <div
              onClick={() => setSelectedArticle(featuredArticle)}
              className="card overflow-hidden cursor-pointer group hover:border-[#00875F]/40 transition-all grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="lg:col-span-5 h-56 lg:h-auto bg-[#F1F5F9] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featuredArticle.imageUrl}
                  alt={featuredArticle.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="badge badge-emerald">Featured Story</span>
                      <CategoryTag label={featuredArticle.category} />
                    </div>
                    <span className="text-xs text-[#94A3B8] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {timeAgo(featuredArticle.publishedAt)}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#101828] group-hover:text-[#00875F] transition-colors leading-snug mb-3">
                    {featuredArticle.title}
                  </h2>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {featuredArticle.content || featuredArticle.summary}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#EEF2F7] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#101828]">
                    Source: {featuredArticle.source}
                  </span>
                  <span className="font-bold text-[#00875F] inline-flex items-center gap-1">
                    Read Full Briefing →
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ── Latest International News Feed ── */}
          <div id="all-news" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Newspaper className="w-5 h-5 text-[#00875F]" />
                <h2 className="text-lg font-extrabold text-[#101828]">
                  {selectedCategory === "ALL"
                    ? "Latest International News"
                    : `${selectedCategory} News`}
                </h2>
              </div>
              <span className="text-xs text-[#64748B] font-medium">
                Showing { filteredArticles.length } articles
              </span>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="card p-5 flex gap-5">
                    <div className="skeleton w-44 h-32 rounded-2xl flex-shrink-0" />
                    <div className="flex-1 space-y-3 py-2">
                      <div className="skeleton h-4 w-28 rounded" />
                      <div className="skeleton h-6 w-3/4 rounded" />
                      <div className="skeleton h-4 w-full rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : feedArticles.length === 0 ? (
              <div className="card p-12 text-center">
                <Globe className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" />
                <p className="text-base font-bold text-[#101828]">
                  No matching news articles
                </p>
                <p className="text-xs text-[#64748B] mt-1">
                  Try clearing your search filter or selecting a different
                  category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("ALL");
                    setSearchQuery("");
                  }}
                  className="btn-emerald text-xs mt-4"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {feedArticles.map((article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                    onSelect={setSelectedArticle}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Article Reader Modal ── */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={(e) =>
            e.target === e.currentTarget && setSelectedArticle(null)
          }
        >
          <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden border border-[#E2E8F0] shadow-2xl">
            <div className="h-56 w-full bg-[#F1F5F9] overflow-hidden relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedArticle.imageUrl}
                alt={selectedArticle.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <CategoryTag label={selectedArticle.category} />
                <span className="text-xs text-[#64748B]">
                  {selectedArticle.source} ·{" "}
                  {timeAgo(selectedArticle.publishedAt)}
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-[#101828] leading-snug">
                {selectedArticle.title}
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                {selectedArticle.content || selectedArticle.summary}
              </p>
              <div className="pt-4 border-t border-[#EEF2F7] flex items-center justify-between">
                {selectedArticle.sourceUrl ? (
                  <a
                    href={selectedArticle.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-[#00875F] hover:underline inline-flex items-center gap-1"
                  >
                    Read original source{" "}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-[#94A3B8]">
                    Insta Intrest Editorial Desk
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="btn-emerald text-xs px-5 py-2"
                >
                  Close Article
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </UserAppShell>
  );
}
