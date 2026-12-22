import React from "react";
import type { Metadata } from "next";
import { SubscribePageClient } from "@/components/subscribe/SubscribePageClient";

export const metadata: Metadata = {
  title: "ई-पेपर वार्षिक सदस्यता (₹250/वर्ष) — व्यापार हिंदी",
  description:
    "मात्र ₹250/वर्ष में व्यापार हिंदी के सभी 10 ई-पेपर पृष्ठ, 30-दिन का आर्काइव, विज्ञापन-मुक्त पठन और दैनिक WhatsApp मंडी बुलेटिन अनलॉक करें।",
  alternates: { canonical: "/subscribe" },
};

export default function SubscribePage() {
  return <SubscribePageClient />;
}
