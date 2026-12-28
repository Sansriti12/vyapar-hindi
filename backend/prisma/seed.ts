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

  // Starter Vyapar Gujarati Articles (authentic bi-weekly market coverage)
  const guStarterArticles = [
    {
      slug: "vyapar-gujarati-cotton-export-outlook-2026",
      categoryId: "cat-textile",
      isLeadStory: true,
      isBreaking: true,
      imageUrl: "/images/articles/textile-loom.svg",
      authorName: "વ્યાપાર બ્યુરો, મુંબઈ",
      tags: ["કપાસ", "ટેક્સટાઇલ"],
      headline: "અમેરિકા, યુરોપ સાથે વેપાર કરારથી ગુજરાતના કાપડઉદ્યોગને સુવર્ણ સંધિ",
      summary: "સૌરાષ્ટ્ર અને સુરતની સ્પિનિંગ તથા ટેક્સટાઇલ મિલો માટે નવા નિકાસ ઓર્ડરમાં મજબૂત વધારાની અપેક્ષા.",
      paragraphs: [
        "મુંબઈ/સુરત. આંતરરાષ્ટ્રીય બજારમાં સ્થિરતા આવતા ગુજરાતની કપાસ, યાર્ન અને સિન્થેટિક કાપડ મિલોમાં નવી ખરીદી નીકળી છે.",
        "યુરોપ અને અમેરિકા સાથે ટેક્સટાઇલ વેપાર કરારના સકારાત્મક સંકેતોથી સુરત, અમદાવાદ અને રાજકોટના નિકાસકારોમાં ઉત્સાહ જોવા મળી રહ્યો છે.",
      ],
    },
    {
      slug: "vg-sebi-sme-ipo-framework-2026",
      categoryId: "cat-corporate",
      isBreaking: true,
      imageUrl: "/images/articles/corporate-tower.svg",
      authorName: "વ્યાપાર માર્કેટ ડેસ્ક",
      tags: ["SEBI", "SME IPO"],
      headline: "સેબીએ એસએમઈ આઇપીઓના માળખાને સરળ બનાવ્યું, રોકાણકારોનો વિશ્વાસ વધશે",
      summary: "નવા નિયમો હેઠળ પારદર્શિતા વધશે અને ગુજરાતની મધ્યમ કદની કંપનીઓને મૂડી એકત્ર કરવામાં સરળતા રહેશે.",
      paragraphs: [
        "મુંબઈ. બજાર નિયમનકાર સેબીએ એસએમઈ આઇપીઓ અને લિસ્ટિંગ પ્રક્રિયાને વધુ પારદર્શક બનાવવા માટે નવા માર્ગદર્શક નિયમો જાહેર કર્યા છે.",
      ],
    },
    {
      slug: "vg-unjha-jeera-mandi-arrivals-2026",
      categoryId: "cat-commodity",
      isSubLead: true,
      imageUrl: "/images/articles/spices-mandi.svg",
      authorName: "વ્યાપાર મંડી બ્યુરો",
      tags: ["ઊંઝા", "જીરું"],
      headline: "ઊંઝામાં નવા જીરુંની પરચૂરણ આવકનો આરંભ, નિકાસ માગ પર વેપારીઓની નજર",
      summary: "ઊંઝા અને રાજકોટ મંડીમાં નવા પાકની આવક સાથે હાજર ભાવમાં સ્થિરતા.",
      paragraphs: [
        "ઊંઝા. એશિયાની સૌથી મોટી મસાલા મંડી ઊંઝામાં નવા જીરુંની પરચૂરણ આવક શરૂ થતાં સ્થાનિક અને નિકાસ વેપારીઓમાં સક્રિયતા વધી છે.",
      ],
    },
    {
      slug: "vg-gst-faceless-assessment-relief-2026",
      categoryId: "cat-budget",
      imageUrl: "/images/articles/budget-policy.svg",
      authorName: "ટેક્સ અને નીતિ ડેસ્ક",
      tags: ["GST", "ઇન્કમ ટેક્સ"],
      headline: "ફેસલેસ એસેસમેન્ટમાં કરદાતાઓની સમસ્યા ઉકેલવા નાણાપ્રધાનની ખાતરી",
      summary: "વેપારીઓ અને એમએસએમઈ એકમોને જીએસટી અને આવકવેરા રિટર્ન પ્રક્રિયામાં ઝડપી નિકાલ મળશે.",
      paragraphs: [
        "નવી દિલ્હી. નાણા મંત્રાલયે ફેસલેસ એસેસમેન્ટ અને જીએસટી અપીલ પ્રક્રિયાને સરળ બનાવવા માટે વિશેષ ટાસ્ક ફોર્સની રચના કરી છે.",
      ],
    },
    {
      slug: "vg-gold-silver-copper-demand-2026",
      categoryId: "cat-commodity",
      imageUrl: "/images/articles/gold-bullion.svg",
      authorName: "ઝવેરી બજાર ડેસ્ક",
      tags: ["સોનું", "ચાંદી", "તાંબુ"],
      headline: "સોના-ચાંદી મોંઘાં થતાં ઔદ્યોગિક ક્ષેત્રે તાંબામાં માગ અને પૂછપરછ વધી",
      summary: "મુંબઈ ઝવેરી બજારમાં સોનું ₹78,450 પ્રતિ 10 ગ્રામની આસપાસ મજબૂત.",
      paragraphs: [
        "મુંબઈ. વૈશ્વિક બુલિયન બજારમાં તેજી વચ્ચે કિંમતી ધાતુઓની સાથે સાથે ઔદ્યોગિક તાંબાની માગમાં પણ નોંધપાત્ર ઉછાળો આવ્યો છે.",
      ],
    },
    {
      slug: "vg-gujarat-msme-industry-growth-2026",
      categoryId: "cat-udyog",
      imageUrl: "/images/articles/industry-port.svg",
      authorName: "ઉદ્યોગ બ્યુરો, અમદાવાદ",
      tags: ["MSME", "ઉદ્યોગ"],
      headline: "ગુજરાતના સિરામિક, ફાર્મા અને એન્જિનિયરિંગ ક્લસ્ટરોમાં નવા રોકાણનો વેગ",
      summary: "મોરબી, વાપી અને અંકલેશ્વર ઔદ્યોગિક વસાહતોમાં નિકાસ આધારિત વિસ્તરણ.",
      paragraphs: [
        "અમદાવાદ. રાજ્યના મુખ્ય ઔદ્યોગિક ક્લસ્ટરોમાં ગ્રીન એનર્જી અને ઓટોમેશન અપનાવતા ઉત્પાદન ખર્ચમાં ઘટાડો અને નિકાસ સ્પર્ધાત્મકતામાં વધારો થયો છે.",
      ],
    },
    {
      slug: "vg-editorial-rbi-upi-digital-rules-2026",
      categoryId: "cat-editorial-hi",
      imageUrl: "/images/articles/editorial-desk.svg",
      authorName: "તંત્રી વિભાગ",
      tags: ["તંત્રીલેખ", "UPI", "બેંકિંગ"],
      headline: "ડિજિટલ પેમેન્ટ, યુપીઆઈ ઍલર્ટ અને એમએસએમઈ ધિરાણના બદલાતા નિયમો",
      summary: "નવા વર્ષથી બેંકિંગ અને ડિજિટલ ફ્રૉડ નિયંત્રણ માટેના કડક પગલાં વેપારીઓ માટે સુરક્ષા કવચ બનશે.",
      paragraphs: [
        "સંપાદકીય. ભારતીય વેપાર જગતમાં ડિજિટલ વ્યવહારો વધવાની સાથે સાયબર સુરક્ષા અને પારદર્શક ધિરાણ વ્યવસ્થા સમયની મુખ્ય માંગ છે.",
      ],
    },
    {
      slug: "vg-nylon-yarn-anti-dumping-surat-2026",
      categoryId: "cat-vyapar-textile",
      imageUrl: "/images/articles/textile-loom.svg",
      authorName: "સુરત ટેક્સટાઇલ બ્યુરો",
      tags: ["સુરત", "યાર્ન"],
      headline: "નાયલોન અને પોલિએસ્ટર યાર્ન પર એન્ટિ-ડમ્પિંગ ડ્યૂટી મુદ્દે સુરત કાપડ બજારમાં ચર્ચા",
      summary: "વિવર્સ અને સ્પિનર્સ વચ્ચે કાચા માલના ભાવ સંતુલન માટે નીતિ સ્પષ્ટતાની માગ.",
      paragraphs: [
        "સુરત. કાપડ ઉદ્યોગના વિવિધ સંગઠનોએ આયાતી યાર્ન પરની ડ્યૂટી અને સ્થાનિક ઉત્પાદન ખર્ચ અંગે વાણિજ્ય મંત્રાલય સમક્ષ રજૂઆત કરી છે.",
      ],
    },
  ];

  for (const guArt of guStarterArticles) {
    const existingGu = await prisma.articleTranslation.findUnique({
      where: { slug_language: { slug: guArt.slug, language: "gu" } },
    });
    if (!existingGu) {
      await prisma.article.create({
        data: {
          publicationId: "pub-vyapar-gu",
          categoryId: guArt.categoryId,
          status: "PUBLISHED",
          isBreaking: Boolean(guArt.isBreaking),
          isLeadStory: Boolean(guArt.isLeadStory),
          isSubLead: Boolean(guArt.isSubLead),
          featuredImageUrl: guArt.imageUrl,
          authorName: guArt.authorName,
          tags: guArt.tags,
          translations: {
            create: {
              language: "gu",
              slug: guArt.slug,
              headline: guArt.headline,
              summary: guArt.summary,
              paragraphs: guArt.paragraphs,
              readTimeMinutes: 3,
            },
          },
        },
      });
    }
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

  const guMandiRates = [
    { id: "vg-gold", commodityHi: "સોનું (24K)", commodityGu: "સોનું (24K)", marketCenter: "મુંબઈ ઝવેરી બજાર", unit: "10 ગ્રામ", rate: "₹78,450", change: "+₹320", isUp: true },
    { id: "vg-silver", commodityHi: "ચાંદી (999)", commodityGu: "ચાંદી (999)", marketCenter: "મુંબઈ ઝવેરી બજાર", unit: "1 કિગ્રા", rate: "₹92,300", change: "+₹540", isUp: true },
    { id: "vg-cotton", commodityHi: "કપાસ (શંકર-6)", commodityGu: "કપાસ (શંકર-6)", marketCenter: "રાજકોટ મંડી", unit: "1 કેન્ડી", rate: "₹56,800", change: "+₹400", isUp: true },
    { id: "vg-jeera", commodityHi: "જીરું (ક્વોલિટી)", commodityGu: "જીરું (ક્વોલિટી)", marketCenter: "ઊંઝા મંડી", unit: "20 કિગ્રા", rate: "₹4,980", change: "+₹85", isUp: true },
    { id: "vg-groundnut", commodityHi: "મગફળી તેલ", commodityGu: "મગફળી તેલ", marketCenter: "અમદાવાદ મંડી", unit: "15 કિગ્રા", rate: "₹2,410", change: "-₹20", isUp: false },
  ];
  for (let i = 0; i < guMandiRates.length; i++) {
    const gm = guMandiRates[i];
    await prisma.mandiRate.upsert({
      where: { id: gm.id },
      update: { rate: gm.rate, change: gm.change, isUp: gm.isUp, displayOrder: i + 1 },
      create: {
        id: gm.id,
        publicationId: "pub-vyapar-gu",
        commodityHi: gm.commodityHi,
        commodityGu: gm.commodityGu,
        marketCenter: gm.marketCenter,
        unit: gm.unit,
        rate: gm.rate,
        change: gm.change,
        isUp: gm.isUp,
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
    where: { code: "VG_EPAPER_ANNUAL" },
    update: {
      nameGu: "વ્યાપાર ગુજરાતી ડિજિટલ ઈ-પેપર (૧ વર્ષ)",
      priceInr: 100.0,
      isActive: true,
      features: ["દ્વિ-સાપ્તાહિક તમામ પૃષ્ઠો", "ડિજિટલ ટેક્સ્ટ વ્યૂ", "૧ વર્ષનું આર્કાઇવ"],
    },
    create: {
      id: "plan-vg-annual-100",
      publicationId: "pub-vyapar-gu",
      code: "VG_EPAPER_ANNUAL",
      nameHi: "व्यापार गुजराती डिजिटल ई-पेपर (1 वर्ष)",
      nameGu: "વ્યાપાર ગુજરાતી ડિજિટલ ઈ-પેપર (૧ વર્ષ)",
      priceInr: 100.0,
      durationDays: 365,
      features: ["દ્વિ-સાપ્તાહિક તમામ પૃષ્ઠો", "ડિજિટલ ટેક્સ્ટ વ્યૂ", "૧ વર્ષનું આર્કાઇવ"],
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
