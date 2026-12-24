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
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4">
        <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#B83232] px-2 py-1 text-[11px] font-bold text-white sm:gap-1.5 sm:px-2.5 sm:text-sm">
          <Zap className="h-3 w-3 fill-current sm:h-3.5 sm:w-3.5" />
          {isEn ? "Latest" : "ताजा खबर"}
        </span>
        <div className="relative min-w-0 flex-1 overflow-hidden pl-1 sm:pl-2">
          <div className="vh-ticker-track items-center gap-8">
            {items.map((art, idx) => (
              <Link
                key={`${art.id}-${idx}`}
                href={`/article/${art.slug}`}
                className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-[#1F2937] hover:text-[#016BB7] sm:text-[15px]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#B83232]" />
                <span>{art.headline}</span>
              </Link>
            ))}
          </div>
        </div>
        <Link
          href="/latest"
          className="shrink-0 text-[11px] font-bold text-[#016BB7] hover:text-[#0B3558] sm:text-sm"
        >
          <span className="sm:hidden">{isEn ? "All →" : "सभी →"}</span>
          <span className="hidden sm:inline">{isEn ? "All News →" : "सभी खबरें →"}</span>
        </Link>
      </div>
    </div>
  );
}
