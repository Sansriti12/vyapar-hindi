import React from "react";
import type { Metadata } from "next";
import { DisclaimerPageClient } from "@/components/shared/PolicyAndAboutPages";

export const metadata: Metadata = {
  title: "अस्वीकरण (Disclaimer)",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return <DisclaimerPageClient />;
}
