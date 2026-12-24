import React from "react";
import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/lib/context/AppProviders";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "व्यापार हिंदी — ताजा व्यापार, उद्योग, कमोडिटी और टेक्सटाइल समाचार",
    template: "%s | व्यापार हिंदी",
  },
  description:
    "व्यापार हिंदी (जन्मभूमि समूह) पर पढ़ें ताजा व्यापार समाचार, टेक्सटाइल व मंडी भाव, कॉर्पोरेट खबरें, केंद्रीय बजट और दैनिक ई-पेपर।",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "hi_IN",
    siteName: "व्यापार हिंदी (Vyapar Hindi)",
    title: "व्यापार हिंदी — ताजा व्यापार, उद्योग, कमोडिटी और टेक्सटाइल समाचार",
    description:
      "उद्योग, टेक्सटाइल, कमोडिटी मंडी भाव, कॉर्पोरेट वित्त और व्यापार ई-पेपर का विश्वसनीय हिंदी मंच।",
    images: [
      {
        url: "/images/articles/trade-shipping.jpg",
        width: 800,
        height: 450,
        alt: "व्यापार हिंदी — जन्मभूमि समूह",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="hi" translate="no">
      <head>
        <meta name="google" content="notranslate" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Noto+Serif+Devanagari:wght@500;700&display=swap"
        />
      </head>
      <body className="flex min-h-screen flex-col overflow-x-hidden bg-[#FAF8F3] text-[#1F2937]">
        <AppProviders>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-[#0F2942] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
          >
            मुख्य समाचार पर जाएं
          </a>
          <Header />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
