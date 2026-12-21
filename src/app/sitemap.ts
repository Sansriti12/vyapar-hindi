import type { MetadataRoute } from "next";
import { VYAPAR_CATEGORIES } from "@/lib/data/categories";
import { MOCK_ARTICLES } from "@/lib/data/mockDataset";
import { getSiteUrl } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  const staticRoutes = [
    "",
    "/epaper",
    "/latest",
    "/about",
    "/contact",
    "/advertise",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/refund-policy",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" || route === "/epaper" ? 1 : 0.7,
  }));

  const categoryRoutes = VYAPAR_CATEGORIES.map((cat) => ({
    url: `${siteUrl}/category/${cat.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.85,
  }));

  const articleRoutes = MOCK_ARTICLES.map((art) => ({
    url: `${siteUrl}/article/${art.slug}`,
    lastModified: new Date(art.publishedAt),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...articleRoutes];
}
