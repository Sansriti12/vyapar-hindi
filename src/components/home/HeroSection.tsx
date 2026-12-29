"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Newspaper,
  CheckCircle2,
  BellRing,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import { useLocalizedArticle, useLocalizedArticles } from "@/lib/useTranslatedArticles";
import type {
  ArticleItem,
  EPaperEdition,
  MandiCommodityRate,
} from "@/lib/types";

interface HeroSectionProps {
  leadStory: ArticleItem;
  quickStories: ArticleItem[];
  mandiRates: MandiCommodityRate[];
  latestEdition: EPaperEdition;
}

const CITY_OPTIONS = [
  { id: "all", label: "सभी मंडी" },
  { id: "Mumbai", label: "मुंबई" },
  { id: "Surat", label: "सूरत" },
  { id: "Ahmedabad", label: "अहमदाबाद" },
  { id: "Rajkot", label: "राजकोट" },
  { id: "Jaipur", label: "जयपुर" },
  { id: "Indore", label: "इंदौर" },
];

const CITY_MANDI_OVERRIDES: Record<string, MandiCommodityRate[]> = {
  Mumbai: [
    { id: "m-au", commodityHi: "सोना (999)", marketCenter: "झवेरी बाजार, मुंबई", unit: "10 ग्राम", rate: "₹78,450", change: "+₹320", isUp: true },
    { id: "m-ag", commodityHi: "चांदी (999)", marketCenter: "झवेरी बाजार, मुंबई", unit: "1 किलो", rate: "₹92,800", change: "+₹650", isUp: true },
    { id: "m-ct", commodityHi: "कपास (S-6)", marketCenter: "मुंबई कॉटन एक्स.", unit: "कैंडी", rate: "₹56,800", change: "-₹150", isUp: false },
    { id: "m-sb", commodityHi: "सोयाबीन तेल", marketCenter: "वाशी मंडी, मुंबई", unit: "10 किग्रा", rate: "₹1,245", change: "+₹18", isUp: true },
  ],
  Surat: [
    { id: "s-yn", commodityHi: "पॉलिएस्टर यार्न", marketCenter: "सूरत टेक्सटाइल हब", unit: "किग्रा", rate: "₹118", change: "+₹3", isUp: true },
    { id: "s-au", commodityHi: "सोना (999)", marketCenter: "सूरत सर्राफा", unit: "10 ग्राम", rate: "₹78,490", change: "+₹310", isUp: true },
    { id: "s-ct", commodityHi: "कपास यार्न (40s)", marketCenter: "सूरत मिल गेट", unit: "किग्रा", rate: "₹268", change: "+₹4", isUp: true },
    { id: "s-ag", commodityHi: "चांदी (999)", marketCenter: "सूरत सर्राफा", unit: "1 किलो", rate: "₹92,750", change: "+₹610", isUp: true },
  ],
  Ahmedabad: [
    { id: "a-au", commodityHi: "सोना (999)", marketCenter: "माणेक चौक, अहमदाबाद", unit: "10 ग्राम", rate: "₹78,420", change: "+₹290", isUp: true },
    { id: "a-ct", commodityHi: "कपास (शंकर-6)", marketCenter: "कड़ी / अहमदाबाद", unit: "कैंडी", rate: "₹56,650", change: "-₹120", isUp: false },
    { id: "a-jr", commodityHi: "जीरा", marketCenter: "ऊंझा / अहमदाबाद", unit: "20 किग्रा", rate: "₹4,980", change: "+₹85", isUp: true },
    { id: "a-cn", commodityHi: "मूंगफली तेल", marketCenter: "अहमदाबाद मंडी", unit: "15 किग्रा", rate: "₹2,410", change: "-₹20", isUp: false },
  ],
  Rajkot: [
    { id: "r-ct", commodityHi: "कपास (S-6)", marketCenter: "राजकोट मंडी", unit: "कैंडी", rate: "₹56,500", change: "-₹180", isUp: false },
    { id: "r-gn", commodityHi: "मूंगफली (बोल्ड)", marketCenter: "राजकोट यार्ड", unit: "20 किग्रा", rate: "₹1,290", change: "+₹25", isUp: true },
    { id: "r-au", commodityHi: "सोना (999)", marketCenter: "राजकोट सर्राफा", unit: "10 ग्राम", rate: "₹78,400", change: "+₹280", isUp: true },
    { id: "r-cm", commodityHi: "जीरा (क्वालिटी)", marketCenter: "गोंडल / राजकोट", unit: "20 किग्रा", rate: "₹4,920", change: "+₹65", isUp: true },
  ],
  Jaipur: [
    { id: "j-ms", commodityHi: "सरसों (42% कंडीशन)", marketCenter: "जयपुर मंडी", unit: "क्विंटल", rate: "₹6,125", change: "+₹65", isUp: true },
    { id: "j-au", commodityHi: "सोना (999)", marketCenter: "जौहरी बाजार, जयपुर", unit: "10 ग्राम", rate: "₹78,510", change: "+₹340", isUp: true },
    { id: "j-ag", commodityHi: "चांदी (999)", marketCenter: "जौहरी बाजार, जयपुर", unit: "1 किलो", rate: "₹92,850", change: "+₹690", isUp: true },
    { id: "j-gr", commodityHi: "ग्वार गम", marketCenter: "जयपुर / जोधपुर", unit: "क्विंटल", rate: "₹10,480", change: "-₹95", isUp: false },
  ],
  Indore: [
    { id: "i-sb", commodityHi: "सोयाबीन (प्लांट)", marketCenter: "लक्ष्मीबाई नगर, इंदौर", unit: "क्विंटल", rate: "₹4,640", change: "+₹45", isUp: true },
    { id: "i-wh", commodityHi: "गेहूं (लोकवन)", marketCenter: "इंदौर छावनी मंडी", unit: "क्विंटल", rate: "₹2,890", change: "+₹30", isUp: true },
    { id: "i-gr", commodityHi: "चना (कांटा)", marketCenter: "इंदौर मंडी", unit: "क्विंटल", rate: "₹6,350", change: "-₹50", isUp: false },
    { id: "i-au", commodityHi: "सोना (999)", marketCenter: "सराफा बाजार, इंदौर", unit: "10 ग्राम", rate: "₹78,460", change: "+₹300", isUp: true },
  ],
};

