import type { FastifyPluginAsync } from "fastify";
import { prisma } from "../lib/prisma.js";

function pickTranslation(
  translations: Array<{
    language: string;
    slug: string;
    headline: string;
    summary: string;
    paragraphs: unknown;
    readTimeMinutes: number;
  }>,
  lang: string
) {
  return (
    translations.find((t) => t.language === lang) ||
    translations.find((t) => t.language === "hi") ||
    translations.find((t) => t.language === "gu") ||
    translations.find((t) => t.language === "en") ||
    translations[0]
  );
}

function serializeArticle(
  art: {
    id: string;
    publicationId: string;
    featuredImageUrl: string | null;
    imageCaption: string | null;
    authorName: string;
    authorRole: string;
    tags: unknown;
    isBreaking: boolean;
    isLeadStory: boolean;
    isSubLead: boolean;
    isPaywalled: boolean;
    epaperPageNumber: number | null;
    publishedAt: Date;
    category: { id: string; slug: string; nameHi: string; nameGu: string; nameEn: string };
    translations: Array<{
      language: string;
      slug: string;
      headline: string;
      summary: string;
      paragraphs: unknown;
      readTimeMinutes: number;
    }>;
  },
  lang: string
) {
  const trans = pickTranslation(art.translations, lang);
  const enTrans = art.translations.find((t) => t.language === "en");
  const catName =
    lang === "gu"
      ? art.category.nameGu
      : lang === "en"
      ? art.category.nameEn
      : art.category.nameHi;

  return {
    id: art.id,
    publicationId: art.publicationId,
    slug: trans?.slug || art.id,
    headline: trans?.headline || "",
    summary: trans?.summary || "",
    teaserParagraphs: Array.isArray(trans?.paragraphs) ? trans.paragraphs : [],
    headlineEn: enTrans?.headline || undefined,
    summaryEn: enTrans?.summary || undefined,
    teaserParagraphsEn: Array.isArray(enTrans?.paragraphs) ? enTrans.paragraphs : undefined,
    featuredImageUrl: art.featuredImageUrl,
    imageCaption: art.imageCaption,
    authorName: art.authorName,
    authorRole: art.authorRole,
    tags: Array.isArray(art.tags) ? art.tags : [],
    isBreaking: art.isBreaking,
    isLeadStory: art.isLeadStory,
    isSubLead: art.isSubLead,
    isPaywalled: art.isPaywalled,
    epaperPageNumber: art.epaperPageNumber,
    readTimeMinutes: trans?.readTimeMinutes || 3,
    publishedAt: art.publishedAt.toISOString(),
    category: {
      id: art.category.id,
      slug: art.category.slug,
      name: catName,
      nameHi: art.category.nameHi,
      nameGu: art.category.nameGu,
      nameEn: art.category.nameEn,
    },
  };
}

export const publicContentRoutes: FastifyPluginAsync = async (app) => {
  app.get("/publications", async () => {
    const publications = await prisma.publication.findMany({
      where: { isActive: true },
      orderBy: { establishedYear: "asc" },
    });
    return { success: true, count: publications.length, data: publications };
  });

  app.get("/categories", async () => {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });
    return { success: true, count: categories.length, data: categories };
  });

  app.get("/mandi-rates", async (req) => {
    const { publication = "pub-vyapar-hi" } = req.query as {
      publication?: string;
    };
    const rates = await prisma.mandiRate.findMany({
      where: { publicationId: publication },
      orderBy: { displayOrder: "asc" },
    });
    return { success: true, data: rates };
  });

  app.get("/articles/home", async (req) => {
    const { publication = "pub-vyapar-hi", lang = "hi" } = req.query as {
      publication?: string;
      lang?: string;
    };

    const now = new Date();
    const allPublished = await prisma.article.findMany({
      where: {
        publicationId: publication,
        OR: [
          { status: "PUBLISHED", publishedAt: { lte: now } },
          { status: "SCHEDULED", publishedAt: { lte: now } },
        ],
      },
      include: { category: true, translations: true },
      orderBy: { publishedAt: "desc" },
      take: 40,
    });

    const leadStory =
      allPublished.find((a) => a.isLeadStory) || allPublished[0] || null;
    const subLeads = allPublished
      .filter((a) => a.id !== leadStory?.id)
      .slice(0, 4);
    const breakingNews = allPublished
      .filter((a) => a.isBreaking)
      .slice(0, 6);

    return {
      success: true,
      publication,
      language: lang,
      data: {
        leadStory: leadStory ? serializeArticle(leadStory, lang) : null,
        subLeads: subLeads.map((a) => serializeArticle(a, lang)),
        breakingNews: breakingNews.map((a) => serializeArticle(a, lang)),
        allArticles: allPublished.map((a) => serializeArticle(a, lang)),
      },
    };
  });

  app.get("/articles/latest", async (req) => {
    const {
      publication = "pub-vyapar-hi",
      lang = "hi",
      category,
      q,
      limit = "24",
    } = req.query as {
      publication?: string;
      lang?: string;
      category?: string;
      q?: string;
      limit?: string;
    };

    const now = new Date();
    const take = Math.min(50, Math.max(1, parseInt(limit, 10) || 24));
    const where: Record<string, unknown> = {
      publicationId: publication,
      OR: [
        { status: "PUBLISHED", publishedAt: { lte: now } },
        { status: "SCHEDULED", publishedAt: { lte: now } },
      ],
    };

    if (category) {
      where.category = { slug: category };
    }

    if (q && q.trim()) {
      const term = q.trim();
      where.translations = {
        some: {
          OR: [
            { headline: { contains: term, mode: "insensitive" } },
            { summary: { contains: term, mode: "insensitive" } },
          ],
        },
      };
    }

    const articles = await prisma.article.findMany({
      where,
      include: { category: true, translations: true },
      orderBy: { publishedAt: "desc" },
      take,
    });

    return {
      success: true,
      count: articles.length,
      data: articles.map((a) => serializeArticle(a, lang)),
    };
  });

  app.get("/articles/:slug", async (req, reply) => {
    const { slug } = req.params as { slug: string };
    const { lang = "hi" } = req.query as { lang?: string };

    const trans = await prisma.articleTranslation.findFirst({
      where: { slug },
      select: { articleId: true },
    });

    if (!trans) {
      return reply.status(404).send({ success: false, error: "Article not found" });
    }

    const article = await prisma.article.findUnique({
      where: { id: trans.articleId },
      include: { category: true, translations: true },
    });

    const now = new Date();
    const isLive =
      article &&
      (article.status === "PUBLISHED" || article.status === "SCHEDULED") &&
      article.publishedAt.getTime() <= now.getTime();
    if (!article || !isLive) {
      return reply.status(404).send({ success: false, error: "Article not found" });
    }

    return {
      success: true,
      data: serializeArticle(article, lang),
    };
  });
};
