import {
  DAILY_PDF_ARCHIVE,
  MANDI_COMMODITY_RATES,
  MARKET_BENCHMARKS,
  MOCK_ARTICLES,
  MOCK_EPAPER_EDITIONS,
  MOCK_VIDEOS,
} from "@/lib/data/mockDataset";
import { getCategoryBySlug } from "@/lib/data/categories";
import type {
  ArticleItem,
  CategorySlug,
  DailyPdfArchiveItem,
  EPaperEdition,
  MandiCommodityRate,
  MarketBenchmark,
  VideoBriefItem,
} from "@/lib/types";

const PUBLICATION_ID =
  process.env.NEXT_PUBLIC_PUBLICATION_ID || "pub-vyapar-hi";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:4001";

function normalizeCategorySlug(rawSlug?: string): CategorySlug {
  const s = (rawSlug || "").toLowerCase();
  const map: Record<string, CategorySlug> = {
    "mukhya-samachar": "mukhya-samachar",
    mukhay_samachar: "mukhya-samachar",
    national: "mukhya-samachar",
    udyog: "udyog",
    business: "udyog",
    corporate: "corporate",
    "company-news": "company-news",
    company_samachar: "company-news",
    commodity: "commodity",
    textile: "textile",
    "vyapar-textile": "vyapar-textile",
    vyapar_textile: "vyapar-textile",
    editorial: "editorial",
    sanpadak: "editorial",
    columns: "columns",
    stanbh_lekh: "columns",
    budget: "budget",
  };
  return map[s] || "mukhya-samachar";
}

function mapApiArticle(raw: Record<string, unknown>): ArticleItem {
  const categoryObj = (raw.category || {}) as Record<string, unknown>;
  const slug = normalizeCategorySlug(
    String(categoryObj.slug || raw.categorySlug || "mukhya-samachar")
  );
  const catMeta = getCategoryBySlug(slug);
  const headline = String(
    raw.headline || raw.headlineHi || raw.headlineGu || raw.headlineEn || ""
  );
  const summary = String(
    raw.summary || raw.summaryHi || raw.summaryGu || raw.summaryEn || ""
  );
  const publishedIso = String(raw.publishedAt || new Date().toISOString());
  const dateObj = new Date(publishedIso);
  const displayDate = Number.isNaN(dateObj.getTime())
    ? "14 दिसंबर, 2026"
    : dateObj.toLocaleDateString("hi-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
  const displayTime = Number.isNaN(dateObj.getTime())
    ? "10:00 AM"
    : dateObj.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      });

  const rawTeasers = Array.isArray(raw.teaserParagraphs)
    ? raw.teaserParagraphs.filter((p): p is string => typeof p === "string")
    : [];

  const authorName = String(raw.authorName || "व्यापार समाचार ब्यूरो");
  let authorInitials = "व्य";
  try {
    const segs = Array.from(
      new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(authorName)
    );
    authorInitials = segs[0]?.segment || "व्य";
  } catch {
    authorInitials = "व्य";
  }

  return {
    id: String(raw.id || crypto.randomUUID()),
    slug: String(raw.slug || raw.id || "article"),
    categorySlug: slug,
    categoryNameHi:
      String(categoryObj.nameHi || categoryObj.name || catMeta?.nameHi || "व्यापार"),
    categoryNameEn:
      String(categoryObj.nameEn || catMeta?.nameEn || "Business"),
    headline,
    headlineEn: typeof raw.headlineEn === "string" ? raw.headlineEn : undefined,
    summary,
    summaryEn: typeof raw.summaryEn === "string" ? raw.summaryEn : undefined,
    paragraphs: rawTeasers.length > 0 ? rawTeasers : [summary],
    paragraphsEn: Array.isArray(raw.teaserParagraphsEn)
      ? raw.teaserParagraphsEn.filter((p): p is string => typeof p === "string")
      : undefined,
    imageUrl:
      String(raw.featuredImageUrl || raw.imageUrl || "/images/articles/trade-shipping.jpg"),
    imageCaption: String(raw.imageCaption || headline),
    authorName,
    authorRole: String(raw.authorRole || "आर्थिक संवाददाता"),
    authorInitials,
    publishedAt: publishedIso,
    displayDate,
    displayTime,
    readTimeMinutes: Number(raw.readTimeMinutes || 3),
    tags: Array.isArray(raw.tags) ? (raw.tags as string[]) : [catMeta?.nameHi || "व्यापार"],
    isBreaking: Boolean(raw.isBreaking),
    isLeadStory: Boolean(raw.isLeadStory),
    isSubLead: Boolean(raw.isSubLead),
    isPaywalled: Boolean(raw.isPaywalled),
    epaperPageNumber: raw.epaperPageNumber ? Number(raw.epaperPageNumber) : undefined,
  };
}

