"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Clock,
  MapPin,
  RotateCcw,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useLocalizedArticles } from "@/lib/useTranslatedArticles";
import type { ArticleItem, CategoryMeta } from "@/lib/types";

interface SubBeatOption {
  id: string;
  label: string;
  keywords: string[];
}

const SUB_BEATS_BY_CATEGORY: Record<string, SubBeatOption[]> = {
  textile: [
    { id: "all", label: "सभी", keywords: [] },
    { id: "cotton-yarn", label: "कपास व सूत", keywords: ["कपास", "यार्न", "सूत", "कॉटन", "स्पिनिंग"] },
    { id: "surat-synthetic", label: "सूरत सिंथेटिक", keywords: ["सूरत", "सिंथेटिक", "पॉलिएस्टर", "साड़ी", "पावरलूम"] },
    { id: "suiting-shirting", label: "सूटिंग-शर्टिंग", keywords: ["सूटिंग", "शर्टिंग", "भीलवाड़ा", "फैब्रिक", "कपड़ा"] },
    { id: "export-policy", label: "निर्यात नीति", keywords: ["निर्यात", "fta", "यूरोप", "ऑर्डर", "बंदरगाह"] },
  ],
  "vyapar-textile": [
    { id: "all", label: "सभी", keywords: [] },
    { id: "cotton-yarn", label: "कपास व सूत", keywords: ["कपास", "यार्न", "सूत", "कॉटन"] },
    { id: "surat-synthetic", label: "सूरत सिंथेटिक", keywords: ["सूरत", "सिंथेटिक", "साड़ी", "लहंगा"] },
    { id: "suiting-shirting", label: "सूटिंग-शर्टिंग", keywords: ["सूटिंग", "शर्टिंग", "भीलवाड़ा", "कपड़ा"] },
    { id: "export-policy", label: "निर्यात नीति", keywords: ["निर्यात", "यूरोप", "ऑर्डर"] },
  ],
  commodity: [
    { id: "all", label: "सभी", keywords: [] },
    { id: "bullion", label: "सर्राफा व बुलियन", keywords: ["सोना", "चांदी", "सर्राफा", "झवेरी"] },
    { id: "cotton", label: "कपास मंडी", keywords: ["कपास", "रुई", "कैंडी"] },
    { id: "oilseeds", label: "तिलहन व मसाले", keywords: ["सरसों", "सोयाबीन", "केसर", "जीरा", "मसाला"] },
    { id: "grains", label: "अनाज व दलहन", keywords: ["गेहूं", "चना", "दाल", "मंडी"] },
  ],
  udyog: [
    { id: "all", label: "सभी", keywords: [] },
    { id: "msme", label: "MSME व नीति", keywords: ["एमएसएमई", "msme", "नीति", "रोजगार"] },
    { id: "manufacturing", label: "विनिर्माण", keywords: ["विनिर्माण", "फैक्ट्री", "उत्पादन", "उद्योग"] },
    { id: "trade", label: "निर्यात-आयात", keywords: ["निर्यात", "आयात", "fta", "समझौता"] },
    { id: "banking", label: "बैंकिंग व ऋण", keywords: ["बैंक", "ऋण", "वित्त", "ब्याज"] },
  ],
  corporate: [
    { id: "all", label: "सभी", keywords: [] },
    { id: "results", label: "तिमाही नतीजे", keywords: ["नतीजे", "मुनाफा", "कारोबार", "राजस्व"] },
    { id: "ncd-ipo", label: "एनसीडी व आईपीओ", keywords: ["एनसीडी", "आईपीओ", "निर्गम", "शेयर"] },
    { id: "infra", label: "इन्फ्रास्ट्रक्चर", keywords: ["हुडको", "अर्बन", "अदाणी", "इन्फ्रा"] },
    { id: "aviation-auto", label: "एविएशन व ऑटो", keywords: ["टाटा", "स्पाइसजेट", "विमानन"] },
  ],
  budget: [
    { id: "all", label: "सभी", keywords: [] },
    { id: "gst", label: "जीएसटी व टैक्स", keywords: ["जीएसटी", "इनपुट क्रेडिट", "टैक्स"] },
    { id: "customs", label: "कस्टम ड्यूटी", keywords: ["कस्टम", "ड्यूटी", "कच्चे माल"] },
    { id: "retail", label: "आयकर व खुदरा", keywords: ["आयकर", "खुदरा", "छूट"] },
  ],
};

const DEFAULT_SUB_BEATS: SubBeatOption[] = [
  { id: "all", label: "सभी", keywords: [] },
  { id: "policy", label: "व्यापार नीति", keywords: ["नीति", "सरकार", "समझौता", "बजट"] },
  { id: "market", label: "बाजार विश्लेषण", keywords: ["बाजार", "मांग", "तेजी", "निवेश"] },
  { id: "export", label: "निर्यात-आयात", keywords: ["निर्यात", "आयात", "वैश्विक"] },
];

