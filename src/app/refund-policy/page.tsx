import React from "react";
import type { Metadata } from "next";
import { InfoPageLayout } from "@/components/shared/InfoPageLayout";

export const metadata: Metadata = {
  title: "रिफंड नीति (Refund Policy)",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <InfoPageLayout eyebrow="सदस्यता नीति" title="रिफंड एवं रद्दीकरण नीति (Refund Policy)">
      <p>
        व्यापार हिंदी डिजिटल ई-पेपर की वार्षिक सदस्यता (₹250/वर्ष) एक डिजिटल उत्पाद है जो भुगतान सफल होते ही तुरंत सक्रिय हो जाती है।
      </p>
      <p>
        यदि किसी तकनीकी त्रुटि के कारण एक ही खाते से दो बार भुगतान कट गया हो, तो कृपया 7 कार्यदिवसों के भीतर <strong>support@vyaparhindi.com</strong> पर ट्रांजैक्शन आईडी के साथ संपर्क करें—सत्यापन के बाद अतिरिक्त राशि वापस कर दी जाएगी।
      </p>
    </InfoPageLayout>
  );
}