function Sparkline({ isUp, seed }: { isUp: boolean; seed: number }) {
  const upPoints = [
    "2,13 10,11 18,12 26,8 34,9 42,4 46,3",
    "2,14 10,12 18,10 26,11 34,7 42,5 46,2",
    "2,12 10,13 18,9 26,10 34,6 42,6 46,3",
  ];
  const downPoints = [
    "2,3 10,5 18,4 26,8 34,7 42,12 46,13",
    "2,4 10,4 18,7 26,6 34,10 42,11 46,14",
  ];
  const points = isUp
    ? upPoints[seed % upPoints.length]
    : downPoints[seed % downPoints.length];

  return (
    <svg
      viewBox="0 0 48 16"
      className="h-4 w-12 shrink-0"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={isUp ? "#059669" : "#B83232"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export function HeroSection({
  leadStory: rawLeadStory,
  quickStories: rawQuickStories,
  mandiRates,
  latestEdition,
}: HeroSectionProps) {
  const { lang } = useApp();
  const isEn = lang === "en";
  const leadStory = useLocalizedArticle(rawLeadStory);
  const quickStories = useLocalizedArticles(rawQuickStories);
  const [selectedCity, setSelectedCity] = useState("all");
  const [digestContact, setDigestContact] = useState("");
  const [digestSavedMsg, setDigestSavedMsg] = useState<string | null>(null);

  const displayedRates = useMemo(() => {
    if (selectedCity === "all") return mandiRates;
    return CITY_MANDI_OVERRIDES[selectedCity] || mandiRates;
  }, [mandiRates, selectedCity]);

  const leadSlides = useMemo(
    () => [leadStory, ...quickStories.filter((s) => s.id !== leadStory.id).slice(0, 3)],
    [leadStory, quickStories]
  );
  const [activeSlide, setActiveSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  useEffect(() => {
    if (leadSlides.length <= 1 || carouselPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % leadSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [leadSlides.length, carouselPaused]);

  const activeLead = leadSlides[activeSlide % leadSlides.length] || leadStory;

  const keyTakeaways = useMemo(() => {
    const pts = (activeLead.paragraphs || [])
      .map((p) => p.replace(/^[^।]+।\s*/, "").trim())
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => (p.length > 115 ? `${p.slice(0, 112).trim()}...` : p));
    if (pts.length >= 2) return pts;
    return [
      activeLead.summary,
      "घरेलू विनिर्माण, टेक्सटाइल निर्यात और एमएसएमई ऑर्डर बुक में प्रत्यक्ष तेजी की उम्मीद।",
    ];
  }, [activeLead]);

  const handleDigestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = digestContact.trim();
    if (!val) return;
    if (val.includes("@")) {
      try {
        await fetch("/api/v1/newsletter/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: val }),
        });
      } catch {
        // Ignore network hiccup if offline
      }
      setDigestSavedMsg("धन्यवाद! आपका ईमेल दैनिक बाजार बुलेटिन के लिए जुड़ गया है।");
    } else {
      setDigestSavedMsg("धन्यवाद! आपका WhatsApp नंबर सुबह 8 बजे के मंडी अलर्ट हेतु दर्ज हो गया है।");
    }
    setDigestContact("");
  };

  return (
    <section className="mx-auto max-w-7xl px-3 pt-6 pb-10 sm:px-4">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Open Hairline Story Stream */}
        <div className="order-2 divide-y divide-[#C5DDF0] border-t border-[#C5DDF0] lg:order-1 lg:col-span-3 lg:border-t-0">
          {quickStories.slice(0, 4).map((story) => (
            <article key={story.id} className="py-4 first:pt-0 last:pb-0">
              <Link href={`/article/${story.slug}`} className="group block">
                <div className="flex items-start gap-3">
                  <img
                    src={story.imageUrl}
                    alt={story.headline}
                    className="h-18 w-24 shrink-0 rounded-lg object-cover ring-1 ring-[#C5DDF0]"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-bold text-[#B83232]">
                      {story.categoryNameHi}
                    </span>
                    <h3 className="mt-0.5 text-[15px] font-bold leading-snug text-[#1F2937] group-hover:text-[#016BB7]">
                      {story.headline}
                    </h3>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#4B5563]">
                  {story.summary}
                </p>
              </Link>
            </article>
          ))}
        </div>

        {/* CENTER COLUMN: Featured Lead Business Story Carousel */}
        <div className="order-1 lg:order-2 lg:col-span-6">
          <article
            onMouseEnter={() => setCarouselPaused(true)}
            onMouseLeave={() => setCarouselPaused(false)}
            className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#C5DDF0]"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0B3558]">
              <Link href={`/article/${activeLead.slug}`} className="block h-full w-full">
                <img
                  src={activeLead.imageUrl}
                  alt={activeLead.headline}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                />
              </Link>
              <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[#B83232] px-3.5 py-1 text-xs font-bold text-white shadow">
                {isEn ? "Lead Story" : "लीड स्टोरी"} • {activeLead.categoryNameHi}
              </span>
              {leadSlides.length > 1 && (
                <>
                  <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-slate-950/65 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                    {(activeSlide % leadSlides.length) + 1} / {leadSlides.length}
                  </span>
                  <button
                    type="button"
                    aria-label={isEn ? "Previous lead story" : "पिछली लीड स्टोरी"}
                    onClick={() =>
                      setActiveSlide(
                        (prev) => (prev - 1 + leadSlides.length) % leadSlides.length
                      )
                    }
                    className="absolute top-1/2 left-2.5 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/65 text-white shadow transition hover:bg-[#016BB7] sm:left-3 sm:h-9 sm:w-9"
                  >
                    <ChevronLeft className="h-5 w-5 sm:h-4 sm:w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={isEn ? "Next lead story" : "अगली लीड स्टोरी"}
                    onClick={() => setActiveSlide((prev) => (prev + 1) % leadSlides.length)}
                    className="absolute top-1/2 right-2.5 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/65 text-white shadow transition hover:bg-[#016BB7] sm:right-3 sm:h-9 sm:w-9"
                  >
                    <ChevronRight className="h-5 w-5 sm:h-4 sm:w-4" />
                  </button>
                  <div className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-slate-950/55 px-2.5 py-1 backdrop-blur-xs">
                    {leadSlides.map((slide, i) => (
                      <button
                        key={slide.id}
                        type="button"
                        aria-label={`Slide ${i + 1}`}
                        onClick={() => setActiveSlide(i)}
                        className={`h-2 rounded-full transition-all ${
                          i === activeSlide % leadSlides.length
                            ? "w-5 bg-white"
                            : "w-2 bg-white/50 hover:bg-white/80"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
            <Link href={`/article/${activeLead.slug}`} className="block">
              <div className="p-4 sm:p-7">
                <h1 className="text-xl font-extrabold leading-snug text-[#111827] group-hover:text-[#016BB7] sm:text-[28px] lg:text-[31px]">
                  {activeLead.headline}
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-[#374151] sm:mt-3 sm:text-[17px]">
                  {activeLead.summary}
                </p>

                {/* 2-Bullet Key Takeaways */}
                <div className="mt-4 rounded-xl border border-[#C5DDF0] bg-[#F5F9FC] px-4 py-3">
                  <p className="text-xs font-extrabold tracking-wide text-[#016BB7] uppercase">
                    {isEn ? "Key Takeaways" : "मुख्य बिंदु"}
                  </p>
                  <ul className="mt-1.5 space-y-1.5 text-sm leading-snug text-[#1F2937]">
                    {keyTakeaways.map((point, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B83232]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3.5 text-sm text-[#4B5563]">
                  <span className="font-semibold text-[#1F2937]">
                    {activeLead.authorName} • {activeLead.displayDate}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Clock className="h-4 w-4 text-[#016BB7]" />
                    {activeLead.readTimeMinutes} {isEn ? "min read" : "मिनट पठन"}
                  </span>
                </div>
              </div>
            </Link>
          </article>
        </div>

        {/* RIGHT COLUMN: Today's e-Paper Preview + Interactive Mandi Table + Quick Alert */}
        <div className="order-3 space-y-5 lg:col-span-3">
          {/* Today's e-Paper Card */}
          <div className="overflow-hidden rounded-2xl bg-[#0B3558] p-4 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-200">
                <Newspaper className="h-4 w-4" />
                {isEn ? "Today's e-Paper" : "आज का ई-पेपर"}
              </span>
              <span className="rounded bg-white/15 px-2 py-0.5 text-xs font-bold">
                {isEn ? "Page 1 Free" : "पेज 1 फ्री"}
              </span>
            </div>

            <Link
              href="/epaper"
              className="mt-3 block rounded-xl border border-white/15 bg-white p-3 text-[#1F2937] transition hover:border-sky-300"
            >
              <div className="flex items-center justify-between border-b-2 border-[#B83232] pb-2">
                <img
                  src="/assets/logos/vyapar-hindi-logo.svg"
                  alt="व्यापार हिंदी"
                  className="h-7 w-auto object-contain"
                />
                <span className="text-xs font-semibold text-[#4B5563]">
                  {latestEdition.displayDateHi}
                </span>
              </div>
              <p className="mt-2.5 line-clamp-2 text-sm font-bold leading-snug text-[#111827]">
                {latestEdition.pages[0]?.leadHeadline}
              </p>
              <p className="mt-1.5 text-xs text-[#4B5563]">
                {isEn ? "Mumbai Edition" : latestEdition.cityHi} • {latestEdition.totalPages}{" "}
                {isEn ? "Pages" : "पृष्ठ"}
              </p>
            </Link>

            <Link
              href="/epaper"
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#B83232] px-3 py-2.5 text-sm font-bold text-white transition hover:bg-[#992626]"
            >
              <span>{isEn ? "Read e-Paper (Free Preview)" : "ई-पेपर पढ़ें (मुफ्त झलक)"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Interactive Commodity & Mandi Rates Table */}
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#C5DDF0]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#111827]">
                {isEn ? "Major Mandi & Bullion Rates" : "प्रमुख मंडी व सर्राफा भाव"}
              </h2>
              <select
                aria-label={isEn ? "Select mandi city" : "मंडी शहर चुनें"}
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="shrink-0 whitespace-nowrap rounded-lg border border-[#C5DDF0] bg-[#F0F6FA] px-2.5 py-1.5 text-xs font-bold text-[#0B3558] focus:border-[#016BB7] focus:outline-none"
              >
                {CITY_OPTIONS.map((city) => (
                  <option key={city.id} value={city.id}>
                    {isEn ? (city.id === "all" ? "All Mandis" : city.id) : city.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-3 divide-y divide-slate-100">
              {displayedRates.map((item, idx) => {
                const translateMandiText = (txt: string) => {
                  if (!isEn) return txt;
                  const map: Record<string, string> = {
                    "सोना (24K)": "Gold (24K)",
                    "सोना (999)": "Gold (999)",
                    "चांदी (999)": "Silver (999)",
                    "कपास (शंकर-6)": "Cotton (Shankar-6)",
                    "रुई (शंकर-6)": "Cotton (Shankar-6)",
                    "कपास (S-6)": "Cotton (S-6)",
                    "कपास यार्न (40s)": "Cotton Yarn (40s)",
                    "पॉलिएस्टर यार्न": "Polyester Yarn",
                    "सरसों (42%)": "Mustard (42%)",
                    "सरसों": "Mustard",
                    "सोयाबीन तेल": "Soybean Oil",
                    "सोयाबीन": "Soybean",
                    "जीरा": "Cumin (Jeera)",
                    "मूंगफली तेल": "Groundnut Oil",
                    "चना (देसी)": "Chana (Desi)",
                    "ग्वार सीड": "Guar Seed",
                    "गेहूं (मिल)": "Wheat (Mill)",
                    "मुंबई सर्राफा": "Mumbai Bullion",
                    "झवेरी बाजार, मुंबई": "Zaveri Bazaar, Mumbai",
                    "मुंबई कॉटन एक्स.": "Mumbai Cotton Ex.",
                    "वाशी मंडी, मुंबई": "Vashi Mandi, Mumbai",
                    "राजकोट मंडी": "Rajkot Mandi",
                    "जयपुर मंडी": "Jaipur Mandi",
                    "सूरत टेक्सटाइल हब": "Surat Textile Hub",
                    "सूरत सर्राफा": "Surat Bullion",
                    "सूरत मिल गेट": "Surat Mill Gate",
                    "माणेक चौक, अहमदाबाद": "Manek Chowk, Ahmedabad",
                    "कड़ी / अहमदाबाद": "Kadi / Ahmedabad",
                    "ऊंझा / अहमदाबाद": "Unjha / Ahmedabad",
                    "अहमदाबाद मंडी": "Ahmedabad Mandi",
                    "इंदौर मंडी": "Indore Mandi",
                    "10 ग्राम": "10 Grams",
                    "1 किलो": "1 Kg",
                    "1 किग्रा": "1 Kg",
                    "कैंडी": "Candy",
                    "1 कैंडी": "1 Candy",
                    "क्विंटल": "Quintal",
                    "किग्रा": "Kg",
                    "10 किग्रा": "10 Kg",
                    "20 किग्रा": "20 Kg",
                    "15 किग्रा": "15 Kg",
                  };
                  return map[txt] || txt;
                };
                return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 py-2.5 text-sm first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-[#1F2937]">
                      {translateMandiText(item.commodityHi)}
                    </p>
                    <p className="truncate text-xs text-[#4B5563]">
                      {translateMandiText(item.marketCenter)} • {translateMandiText(item.unit)}
                    </p>
                  </div>
                  <Sparkline isUp={item.isUp} seed={idx} />
                  <div className="shrink-0 text-right">
                    <p className="font-mono font-bold text-[#111827]">{item.rate}</p>
                    <p
                      className={`inline-flex items-center gap-0.5 text-xs font-bold ${
                        item.isUp ? "text-emerald-700" : "text-[#B83232]"
                      }`}
                    >
                      {item.isUp ? (
                        <TrendingUp className="h-3.5 w-3.5" />
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5" />
                      )}
                      {item.change}
                    </p>
                  </div>
                </div>
                );
              })}
            </div>
            <Link
              href="/mandi-bhav"
              className="mt-3 block border-t border-slate-100 pt-2.5 text-center text-xs font-extrabold text-[#016BB7] hover:underline"
            >
              {isEn ? "View Full Mandi & Bullion Terminal →" : "पूरा मंडी व सर्राफा टर्मिनल देखें →"}
            </Link>
          </div>

          {/* Inline WhatsApp / Email Quick-Subscribe */}
          <div className="rounded-2xl border border-[#C5DDF0] bg-[#F0F6FA] p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B3558]">
              <BellRing className="h-4 w-4 text-[#B83232]" />
              {isEn ? "Mandi & Market Alerts (WhatsApp / Email)" : "मंडी भाव व बाजार अलर्ट (WhatsApp / ईमेल)"}
            </div>
            {digestSavedMsg ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold leading-relaxed text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {isEn
                  ? "Subscribed! You will receive the 8 AM Mandi & Trade Bulletin."
                  : digestSavedMsg}
              </p>
            ) : (
              <form onSubmit={handleDigestSubmit} className="mt-2.5 flex gap-1.5">
                <input
                  type="text"
                  required
                  value={digestContact}
                  onChange={(e) => setDigestContact(e.target.value)}
                  placeholder={isEn ? "WhatsApp number or email..." : "WhatsApp नंबर या ईमेल..."}
                  className="min-w-0 flex-1 rounded-lg border border-[#C5DDF0] bg-white px-3 py-2 text-xs text-[#1F2937] focus:border-[#016BB7] focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-[#016BB7] px-3 py-2 text-xs font-bold text-white hover:bg-[#004E89] sm:text-sm"
                >
                  {isEn ? "Join" : "जुड़ें"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
