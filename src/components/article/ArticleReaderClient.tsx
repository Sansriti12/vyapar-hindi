"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  Clock,
  Copy,
  MessageCircle,
  Newspaper,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Tag,
  TrendingDown,
  TrendingUp,
  Volume2,
} from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import type {
  ArticleItem,
  EPaperEdition,
  MandiCommodityRate,
} from "@/lib/types";

interface ContextualTickerCard {
  id: string;
  title: string;
  subtitle: string;
  rate: string;
  changePct: string;
  isUp: boolean;
  href: string;
}

const CONTEXTUAL_ENTITIES: Array<{
  keywords: string[];
  card: ContextualTickerCard;
}> = [
  {
    keywords: ["कपास", "यार्न", "टेक्सटाइल", "कपड़ा", "सूरत", "भिवंडी", "cotton", "textile"],
    card: {
      id: "ctx-cotton",
      title: "कपास (शंकर-6) • MCX/हाजिर",
      subtitle: "राजकोट / मुंबई कॉटन एक्सचेंज",
      rate: "₹56,800 / कैंडी",
      changePct: "-0.26%",
      isUp: false,
      href: "/category/commodity",
    },
  },
  {
    keywords: ["सोना", "चांदी", "सर्राफा", "gold", "silver", "bullion"],
    card: {
      id: "ctx-gold",
      title: "सोना 24K (999) • झवेरी बाजार",
      subtitle: "मुंबई सर्राफा हाजिर भाव",
      rate: "₹78,450 / 10 ग्राम",
      changePct: "+0.41%",
      isUp: true,
      href: "/category/commodity",
    },
  },
  {
    keywords: ["सरसों", "सोयाबीन", "मंडी", "जीरा", "मसाला", "केसर", "mustard", "soybean"],
    card: {
      id: "ctx-mustard",
      title: "सरसों (42% कंडीशन) • जयपुर",
      subtitle: "प्रमुख कृषि उपज मंडी",
      rate: "₹6,125 / क्विंटल",
      changePct: "+1.07%",
      isUp: true,
      href: "/category/commodity",
    },
  },
  {
    keywords: ["अदाणी", "adani", "एनसीडी"],
    card: {
      id: "ctx-adani",
      title: "ADANIENT • NSE/BSE",
      subtitle: "अदाणी एंटरप्राइजेज लिमिटेड",
      rate: "₹2,548.40",
      changePct: "+1.85%",
      isUp: true,
      href: "/category/corporate",
    },
  },
  {
    keywords: ["हुडको", "hudco", "इन्फ्रास्ट्रक्चर"],
    card: {
      id: "ctx-hudco",
      title: "HUDCO • NSE/BSE",
      subtitle: "हाउसिंग एंड अर्बन डेवलपमेंट कॉर्प",
      rate: "₹236.75",
      changePct: "+2.40%",
      isUp: true,
      href: "/category/corporate",
    },
  },
  {
    keywords: ["टाटा", "tata", "स्पाइसजेट", "spicejet", "बैंक", "रुपया", "निर्यात", "fta"],
    card: {
      id: "ctx-sensex",
      title: "BSE सेंसेक्स • भारत व्यापार सूचकांक",
      subtitle: "निर्यात व कॉर्पोरेट सेंटीमेंट",
      rate: "84,605.19",
      changePct: "+0.91%",
      isUp: true,
      href: "/category/udyog",
    },
  },
];

const BODY_FONT_SIZES = [16, 18, 21] as const;
const TTS_SPEEDS = [1, 1.25, 1.5] as const;

