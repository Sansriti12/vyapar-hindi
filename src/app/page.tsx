import React from "react";
import { getHomepageBundle } from "@/lib/data/provider";
import { BreakingTicker } from "@/components/home/BreakingTicker";
import { HeroSection } from "@/components/home/HeroSection";
import { TabbedCategoryExplorer } from "@/components/home/TabbedCategoryExplorer";
import { EditorialStrip } from "@/components/home/EditorialStrip";
import { CorporateTimeline } from "@/components/home/CorporateTimeline";
import { VideoAndEpaperBand } from "@/components/home/VideoAndEpaperBand";
import { getSiteUrl } from "@/lib/utils";

export default async function HomePage() {
  const bundle = await getHomepageBundle();
  const siteUrl = getSiteUrl();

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
        latestEdition={bundle.latestEdition}
      />
      <TabbedCategoryExplorer articles={bundle.allArticles} />
      <EditorialStrip articles={bundle.allArticles} />
      <CorporateTimeline articles={bundle.allArticles} />
      <VideoAndEpaperBand
        videos={bundle.videos}
        latestEdition={bundle.latestEdition}
      />
    </>
  );
}
