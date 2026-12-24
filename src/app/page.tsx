import React from "react";
import { getHomepageBundle } from "@/lib/data/provider";
import { BreakingTicker } from "@/components/home/BreakingTicker";
import { HeroSection } from "@/components/home/HeroSection";
import { TabbedCategoryExplorer } from "@/components/home/TabbedCategoryExplorer";
import { EditorialStrip } from "@/components/home/EditorialStrip";
import { CorporateTimeline } from "@/components/home/CorporateTimeline";
import { VideoAndEpaperBand } from "@/components/home/VideoAndEpaperBand";
import { HomepageAppDownloadSection } from "@/components/shared/AppDownloadComponents";
import { getSiteUrl } from "@/lib/utils";

export default async function HomePage() {
  const bundle = await getHomepageBundle();
  const siteUrl = getSiteUrl();
  const todayHi = new Intl.DateTimeFormat("hi-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
  const syncedEdition = {
    ...bundle.latestEdition,
    displayDateHi: todayHi,
  };
  const heroSlugs = [
    bundle.leadStory.slug,
    ...bundle.quickStories.slice(0, 4).map((s) => s.slug),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: "व्यापार हिंदी (Vyapar Hindi)",
    url: siteUrl,
    parentOrganization: {
      "@type": "Organization",
      name: "Saurashtra Trust (Janmabhoomi Group)",
    },
    inLanguage: "hi",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BreakingTicker articles={bundle.breakingHeadlines} />
      <HeroSection
        leadStory={bundle.leadStory}
        quickStories={bundle.quickStories}
        mandiRates={bundle.mandiRates}
        latestEdition={syncedEdition}
      />
      <TabbedCategoryExplorer
        articles={bundle.allArticles}
        excludeSlugs={heroSlugs}
      />
      <EditorialStrip articles={bundle.allArticles} />
      <CorporateTimeline articles={bundle.allArticles} />
      <HomepageAppDownloadSection />
      <VideoAndEpaperBand latestEdition={syncedEdition} />
    </>
  );
}
