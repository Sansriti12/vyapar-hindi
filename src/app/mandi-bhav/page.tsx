import React from "react";
import type { Metadata } from "next";
import { MandiTerminalClient } from "@/components/mandi/MandiTerminalClient";

export const metadata: Metadata = {
  title: "मंडी व सर्राफा भाव टर्मिनल — सोना, चांदी, कपास, सोयाबीन व अनाज",
  description:
    "मुंबई, सूरत, अहमदाबाद, राजकोट, जयपुर, भीलवाड़ा और इंदौर के ताजा सर्राफा, कपास, यार्न, अनाज और तिलहन मंडी भाव लाइव ट्रेंड के साथ।",
  alternates: { canonical: "/mandi-bhav" },
};

export default function MandiBhavPage() {
  return <MandiTerminalClient />;
}
