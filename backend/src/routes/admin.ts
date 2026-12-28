import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import {
  generateSessionToken,
  hashToken,
  verifyPassword,
} from "../lib/auth.js";
import { translateArticleToEn } from "../lib/translate.js";
import { extractPageHotspotsFromPdf } from "../lib/epaperHotspots.js";

async function requireStaffAuth(req: FastifyRequest, reply: FastifyReply) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    return reply.status(401).send({ success: false, error: "Admin token required" });
  }

  const session = await prisma.staffSession.findFirst({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
    include: { staff: true },
  });

  if (!session) {
    return reply.status(401).send({ success: false, error: "Invalid or expired admin session" });
  }
}

const createArticleSchema = z.object({
  publicationId: z.enum(["pub-vyapar-hi", "pub-vyapar-gu"]),
  categoryId: z.string().min(2),
  language: z.enum(["hi", "gu", "en"]).default("hi"),
  slug: z.string().min(3).optional(),
  headline: z.string().min(3),
  summary: z.string().optional().default(""),
  paragraphs: z.array(z.string()).min(1),
  featuredImageUrl: z.string().optional(),
  authorName: z.string().optional(),
  isBreaking: z.boolean().default(false),
  isLeadStory: z.boolean().default(false),
  scheduledAt: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

const updateArticleSchema = z.object({
  categoryId: z.string().min(2).optional(),
  language: z.enum(["hi", "gu", "en"]).default("hi"),
  headline: z.string().min(3).optional(),
  summary: z.string().optional(),
  paragraphs: z.array(z.string()).min(1).optional(),
  featuredImageUrl: z.string().optional(),
  isBreaking: z.boolean().optional(),
  isLeadStory: z.boolean().optional(),
  scheduledAt: z.string().optional(),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"]).optional(),
  tags: z.array(z.string()).optional(),
});

const updateMandiSchema = z.object({
  id: z.string().min(2),
  publicationId: z.enum(["pub-vyapar-hi", "pub-vyapar-gu"]).default("pub-vyapar-hi"),
  commodityHi: z.string().min(2),
  commodityGu: z.string().optional(),
  marketCenter: z.string().min(2),
  unit: z.string().min(1),
  rate: z.string().min(1),
  change: z.string().min(1),
  isUp: z.boolean().default(true),
  displayOrder: z.number().int().default(0),
});

const hotspotSchema = z.object({
  xPercent: z.number().min(0).max(100),
  yPercent: z.number().min(0).max(100),
  widthPercent: z.number().min(1).max(100),
  heightPercent: z.number().min(1).max(100),
  headline: z.string().min(3),
  subHeadline: z.string().optional(),
  categoryHi: z.string().default("मुख्य समाचार"),
  bodyParagraphs: z.array(z.string()).default([]),
  articleSlug: z.string().optional(),
});

export const adminRoutes: FastifyPluginAsync = async (app) => {
  app.post("/auth/login", async (req, reply) => {
    const body = req.body as { email?: string; password?: string };
    const email = (body.email || "").toLowerCase().trim();
    const password = body.password || "";

    const staff = await prisma.staffUser.findUnique({ where: { email } });
    if (!staff || !verifyPassword(password, staff.passwordHash)) {
      return reply.status(401).send({ success: false, error: "Invalid admin credentials" });
    }

    const { raw, hash } = generateSessionToken();
    await prisma.staffSession.create({
      data: {
        staffId: staff.id,
        tokenHash: hash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      success: true,
      token: raw,
      user: {
        id: staff.id,
        email: staff.email,
        fullName: staff.fullName,
        role: staff.role,
        permittedPublications: ["pub-vyapar-hi", "pub-vyapar-gu"],
      },
    };
  });

  app.get("/stats", { preHandler: requireStaffAuth }, async () => {
    const [hiArticles, guArticles, editions, subscribers] = await Promise.all([
      prisma.article.count({ where: { publicationId: "pub-vyapar-hi" } }),
      prisma.article.count({ where: { publicationId: "pub-vyapar-gu" } }),
      prisma.ePaperEdition.count(),
      prisma.userSubscription.count({ where: { status: "ACTIVE" } }),
    ]);
    return {
      success: true,
      stats: { hiArticles, guArticles, editions, activeSubscriptions: subscribers },
    };
  });

  // List Articles for Admin
  app.get("/articles", { preHandler: requireStaffAuth }, async (req) => {
    const { publication = "pub-vyapar-hi", q = "" } = req.query as {
      publication?: string;
      q?: string;
    };

    const where: Record<string, unknown> = { publicationId: publication };
    if (q.trim()) {
      where.translations = {
        some: { headline: { contains: q.trim(), mode: "insensitive" } },
      };
    }

    const articles = await prisma.article.findMany({
      where,
      include: { category: true, translations: true },
      orderBy: { publishedAt: "desc" },
      take: 60,
    });

    return { success: true, data: articles };
  });

  // Create Article
  app.post("/articles", { preHandler: requireStaffAuth }, async (req, reply) => {
    const parsed = createArticleSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors[0]?.message || "Invalid article data",
      });
    }

    const d = parsed.data;
    const autoSlug =
      d.slug?.trim() ||
      `news-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const autoSummary =
      d.summary?.trim() || d.paragraphs[0]?.slice(0, 180) || d.headline;

    const translationsToCreate: Array<{
      language: string;
      slug: string;
      headline: string;
      summary: string;
      paragraphs: string[];
    }> = [
      {
        language: d.language,
        slug: autoSlug,
        headline: d.headline,
        summary: autoSummary,
        paragraphs: d.paragraphs,
      },
    ];

    if (d.language === "hi" || d.language === "gu") {
      const en = await translateArticleToEn({
        headline: d.headline,
        summary: autoSummary,
        paragraphs: d.paragraphs,
        sourceLang: d.language,
      });
      translationsToCreate.push({
        language: "en",
        slug: autoSlug,
        headline: en.headline,
        summary: en.summary,
        paragraphs: en.paragraphs,
      });
    }

    const scheduledDate = d.scheduledAt ? new Date(d.scheduledAt) : null;
    const isScheduledFuture = Boolean(
      scheduledDate &&
        !Number.isNaN(scheduledDate.getTime()) &&
        scheduledDate.getTime() > Date.now()
    );

    const created = await prisma.article.create({
      data: {
        publicationId: d.publicationId,
        categoryId: d.categoryId,
        status: isScheduledFuture ? "SCHEDULED" : "PUBLISHED",
        publishedAt: isScheduledFuture && scheduledDate ? scheduledDate : new Date(),
        isBreaking: d.isBreaking,
        isLeadStory: d.isLeadStory,
        featuredImageUrl: d.featuredImageUrl || "/images/articles/trade-shipping.jpg",
        authorName:
          d.authorName ||
          (d.publicationId === "pub-vyapar-gu" ? "વ્યાપાર સમાચાર બ્યુરો" : "व्यापार समाचार ब्यूरो"),
        tags: d.tags,
        translations: {
          create: translationsToCreate,
        },
      },
      include: { translations: true, category: true },
    });

    return reply.status(201).send({ success: true, data: created });
  });

  // Upload Custom Article Image
  app.post("/upload-image", { preHandler: requireStaffAuth }, async (req, reply) => {
    const file = await req.file();
    if (!file) {
      return reply.status(400).send({ success: false, error: "Image file is required" });
    }

    const ext = path.extname(file.filename || "").toLowerCase();
    const allowedExts = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
    const safeExt = allowedExts.has(ext) ? ext : ".jpg";

    const articlesDir = path.resolve(process.cwd(), "storage", "articles");
    fs.mkdirSync(articlesDir, { recursive: true });
    const filename = `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}${safeExt}`;
    const targetPath = path.join(articlesDir, filename);

    const buffer = await file.toBuffer();
    fs.writeFileSync(targetPath, buffer);

    return reply.status(201).send({
      success: true,
      url: `/uploads/articles/${filename}`,
    });
  });

  // Update Article
  app.put("/articles/:id", { preHandler: requireStaffAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    const parsed = updateArticleSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors[0]?.message || "Invalid update data",
      });
    }

    const d = parsed.data;
    const existing = await prisma.article.findUnique({
      where: { id },
      include: { translations: true },
    });
    if (!existing) {
      return reply.status(404).send({ success: false, error: "Article not found" });
    }

    const scheduledDate = d.scheduledAt ? new Date(d.scheduledAt) : null;
    const isScheduledFuture = Boolean(
      scheduledDate &&
        !Number.isNaN(scheduledDate.getTime()) &&
        scheduledDate.getTime() > Date.now()
    );

    const updated = await prisma.article.update({
      where: { id },
      data: {
        ...(d.categoryId ? { categoryId: d.categoryId } : {}),
        ...(d.featuredImageUrl !== undefined ? { featuredImageUrl: d.featuredImageUrl } : {}),
        ...(d.isBreaking !== undefined ? { isBreaking: d.isBreaking } : {}),
        ...(d.isLeadStory !== undefined ? { isLeadStory: d.isLeadStory } : {}),
        ...(d.scheduledAt !== undefined
          ? isScheduledFuture && scheduledDate
            ? { status: "SCHEDULED", publishedAt: scheduledDate }
            : { status: "PUBLISHED", publishedAt: new Date() }
          : d.status
          ? { status: d.status }
          : {}),
        ...(d.tags ? { tags: d.tags } : {}),
      },
    });

    const targetTrans =
      existing.translations.find((t) => t.language === d.language) ||
      existing.translations[0];
    if (targetTrans && (d.headline || d.summary || d.paragraphs)) {
      const nextHeadline = d.headline || targetTrans.headline;
      const nextSummary = d.summary ?? targetTrans.summary;
      const nextParagraphs =
        d.paragraphs ||
        (Array.isArray(targetTrans.paragraphs)
          ? (targetTrans.paragraphs as string[])
          : []);

      await prisma.articleTranslation.update({
        where: { id: targetTrans.id },
        data: {
          ...(d.headline ? { headline: d.headline } : {}),
          ...(d.summary ? { summary: d.summary } : {}),
          ...(d.paragraphs ? { paragraphs: d.paragraphs } : {}),
        },
      });

      if (targetTrans.language === "hi" || targetTrans.language === "gu") {
        const en = await translateArticleToEn({
          headline: nextHeadline,
          summary: nextSummary,
          paragraphs: nextParagraphs,
          sourceLang: targetTrans.language,
        });
        await prisma.articleTranslation.upsert({
          where: {
            articleId_language: { articleId: id, language: "en" },
          },
          create: {
            articleId: id,
            language: "en",
            slug: targetTrans.slug,
            headline: en.headline,
            summary: en.summary,
            paragraphs: en.paragraphs,
          },
          update: {
            headline: en.headline,
            summary: en.summary,
            paragraphs: en.paragraphs,
          },
        });
      }
    }

    return { success: true, data: updated };
  });

  // Delete Article
  app.delete("/articles/:id", { preHandler: requireStaffAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    try {
      await prisma.article.delete({ where: { id } });
      return { success: true };
    } catch {
      return reply.status(404).send({ success: false, error: "Article not found" });
    }
  });

  // Update Mandi Rate
  app.post("/mandi-rates", { preHandler: requireStaffAuth }, async (req, reply) => {
    const parsed = updateMandiSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors[0]?.message || "Invalid mandi rate payload",
      });
    }

    const d = parsed.data;
    const saved = await prisma.mandiRate.upsert({
      where: { id: d.id },
      update: d,
      create: d,
    });

    return { success: true, data: saved };
  });

  // List e-Paper Editions for Admin
  app.get("/epaper/editions", { preHandler: requireStaffAuth }, async (req) => {
    const { publication = "pub-vyapar-hi" } = req.query as { publication?: string };
    const editions = await prisma.ePaperEdition.findMany({
      where: { publicationId: publication },
      include: { pages: { orderBy: { pageNumber: "asc" } } },
      orderBy: { editionDate: "desc" },
    });
    return { success: true, editions };
  });

  // Upload Multipart PDF (auto-splits into PNG page images using pdf-to-img)
  app.post("/epaper/editions", { preHandler: requireStaffAuth }, async (req, reply) => {
    const fields: Record<string, string> = {};
    let pdfBuffer: Buffer | null = null;
    let uploadedFilename = "edition.pdf";

    if (req.isMultipart()) {
      const parts = req.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          uploadedFilename = part.filename || "edition.pdf";
          pdfBuffer = await part.toBuffer();
        } else {
          fields[part.fieldname] = String(part.value || "");
        }
      }
    } else {
      Object.assign(fields, (req.body as Record<string, string>) || {});
    }

    const publicationId =
      fields.publicationId === "pub-vyapar-gu" ? "pub-vyapar-gu" : "pub-vyapar-hi";
    const editionDate = fields.editionDate || new Date().toISOString().slice(0, 10);
    const displayDateHi = fields.displayDateHi || editionDate;
    const periodLabelHi = fields.periodLabelHi || displayDateHi;
    const volumeLabel = fields.volumeLabel || "वर्ष : 40";
    const cityHi = fields.cityHi || "मुंबई संस्करण";
    const editionId = `edition-${publicationId}-${editionDate}-${Date.now()}`;

    const pagesData: Array<{
      id: string;
      pageNumber: number;
      sectionHi: string;
      isFreePreview: boolean;
      leadHeadline: string;
      secondaryHeadlines: string[];
      imageUrl: string | null;
      hotspots?: {
        create: Array<{
          xPercent: number;
          yPercent: number;
          widthPercent: number;
          heightPercent: number;
          headline: string;
          categoryHi: string;
          bodyParagraphs: string[];
        }>;
      };
    }> = [];

    if (pdfBuffer && pdfBuffer.length > 0) {
      const outDir = path.resolve(process.cwd(), "storage", "epaper", editionId);
      fs.mkdirSync(outDir, { recursive: true });
      const pdfPath = path.join(outDir, uploadedFilename);
      fs.writeFileSync(pdfPath, pdfBuffer);

      const extractedHotspots = await extractPageHotspotsFromPdf(pdfBuffer);
      const { pdf } = await import("pdf-to-img");
      const document = await pdf(pdfPath, { scale: 3 });
      let pageNum = 1;
      for await (const imageBuffer of document) {
        const imgName = `page-${pageNum}.png`;
        fs.writeFileSync(path.join(outDir, imgName), imageBuffer);
        const pageBlocks = extractedHotspots.get(pageNum) || [];
        const sectionHi = pageNum === 1 ? "मुख्य पृष्ठ" : `पृष्ठ ${pageNum}`;
        pagesData.push({
          id: `${editionId}-p${pageNum}`,
          pageNumber: pageNum,
          sectionHi,
          isFreePreview: pageNum === 1,
          leadHeadline: pageBlocks[0]?.headlineText || `${displayDateHi} — पृष्ठ ${pageNum}`,
          secondaryHeadlines: pageBlocks.slice(1).map((b) => b.headlineText),
          imageUrl: `/uploads/epaper/${editionId}/${imgName}`,
          ...(pageBlocks.length > 0
            ? {
                hotspots: {
                  create: pageBlocks.map((b) => ({
                    xPercent: b.xPercent,
                    yPercent: b.yPercent,
                    widthPercent: b.widthPercent,
                    heightPercent: b.heightPercent,
                    headline: b.headlineText,
                    categoryHi: sectionHi,
                    bodyParagraphs: [b.bodyText],
                  })),
                },
              }
            : {}),
        });
        pageNum++;
      }
    }

    if (!pdfBuffer || pdfBuffer.length === 0) {
      return reply.status(400).send({
        success: false,
        error: "Please select a valid PDF file to upload.",
      });
    }

    const created = await prisma.ePaperEdition.create({
      data: {
        id: editionId,
        publicationId,
        editionDate,
        displayDateHi,
        periodLabelHi,
        volumeLabel,
        cityHi,
        totalPages: pagesData.length,
        freePreviewPages: 1,
        pdfFilename: uploadedFilename,
        status: "PUBLISHED",
        pages: { create: pagesData },
      },
      include: { pages: { orderBy: { pageNumber: "asc" } } },
    });

    return reply.status(201).send({ success: true, edition: created });
  });

  // Delete e-Paper Edition
  app.delete("/epaper/editions/:id", { preHandler: requireStaffAuth }, async (req, reply) => {
    const { id } = req.params as { id: string };
    try {
      await prisma.ePaperEdition.delete({ where: { id } });
      return { success: true };
    } catch {
      return reply.status(404).send({ success: false, error: "Edition not found" });
    }
  });

  // Add Hotspot to an e-Paper Page
  app.post(
    "/epaper/pages/:pageId/hotspots",
    { preHandler: requireStaffAuth },
    async (req, reply) => {
      const { pageId } = req.params as { pageId: string };
      const parsed = hotspotSchema.safeParse(req.body);
      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: parsed.error.errors[0]?.message || "Invalid hotspot payload",
        });
      }

      const d = parsed.data;
      const hotspot = await prisma.ePaperHotspot.create({
        data: {
          pageId,
          xPercent: d.xPercent,
          yPercent: d.yPercent,
          widthPercent: d.widthPercent,
          heightPercent: d.heightPercent,
          headline: d.headline,
          subHeadline: d.subHeadline || null,
          categoryHi: d.categoryHi,
          bodyParagraphs: d.bodyParagraphs,
          articleSlug: d.articleSlug || null,
        },
      });
      return reply.status(201).send({ success: true, data: hotspot });
    }
  );

  // List Active Subscribers & Recent Orders
  app.get("/subscribers", { preHandler: requireStaffAuth }, async () => {
    const subscribers = await prisma.subscriber.findMany({
      include: {
        subscriptions: {
          include: { plan: true },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return {
      success: true,
      subscribers: subscribers.map((s) => ({
        id: s.id,
        email: s.email,
        fullName: s.fullName,
        createdAt: s.createdAt,
        subscriptions: s.subscriptions,
      })),
    };
  });
};
