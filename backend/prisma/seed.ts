import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth.js";
import { VYAPAR_CATEGORIES } from "../../src/lib/data/categories.js";
import {
  MANDI_COMMODITY_RATES,
  MOCK_ARTICLES,
  MOCK_EPAPER_EDITIONS,
} from "../../src/lib/data/mockDataset.js";

const prisma = new PrismaClient();

const GU_CATEGORY_NAMES: Record<string, string> = {
  "mukhya-samachar": "મુખ્ય સમાચાર",
  udyog: "ઉદ્યોગ",
  corporate: "કોર્પોરેટ",
  "company-news": "કંપની સમાચાર",
  commodity: "કોમોડિટી",
  textile: "ટેક્સટાઇલ",
  "vyapar-textile": "વ્યાપાર ટેક્સટાઇલ",
  editorial: "તંત્રીલેખ",
  columns: "કટાર લેખ",
  budget: "બજેટ",
};

async function main() {
  console.log("Seeding Vyapar Hub (Vyapar Hindi + Vyapar Gujarati)...");

  // 1. Publications
  await prisma.publication.upsert({
    where: { id: "pub-vyapar-hi" },
    update: { isActive: true },
    create: {
      id: "pub-vyapar-hi",
      code: "VH",
      slug: "vyapar-hindi",
      frequency: "WEEKLY_NEWSPAPER",
      defaultLanguage: "hi",
      nameHi: "व्यापार हिंदी",
      nameGu: "વ્યાપાર હિન્દી",
      nameEn: "Vyapar Hindi",
      taglineHi: "व्यापार, उद्योग, टेक्सटाइल और कमोडिटी पत्रकारिता",
      establishedYear: 1986,
      primaryCity: "Mumbai",
      websiteUrl: "https://vyaparhindi.com",
      epaperFreePreviewPages: 1,
    },
  });

  await prisma.publication.upsert({
    where: { id: "pub-vyapar-gu" },
    update: { isActive: true },
    create: {
      id: "pub-vyapar-gu",
      code: "VG",
      slug: "vyapar-gujarati",
      frequency: "BIWEEKLY_NEWSPAPER",
      defaultLanguage: "gu",
      nameHi: "व्यापार गुजराती",
      nameGu: "વ્યાપાર (ગુજરાતી)",
      nameEn: "Vyapar Gujarati",
      taglineGu: "ભારતનું પ્રથમ આર્થિક દ્વિ-સાપ્તાહિક (બુધ અને શનિ)",
      establishedYear: 1949,
      primaryCity: "Mumbai",
      websiteUrl: "https://vyapar.janmabhoominewspapers.com",
      epaperFreePreviewPages: 1,
    },
  });

  // 2. Categories
  for (let i = 0; i < VYAPAR_CATEGORIES.length; i++) {
    const c = VYAPAR_CATEGORIES[i];
    await prisma.category.upsert({
      where: { id: c.id },
      update: {
        nameHi: c.nameHi,
        nameGu: GU_CATEGORY_NAMES[c.slug] || c.nameHi,
        nameEn: c.nameEn,
        displayOrder: i + 1,
      },
      create: {
        id: c.id,
        slug: c.slug,
        nameHi: c.nameHi,
        nameGu: GU_CATEGORY_NAMES[c.slug] || c.nameHi,
        nameEn: c.nameEn,
        descriptionHi: c.descriptionHi,
        displayOrder: i + 1,
        showInNav: Boolean(c.showInNav),
      },
    });
  }

  // 3. Vyapar Hindi Articles
  for (const art of MOCK_ARTICLES) {
    const cat = VYAPAR_CATEGORIES.find((c) => c.slug === art.categorySlug);
    if (!cat) continue;

    const existingTrans = await prisma.articleTranslation.findUnique({
      where: { slug_language: { slug: art.slug, language: "hi" } },
    });
    if (existingTrans) {
      await prisma.article.update({
        where: { id: existingTrans.articleId },
        data: {
          featuredImageUrl: art.imageUrl,
          imageCaption: art.imageCaption,
          publishedAt: new Date(art.publishedAt),
        },
      });
      await prisma.articleTranslation.update({
        where: { id: existingTrans.id },
        data: {
          headline: art.headline,
          summary: art.summary,
          paragraphs: art.paragraphs,
        },
      });
      continue;
    }

    await prisma.article.create({
      data: {
        publicationId: "pub-vyapar-hi",
        categoryId: cat.id,
        status: "PUBLISHED",
        isBreaking: Boolean(art.isBreaking),
        isLeadStory: Boolean(art.isLeadStory),
        isSubLead: Boolean(art.isSubLead),
        isPaywalled: Boolean(art.isPaywalled),
        epaperPageNumber: art.epaperPageNumber ?? null,
        featuredImageUrl: art.imageUrl,
        imageCaption: art.imageCaption,
        authorName: art.authorName,
        authorRole: art.authorRole,
        tags: art.tags,
        publishedAt: new Date(art.publishedAt),
        translations: {
          create: {
            language: "hi",
            slug: art.slug,
            headline: art.headline,
            summary: art.summary,
            paragraphs: art.paragraphs,
            readTimeMinutes: art.readTimeMinutes,
          },
        },
      },
    });
  }

  // Starter Vyapar Gujarati Article (verifies multi-tenant separation)
  const guSlug = "vyapar-gujarati-cotton-export-outlook-2026";
  const existingGu = await prisma.articleTranslation.findUnique({
    where: { slug_language: { slug: guSlug, language: "gu" } },
  });
  if (!existingGu) {
    await prisma.article.create({
      data: {
        publicationId: "pub-vyapar-gu",
        categoryId: "cat-textile",
        status: "PUBLISHED",
        isLeadStory: true,
        featuredImageUrl: "/images/articles/textile-loom.svg",
        authorName: "વ્યાપાર બ્યુરો, મુંબઈ",
        tags: ["કપાસ", "ટેક્સટાઇલ"],
        translations: {
          create: {
            language: "gu",
            slug: guSlug,
            headline: "ભારતીય કપાસ અને યાર્ન નિકાસમાં આગામી ક્વાર્ટરમાં મજબૂત સુધારાની અપેક્ષા",
            summary: "સૌરાષ્ટ્ર અને ગુજરાતની સ્પિનિંગ મિલો માટે નવા નિકાસ ઓર્ડરમાં વધારો.",
            paragraphs: [
              "મુંબઈ/રાજકોટ. આંતરરાષ્ટ્રીય બજારમાં સ્થિરતા આવતા ગુજરાતની કપાસ અને યાર્ન મિલોમાં નવી ખરીદી નીકળી છે.",
            ],
            readTimeMinutes: 3,
          },
        },
      },
    });
  }

  // 4. Mandi Rates
  for (let i = 0; i < MANDI_COMMODITY_RATES.length; i++) {
    const m = MANDI_COMMODITY_RATES[i];
    await prisma.mandiRate.upsert({
      where: { id: m.id },
      update: {
        rate: m.rate,
        change: m.change,
        isUp: m.isUp,
        displayOrder: i + 1,
      },
      create: {
        id: m.id,
        publicationId: "pub-vyapar-hi",
        commodityHi: m.commodityHi,
        marketCenter: m.marketCenter,
        unit: m.unit,
        rate: m.rate,
        change: m.change,
        isUp: m.isUp,
        displayOrder: i + 1,
      },
    });
  }

  // 5. e-Paper Editions & Pages
  for (const ed of MOCK_EPAPER_EDITIONS) {
    await prisma.ePaperEdition.upsert({
      where: { id: ed.id },
      update: { status: "PUBLISHED" },
      create: {
        id: ed.id,
        publicationId: "pub-vyapar-hi",
        editionDate: ed.editionDate,
        displayDateHi: ed.displayDateHi,
        periodLabelHi: ed.periodLabelHi,
        volumeLabel: ed.volumeLabel,
        cityHi: ed.cityHi,
        coverPrice: ed.coverPrice,
        totalPages: ed.totalPages,
        freePreviewPages: ed.freePreviewPages,
        pdfFilename: ed.pdfFilename,
        status: "PUBLISHED",
      },
    });

    for (const pg of ed.pages) {
      await prisma.ePaperPage.upsert({
        where: { id: pg.id },
        update: { leadHeadline: pg.leadHeadline },
        create: {
          id: pg.id,
          editionId: ed.id,
          pageNumber: pg.pageNumber,
          sectionHi: pg.sectionHi,
          isFreePreview: pg.isFreePreview,
          accentColor: pg.accentColor,
          leadHeadline: pg.leadHeadline,
          secondaryHeadlines: pg.secondaryHeadlines,
        },
      });

      const existingHotspots = await prisma.ePaperHotspot.count({
        where: { pageId: pg.id },
      });
      if (existingHotspots === 0 && pg.hotspots.length > 0) {
        await prisma.ePaperHotspot.createMany({
          data: pg.hotspots.map((hs) => ({
            pageId: pg.id,
            xPercent: hs.xPercent,
            yPercent: hs.yPercent,
            widthPercent: hs.widthPercent,
            heightPercent: hs.heightPercent,
            headline: hs.headline,
            subHeadline: hs.subHeadline || null,
            categoryHi: hs.categoryHi,
            bodyParagraphs: hs.bodyParagraphs,
            articleSlug: hs.articleSlug || null,
          })),
        });
      }
    }
  }

  // 6. Subscription Plans
  await prisma.subscriptionPlan.upsert({
    where: { id: "plan-vh-annual-250" },
    update: { priceInr: 250.0, isActive: true },
    create: {
      id: "plan-vh-annual-250",
      publicationId: "pub-vyapar-hi",
      code: "VH_EPAPER_ANNUAL",
      nameHi: "व्यापार हिंदी डिजिटल ई-पेपर (1 वर्ष)",
      priceInr: 250.0,
      durationDays: 365,
      features: [
        "सभी 10 ई-पेपर पृष्ठ",
        "साफ़ डिजिटल टेक्स्ट रीडर",
        "दैनिक PDF डाउनलोड व 1 साल आर्काइव",
      ],
    },
  });

  await prisma.subscriptionPlan.upsert({
    where: { id: "plan-vg-annual-500" },
    update: { priceInr: 500.0, isActive: true },
    create: {
      id: "plan-vg-annual-500",
      publicationId: "pub-vyapar-gu",
      code: "VG_EPAPER_ANNUAL",
      nameHi: "व्यापार गुजराती डिजिटल ई-पेपर (1 वर्ष)",
      nameGu: "વ્યાપાર ગુજરાતી ડિજિટલ ઈ-પેપર (વાર્ષિક)",
      priceInr: 500.0,
      durationDays: 365,
      features: ["દ્વિ-સાપ્તાહિક તમામ પૃષ્ઠો", "ડિજિટલ ટેક્સ્ટ વ્યૂ", "PDF આર્કાઇવ"],
    },
  });

  // 7. Initial Unified Vyapar Admin User
  const adminEmail = (
    process.env.ADMIN_INITIAL_EMAIL || "admin@vyaparhindi.com"
  ).toLowerCase();
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || "Vyapar@2026";
  await prisma.staffUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      fullName: "Vyapar Hub Admin",
      passwordHash: hashPassword(adminPassword),
      role: "ADMIN",
    },
  });

  console.log("Vyapar Hub database seeded successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
