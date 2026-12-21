"use client";

import React from "react";
import Link from "next/link";
import { Newspaper, ArrowRight, ShieldCheck, LogIn } from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import type { EPaperEdition, VideoBriefItem } from "@/lib/types";

export function VideoAndEpaperBand({
  latestEdition,
}: {
  videos?: VideoBriefItem[];
  latestEdition: EPaperEdition;
}) {
  const { subscriber, openAuthModal } = useApp();

  return (
    <section className="bg-[#004E89] py-10 text-white">
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-sky-200 uppercase">
              डिजिटल ब्रॉडशीट व सदस्यता
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-white">
              व्यापार हिंदी ई-पेपर संस्करण और डिजिटल पास
            </h2>
          </div>
          <Link
            href="/epaper"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B83232] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#992626]"
          >
            <Newspaper className="h-4 w-4" />
            सभी ई-पेपर पृष्ठ देखें
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left 2 Columns: Compact Authoritative Digital Pass Banner */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-xs lg:col-span-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                सौराष्ट्र ट्रस्ट • डिजिटल सदस्यता
              </span>
              <h3 className="mt-3 text-xl font-extrabold text-white sm:text-2xl">
                हर सप्ताह पूरा व्यापार हिंदी ब्रॉडशीट, टेक्सटाइल विशेषांक और मंडी डेटा
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-sky-100">
                प्रिंट लेआउट के साथ साफ़ डिजिटल टेक्स्ट रीडर, दैनिक PDF डाउनलोड और 1 वर्ष का आर्काइव मात्र{" "}
                <strong className="text-white">₹250/वर्ष</strong> में।
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {subscriber ? (
                <Link
                  href="/epaper"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-extrabold text-[#0B3558] transition hover:bg-[#F0F6FA]"
                >
                  <Newspaper className="h-4 w-4 text-[#016BB7]" />
                  आज का ई-पेपर पढ़ें →
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openAuthModal("subscribe")}
                    className="rounded-xl bg-[#B83232] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#992626]"
                  >
                    सदस्यता ₹250/वर्ष लें →
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal("login")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"
                  >
                    <LogIn className="h-4 w-4" />
                    लॉगिन / नया अकाउंट
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Column: Interactive e-Paper Edition Card with Clickable P1-P4 Pills */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs">
            <div>
              <span className="inline-block rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                प्रिंट + डिजिटल टेक्स्ट व्यू
              </span>
              <h3 className="mt-2.5 text-lg font-extrabold text-white">
                {latestEdition.displayDateHi} — {latestEdition.cityHi}
              </h3>
              <p className="mt-1 text-xs text-sky-200">
                {latestEdition.volumeLabel} • {latestEdition.totalPages} पृष्ठ
              </p>

              <div className="mt-4 space-y-2">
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
                      {pg.sectionHi}
                    </span>
                    <span className="shrink-0 text-[11px] font-bold text-sky-200">
                      {pg.isFreePreview ? "मुफ्त झलक" : "पढ़ें →"}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/epaper"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-extrabold text-[#0B3558] transition hover:bg-[#F0F6FA]"
            >
              इंटरैक्टिव ई-पेपर खोलें →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
