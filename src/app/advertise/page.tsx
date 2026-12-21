import React from "react";
import type { Metadata } from "next";
import { InfoPageLayout } from "@/components/shared/InfoPageLayout";

export const metadata: Metadata = {
  title: "विज्ञापन दें (Advertise With Us)",
  alternates: { canonical: "/advertise" },
};

export default function AdvertisePage() {
  return (
    <InfoPageLayout eyebrow="व्यापारिक विज्ञापन" title="व्यापार हिंदी के साथ विज्ञापन दें">
      <p>
        टेक्सटाइल मिलों, कमोडिटी ट्रेडर्स, इंडस्ट्रियल मशीनरी, बैंकिंग व बी2बी ब्रांड्स के लिए व्यापार हिंदी सीधे निर्णय लेने वाले व्यापारियों और उद्यमियों तक पहुंचने का प्रभावी माध्यम है।
      </p>
      <p>
        प्रिंट ई-पेपर जैकेट, वेबसाइट डिस्प्ले स्लॉट और प्रायोजित मार्केट रिपोर्ट्स के लिए <strong>ads@vyaparhindi.com</strong> पर संपर्क करें।
      </p>
    </InfoPageLayout>
  );
}
