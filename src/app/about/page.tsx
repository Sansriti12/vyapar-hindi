import React from "react";
import type { Metadata } from "next";
import { InfoPageLayout } from "@/components/shared/InfoPageLayout";

export const metadata: Metadata = {
  title: "हमारे बारे में (About Us)",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <InfoPageLayout eyebrow="सौराष्ट्र ट्रस्ट • जन्मभूमि समूह" title="व्यापार हिंदी के बारे में">
      <p>
        <strong>व्यापार हिंदी (Vyapar Hindi)</strong> जन्मभूमि समूह (सौराष्ट्र ट्रस्ट, मुंबई) का एक प्रमुख हिंदी आर्थिक एवं व्यापारिक प्रकाशन है। पिछले चार दशकों से यह पत्र भारत के कपड़ा, कमोडिटी, मंडी, एमएसएमई और कॉर्पोरेट जगत की विश्वसनीय खबरें प्रकाशित कर रहा है।
      </p>
      <p>
        हमारे डिजिटल मंच पर पाठक दैनिक व्यापार समाचार, लाइव मंडी व सर्राफा भाव, बजट विश्लेषण और 10-पृष्ठीय इंटरैक्टिव ई-पेपर एक ही स्थान पर पढ़ सकते हैं।
      </p>
    </InfoPageLayout>
  );
}
