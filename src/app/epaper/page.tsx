import React from "react";
import type { Metadata } from "next";
import { getEPaperEditions, getHomepageBundle } from "@/lib/data/provider";
import { EpaperViewerClient } from "@/components/epaper/EpaperViewerClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "व्यापार हिंदी ई-पेपर (डिजिटल संस्करण)",
  description:
    "व्यापार हिंदी का 10-पृष्ठ इंटरैक्टिव ई-पेपर पढ़ें — Print View, Digital Text View और दैनिक PDF आर्काइव के साथ।",
  alternates: { canonical: "/epaper" },
};

export default async function EpaperPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const initialPage = Math.max(1, parseInt(page || "1", 10) || 1);
  const [{ editions, dailyPdfs }, bundle] = await Promise.all([
    getEPaperEditions(),
    getHomepageBundle(),
  ]);

  return (
    <EpaperViewerClient
      editions={editions}
      dailyPdfs={dailyPdfs}
      initialPage={initialPage}
      articles={bundle.allArticles}
    />
  );
}
