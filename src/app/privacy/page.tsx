import React from "react";
import type { Metadata } from "next";
import { InfoPageLayout } from "@/components/shared/InfoPageLayout";

export const metadata: Metadata = {
  title: "गोपनीयता नीति (Privacy Policy)",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <InfoPageLayout eyebrow="विधिक दस्तावेज" title="गोपनीयता नीति (Privacy Policy)">
      <p>
        व्यापार हिंदी पाठकों की निजता का पूर्ण सम्मान करता है। ई-पेपर सदस्यता, न्यूज़लेटर और लॉगिन के दौरान एकत्र की गई जानकारी (नाम, ईमेल) का उपयोग केवल सेवा प्रदान करने और खाता प्रबंधन के लिए किया जाता है।
      </p>
      <p>
        ऑनलाइन भुगतान Razorpay के एन्क्रिप्टेड पेमेंट गेटवे द्वारा प्रोसेस होते हैं; हम आपके कार्ड या यूपीआई पिन से जुड़ा कोई डेटा अपने सर्वर पर संग्रहीत नहीं करते।
      </p>
    </InfoPageLayout>
  );
}