const REGIONAL_CITIES: Array<{ id: string; label: string; keywords: string[] }> = [
  { id: "all", label: "सभी शहर", keywords: [] },
  { id: "mumbai", label: "मुंबई", keywords: ["मुंबई", "भिवंडी", "वाशी", "झवेरी"] },
  { id: "surat", label: "सूरत", keywords: ["सूरत", "गुजरात"] },
  { id: "ahmedabad", label: "अहमदाबाद", keywords: ["अहमदाबाद", "कड़ी", "गुजरात"] },
  { id: "bhilwara", label: "भीलवाड़ा", keywords: ["भीलवाड़ा", "राजस्थान"] },
  { id: "indore", label: "इंदौर", keywords: ["इंदौर", "मध्य प्रदेश"] },
  { id: "jaipur", label: "जयपुर", keywords: ["जयपुर", "राजस्थान"] },
];

interface CategoryTickerRow {
  name: string;
  center: string;
  rate: string;
  delta: string;
  isUp: boolean;
}

const CATEGORY_WIDGET_RATES: Record<string, { title: string; rows: CategoryTickerRow[] }> = {
  textile: {
    title: "टेक्सटाइल व यार्न स्पॉट भाव",
    rows: [
      { name: "कपास (शंकर-6)", center: "राजकोट / मुंबई", rate: "₹56,800", delta: "-0.26%", isUp: false },
      { name: "पॉलिएस्टर यार्न (POY)", center: "सूरत हब", rate: "₹118/किग्रा", delta: "+2.61%", isUp: true },
      { name: "पीवी यार्न (सूटिंग)", center: "भीलवाड़ा", rate: "₹196/किग्रा", delta: "+2.08%", isUp: true },
      { name: "कॉटन यार्न (40s)", center: "अहमदाबाद मिल", rate: "₹268/किग्रा", delta: "+1.51%", isUp: true },
    ],
  },
  commodity: {
    title: "प्रमुख मंडी व सर्राफा लाइव",
    rows: [
      { name: "सोना 24K (999)", center: "झवेरी बाजार, मुंबई", rate: "₹78,450", delta: "+0.41%", isUp: true },
      { name: "चांदी (999)", center: "मुंबई / जयपुर", rate: "₹92,800", delta: "+0.71%", isUp: true },
      { name: "सरसों (42% कंडीशन)", center: "जयपुर मंडी", rate: "₹6,125", delta: "+1.07%", isUp: true },
      { name: "सोयाबीन (प्लांट)", center: "इंदौर मंडी", rate: "₹4,640", delta: "+0.98%", isUp: true },
    ],
  },
  default: {
    title: "लाइव मार्केट व कमोडिटी बैरोमीटर",
    rows: [
      { name: "BSE सेंसेक्स", center: "दलाली स्ट्रीट, मुंबई", rate: "84,605.19", delta: "+0.91%", isUp: true },
      { name: "NSE निफ्टी 50", center: "नेशनल स्टॉक एक्स.", rate: "25,790.25", delta: "+0.88%", isUp: true },
      { name: "सोना 24K (999)", center: "झवेरी बाजार", rate: "₹78,450", delta: "+0.41%", isUp: true },
      { name: "कपास (शंकर-6)", center: "राजकोट मंडी", rate: "₹56,500", delta: "-0.32%", isUp: false },
    ],
  },
};

