"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, Clock, ArrowRight } from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import { useLocalizedArticles } from "@/lib/useTranslatedArticles";
import type { ArticleItem } from "@/lib/types";

export function EditorialStrip({ articles: rawArticles }: { articles: ArticleItem[] }) {
  const { lang } = useApp();
  const isEn = lang === "en";
  const articles = useLocalizedArticles(rawArticles);
  const opinionStories = articles
    .filter((a) => a.categorySlug === "editorial" || a.categorySlug === "columns")
    .slice(0, 3);

  if (opinionStories.length === 0) return null;

  return (
    <section className="bg-[#FAF8F3] py-12">
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-amber-900/15 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#B83232] uppercase">
              <BookOpen className="h-4 w-4" />
              {isEn ? "Editorial & Special Columns" : "संपादकीय एवं विशेष स्तंभ"}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#111827] sm:text-[26px]">
              {isEn ? "Editorial Page & Market Analysis" : "संपादकीय पृष्ठ और बाजार विश्लेषण"}
            </h2>
          </div>
          <Link
            href="/category/editorial"
            className="inline-flex items-center gap-1 text-sm font-bold text-[#B83232] hover:underline"
          >
            {isEn ? "Read All Editorials" : "सभी संपादकीय पढ़ें"} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {opinionStories.map((story) => (
            <article
              key={story.id}
              className="flex flex-col justify-between rounded-2xl border border-[#C5DDF0] bg-white p-6 shadow-xs transition hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-[#F0F6FA] px-3 py-1 font-bold text-[#016BB7]">
                    {story.categoryNameHi}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#4B5563]">
                    <Clock className="h-3.5 w-3.5" />
                    {story.readTimeMinutes} मिनट पठन
                  </span>
                </div>

                <Link href={`/article/${story.slug}`} className="group mt-3.5 block">
                  <h3
                    style={{ fontFamily: "var(--font-serif-hi)" }}
                    className="text-xl font-bold leading-snug text-[#111827] group-hover:text-[#B83232]"
                  >
                    “{story.headline}”
                  </h3>
                  <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-[#4B5563]">
                    {story.summary}
                  </p>
                </Link>
              </div>

              <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B3558] text-xs font-bold text-white">
                  {story.authorInitials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#1F2937]">
                    {story.authorName}
                  </p>
                  <p className="truncate text-xs text-[#4B5563]">
                    {story.authorRole}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
