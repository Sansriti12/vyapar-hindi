"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Building2, ArrowRight } from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import { useLocalizedArticles } from "@/lib/useTranslatedArticles";
import type { ArticleItem } from "@/lib/types";

export function CorporateTimeline({ articles: rawArticles }: { articles: ArticleItem[] }) {
  const { lang } = useApp();
  const isEn = lang === "en";

  const rawCorporate = useMemo(
    () =>
      [...rawArticles]
        .filter((a) => a.categorySlug === "corporate" || a.categorySlug === "company-news")
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
        .slice(0, 5),
    [rawArticles]
  );

  const corporateStories = useLocalizedArticles(rawCorporate);

  if (corporateStories.length === 0) return null;

  return (
    <section className="border-t border-[#C5DDF0] bg-white py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Summary Column */}
          <div className="lg:col-span-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#016BB7] uppercase">
              <Building2 className="h-4 w-4" />
              {isEn ? "Corporate & Company News" : "कॉर्पोरेट एवं कंपनी समाचार"}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#111827] sm:text-[26px]">
              {isEn ? "Live Market & Corporate Timeline" : "बाजार व कंपनियों की लाइव टाइमलाइन"}
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5563]">
              {isEn
                ? "NCDs, IPOs, major industrial deals, quarterly results and regulatory updates — in one clean chronological feed."
                : "एनसीडी, आईपीओ, बड़े औद्योगिक सौदे, तिमाही नतीजे और नियामकीय अपडेट — एक साफ क्रोनोलॉजिकल फ़ीड में।"}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/category/corporate"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#016BB7] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#015a99]"
              >
                {isEn ? "Corporate News" : "कॉर्पोरेट खबरें"} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/category/company-news"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C5DDF0] bg-[#F0F6FA] px-4 py-2.5 text-sm font-bold text-[#0B3558] hover:bg-[#E3F0FA]"
              >
                {isEn ? "Company News" : "कंपनी समाचार"} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Vertical Timeline */}
          <div className="lg:col-span-8">
            <div className="relative space-y-5 border-l-2 border-[#C5DDF0] pl-6">
              {corporateStories.map((story) => (
                <article key={story.id} className="relative">
                  <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-[#B83232] ring-2 ring-[#C5DDF0]" />
                  <Link
                    href={`/article/${story.slug}`}
                    className="group block rounded-xl border border-[#C5DDF0] bg-[#FAF8F3] p-4 transition hover:border-[#016BB7] hover:bg-white hover:shadow-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded bg-[#0B3558] px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                        {story.displayDate} • {story.displayTime}
                      </span>
                      <span className="font-bold text-[#016BB7]">
                        {story.categoryNameHi}
                      </span>
                      {story.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#1F2937] ring-1 ring-[#C5DDF0]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="mt-2 text-lg font-extrabold text-[#111827] group-hover:text-[#016BB7]">
                      {story.headline}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#4B5563]">
                      {story.summary}
                    </p>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