export function CategoryTerminalClient({
  category,
  articles: rawArticles,
  popularArticles: rawPopularArticles,
}: {
  category: CategoryMeta;
  articles: ArticleItem[];
  popularArticles: ArticleItem[];
}) {
  const articles = useLocalizedArticles(rawArticles);
  const popularArticles = useLocalizedArticles(rawPopularArticles);
  const [selectedSubBeat, setSelectedSubBeat] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [visibleStreamCount, setVisibleStreamCount] = useState(6);

  const subBeats = SUB_BEATS_BY_CATEGORY[category.slug] || DEFAULT_SUB_BEATS;
  const widget =
    CATEGORY_WIDGET_RATES[category.slug] ||
    (category.slug === "vyapar-textile"
      ? CATEGORY_WIDGET_RATES.textile
      : CATEGORY_WIDGET_RATES.default);

  const filteredArticles = useMemo(() => {
    const subBeatObj = subBeats.find((s) => s.id === selectedSubBeat);
    const cityObj = REGIONAL_CITIES.find((c) => c.id === selectedCity);

    return articles.filter((art) => {
      const text = `${art.headline} ${art.summary} ${(art.tags || []).join(" ")} ${(art.paragraphs || []).join(" ")}`.toLowerCase();

      if (subBeatObj && subBeatObj.keywords.length > 0) {
        const matchesBeat = subBeatObj.keywords.some((kw) =>
          text.includes(kw.toLowerCase())
        );
        if (!matchesBeat) return false;
      }

      if (cityObj && cityObj.keywords.length > 0) {
        const matchesCity = cityObj.keywords.some((kw) =>
          text.includes(kw.toLowerCase())
        );
        if (!matchesCity) return false;
      }

      return true;
    });
  }, [articles, selectedCity, selectedSubBeat, subBeats]);

  const leadSpotlight = filteredArticles[0];
  const secondarySpotlight = filteredArticles.slice(1, 3);
  const streamAll = filteredArticles.slice(3);
  const streamVisible = streamAll.slice(0, visibleStreamCount);

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-8">
      {/* Category Header */}
      <div className="border-b border-[#C5DDF0] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#B83232] uppercase">
              व्यापार हिंदी • समाचार विभाग
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-[#111827] sm:text-3xl">
              {category.nameHi}
            </h1>
            <p className="mt-1 text-sm text-[#4B5563]">{category.descriptionHi}</p>
          </div>
          <Link
            href="/mandi-bhav"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#016BB7] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#004E89]"
          >
            मंडी व सर्राफा टर्मिनल →
          </Link>
        </div>

        {/* 1a. Horizontal Scrollable Sub-Beat Filter Chips */}
        <div
          role="tablist"
          aria-label="उप-विभाग चुनें"
          className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1"
        >
          {subBeats.map((beat) => {
            const active = selectedSubBeat === beat.id;
            return (
              <button
                key={beat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedSubBeat(beat.id);
                  setVisibleStreamCount(6);
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "bg-[#016BB7] text-white shadow-xs"
                    : "border border-[#C5DDF0] bg-[#F0F6FA] text-[#0B3558] hover:bg-[#E3F0FA]"
                }`}
              >
                {beat.label}
              </button>
            );
          })}
        </div>

        {/* 1b. Secondary Regional Trading Hub Filter */}
        <div className="no-scrollbar mt-2.5 flex items-center gap-2 overflow-x-auto pb-1">
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-[#B83232]" />
            व्यापार केंद्र:
          </span>
          {REGIONAL_CITIES.map((city) => {
            const active = selectedCity === city.id;
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => {
                  setSelectedCity(city.id);
                  setVisibleStreamCount(6);
                }}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  active
                    ? "bg-[#0B3558] text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                {city.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content + Sticky Right Rail */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {filteredArticles.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-[#C5DDF0]">
              <p className="text-sm font-semibold text-slate-700">
                चुने गए उप-विभाग और शहर फ़िल्टर के लिए कोई समाचार नहीं मिला।
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSubBeat("all");
                  setSelectedCity("all");
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#016BB7] px-4 py-2 text-xs font-bold text-white hover:bg-[#004E89]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                सभी फ़िल्टर रीसेट करें
              </button>
            </div>
          ) : (
            <>
              {/* 2a. Top Spotlight Grid (1 Lead + 2 Secondary) */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                {leadSpotlight && (
                  <article className="group overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-[#C5DDF0] md:col-span-7">
                    <Link href={`/article/${leadSpotlight.slug}`} className="block">
                      <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                        <img
                          src={leadSpotlight.imageUrl}
                          alt={leadSpotlight.headline}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-[#B83232] px-3 py-0.5 text-[11px] font-bold text-white">
                          स्पॉटलाइट • {leadSpotlight.categoryNameHi}
                        </span>
                      </div>
                      <div className="p-5">
                        <h2 className="text-lg font-extrabold leading-snug text-[#111827] group-hover:text-[#016BB7] sm:text-xl">
                          {leadSpotlight.headline}
                        </h2>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#4B5563]">
                          {leadSpotlight.summary}
                        </p>
                        <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
                          <span>{leadSpotlight.displayDate}</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#016BB7]" />
                            {leadSpotlight.readTimeMinutes} मिनट
                          </span>
                        </p>
                      </div>
                    </Link>
                  </article>
                )}

                {secondarySpotlight.length > 0 && (
                  <div className="flex flex-col gap-4 md:col-span-5">
                    {secondarySpotlight.map((item) => (
                      <article
                        key={item.id}
                        className="group flex-1 overflow-hidden rounded-2xl bg-white p-4 shadow-xs ring-1 ring-[#C5DDF0] transition hover:ring-[#016BB7]"
                      >
                        <Link href={`/article/${item.slug}`} className="flex h-full gap-3">
                          <img
                            src={item.imageUrl}
                            alt={item.headline}
                            className="h-22 w-28 shrink-0 rounded-xl object-cover"
                          />
                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                              <span className="text-[11px] font-bold text-[#B83232]">
                                {item.categoryNameHi}
                              </span>
                              <h3 className="mt-1 line-clamp-2 text-sm font-extrabold leading-snug text-[#111827] group-hover:text-[#016BB7]">
                                {item.headline}
                              </h3>
                            </div>
                            <p className="mt-2 text-[11px] text-slate-500">
                              {item.displayDate} • {item.displayTime}
                            </p>
                          </div>
                        </Link>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              {/* 2b. Chronological News Stream with Load-More Pagination */}
              {streamVisible.length > 0 && (
                <div className="mt-8 rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#C5DDF0]">
                  <h2 className="border-b border-[#C5DDF0] pb-3 text-base font-extrabold text-[#111827]">
                    ताजा समाचार स्ट्रीम ({filteredArticles.length})
                  </h2>
                  <div className="divide-y divide-slate-100">
                    {streamVisible.map((art) => (
                      <article key={art.id} className="py-4 first:pt-3 last:pb-1">
                        <Link
                          href={`/article/${art.slug}`}
                          className="group flex flex-col gap-3 sm:flex-row sm:items-start"
                        >
                          <img
                            src={art.imageUrl}
                            alt={art.headline}
                            className="h-40 w-full shrink-0 rounded-xl object-cover sm:h-24 sm:w-36"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-bold text-[#B83232]">
                                {art.categoryNameHi}
                              </span>
                              <span className="text-slate-300">•</span>
                              <span className="text-slate-500">
                                {art.displayDate} • {art.displayTime}
                              </span>
                            </div>
                            <h3 className="mt-1 text-base font-extrabold leading-snug text-[#111827] group-hover:text-[#016BB7]">
                              {art.headline}
                            </h3>
                            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#4B5563]">
                              {art.summary}
                            </p>
                          </div>
                        </Link>
                      </article>
                    ))}
                  </div>

                  {visibleStreamCount < streamAll.length && (
                    <div className="mt-5 border-t border-slate-100 pt-4 text-center">
                      <button
                        type="button"
                        onClick={() => setVisibleStreamCount((c) => c + 6)}
                        className="rounded-xl border border-[#016BB7] bg-[#F0F6FA] px-6 py-2.5 text-xs font-extrabold text-[#016BB7] transition hover:bg-[#016BB7] hover:text-white"
                      >
                        और खबरें लोड करें ({streamAll.length - visibleStreamCount} शेष)
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* 2c. Right-Hand Sticky Rail */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="space-y-6 lg:sticky lg:top-28">
            {/* Category-Specific Live Price Widget */}
            <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#C5DDF0]">
              <div className="flex items-center justify-between border-b border-[#C5DDF0] pb-3">
                <h2 className="text-base font-extrabold text-[#111827]">
                  {widget.title}
                </h2>
                <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  LIVE
                </span>
              </div>
              <div className="mt-3 divide-y divide-slate-100">
                {widget.rows.map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between py-2.5 text-xs first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="font-bold text-[#1F2937]">{row.name}</p>
                      <p className="text-[11px] text-slate-500">{row.center}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-extrabold text-[#111827]">
                        {row.rate}
                      </p>
                      <p
                        className={`inline-flex items-center gap-0.5 font-bold ${
                          row.isUp ? "text-emerald-700" : "text-[#B83232]"
                        }`}
                      >
                        {row.isUp ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {row.delta}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <Link
                href="/mandi-bhav"
                className="mt-4 flex w-full items-center justify-center rounded-xl bg-[#016BB7] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#004E89]"
              >
                पूरा मंडी व सर्राफा टर्मिनल देखें →
              </Link>
            </div>

            {/* सबसे लोकप्रिय (Most Popular) */}
            {popularArticles.length > 0 && (
              <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#C5DDF0]">
                <h2 className="border-b border-[#C5DDF0] pb-3 text-base font-extrabold text-[#111827]">
                  सबसे लोकप्रिय
                </h2>
                <div className="mt-3 divide-y divide-slate-100">
                  {popularArticles.slice(0, 5).map((item, idx) => (
                    <Link
                      key={item.id}
                      href={`/article/${item.slug}`}
                      className="group flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F0F6FA] text-xs font-extrabold text-[#016BB7]">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold text-[#B83232]">
                          {item.categoryNameHi}
                        </span>
                        <h3 className="mt-0.5 text-sm font-bold leading-snug text-[#1F2937] group-hover:text-[#016BB7]">
                          {item.headline}
                        </h3>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
