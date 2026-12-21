import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticleBySlug, getLatestArticles } from "@/lib/data/provider";
import { ArticleReaderClient } from "@/components/article/ArticleReaderClient";
import { getSiteUrl } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    return { title: "समाचार नहीं मिला" };
  }

  return {
    title: article.headline,
    description: article.summary,
    alternates: {
      canonical: `/article/${article.slug}`,
    },
    openGraph: {
      type: "article",
      title: article.headline,
      description: article.summary,
      publishedTime: article.publishedAt,
      images: [{ url: article.imageUrl, width: 800, height: 450 }],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const allLatest = await getLatestArticles(10);
  const related = allLatest.filter((a) => a.slug !== article.slug).slice(0, 5);
  const siteUrl = getSiteUrl();

  const newsArticleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.headline,
    description: article.summary,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    inLanguage: "hi",
    mainEntityOfPage: `${siteUrl}/article/${article.slug}`,
    image: [`${siteUrl}${article.imageUrl}`],
    author: {
      "@type": "Person",
      name: article.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: "व्यापार हिंदी (Saurashtra Trust)",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(newsArticleJsonLd) }}
      />
      <ArticleReaderClient article={article} related={related} />
    </>
  );
}
