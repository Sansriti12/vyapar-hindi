import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { searchArticles } from "@/lib/data/provider";

export const metadata: Metadata = {
  title: "समाचार खोजें (Search)",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const results = await searchArticles(q);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-extrabold text-slate-950">
          {q ? `“${q}” के लिए खोज परिणाम` : "प्रमुख समाचार खोजें"}
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          कुल {results.length} संबंधित समाचार मिले
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {results.map((art) => (
          <Link
            key={art.id}
            href={`/article/${art.slug}`}
            className="block rounded-xl bg-white p-4 shadow-xs ring-1 ring-slate-200 transition hover:ring-[#1E3A8A]"
          >
            <span className="text-xs font-bold text-[#C81E1E]">
              {art.categoryNameHi}
            </span>
            <h2 className="mt-1 text-base font-extrabold text-slate-950">
              {art.headline}
            </h2>
            <p className="mt-1 text-xs text-slate-600">{art.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
