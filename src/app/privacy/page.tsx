import React from "react";
import type { Metadata } from "next";
import { PrivacyPolicyClient } from "@/components/shared/PolicyAndAboutPages";

export const metadata: Metadata = {
  title: "गोपनीयता नीति (Privacy Policy)",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <PrivacyPolicyClient />;
}
