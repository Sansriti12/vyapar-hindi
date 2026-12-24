import React from "react";
import type { Metadata } from "next";
import { getLatestArticles } from "@/lib/data/provider";
import { LatestNewsClient } from "@/components/home/LatestNewsClient";

export const metadata: Metadata = {
  title: "ताजा खबरें (Latest Business News)",
  description: "व्यापार हिंदी पर प्रकाशित सभी ताजा आर्थिक, मंडी, टेक्सटाइल और कॉर्पोरेट समाचार।",
  alternates: { canonical: "/latest" },
};

export default async function LatestPage() {
  const articles = await getLatestArticles(30);
  return <LatestNewsClient articles={articles} />;
}
