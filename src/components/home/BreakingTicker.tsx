"use client";

import React from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import { useLocalizedArticles } from "@/lib/useTranslatedArticles";
import type { ArticleItem } from "@/lib/types";

export function BreakingTicker({ articles }: { articles: ArticleItem[] }) {
  const { lang } = useApp();
  const isEn = lang === "en";
  const items = useLocalizedArticles(articles);

  return (
    <div className="border-b border-[#C5DDF0] bg-[#F0F6FA]">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2 sm:px-4">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded bg-[#B83232] px-2.5 py-1 text-xs font-bold text-white sm:text-sm">
          <Zap className="h-3.5 w-3.5 fill-current" />
          {isEn ? "Latest News" : "ताजा खबर"}
        </span>
        <div className="relative min-w-0 flex-1 overflow-hidden pl-2">
          <div className="vh-ticker-track items-center gap-8">
            {items.map((art, idx) => (
              <Link
                key={`${art.id}-${idx}`}
                href={`/article/${art.slug}`}
                className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#1F2937] hover:text-[#016BB7] sm:text-[15px]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#B83232]" />
                <span>{art.headline}</span>
              </Link>
            ))}
          </div>
        </div>
        <Link
          href="/latest"
          className="shrink-0 text-xs font-bold text-[#016BB7] hover:text-[#0B3558] sm:text-sm"
        >
          {isEn ? "All News →" : "सभी खबरें →"}
        </Link>
      </div>
    </div>
  );
}
