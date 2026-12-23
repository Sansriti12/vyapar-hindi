"use client";

import React from "react";
import Link from "next/link";
import { Newspaper, ArrowRight, ShieldCheck, CheckCircle2, Calendar, BellRing } from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import type { EPaperEdition, VideoBriefItem } from "@/lib/types";

export function VideoAndEpaperBand({
  latestEdition,
}: {
  videos?: VideoBriefItem[];
  latestEdition: EPaperEdition;
}) {
  const { lang } = useApp();
  const isEn = lang === "en";

  return (
    <section className="border-t border-[#C5DDF0] bg-[#F0F6FA] py-8 text-[#111827]">
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#C5DDF0] pb-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-[#B83232] uppercase">
              {isEn ? "Digital Broadsheet & Membership" : "डिजिटल ब्रॉडशीट व सदस्यता"}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#0B3558]">
              {isEn
                ? "Vyapar Hindi e-Paper Edition & Digital Pass"
                : "व्यापार हिंदी ई-पेपर संस्करण और डिजिटल पास"}
            </h2>
          </div>
          <Link
            href="/epaper"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B83232] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#992626]"
          >
            <Newspaper className="h-4 w-4" />
            {isEn ? "View All e-Paper Pages" : "सभी ई-पेपर पृष्ठ देखें"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left 2 Columns: Contrasting White Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#C5DDF0] bg-white p-6 shadow-xs lg:col-span-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                <ShieldCheck className="h-4 w-4" />
                {isEn ? "Saurashtra Trust • Digital Pass" : "सौराष्ट्र ट्रस्ट • डिजिटल सदस्यता"}
              </span>
              <h3 className="mt-3 text-xl font-extrabold text-[#0B3558] sm:text-2xl">
                {isEn
                  ? "Weekly Vyapar Hindi Broadsheet, Textile Specials & Mandi Data"
                  : "हर सप्ताह पूरा व्यापार हिंदी ब्रॉडशीट, टेक्सटाइल विशेषांक और मंडी डेटा"}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4B5563]">
                {isEn
                  ? "Clean Digital Text Reader alongside authentic Print View, daily PDF archives, and a 1-year archive for just ₹250/year."
                  : "प्रिंट लेआउट के साथ साफ़ डिजिटल टेक्स्ट रीडर, दैनिक PDF आर्काइव और 1 वर्ष का संस्करण मात्र ₹250/वर्ष में।"}
              </p>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E2EEF7] bg-[#F8FBFE] p-3">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B3558]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{isEn ? "10-Page Print + Text" : "10-पृष्ठ प्रिंट + टेक्स्ट"}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#4B5563]">
                    {isEn
                      ? "Switch between broadsheet view and clean readable Hindi/English text."
                      : "ब्रॉडशीट व्यू के साथ साफ़ डिजिटल टेक्स्ट और ऑडियो रीडर।"}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2EEF7] bg-[#F8FBFE] p-3">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B3558]">
                    <Calendar className="h-4 w-4 shrink-0 text-[#016BB7]" />
                    <span>{isEn ? "30-Day Archive" : "30 दिन का आर्काइव"}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#4B5563]">
                    {isEn
                      ? "Browse past Mumbai editions anytime with the calendar picker."
                      : "कैलेंडर से किसी भी पिछली तारीख का मुंबई संस्करण पढ़ें।"}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2EEF7] bg-[#F8FBFE] p-3">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0B3558]">
                    <BellRing className="h-4 w-4 shrink-0 text-[#B83232]" />
                    <span>{isEn ? "8 AM Mandi Alerts" : "सुबह 8 बजे मंडी अलर्ट"}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#4B5563]">
                    {isEn
                      ? "Daily bullion, cotton, yarn and mandi updates with your pass."
                      : "दैनिक सर्राफा, कपास, यार्न और मंडी भाव की विशेष कवरेज।"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/epaper?page=1"
                className="inline-flex items-center gap-2 rounded-xl bg-[#016BB7] px-5 py-2.5 text-sm font-extrabold text-white shadow-xs transition hover:bg-[#004E89]"
              >
                <Newspaper className="h-4 w-4" />
                {isEn ? "Read Today's Page 1 Free" : "आज का पेज 1 मुफ्त पढ़ें"}
              </Link>
              <Link
                href="/subscribe"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D97706] to-[#B83232] px-5 py-2.5 text-sm font-extrabold text-white shadow-xs transition hover:opacity-95"
              >
                {isEn
                  ? "Unlock Full e-Paper — ₹250/Year"
                  : "पूरा ई-पेपर अनलॉक करें — ₹250/वर्ष"}
              </Link>
            </div>
          </div>

          {/* Right Column: Deep Navy e-Paper Card with Clickable P1-P10 Pills */}
          <div className="flex flex-col justify-between rounded-2xl bg-[#0B3558] p-5 text-white shadow-sm">
            <div>
              <span className="inline-block rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                {isEn ? "Print + Digital Text View" : "प्रिंट + डिजिटल टेक्स्ट व्यू"}
              </span>
              <h3 className="mt-2.5 text-lg font-extrabold text-white">
                {latestEdition.displayDateHi} — {isEn ? "Mumbai Edition" : latestEdition.cityHi}
              </h3>
              <p className="mt-1 text-xs text-sky-200">
                {isEn ? "Mumbai Edition" : latestEdition.cityHi} • {latestEdition.volumeLabel} •{" "}
                {latestEdition.totalPages} {isEn ? "Pages" : "पृष्ठ"}
              </p>

              <div className="mt-3.5 space-y-2">
                {latestEdition.pages.slice(0, 4).map((pg) => (
                  <Link
                    key={pg.id}
                    href={`/epaper?page=${pg.pageNumber}`}
                    className="flex items-center justify-between border-b border-white/10 pb-1.5 text-xs transition hover:text-sky-200"
                  >
                    <span className="truncate font-semibold text-slate-100">
                      <span className="mr-1.5 inline-block rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-extrabold">
                        P{pg.pageNumber}
                      </span>
                      {isEn
                        ? pg.pageNumber === 1
                          ? "Front Page"
                          : `Page ${pg.pageNumber}`
                        : pg.sectionHi}
                    </span>
                    <span className="shrink-0 text-[11px] font-bold text-sky-200">
                      {pg.isFreePreview ? (isEn ? "Free Preview" : "मुफ्त झलक") : (isEn ? "Read →" : "पढ़ें →")}
                    </span>
                  </Link>
                ))}
              </div>

              {/* Interactive P1–P10 Page Pills */}
              <div className="mt-3.5">
                <p className="mb-1.5 text-[10px] font-bold tracking-wider text-sky-200/90 uppercase">
                  {isEn ? "Jump to Page (P1–P10)" : "सीधे पृष्ठ चुनें (P1–P10)"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {latestEdition.pages.map((pg) => (
                    <Link
                      key={pg.id}
                      href={`/epaper?page=${pg.pageNumber}`}
                      title={`P${pg.pageNumber}: ${pg.sectionHi}`}
                      className={`rounded-md px-2 py-1 text-[11px] font-extrabold transition ${
                        pg.isFreePreview
                          ? "bg-emerald-500 text-white hover:bg-emerald-400"
                          : "bg-white/15 text-sky-100 hover:bg-white/25"
                      }`}
                    >
                      P{pg.pageNumber}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link
              href="/epaper?page=1"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#0B3558] transition hover:bg-[#F0F6FA]"
            >
              {isEn ? "Open Interactive e-Paper →" : "इंटरैक्टिव ई-पेपर खोलें →"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
