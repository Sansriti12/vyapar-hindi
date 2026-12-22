import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/lib/data/categories";
import { getArticlesByCategory, getLatestArticles } from "@/lib/data/provider";
import { CategoryTerminalClient } from "@/components/category/CategoryTerminalClient";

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

  const [articles, popular] = await Promise.all([
    getArticlesByCategory(slug, 30),
    getLatestArticles(8),
  ]);

  return (
    <CategoryTerminalClient
      category={category}
      articles={articles}
      popularArticles={popular.slice(0, 5)}
    />
  );
}
