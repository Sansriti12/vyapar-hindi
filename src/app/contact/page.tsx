import React from "react";
import type { Metadata } from "next";
import { InfoPageLayout } from "@/components/shared/InfoPageLayout";

export const metadata: Metadata = {
  title: "संपर्क करें (Contact Us)",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <InfoPageLayout eyebrow="संपर्क एवं सहायता" title="संपर्क करें (Contact Us)">
      <p>
        <strong>संपादकीय कार्यालय:</strong> जन्मभूमि भवन, जन्मभूमि मार्ग, फोर्ट, मुंबई - 400001, महाराष्ट्र।
      </p>
      <p>
        <strong>संपादकीय ईमेल:</strong> editor@vyaparhindi.com
      </p>
      <p>
        <strong>ई-पेपर व सदस्यता सहायता:</strong> support@vyaparhindi.com
      </p>
    </InfoPageLayout>
  );
}
