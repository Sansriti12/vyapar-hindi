"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import { PreFooterAppStrip } from "@/components/shared/AppDownloadComponents";

const SISTER_PUBLICATIONS = [
  { nameHi: "जन्मभूमि (दैनिक)", nameEn: "Janmabhoomi (Daily)", url: "https://epaper.janmabhoominewspapers.com" },
  { nameHi: "जन्मभूमि प्रवासी", nameEn: "Janmabhoomi Pravasi", url: "https://pravasi-epaper.janmabhoominewspapers.com" },
  { nameHi: "व्यापार (गुजराती)", nameEn: "Vyapar (Gujarati)", url: "https://vgepaper.janmabhoominewspapers.com" },
  { nameHi: "कच्छमित्र", nameEn: "Kutchmitra", url: "https://epaper.kutchmitradaily.com" },
  { nameHi: "फूलछाब", nameEn: "Phulchhab", url: "https://epaper.phulchhab.com" },
  { nameHi: "जन्मभूमि पंचांग", nameEn: "Janmabhoomi Panchang", url: "https://panchang.janmabhoominewspapers.com" },
];

export function Footer() {
  const { lang } = useApp();
  const isEn = lang === "en";

  return (
    <>
      <PreFooterAppStrip />
      <footer className="border-t-4 border-[#0B3558] bg-[#016BB7] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid grid-cols-1 gap-8 border-b border-white/20 pb-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand & Address */}
          <div className="space-y-3">
            <Link href="/" className="inline-block rounded-lg bg-white px-2.5 py-1.5 shadow-xs">
              <img
                src="/assets/logos/vyapar-hindi-logo.svg"
                alt="व्यापार हिंदी — सौराष्ट्र ट्रस्ट प्रकाशन"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-xs leading-relaxed text-white/90">
              {isEn
                ? "Saurashtra Trust's trusted Hindi business newspaper — covering Industry, Commodities, Textiles, Corporate Finance, and Mandi Rates."
                : "सौराष्ट्र ट्रस्ट (जन्मभूमि समूह) का विश्वसनीय हिंदी व्यापारिक समाचार पत्र — उद्योग, कमोडिटी, टेक्सटाइल, कॉर्पोरेट और मंडी भाव की सटीक रिपोर्टिंग।"}
            </p>
            <div className="space-y-1 text-xs text-white/85">
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {isEn ? "Janmabhoomi Bhavan, Fort, Mumbai - 400001" : "जन्मभूमि भवन, फोर्ट, मुंबई - 400001"}
              </p>
              <p className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                editor@vyaparhindi.com
              </p>
            </div>
          </div>

          {/* Column 2: Market Sections */}
          <div>
            <h3 className="border-b border-white/20 pb-2 text-xs font-extrabold tracking-wider text-white uppercase">
              {isEn ? "Market Sections" : "प्रमुख विभाग"}
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-white/90">
              <li>
                <Link href="/category/mukhya-samachar" className="hover:text-white hover:underline">
                  {isEn ? "Main News" : "मुख्य समाचार"}
                </Link>
              </li>
              <li>
                <Link href="/category/udyog" className="hover:text-white hover:underline">
                  {isEn ? "Industry" : "उद्योग व बैंकिंग"}
                </Link>
              </li>
              <li>
                <Link href="/category/textile" className="hover:text-white hover:underline">
                  {isEn ? "Textiles" : "टेक्सटाइल"}
                </Link>
              </li>
              <li>
                <Link href="/category/commodity" className="hover:text-white hover:underline">
                  {isEn ? "Commodities" : "कमोडिटी"}
                </Link>
              </li>
              <li>
                <Link href="/category/corporate" className="hover:text-white hover:underline">
                  {isEn ? "Corporate" : "कॉर्पोरेट"}
                </Link>
              </li>
              <li>
                <Link href="/category/budget" className="hover:text-white hover:underline">
                  {isEn ? "Budget & Tax" : "बजट व कर"}
                </Link>
              </li>
              <li className="col-span-2">
                <Link href="/mandi-bhav" className="font-bold text-amber-200 hover:text-white hover:underline">
                  {isEn ? "Live Mandi & Bullion Hub →" : "लाइव मंडी व सर्राफा टर्मिनल →"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Information & Policies */}
          <div>
            <h3 className="border-b border-white/20 pb-2 text-xs font-extrabold tracking-wider text-white uppercase">
              {isEn ? "About & Policies" : "संस्थान एवं नियम"}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-white/90">
              <li>
                <Link href="/about" className="hover:text-white hover:underline">
                  {isEn ? "About Us" : "हमारे बारे में"}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white hover:underline">
                  {isEn ? "Contact Us" : "संपर्क करें"}
                </Link>
              </li>
              <li>
                <Link href="/advertise" className="hover:text-white hover:underline">
                  {isEn ? "Advertise With Us" : "विज्ञापन दें"}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white hover:underline">
                  {isEn ? "Privacy Policy" : "गोपनीयता नीति"}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white hover:underline">
                  {isEn ? "Terms & Conditions" : "नियम व शर्तें"}
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-white hover:underline">
                  {isEn ? "Refund Policy" : "रिफंड नीति"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Sister Publications & e-Paper */}
          <div>
            <h3 className="border-b border-white/20 pb-2 text-xs font-extrabold tracking-wider text-white uppercase">
              {isEn ? "Group Publications" : "जन्मभूमि समूह प्रकाशन"}
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-white/90">
              {SISTER_PUBLICATIONS.map((pub) => (
                <li key={pub.nameHi}>
                  <a
                    href={pub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white hover:underline"
                  >
                    {isEn ? pub.nameEn : pub.nameHi}
                  </a>
                </li>
              ))}
            </ul>
            <Link
              href="/subscribe"
              className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-[#B83232] px-3 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#992626]"
            >
              {isEn ? "Digital e-Paper ₹250/Year →" : "डिजिटल ई-पेपर ₹250/वर्ष →"}
            </Link>
          </div>
        </div>

        <div className="mt-5 flex flex-col items-center justify-between gap-2 text-xs text-white/85 sm:flex-row">
          <p>
            © {new Date().getFullYear()}{" "}
            {isEn
              ? "Vyapar Hindi — Saurashtra Trust (Janmabhoomi Group). All Rights Reserved."
              : "व्यापार हिंदी — सौराष्ट्र ट्रस्ट (जन्मभूमि समूह)। सर्वाधिकार सुरक्षित।"}
          </p>
          <p className="flex flex-wrap items-center gap-2">
            <Link href="/latest" className="hover:text-white hover:underline">
              {isEn ? "Latest News" : "ताजा समाचार"}
            </Link>
            <span className="text-white/40">•</span>
            <Link href="/saved" className="hover:text-white hover:underline">
              {isEn ? "Saved Articles" : "सेव की गई खबरें"}
            </Link>
            <span className="text-white/40">•</span>
            <Link href="/disclaimer" className="hover:text-white hover:underline">
              {isEn ? "Disclaimer" : "अस्वीकरण"}
            </Link>
          </p>
        </div>
      </div>
    </footer>
    </>
  );
}