export function ArticleReaderClient({
  article,
  related,
  topRead = [],
  mandiRates = [],
  latestEdition,
}: {
  article: ArticleItem;
  related: ArticleItem[];
  topRead?: ArticleItem[];
  mandiRates?: MandiCommodityRate[];
  latestEdition?: EPaperEdition;
}) {
  const { isSaved, toggleSavedSlug } = useApp();
  const [fontIdx, setFontIdx] = useState<number>(1); // default 18px
  const [copied, setCopied] = useState(false);
  const [ttsState, setTtsState] = useState<"idle" | "playing" | "paused">("idle");
  const [ttsSpeedIdx, setTtsSpeedIdx] = useState<number>(0);
  const saved = isSaved(article.slug);

  const bodyFontSize = BODY_FONT_SIZES[fontIdx] ?? 18;
  const ttsSpeed = TTS_SPEEDS[ttsSpeedIdx] ?? 1;

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://vyaparhindi.com/article/${article.slug}`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${article.headline}\n${shareUrl}`
  )}`;

  // 3 concise Key Highlights
  const highlights = useMemo(() => {
    const cleaned = (article.paragraphs || [])
      .map((p) => p.replace(/^[^।]+।\s*/, "").trim())
      .filter(Boolean)
      .map((p) => (p.length > 130 ? `${p.slice(0, 127).trim()}...` : p));

    const list: string[] = [];
    if (article.summary) list.push(article.summary);
    for (const p of cleaned) {
      if (list.length >= 3) break;
      if (!list.includes(p)) list.push(p);
    }
    while (list.length < 3) {
      list.push(
        "व्यापार, उद्योग और घरेलू बाजार की ताजा गतिविधियों पर विशेषज्ञों की सकारात्मक नजर।"
      );
    }
    return list.slice(0, 3);
  }, [article]);

  // Contextual commodity / stock cards referenced in this article
  const contextualCards = useMemo(() => {
    const fullText = `${article.headline} ${article.summary} ${article.paragraphs.join(" ")}`.toLowerCase();
    const matched: ContextualTickerCard[] = [];
    for (const entry of CONTEXTUAL_ENTITIES) {
      if (entry.keywords.some((kw) => fullText.includes(kw.toLowerCase()))) {
        matched.push(entry.card);
      }
      if (matched.length >= 2) break;
    }
    return matched;
  }, [article]);

  // Ensure clickable topic tags always include helpful B2B tags
  const topicTags = useMemo(() => {
    const base = new Set(article.tags || []);
    if (base.size < 3) {
      base.add(article.categoryNameHi);
      base.add("व्यापार हिंदी");
      base.add("भारतीय बाजार");
    }
    return Array.from(base).slice(0, 6);
  }, [article]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [article.slug]);

  const startSpeech = (rate: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const text = `${article.headline}. ${article.summary}. ${article.paragraphs.join(" ")}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "hi-IN";
    utter.rate = rate;
    utter.onend = () => setTtsState("idle");
    utter.onerror = () => setTtsState("idle");
    window.speechSynthesis.speak(utter);
    setTtsState("playing");
  };

  const handleToggleTts = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (ttsState === "playing") {
      window.speechSynthesis.pause();
      setTtsState("paused");
    } else if (ttsState === "paused") {
      window.speechSynthesis.resume();
      setTtsState("playing");
    } else {
      startSpeech(ttsSpeed);
    }
  };

  const handleCycleTtsSpeed = () => {
    const nextIdx = (ttsSpeedIdx + 1) % TTS_SPEEDS.length;
    setTtsSpeedIdx(nextIdx);
    if (ttsState === "playing") {
      startSpeech(TTS_SPEEDS[nextIdx]);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-8">
      {/* Copy Toast Notification */}
      {copied && (
        <div
          role="status"
          className="fixed right-4 bottom-6 z-50 flex items-center gap-2 rounded-xl bg-[#0B3558] px-4 py-2.5 text-xs font-bold text-white shadow-xl"
        >
          <Check className="h-4 w-4 text-emerald-400" />
          लिंक कॉपी किया गया!
        </div>
      )}

      {/* 1. Breadcrumb Navigation (होम > श्रेणी > लेख शीर्षक) */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-1.5 overflow-hidden text-xs text-slate-500 sm:text-sm"
      >
        <Link href="/" className="shrink-0 font-medium hover:text-[#016BB7]">
          होम
        </Link>
        <span aria-hidden="true">&gt;</span>
        <Link
          href={`/category/${article.categorySlug}`}
          className="shrink-0 font-bold text-[#B83232] hover:underline"
        >
          {article.categoryNameHi}
        </Link>
        <span aria-hidden="true">&gt;</span>
        <span className="truncate font-medium text-slate-700">
          {article.headline}
        </span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Article Column */}
        <article className="lg:col-span-8">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#C5DDF0] sm:p-8">
            {/* Bold Category Kicker & Reading Time Badge */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#B83232] px-3 py-1 text-xs font-extrabold tracking-wide text-white uppercase">
                  {article.categoryNameHi}
                </span>
                {article.epaperPageNumber && (
                  <Link
                    href={`/epaper?page=${article.epaperPageNumber}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#F0F6FA] px-3 py-1 text-xs font-bold text-[#016BB7] ring-1 ring-[#C5DDF0] hover:bg-[#E3F0FA]"
                  >
                    <Newspaper className="h-3.5 w-3.5" />
                    ई-पेपर पृष्ठ {article.epaperPageNumber}
                  </Link>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-[#0B3558]">
                <Clock className="h-3.5 w-3.5 text-[#016BB7]" />
                {article.readTimeMinutes} मिनट पठन
              </span>
            </div>

            {/* High-Contrast Hindi Headline (30px desktop / 24px mobile) */}
            <h1 className="mt-4 text-[24px] font-extrabold leading-snug text-[#111827] lg:text-[30px]">
              {article.headline}
            </h1>

            {/* 2-Line Sub-Headline */}
            <p className="mt-3 line-clamp-2 text-base font-medium leading-relaxed text-[#4B5563] sm:text-lg">
              {article.summary}
            </p>

            {/* Author Byline & Timestamps */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#016BB7] text-sm font-extrabold text-white">
                  {article.authorInitials}
                </div>
                <div className="text-xs sm:text-[13px]">
                  <p className="font-bold text-[#111827]">
                    {article.authorName}
                    <span className="ml-1.5 font-medium text-slate-500">
                      • {article.authorRole}
                    </span>
                  </p>
                  <p className="text-slate-500">
                    प्रकाशन: {article.displayDate}, {article.displayTime} • अपडेट: {article.displayTime} IST
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Sticky Reader Utility Bar */}
            <div className="sticky top-[92px] z-20 -mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-[#C5DDF0] bg-white/95 px-4 py-2.5 backdrop-blur-xs sm:-mx-8 sm:px-8 print:hidden">
              <div className="flex flex-wrap items-center gap-2">
                {/* Font Size Adjuster (16px / 18px / 21px) */}
                <div className="flex items-center rounded-lg border border-[#C5DDF0] bg-[#F0F6FA] p-0.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setFontIdx((i) => Math.max(0, i - 1))}
                    disabled={fontIdx === 0}
                    className="rounded px-2 py-1 text-[#0B3558] hover:bg-white disabled:opacity-40"
                    aria-label="फ़ॉन्ट छोटा करें"
                  >
                    अ-
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontIdx(1)}
                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-[#016BB7] hover:bg-white"
                    aria-label="फ़ॉन्ट रीसेट करें"
                  >
                    <RotateCcw className="h-3 w-3" />
                    रीसेट
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontIdx((i) => Math.min(BODY_FONT_SIZES.length - 1, i + 1))}
                    disabled={fontIdx === BODY_FONT_SIZES.length - 1}
                    className="rounded px-2 py-1 text-[#0B3558] hover:bg-white disabled:opacity-40"
                    aria-label="फ़ॉन्ट बड़ा करें"
                  >
                    अ+
                  </button>
                </div>

                {/* Compact Text-to-Speech Audio Player */}
                <div className="inline-flex items-center overflow-hidden rounded-lg border border-[#C5DDF0] bg-[#F5F9FC] text-xs font-bold">
                  <button
                    type="button"
                    onClick={handleToggleTts}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[#0B3558] hover:bg-[#E3F0FA]"
                  >
                    {ttsState === "playing" ? (
                      <Pause className="h-3.5 w-3.5 text-[#B83232]" />
                    ) : (
                      <Play className="h-3.5 w-3.5 text-[#016BB7]" />
                    )}
                    <Volume2 className="h-3.5 w-3.5 text-[#016BB7]" />
                    <span>{ttsState === "playing" ? "रोकें" : "लेख सुनें"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCycleTtsSpeed}
                    className="border-l border-[#C5DDF0] bg-white px-2 py-1.5 text-[11px] font-extrabold text-[#016BB7] hover:bg-[#E3F0FA]"
                    aria-label="ऑडियो गति बदलें"
                  >
                    {ttsSpeed}x
                  </button>
                </div>
              </div>

              {/* Share, Copy, Print & Bookmark */}
              <div className="flex flex-wrap items-center gap-1.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  लिंक कॉपी
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:inline-flex"
                >
                  <Printer className="h-3.5 w-3.5" />
                  प्रिंट
                </button>
                <button
                  type="button"
                  onClick={() => toggleSavedSlug(article.slug)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                    saved
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
                  {saved ? "सेव्ड" : "सेव करें"}
                </button>
              </div>
            </div>

            {/* Hero Image */}
            <figure className="mt-6 overflow-hidden rounded-xl bg-slate-100">
              <img
                src={article.imageUrl}
                alt={article.headline}
                className="aspect-[16/9] w-full object-cover"
              />
              <figcaption className="border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                {article.imageCaption}
              </figcaption>
            </figure>

            {/* 3. Shaded "मुख्य बिंदु" (3 Key Highlights) Box */}
            <div className="mt-6 rounded-xl border-l-4 border-[#016BB7] bg-[#F0F6FA] p-4 sm:p-5">
              <h2 className="text-sm font-extrabold tracking-wide text-[#0B3558] uppercase">
                मुख्य बिंदु (Key Highlights)
              </h2>
              <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#1F2937]">
                {highlights.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#B83232]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Scalable Devanagari Body + Embedded Contextual Financial Price Cards */}
            <div
              style={{ fontSize: `${bodyFontSize}px`, lineHeight: 1.85 }}
              className="mt-6 space-y-5 text-[#1F2937]"
            >
              {article.paragraphs.map((para, i) => (
                <React.Fragment key={i}>
                  <p>{para}</p>
                  {i === 0 && contextualCards.length > 0 && (
                    <div className="my-5 grid grid-cols-1 gap-3 rounded-xl border border-[#C5DDF0] bg-[#FAF8F3] p-4 sm:grid-cols-2">
                      {contextualCards.map((card) => (
                        <Link
                          key={card.id}
                          href={card.href}
                          className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 ring-1 ring-[#C5DDF0] transition hover:ring-[#016BB7]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-extrabold text-[#0B3558]">
                              {card.title}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {card.subtitle}
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="font-mono text-sm font-extrabold text-[#111827]">
                              {card.rate}
                            </p>
                            <p
                              className={`inline-flex items-center gap-0.5 text-xs font-bold ${
                                card.isUp ? "text-emerald-700" : "text-[#B83232]"
                              }`}
                            >
                              {card.isUp ? (
                                <TrendingUp className="h-3.5 w-3.5" />
                              ) : (
                                <TrendingDown className="h-3.5 w-3.5" />
                              )}
                              {card.changePct}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* End-of-Article Clickable Topic Tags */}
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-5">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                <Tag className="h-3.5 w-3.5" /> विषय टैग:
              </span>
              {topicTags.map((tag) => (
                <Link
                  key={tag}
                  href={`/search?q=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-[#C5DDF0] bg-[#F0F6FA] px-3 py-1 text-xs font-bold text-[#0B3558] hover:bg-[#E3F0FA] hover:text-[#016BB7]"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </div>

          {/* 3-Column "संबंधित खबरें" (Related Stories) Grid */}
          {related.length > 0 && (
            <section className="mt-8">
              <div className="mb-4 flex items-center justify-between border-b border-[#C5DDF0] pb-2.5">
                <h2 className="text-lg font-extrabold text-[#111827]">
                  संबंधित खबरें
                </h2>
                <Link
                  href={`/category/${article.categorySlug}`}
                  className="text-xs font-bold text-[#016BB7] hover:underline"
                >
                  सभी देखें →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/article/${item.slug}`}
                    className="group overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-[#C5DDF0] transition hover:ring-[#016BB7]"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                      <img
                        src={item.imageUrl}
                        alt={item.headline}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3.5">
                      <span className="text-[11px] font-bold text-[#B83232]">
                        {item.categoryNameHi}
                      </span>
                      <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-[#111827] group-hover:text-[#016BB7]">
                        {item.headline}
                      </h3>
                      <p className="mt-2 text-[11px] text-slate-500">
                        {item.displayDate}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* 4. Right-Hand Sticky Sidebar (Desktop) */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="space-y-6 lg:sticky lg:top-28">
            {/* (a) Today's e-Paper Page 1 Preview Card */}
            <div className="rounded-2xl bg-[#0B3558] p-5 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-200 uppercase">
                  <Newspaper className="h-4 w-4" />
                  आज का ई-पेपर (पेज 1)
                </span>
                <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-bold">
                  {latestEdition?.displayDateHi || "21 दिसंबर, 2026"}
                </span>
              </div>
              <div className="mt-3 rounded-xl bg-white p-3 text-[#1F2937]">
                <div className="flex items-center justify-between border-b border-[#B83232] pb-2">
                  <img
                    src="/assets/logos/vyapar-hindi-logo.svg"
                    alt="व्यापार हिंदी"
                    className="h-6 w-auto object-contain"
                  />
                  <span className="text-[11px] font-semibold text-slate-500">
                    पृष्ठ 1 • मुफ्त झलक
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-[#111827]">
                  {latestEdition?.pages[0]?.leadHeadline ||
                    "पूरा 10-पृष्ठ संस्करण डिजिटल टेक्स्ट मोड में पढ़ें"}
                </p>
              </div>
              <Link
                href="/epaper"
                className="mt-3.5 inline-flex w-full items-center justify-center rounded-xl bg-[#B83232] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#992626]"
              >
                ई-पेपर पढ़ें →
              </Link>
            </div>

            {/* (b) Numbered "सबसे ज्यादा पढ़ी गई खबरें" (Top 5 Most Read) */}
            {topRead.length > 0 && (
              <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#C5DDF0]">
                <h3 className="border-b border-[#C5DDF0] pb-3 text-base font-extrabold text-[#111827]">
                  सबसे ज्यादा पढ़ी गई खबरें
                </h3>
                <div className="mt-3 divide-y divide-slate-100">
                  {topRead.map((item, idx) => (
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
                        <h4 className="mt-0.5 text-sm font-bold leading-snug text-[#1F2937] group-hover:text-[#016BB7]">
                          {item.headline}
                        </h4>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* (c) Live Mandi Mini-Ticker */}
            {mandiRates.length > 0 && (
              <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#C5DDF0]">
                <div className="flex items-center justify-between border-b border-[#C5DDF0] pb-3">
                  <h3 className="text-base font-extrabold text-[#111827]">
                    लाइव मंडी मिनी-टिकर
                  </h3>
                  <Link
                    href="/category/commodity"
                    className="text-xs font-bold text-[#016BB7] hover:underline"
                  >
                    सभी भाव →
                  </Link>
                </div>
                <div className="mt-3 divide-y divide-slate-100">
                  {mandiRates.slice(0, 4).map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between py-2 text-xs first:pt-0 last:pb-0"
                    >
                      <div>
                        <p className="font-bold text-[#1F2937]">{m.commodityHi}</p>
                        <p className="text-[11px] text-slate-500">{m.marketCenter}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold text-[#111827]">{m.rate}</p>
                        <p
                          className={`font-bold ${
                            m.isUp ? "text-emerald-700" : "text-[#B83232]"
                          }`}
                        >
                          {m.isUp ? "▲" : "▼"} {m.change}
                        </p>
                      </div>
                    </div>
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
