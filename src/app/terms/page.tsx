import React from "react";
import type { Metadata } from "next";
import { InfoPageLayout } from "@/components/shared/InfoPageLayout";

export const metadata: Metadata = {
  title: "उपयोग की शर्तें (Terms of Use)",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <InfoPageLayout eyebrow="विधिक दस्तावेज" title="उपयोग की शर्तें (Terms of Use)">
      <p>
        व्यापार हिंदी वेबसाइट और ई-पेपर पर प्रकाशित सभी समाचार, मंडी आंकड़े, लेख और ग्राफ़िक्स सौराष्ट्र ट्रस्ट के कॉपीराइट के अंतर्गत आते हैं। बिना लिखित अनुमति के इनका व्यावसायिक पुनप्रकाशन वर्जित है।
      </p>
      <p>
        ई-पेपर वार्षिक सदस्यता व्यक्तिगत पठन के लिए है; लॉगिन विवरण का व्यावसायिक साझाकरण अनुमत नहीं है।
      </p>
    </InfoPageLayout>
  );
}
