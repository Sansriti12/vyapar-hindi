import type { CategoryMeta, CategorySlug } from "@/lib/types";

export const VYAPAR_CATEGORIES: CategoryMeta[] = [
  {
    id: "cat-mukhya-samachar",
    slug: "mukhya-samachar",
    nameHi: "मुख्य समाचार",
    nameEn: "Main News",
    descriptionHi: "राष्ट्रीय और अंतर्राष्ट्रीय व्यापार, नीति तथा प्रमुख आर्थिक समाचार",
    showInNav: true,
  },
  {
    id: "cat-udyog",
    slug: "udyog",
    nameHi: "उद्योग",
    nameEn: "Industry",
    descriptionHi: "उद्योग जगत, चैंबर्स ऑफ कॉमर्स, एमएसएमई और बैंकिंग नीति समाचार",
    showInNav: true,
  },
  {
    id: "cat-corporate",
    slug: "corporate",
    nameHi: "कॉर्पोरेट",
    nameEn: "Corporate",
    descriptionHi: "कॉर्पोरेट वित्त, आईपीओ, बॉन्ड और बड़े औद्योगिक समूहों की खबरें",
    showInNav: true,
  },
  {
    id: "cat-company-news",
    slug: "company-news",
    nameHi: "कंपनी समाचार",
    nameEn: "Company News",
    descriptionHi: "लिस्टेड कंपनियों के तिमाही नतीजे, सौदे और नियामकीय अपडेट",
    showInNav: false,
  },
  {
    id: "cat-commodity",
    slug: "commodity",
    nameHi: "कमोडिटी",
    nameEn: "Commodities",
    descriptionHi: "कपास, तिलहन, मसाले, दलहन, सर्राफा और मंडी भाव के ताजा विश्लेषण",
    showInNav: true,
  },
  {
    id: "cat-textile",
    slug: "textile",
    nameHi: "टेक्सटाइल",
    nameEn: "Textiles",
    descriptionHi: "पावरलूम, यार्न, सूरत कपड़ा बाजार और टेक्सटाइल निर्यात समाचार",
    showInNav: true,
  },
  {
    id: "cat-vyapar-textile",
    slug: "vyapar-textile",
    nameHi: "व्यापार टेक्सटाइल",
    nameEn: "Vyapar Textile",
    descriptionHi: "होलसेल कपड़ा व्यापार, साड़ी-लहंगा, सूटिंग-शर्टिंग और सीजनल डिमांड",
    showInNav: false,
  },
  {
    id: "cat-editorial-hi",
    slug: "editorial",
    nameHi: "संपादकीय",
    nameEn: "Editorial",
    descriptionHi: "आर्थिक नीतियों और बाजार की दिशा पर संपादकीय विश्लेषण",
    showInNav: true,
  },
  {
    id: "cat-columns-hi",
    slug: "columns",
    nameHi: "स्तंभ लेख",
    nameEn: "Columns",
    descriptionHi: "बाजार विशेषज्ञों और वरिष्ठ आर्थिक पत्रकारों के विशेष स्तंभ",
    showInNav: false,
  },
  {
    id: "cat-budget",
    slug: "budget",
    nameHi: "बजट",
    nameEn: "Budget & Policy",
    descriptionHi: "केंद्रीय बजट, जीएसटी, आयात-निर्यात शुल्क और कर सुधार अपडेट",
    showInNav: true,
  },
];

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return VYAPAR_CATEGORIES.find((c) => c.slug === slug);
}

export const NAV_CATEGORIES = VYAPAR_CATEGORIES.filter((c) => c.showInNav);

export const EXPLORER_TAB_SLUGS: ("all" | CategorySlug)[] = [
  "all",
  "textile",
  "vyapar-textile",
  "commodity",
  "udyog",
  "budget",
];
