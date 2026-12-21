"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Newspaper,
  CheckCircle2,
  BellRing,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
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

export function HeroSection({
  leadStory,
  quickStories,
  mandiRates,
  latestEdition,
}: HeroSectionProps) {
  const [digestEmail, setDigestEmail] = useState("");
  const [digestSaved, setDigestSaved] = useState(false);

  const handleDigestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = digestEmail.trim();
    if (!email) return;
    try {
      await fetch("/api/v1/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch {
      // Ignore network hiccup if offline
    }
    setDigestSaved(true);
    setDigestEmail("");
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

        {/* CENTER COLUMN: Featured Lead Business Story */}
        <div className="order-1 lg:order-2 lg:col-span-6">
          <article className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#C5DDF0]">
            <Link href={`/article/${leadStory.slug}`} className="block">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0B3558]">
                <img
                  src={leadStory.imageUrl}
                  alt={leadStory.headline}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                />
                <span className="absolute top-3 left-3 rounded-full bg-[#B83232] px-3.5 py-1 text-xs font-bold text-white shadow">
                  लीड स्टोरी • {leadStory.categoryNameHi}
                </span>
              </div>
              <div className="p-5 sm:p-7">
                <h1 className="text-2xl font-extrabold leading-snug text-[#111827] group-hover:text-[#016BB7] sm:text-[28px] lg:text-[31px]">
                  {leadStory.headline}
                </h1>
                <p className="mt-3 text-base leading-relaxed text-[#374151] sm:text-[17px]">
                  {leadStory.summary}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3.5 text-sm text-[#4B5563]">
                  <span className="font-semibold text-[#1F2937]">
                    {leadStory.authorName} • {leadStory.displayDate}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Clock className="h-4 w-4 text-[#016BB7]" />
                    {leadStory.readTimeMinutes} मिनट पठन
                  </span>
                </div>
              </div>
            </Link>
          </article>
        </div>

        {/* RIGHT COLUMN: Today's e-Paper Preview + Live Mandi Table + Digest */}
        <div className="order-3 space-y-5 lg:col-span-3">
          {/* Today's e-Paper Card */}
          <div className="overflow-hidden rounded-2xl bg-[#0B3558] p-4 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-200">
                <Newspaper className="h-4 w-4" />
                आज का ई-पेपर
              </span>
              <span className="rounded bg-white/15 px-2 py-0.5 text-xs font-bold">
                पेज 1 फ्री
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
                {latestEdition.volumeLabel} • {latestEdition.totalPages} पृष्ठ
              </p>
            </Link>

            <Link
              href="/epaper"
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#B83232] px-3 py-2.5 text-sm font-bold text-white transition hover:bg-[#992626]"
            >
              <span>ई-पेपर पढ़ें (मुफ्त झलक)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Live Commodity & Mandi Rates Table */}
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#C5DDF0]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#111827]">
                प्रमुख मंडी व सर्राफा भाव
              </h2>
              <Link
                href="/category/commodity"
                className="text-xs font-bold text-[#016BB7] hover:underline"
              >
                कमोडिटी →
              </Link>
            </div>
            <div className="mt-3 divide-y divide-slate-100">
              {mandiRates.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2.5 text-sm first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-bold text-[#1F2937]">{item.commodityHi}</p>
                    <p className="text-xs text-[#4B5563]">
                      {item.marketCenter} • {item.unit}
                    </p>
                  </div>
                  <div className="text-right">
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
              ))}
            </div>
          </div>

          {/* Daily Digest Signup */}
          <div className="rounded-2xl border border-[#C5DDF0] bg-[#F0F6FA] p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0B3558]">
              <BellRing className="h-4 w-4 text-[#B83232]" />
              सुबह 8 बजे व्यापार बुलेटिन पाएं
            </div>
            {digestSaved ? (
              <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                धन्यवाद! आपका ईमेल दैनिक बाजार बुलेटिन के लिए जुड़ गया है।
              </p>
            ) : (
              <form onSubmit={handleDigestSubmit} className="mt-3 flex gap-1.5">
                <input
                  type="email"
                  required
                  value={digestEmail}
                  onChange={(e) => setDigestEmail(e.target.value)}
                  placeholder="आपका ईमेल..."
                  className="min-w-0 flex-1 rounded-lg border border-[#C5DDF0] bg-white px-3 py-2 text-sm text-[#1F2937] focus:border-[#016BB7] focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-[#016BB7] px-3.5 py-2 text-sm font-bold text-white hover:bg-[#015a99]"
                >
                  जुड़ें
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
