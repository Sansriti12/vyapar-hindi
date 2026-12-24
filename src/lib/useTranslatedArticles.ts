"use client";

import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/lib/context/AppProviders";
import { getCategoryBySlug } from "@/lib/data/categories";
import type { ArticleItem } from "@/lib/types";

const clientTranslateCache = new Map<string, string>();

function getCached(text: string): string | undefined {
  if (!text) return text;
  const mem = clientTranslateCache.get(text);
  if (mem) return mem;
  if (typeof window !== "undefined") {
    try {
      const val = sessionStorage.getItem(`vh_tr2_${text.slice(0, 80)}_${text.length}`);
      if (val && val !== text && !/[\u0900-\u097F]/.test(val)) {
        clientTranslateCache.set(text, val);
        return val;
      }
    } catch {
      // Ignore storage errors
    }
  }
  return undefined;
}

function setCached(text: string, translated: string) {
  if (!text || !translated || translated === text || /[\u0900-\u097F]/.test(translated)) return;
  clientTranslateCache.set(text, translated);
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem(`vh_tr2_${text.slice(0, 80)}_${text.length}`, translated);
    } catch {
      // Ignore storage quota errors
    }
  }
}

export function useLocalizedArticles(
  articles: ArticleItem[],
  includeParagraphs = false
): ArticleItem[] {
  const { lang } = useApp();
  const [version, setVersion] = useState(0);

  const missingTexts = useMemo(() => {
    if (lang !== "en") return [];
    const needed = new Set<string>();
    for (const a of articles) {
      if (!a.headlineEn && a.headline && !getCached(a.headline)) {
        needed.add(a.headline);
      }
      if (!a.summaryEn && a.summary && !getCached(a.summary)) {
        needed.add(a.summary);
      }
      if (includeParagraphs && !a.paragraphsEn) {
        for (const p of a.paragraphs) {
          if (p && !getCached(p)) needed.add(p);
        }
      }
    }
    return Array.from(needed);
  }, [articles, includeParagraphs, lang]);

  useEffect(() => {
    if (lang !== "en" || missingTexts.length === 0) return;
    let cancelled = false;

    const run = async () => {
      for (let i = 0; i < missingTexts.length; i += 25) {
        const chunk = missingTexts.slice(i, i + 25);
        try {
          const res = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ texts: chunk }),
          });
          if (!res.ok) continue;
          const data = (await res.json()) as { translations?: string[] };
          if (Array.isArray(data.translations)) {
            chunk.forEach((orig, idx) => {
              const tr = data.translations?.[idx];
              if (tr) setCached(orig, tr);
            });
            if (!cancelled) setVersion((v) => v + 1);
          }
        } catch {
          // Ignore network errors
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [lang, missingTexts]);

  return useMemo(() => {
    if (lang !== "en") return articles;
    return articles.map((a) => {
      const catMeta = getCategoryBySlug(a.categorySlug);
      const headline = a.headlineEn || getCached(a.headline) || a.headline;
      const summary = a.summaryEn || getCached(a.summary) || a.summary;
      const paragraphs = a.paragraphsEn
        ? a.paragraphsEn
        : includeParagraphs
        ? a.paragraphs.map((p) => getCached(p) || p)
        : a.paragraphs;

      return {
        ...a,
        categoryNameHi: a.categoryNameEn || catMeta?.nameEn || a.categoryNameHi,
        headline,
        summary,
        paragraphs,
      };
    });
  }, [articles, includeParagraphs, lang, version]);
}

export function useLocalizedArticle(article: ArticleItem): ArticleItem {
  const list = useMemo(() => [article], [article]);
  return useLocalizedArticles(list, true)[0] || article;
}