async function fetchBackendJson<T>(path: string, noStore = false): Promise<T | null> {
  if (!API_BASE_URL) return null;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...(noStore ? { cache: "no-store" as const } : { next: { revalidate: 30 } }),
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getHomepageBundle(): Promise<{
  leadStory: ArticleItem;
  quickStories: ArticleItem[];
  breakingHeadlines: ArticleItem[];
  allArticles: ArticleItem[];
  benchmarks: MarketBenchmark[];
  mandiRates: MandiCommodityRate[];
  videos: VideoBriefItem[];
  latestEdition: EPaperEdition;
}> {
  const [apiRes, mandiRes, epaperRes] = await Promise.all([
    fetchBackendJson<{
      success?: boolean;
      data?: {
        breakingNews?: Record<string, unknown>[];
        leadStory?: Record<string, unknown> | null;
        subLeads?: Record<string, unknown>[];
        allArticles?: Record<string, unknown>[];
      };
    }>(`/api/v1/articles/home?publication=${encodeURIComponent(PUBLICATION_ID)}&lang=hi`),
    fetchBackendJson<{
      success?: boolean;
      data?: MandiCommodityRate[];
    }>(`/api/v1/mandi-rates?publication=${encodeURIComponent(PUBLICATION_ID)}`),
    fetchBackendJson<{
      success?: boolean;
      editions?: EPaperEdition[];
    }>(`/api/v1/epaper/editions?publication=${encodeURIComponent(PUBLICATION_ID)}`),
  ]);

  const hasLiveLead = Boolean(apiRes?.success && apiRes.data?.leadStory);
  const allArticles =
    apiRes?.success && Array.isArray(apiRes.data?.allArticles) && apiRes.data.allArticles.length > 0
      ? apiRes.data.allArticles.map(mapApiArticle)
      : MOCK_ARTICLES;

  const leadStory = hasLiveLead
    ? mapApiArticle(apiRes!.data!.leadStory!)
    : allArticles.find((a) => a.isLeadStory) || allArticles[0];

  const liveSubLeads = hasLiveLead
    ? (apiRes!.data!.subLeads || []).map(mapApiArticle)
    : [];

  const quickStories =
    liveSubLeads.length >= 3
      ? liveSubLeads.slice(0, 4)
      : allArticles.filter((a) => a.id !== leadStory.id).slice(0, 4);

  const liveBreaking =
    apiRes?.success && Array.isArray(apiRes.data?.breakingNews) && apiRes.data.breakingNews.length > 0
      ? apiRes.data.breakingNews.map(mapApiArticle)
      : allArticles.filter((a) => a.isBreaking);

  const mandiRates =
    mandiRes?.success && Array.isArray(mandiRes.data) && mandiRes.data.length > 0
      ? mandiRes.data
      : MANDI_COMMODITY_RATES;

  const latestEdition =
    epaperRes?.success && Array.isArray(epaperRes.editions) && epaperRes.editions.length > 0
      ? epaperRes.editions[0]
      : MOCK_EPAPER_EDITIONS[0];

  return {
    leadStory,
    quickStories,
    breakingHeadlines:
      liveBreaking.length > 0 ? liveBreaking : allArticles.slice(0, 5),
    allArticles,
    benchmarks: MARKET_BENCHMARKS,
    mandiRates,
    videos: MOCK_VIDEOS,
    latestEdition,
  };
}

export async function getArticlesByCategory(
  slug: string,
  limit = 20
): Promise<ArticleItem[]> {
  const apiRes = await fetchBackendJson<{
    success?: boolean;
    data?: Record<string, unknown>[];
  }>(
    `/api/v1/articles/latest?publication=${encodeURIComponent(
      PUBLICATION_ID
    )}&category=${encodeURIComponent(slug)}&lang=hi&limit=${limit}`
  );

  if (apiRes?.success && Array.isArray(apiRes.data) && apiRes.data.length > 0) {
    return apiRes.data.map(mapApiArticle);
  }

  return MOCK_ARTICLES.filter((a) => a.categorySlug === slug).slice(0, limit);
}

export async function getLatestArticles(limit = 20): Promise<ArticleItem[]> {
  const apiRes = await fetchBackendJson<{
    success?: boolean;
    data?: Record<string, unknown>[];
  }>(
    `/api/v1/articles/latest?publication=${encodeURIComponent(
      PUBLICATION_ID
    )}&lang=hi&limit=${limit}`
  );

  if (apiRes?.success && Array.isArray(apiRes.data) && apiRes.data.length > 0) {
    return apiRes.data.map(mapApiArticle);
  }

  return [...MOCK_ARTICLES]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}

export async function getArticleBySlug(slug: string): Promise<ArticleItem | undefined> {
  const apiRes = await fetchBackendJson<{
    success?: boolean;
    data?: Record<string, unknown>;
  }>(`/api/v1/articles/${encodeURIComponent(slug)}?lang=hi`);

  if (apiRes?.success && apiRes.data) {
    return mapApiArticle(apiRes.data);
  }

  return MOCK_ARTICLES.find((a) => a.slug === slug || a.id === slug);
}

export async function searchArticles(query: string): Promise<ArticleItem[]> {
  const q = query.trim();
  const apiRes = await fetchBackendJson<{
    success?: boolean;
    data?: Record<string, unknown>[];
  }>(
    `/api/v1/articles/latest?publication=${encodeURIComponent(
      PUBLICATION_ID
    )}&lang=hi&q=${encodeURIComponent(q)}&limit=24`
  );

  if (apiRes?.success && Array.isArray(apiRes.data)) {
    return apiRes.data.map(mapApiArticle);
  }

  const lower = q.toLowerCase();
  if (!lower) return MOCK_ARTICLES.slice(0, 8);
  return MOCK_ARTICLES.filter(
    (a) =>
      a.headline.toLowerCase().includes(lower) ||
      a.summary.toLowerCase().includes(lower) ||
      a.categoryNameHi.toLowerCase().includes(lower) ||
      a.tags.some((t) => t.toLowerCase().includes(lower))
  );
}

export async function getEPaperEditions(): Promise<{
  editions: EPaperEdition[];
  dailyPdfs: DailyPdfArchiveItem[];
}> {
  const apiRes = await fetchBackendJson<{
    success?: boolean;
    editions?: EPaperEdition[];
  }>(`/api/v1/epaper/editions?publication=${encodeURIComponent(PUBLICATION_ID)}`, true);

  return {
    editions:
      apiRes?.success && Array.isArray(apiRes.editions) && apiRes.editions.length > 0
        ? apiRes.editions
        : MOCK_EPAPER_EDITIONS,
    dailyPdfs: DAILY_PDF_ARCHIVE,
  };
}
