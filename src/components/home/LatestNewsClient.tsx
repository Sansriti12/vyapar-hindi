"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/lib/context/AppProviders";
import { useLocalizedArticles } from "@/lib/useTranslatedArticles";
import type { ArticleItem } from "@/lib/types";

export function LatestNewsClient({ articles: rawArticles }: { articles: ArticleItem[] }) {
  const { lang } = useApp();
  const isEn = lang === "en";
  const articles = useLocalizedArticles(rawArticles);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="border-b border-slate-200 pb-4">
        <p className="text-xs font-bold text-[#C81E1E] uppercase">
          {isEn ? "LIVE NEWSDESK" : "लाइव न्यूज़डेस्क"}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
          {isEn ? "Latest Business News" : "ताजा खबरें"}
        </h1>
      </div>

      <div className="mt-6 divide-y divide-slate-200 rounded-2xl bg-white px-5 shadow-xs ring-1 ring-slate-200">
        {articles.map((art) => (
          <article key={art.id}>
            <Link
              href={`/article/${art.slug}`}
              className="group flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
            >
              <img
                src={art.imageUrl}
                alt={art.headline}
                className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-40"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-[#B83232]">{art.categoryNameHi}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500">
                    {art.displayDate} ({art.displayTime})
                  </span>
                </div>
                <h2 className="mt-1 text-base font-extrabold text-slate-950 group-hover:text-[#016BB7] sm:text-lg">
                  {art.headline}
                </h2>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600 sm:text-sm">
                  {art.summary}
                </p>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
