"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  Clock,
  Copy,
  MessageCircle,
  Newspaper,
  Share2,
} from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import type { ArticleItem } from "@/lib/types";

export function ArticleReaderClient({
  article,
  related,
}: {
  article: ArticleItem;
  related: ArticleItem[];
}) {
  const { isSaved, toggleSavedSlug } = useApp();
  const [fontScale, setFontScale] = useState(1);
  const [copied, setCopied] = useState(false);
  const saved = isSaved(article.slug);

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://vyaparhindi.com/article/${article.slug}`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${article.headline}\n${shareUrl}`
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#0F2942]">
          होम
        </Link>
        <span>/</span>
        <Link
          href={`/category/${article.categorySlug}`}
          className="font-semibold text-[#C81E1E] hover:underline"
        >
          {article.categoryNameHi}
        </Link>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Main Article Body */}
        <article className="lg:col-span-8">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#C81E1E]/10 px-3 py-1 text-xs font-bold text-[#C81E1E]">
                {article.categoryNameHi}
              </span>
              {article.epaperPageNumber && (
                <Link
                  href={`/epaper?page=${article.epaperPageNumber}`}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#0F2942] hover:bg-slate-200"
                >
                  <Newspaper className="h-3.5 w-3.5" />
                  ई-पेपर पृष्ठ {article.epaperPageNumber}
                </Link>
              )}
            </div>

            <h1 className="mt-4 text-2xl font-extrabold leading-snug text-[#111827] sm:text-3xl lg:text-[34px]">
              {article.headline}
            </h1>

            <p className="mt-3 text-base font-medium leading-relaxed text-[#4B5563] sm:text-lg">
              {article.summary}
            </p>

            {/* Meta + Comfort & Share Toolbar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2942] text-xs font-bold text-white">
                  {article.authorInitials}
                </div>
                <div className="text-xs">
                  <p className="font-bold text-slate-900">{article.authorName}</p>
                  <p className="text-slate-500">
                    {article.displayDate} •{" "}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {article.readTimeMinutes} मिनट
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {/* Font Scale Controls */}
                <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setFontScale((s) => Math.max(0.85, +(s - 0.1).toFixed(2)))}
                    className="rounded px-2 py-1 text-slate-700 hover:bg-white"
                    aria-label="फ़ॉन्ट छोटा करें"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontScale(1)}
                    className="rounded px-2 py-1 text-slate-700 hover:bg-white"
                    aria-label="सामान्य फ़ॉन्ट"
                  >
                    A
                  </button>
                  <button
                    type="button"
                    onClick={() => setFontScale((s) => Math.min(1.4, +(s + 0.1).toFixed(2)))}
                    className="rounded px-2 py-1 text-slate-700 hover:bg-white"
                    aria-label="फ़ॉन्ट बड़ा करें"
                  >
                    A+
                  </button>
                </div>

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
                  {copied ? "कॉपी हुआ" : "लिंक"}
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

            {/* Scalable Body */}
            <div
              style={{ "--reader-font-scale": fontScale } as React.CSSProperties}
              className="reader-body mt-6 space-y-5 text-slate-800"
            >
              {article.paragraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {/* Tags */}
            {article.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-5">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                  <Share2 className="h-3.5 w-3.5" /> विषय:
                </span>
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </article>

        {/* Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl bg-[#0F2942] p-5 text-white">
            <p className="text-xs font-bold text-sky-300 uppercase">
              व्यापार ई-पेपर
            </p>
            <h2 className="mt-1 text-lg font-extrabold">
              पूरा 10-पृष्ठ संस्करण डिजिटल टेक्स्ट मोड में पढ़ें
            </h2>
            <p className="mt-2 text-xs text-slate-300">
              प्रिंट पृष्ठ के किसी भी समाचार पर क्लिक करें और साफ़ हिंदी टेक्स्ट में पढ़ें या WhatsApp पर साझा करें।
            </p>
            <Link
              href="/epaper"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#C81E1E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#991B1B]"
            >
              ई-पेपर खोलें (पेज 1 फ्री) →
            </Link>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h3 className="border-b border-slate-200 pb-3 text-base font-extrabold text-slate-950">
              संबंधित खबरें
            </h3>
            <div className="mt-3 divide-y divide-slate-100">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/article/${item.slug}`}
                  className="group block py-3 first:pt-0 last:pb-0"
                >
                  <span className="text-[11px] font-bold text-[#C81E1E]">
                    {item.categoryNameHi}
                  </span>
                  <h4 className="mt-0.5 text-sm font-bold leading-snug text-slate-900 group-hover:text-[#1E3A8A]">
                    {item.headline}
                  </h4>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
