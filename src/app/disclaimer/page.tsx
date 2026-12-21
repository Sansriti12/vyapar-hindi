import React from "react";
import type { Metadata } from "next";
import { InfoPageLayout } from "@/components/shared/InfoPageLayout";

export const metadata: Metadata = {
  title: "अस्वीकरण (Disclaimer)",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <InfoPageLayout eyebrow="विधिक दस्तावेज" title="अस्वीकरण (Disclaimer)">
      <p>
        व्यापार हिंदी पर प्रकाशित शेयर बाजार, कमोडिटी और मंडी भाव की जानकारी केवल सूचनात्मक और पत्रकारिता उद्देश्यों के लिए है। किसी भी निवेश या व्यापारिक निर्णय से पहले अपने प्रमाणित वित्तीय सलाहकार से परामर्श अवश्य लें।
      </p>
    </InfoPageLayout>
  );
}
