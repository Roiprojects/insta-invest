import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

interface RssFeedSource {
  url: string;
  category: string;
  source: string;
  fallbackImage: string;
}

const RSS_SOURCES: RssFeedSource[] = [
  {
    url: "https://feeds.bbci.co.uk/news/world/rss.xml",
    category: "INTERNATIONAL",
    source: "BBC World",
    fallbackImage: "https://images.unsplash.com/photo-1486325212027-8081e485255e?auto=format&fit=crop&w=1200&q=90",
  },
  {
    url: "https://feeds.bbci.co.uk/news/business/rss.xml",
    category: "WORLD ECONOMY",
    source: "BBC Business",
    fallbackImage: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=90",
  },
  {
    url: "https://feeds.bbci.co.uk/news/technology/rss.xml",
    category: "TECHNOLOGY",
    source: "BBC Technology",
    fallbackImage: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?auto=format&fit=crop&w=1200&q=90",
  },
];

function upgradeImageClarity(url: string): string {
  if (!url) return url;
  // Upgrade BBC ichef tiny 240px thumbnails to crisp 976px HD
  if (url.includes("ichef.bbci.co.uk")) {
    return url
      .replace(/\/ace\/standard\/\d+\//i, "/ace/standard/976/")
      .replace(/\/news\/\d+\//i, "/news/976/");
  }
  // Upgrade Unsplash thumbnails to crisp 1200px high-quality
  if (url.includes("images.unsplash.com")) {
    return url.replace(/w=\d+/g, "w=1200").replace(/q=\d+/g, "q=90");
  }
  return url;
}

function stripHtml(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

async function fetchRssFeed(feed: RssFeedSource) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(feed.url, { signal: controller.signal, next: { revalidate: 600 } });
    clearTimeout(timer);
    if (!res.ok) return [];
    const xml = await res.text();
    const items = xml.match(/<item[\s\S]*?<\/item>/gi) || [];

    return items.slice(0, 6).map((item, idx) => {
      const titleMatch = item.match(/<title>([\s\S]*?)<\/title>/i);
      const descMatch = item.match(/<description>([\s\S]*?)<\/description>/i);
      const linkMatch = item.match(/<link>([\s\S]*?)<\/link>/i);
      const pubMatch = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
      const mediaMatch = item.match(/url="(https?:\/\/[^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i);

      const title = titleMatch ? stripHtml(titleMatch[1]) : "";
      const summary = descMatch ? stripHtml(descMatch[1]) : "";
      const sourceUrl = linkMatch ? stripHtml(linkMatch[1]) : null;
      const publishedAt = pubMatch ? new Date(stripHtml(pubMatch[1])).toISOString() : new Date().toISOString();
      const rawImg = mediaMatch ? mediaMatch[1] : feed.fallbackImage;

      return {
        id: `rss-${feed.category.toLowerCase().replace(/\s+/g, "-")}-${idx}`,
        title,
        summary,
        content: summary,
        category: feed.category,
        imageUrl: upgradeImageClarity(rawImg),
        source: feed.source,
        sourceUrl,
        isPinned: false,
        isPublished: true,
        publishedAt,
      };
    }).filter((a) => a.title.length > 0);
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const dbArticles = await db.newsArticle.findMany({
      where: {
        isPublished: true,
      },
    });

    const rssBatches = await Promise.all(RSS_SOURCES.map(fetchRssFeed));
    const seenTitles = new Set<string>();
    const rssArticles = rssBatches.flat().filter((a) => {
      const key = a.title.trim().toLowerCase();
      if (seenTitles.has(key)) return false;
      seenTitles.add(key);
      return true;
    });

    let articles = [
      ...dbArticles.map((a: any) => ({ ...a, imageUrl: upgradeImageClarity(a.imageUrl) })),
      ...rssArticles,
    ];

    if (category && category !== "All" && category !== "ALL") {
      const catUpper = category.toUpperCase();
      articles = articles.filter((a: any) =>
        (a.category || "").toUpperCase().includes(catUpper)
      );
    }

    if (search) {
      const q = search.toLowerCase();
      articles = articles.filter(
        (a: any) =>
          (a.title || "").toLowerCase().includes(q) ||
          (a.summary || "").toLowerCase().includes(q) ||
          (a.category || "").toLowerCase().includes(q)
      );
    }

    return NextResponse.json({
      success: true,
      articles,
      count: articles.length,
    });
  } catch (err: unknown) {
    console.error("News GET error:", err);
    return NextResponse.json(
      { error: "Failed to retrieve news feed." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 403 });
    }

    const body = await request.json();
    const { title, summary, content, category, imageUrl, source, sourceUrl, isPinned, isPublished } = body;

    const cleanTitle = (title || "").toString().trim();
    const cleanSummary = (summary || "").toString().trim();
    const cleanCategory = (category || "").toString().trim();

    if (cleanTitle.length < 8) {
      return NextResponse.json(
        { error: "Headline must be at least 8 characters long." },
        { status: 400 }
      );
    }
    if (cleanSummary.length < 20) {
      return NextResponse.json(
        { error: "Article summary must be at least 20 characters long." },
        { status: 400 }
      );
    }
    if (!cleanCategory) {
      return NextResponse.json(
        { error: "Category is required." },
        { status: 400 }
      );
    }

    const newArticle = await db.newsArticle.create({
      data: {
        title: cleanTitle,
        summary: cleanSummary,
        content: content ? content.toString().trim() : cleanSummary,
        category: cleanCategory,
        imageUrl: upgradeImageClarity(
          imageUrl || "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=90"
        ),
        source: source || "Insta Intrest Newsroom",
        sourceUrl: sourceUrl || "",
        isPinned: Boolean(isPinned),
        isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
      },
    });

    return NextResponse.json({
      success: true,
      article: newArticle,
    });
  } catch (err: unknown) {
    console.error("News POST error:", err);
    return NextResponse.json(
      { error: "Failed to create news article." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json();
    const { id, ...data } = body;

    if (!id) {
      return NextResponse.json({ error: "Article ID required." }, { status: 400 });
    }

    const updated = await db.newsArticle.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      success: true,
      article: updated,
    });
  } catch (err: unknown) {
    console.error("News PATCH error:", err);
    return NextResponse.json({ error: "Failed to update article." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session || (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN")) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Article ID required." }, { status: 400 });
    }

    const removed = await db.newsArticle.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      deleted: removed,
    });
  } catch (err: unknown) {
    console.error("News DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete article." }, { status: 500 });
  }
}
