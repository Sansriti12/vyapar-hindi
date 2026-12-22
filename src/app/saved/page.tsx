"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import { MOCK_ARTICLES } from "@/lib/data/mockDataset";
import type { ArticleItem } from "@/lib/types";

function mapSavedApiArticle(raw: Record<string, unknown>): ArticleItem {
  const translations = Array.isArray(raw.translations)
    ? (raw.translations as Record<string, unknown>[])
    : [];
  const tr = translations[0] || {};
  const cat = (raw.category as Record<string, unknown>) || {};
  return {
    id: String(raw.id || ""),
    slug: String(tr.slug || raw.slug || raw.id || ""),
    categorySlug: String(cat.slug || "mukhya-samachar") as ArticleItem["categorySlug"],
    categoryNameHi: String(cat.nameHi || "व्यापार"),
    headline: String(tr.headline || raw.headline || ""),
    summary: String(tr.summary || raw.summary || ""),
    paragraphs: Array.isArray(tr.paragraphs) ? (tr.paragraphs as string[]) : [],
    imageUrl: String(raw.featuredImageUrl || "/images/articles/trade-shipping.jpg"),
    imageCaption: String(raw.imageCaption || ""),
    authorName: String(raw.authorName || "व्यापार समाचार ब्यूरो"),
    authorRole: String(raw.authorRole || "आर्थिक संवाददाता"),
    authorInitials: "व्य",
    publishedAt: String(raw.publishedAt || new Date().toISOString()),
    displayDate: "",
    displayTime: "",
    readTimeMinutes: Number(tr.readTimeMinutes || 3),
    tags: Array.isArray(raw.tags) ? (raw.tags as string[]) : [],
    isBreaking: Boolean(raw.isBreaking),
    isLeadStory: Boolean(raw.isLeadStory),
    isSubLead: Boolean(raw.isSubLead),
    isPaywalled: Boolean(raw.isPaywalled),
  };
}

export default function SavedStoriesPage() {
  const { savedSlugs, toggleSavedSlug, lang } = useApp();
  const [liveArticles, setLiveArticles] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const isEn = lang === "en";

  useEffect(() => {
    let active = true;
    const loadSaved = async () => {
      try {
        const res = await fetch(
          "/api/v1/articles/latest?publication=pub-vyapar-hi&lang=hi&limit=100"
        );
        const mappedList: ArticleItem[] = [];
        if (res.ok) {
          const json = await res.json();
          if (json?.success && Array.isArray(json.data)) {
            for (const item of json.data) {
              mappedList.push(mapSavedApiArticle(item as Record<string, unknown>));
            }
          }
        }

        // Fetch any saved slug not yet in MOCK_ARTICLES or latest list
        const known = new Set([
          ...MOCK_ARTICLES.map((a) => a.slug),
          ...mappedList.map((a) => a.slug),
        ]);
        const missing = savedSlugs.filter((s) => !known.has(s));
        for (const slug of missing) {
          try {
            const singleRes = await fetch(
              `/api/v1/articles/${encodeURIComponent(slug)}?lang=hi`
            );
            if (singleRes.ok) {
              const singleJson = await singleRes.json();
              if (singleJson?.success && singleJson.data) {
                mappedList.push(
                  mapSavedApiArticle(singleJson.data as Record<string, unknown>)
                );
              }
            }
          } catch {
            // Ignore individual fetch failure
          }
        }

        if (active) setLiveArticles(mappedList);
      } catch {
        // Fallback to MOCK_ARTICLES
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadSaved();
    return () => {
      active = false;
    };
  }, [savedSlugs]);

  const savedArticles = useMemo(() => {
    const bySlug = new Map<string, ArticleItem>();
    for (const a of MOCK_ARTICLES) bySlug.set(a.slug, a);
    for (const a of liveArticles) bySlug.set(a.slug, a);
    return savedSlugs
      .map((slug) => bySlug.get(slug))
      .filter((a): a is ArticleItem => Boolean(a));
  }, [liveArticles, savedSlugs]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center gap-2 border-b border-[#C5DDF0] pb-4">
        <Bookmark className="h-5 w-5 text-amber-600" />
        <h1 className="text-2xl font-extrabold text-[#111827]">
          {isEn ? `Saved Articles (${savedArticles.length})` : `सेव की गई खबरें (${savedArticles.length})`}
        </h1>
      </div>

      {loading && savedSlugs.length > 0 && savedArticles.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-white p-8 text-center text-sm text-slate-600 ring-1 ring-[#C5DDF0]">
          {isEn ? "Loading your saved articles..." : "आपकी सेव की गई खबरें लोड हो रही हैं..."}
        </div>
      ) : savedArticles.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-white p-8 text-center ring-1 ring-[#C5DDF0]">
          <p className="text-sm text-slate-600">
            {isEn
              ? 'You have not saved any articles yet. Open any story and click "Save".'
              : "आपने अभी तक कोई समाचार सेव नहीं किया है। किसी भी खबर को खोलकर “सेव करें” पर क्लिक करें।"}
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-[#016BB7] px-4 py-2 text-xs font-bold text-white hover:bg-[#004E89]"
          >
            {isEn ? "Browse News" : "समाचार पढ़ें"}
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {savedArticles.map((art) => (
            <div
              key={art.slug}
              className="flex items-center justify-between gap-4 rounded-xl bg-white p-4 ring-1 ring-[#C5DDF0]"
            >
              <Link href={`/article/${art.slug}`} className="flex min-w-0 flex-1 items-center gap-4">
                <img
                  src={art.imageUrl}
                  alt={art.headline}
                  className="hidden h-16 w-24 shrink-0 rounded-lg object-cover sm:block"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold text-[#B83232]">
                    {art.categoryNameHi}
                  </span>
                  <h2 className="mt-0.5 truncate text-base font-extrabold text-[#111827] hover:text-[#016BB7]">
                    {art.headline}
                  </h2>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => toggleSavedSlug(art.slug)}
                className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                {isEn ? "Remove" : "हटाएं"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
