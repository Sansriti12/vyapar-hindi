import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { getCategoryBySlug } from "@/lib/data/categories";
import { getArticlesByCategory } from "@/lib/data/provider";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return { title: "विभाग नहीं मिला" };
  return {
    title: `${category.nameHi} समाचार`,
    description: category.descriptionHi,
    alternates: { canonical: `/category/${category.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const articles = await getArticlesByCategory(slug, 24);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="border-b border-[#C5DDF0] pb-5">
        <p className="text-xs font-bold tracking-wider text-[#B83232] uppercase">
          व्यापार हिंदी • समाचार विभाग
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-950 sm:text-3xl">
          {category.nameHi}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">{category.descriptionHi}</p>
      </div>

      {articles.length === 0 ? (
        <div className="mt-8 rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200">
          <p className="text-sm font-semibold text-slate-700">
            इस विभाग में अभी कोई प्रकाशित समाचार उपलब्ध नहीं है।
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-bold text-white"
          >
            होमपेज पर लौटें
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((art) => (
            <article
              key={art.id}
              className="group overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-slate-200 transition hover:shadow-md"
            >
              <Link href={`/article/${art.slug}`} className="block">
                <div className="aspect-[16/9] overflow-hidden bg-slate-100">
                  <img
                    src={art.imageUrl}
                    alt={art.headline}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <span className="text-xs font-bold text-[#C81E1E]">
                    {art.categoryNameHi}
                  </span>
                  <h2 className="mt-1.5 text-base font-extrabold leading-snug text-slate-950 group-hover:text-[#1E3A8A]">
                    {art.headline}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {art.summary}
                  </p>
                  <p className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{art.displayDate}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {art.readTimeMinutes} मिनट
                    </span>
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
