"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { EXPLORER_TAB_SLUGS, getCategoryBySlug } from "@/lib/data/categories";
import { useApp } from "@/lib/context/AppProviders";
import { useLocalizedArticles } from "@/lib/useTranslatedArticles";
import type { ArticleItem, CategorySlug } from "@/lib/types";

export function TabbedCategoryExplorer({
  articles: rawArticles,
  excludeSlugs = [],
}: {
  articles: ArticleItem[];
  excludeSlugs?: string[];
}) {
  const { lang } = useApp();
  const isEn = lang === "en";
  const articles = useLocalizedArticles(rawArticles);
  const [activeTab, setActiveTab] = useState<"all" | CategorySlug>("all");

  const dedupedArticles = useMemo(() => {
    if (!excludeSlugs.length) return articles;
    const excluded = new Set(excludeSlugs);
    return articles.filter((a) => !excluded.has(a.slug));
  }, [articles, excludeSlugs]);

  const filtered = useMemo(() => {
    if (activeTab === "all") {
      return dedupedArticles.filter(
        (a) =>
          a.categorySlug === "textile" ||
          a.categorySlug === "vyapar-textile" ||
          a.categorySlug === "commodity" ||
          a.categorySlug === "udyog" ||
          a.categorySlug === "budget"
      );
    }
    return dedupedArticles.filter((a) => a.categorySlug === activeTab);
  }, [activeTab, dedupedArticles]);

  const featured = filtered[0] || dedupedArticles[0];
  const listItems = filtered.slice(1, 6);
  const activeMeta = activeTab === "all" ? null : getCategoryBySlug(activeTab);

  return (
    <section className="border-y border-[#C5DDF0] bg-white py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        {/* Header + Interactive Pill Tabs */}
        <div className="flex flex-col gap-4 border-b border-[#C5DDF0] pb-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#B83232] uppercase">
              {isEn ? "Department-Wise Business Coverage" : "विभाग अनुसार व्यापार कवरेज"}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#111827] sm:text-[26px]">
              {isEn
                ? "Textile, Commodity, Industry and Budget Explorer"
                : "टेक्सटाइल, कमोडिटी, उद्योग और बजट एक्सप्लोरर"}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={isEn ? "Select news department" : "समाचार विभाग चुनें"}
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
          >
            {EXPLORER_TAB_SLUGS.map((slug) => {
              const cat = slug === "all" ? null : getCategoryBySlug(slug);
              const label =
                slug === "all"
                  ? isEn
                    ? "All Major"
                    : "सभी प्रमुख"
                  : isEn
                  ? cat?.nameEn || slug
                  : cat?.nameHi || slug;
              const isSelected = activeTab === slug;
              return (
                <button
                  key={slug}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setActiveTab(slug)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
                    isSelected
                      ? "bg-[#016BB7] text-white shadow-sm"
                      : "bg-[#F0F6FA] text-[#1F2937] hover:bg-[#E3F0FA]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tab Split Layout */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {featured && (
            <div className="lg:col-span-6">
              <Link
                href={`/article/${featured.slug}`}
                className="group block overflow-hidden rounded-2xl bg-[#FAF8F3] ring-1 ring-[#C5DDF0]"
              >
                <div className="aspect-[16/9] overflow-hidden">
                  <img
                    src={featured.imageUrl}
                    alt={featured.headline}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 sm:p-6">
                  <span className="inline-block rounded bg-[#B83232]/10 px-2.5 py-0.5 text-xs font-bold text-[#B83232]">
                    {featured.categoryNameHi}
                  </span>
                  <h3 className="mt-2.5 text-xl font-extrabold leading-snug text-[#111827] group-hover:text-[#016BB7] sm:text-2xl">
                    {featured.headline}
                  </h3>
                  <p className="mt-2.5 line-clamp-2 text-[15px] leading-relaxed text-[#4B5563]">
                    {featured.summary}
                  </p>
                  <p className="mt-3 flex items-center gap-2 text-sm text-[#4B5563]">
                    <span>{featured.displayDate}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-4 w-4 text-[#016BB7]" />
                      {featured.readTimeMinutes} मिनट
                    </span>
                  </p>
                </div>
              </Link>
            </div>
          )}

          <div className="flex flex-col justify-between lg:col-span-6">
            <div className="divide-y divide-[#E3F0FA]">
              {listItems.map((item) => (
                <Link
                  key={item.id}
                  href={`/article/${item.slug}`}
                  className="group flex items-start justify-between gap-4 py-4 first:pt-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="text-[#016BB7]">{item.categoryNameHi}</span>
                      <span className="text-slate-300">•</span>
                      <span className="font-medium text-[#4B5563]">
                        {item.displayTime}
                      </span>
                    </div>
                    <h4 className="mt-1 text-base font-bold leading-snug text-[#1F2937] group-hover:text-[#B83232] sm:text-[17px]">
                      {item.headline}
                    </h4>
                  </div>
                  <img
                    src={item.imageUrl}
                    alt={item.headline}
                    className="h-18 w-26 shrink-0 rounded-lg object-cover ring-1 ring-[#C5DDF0]"
                  />
                </Link>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#C5DDF0] pt-4">
              <p className="text-sm text-[#4B5563]">
                {activeMeta
                  ? activeMeta.descriptionHi
                  : "टेक्सटाइल, मंडी और उद्योग जगत की चुनिंदा रिपोर्ट्स"}
              </p>
              <Link
                href={activeTab === "all" ? "/latest" : `/category/${activeTab}`}
                className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-[#016BB7] hover:text-[#B83232]"
              >
                <span>और पढ़ें</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
