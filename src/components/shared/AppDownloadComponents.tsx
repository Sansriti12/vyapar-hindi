"use client";

import React, { useState, useEffect } from "react";
import { Smartphone, X, CheckCircle2, QrCode, ArrowRight } from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";

export const GOOGLE_PLAY_APP_URL =
  "https://play.google.com/store/apps/details?id=com.janmabhoominewspapers.app";

export function StoreDownloadButtons({
  variant = "dark",
  size = "md",
}: {
  variant?: "dark" | "light";
  size?: "sm" | "md";
}) {
  const { lang } = useApp();
  const isEn = lang === "en";
  const isSm = size === "sm";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={GOOGLE_PLAY_APP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`group inline-flex items-center gap-2.5 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
          isSm ? "px-3.5 py-2" : "px-4 py-2.5"
        } ${
          variant === "light"
            ? "border-slate-200 bg-white text-slate-900 shadow-sm hover:border-slate-300"
            : "border-slate-800 bg-slate-950 text-white hover:bg-slate-900"
        }`}
      >
        <svg viewBox="0 0 24 24" className={isSm ? "h-5 w-5" : "h-6 w-6"} aria-hidden="true">
          <path
            fill="#4285F4"
            d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.485-1.224V3.038c0-.469.184-.915.485-1.224z"
          />
          <path
            fill="#34A853"
            d="M17.213 8.58l-3.42 3.42 3.42 3.42 3.868-2.203c.723-.412.723-1.454 0-1.866L17.213 8.58z"
          />
          <path
            fill="#FBBC05"
            d="M3.61 22.186l10.183-10.186 3.42 3.42-11.88 6.766a1.766 1.766 0 0 1-1.723 0z"
          />
          <path
            fill="#EA4335"
            d="M17.213 8.58l-11.88-6.766a1.766 1.766 0 0 0-1.723 0l10.183 10.186 3.42-3.42z"
          />
        </svg>
        <div className="text-left leading-none">
          <div
            className={`text-[9px] font-semibold uppercase tracking-wider ${
              variant === "light" ? "text-slate-500" : "text-slate-400"
            }`}
          >
            GET IT ON
          </div>
          <div className={`${isSm ? "text-xs" : "text-sm"} mt-0.5 font-bold tracking-tight`}>
            Google Play
          </div>
        </div>
      </a>

      <div
        className={`relative inline-flex select-none items-center gap-2.5 rounded-xl border ${
          isSm ? "px-3.5 py-2" : "px-4 py-2.5"
        } ${
          variant === "light"
            ? "border-slate-200 bg-slate-100/80 text-slate-600"
            : "border-white/20 bg-white/10 text-white/80"
        }`}
        title={isEn ? "iOS App Coming Soon" : "iOS ऐप जल्द आ रहा है"}
      >
        <svg viewBox="0 0 24 24" className={`${isSm ? "h-5 w-5" : "h-6 w-6"} fill-current`} aria-hidden="true">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.33c.68-.82 1.14-1.97 1.01-3.11-.98.04-2.17.65-2.87 1.47-.62.71-1.17 1.88-1.02 3 .11.01 1.21.08 2.88-1.36z" />
        </svg>
        <div className="text-left leading-none">
          <div className="text-[9px] font-semibold uppercase tracking-wider opacity-75">
            App Store
          </div>
          <div className={`${isSm ? "text-xs" : "text-sm"} mt-0.5 font-bold tracking-tight`}>
            {isEn ? "Coming Soon" : "जल्द आ रहा है"}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MobileAppSmartBanner() {
  const { lang } = useApp();
  const isEn = lang === "en";
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      const hidden = sessionStorage.getItem("vh_app_banner_dismissed");
      if (!hidden) setDismissed(false);
    } catch {
      setDismissed(false);
    }
  }, []);

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem("vh_app_banner_dismissed", "1");
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="border-b border-[#C5DDF0] bg-gradient-to-r from-[#F0F6FA] via-white to-[#F0F6FA] px-3 py-2 lg:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={isEn ? "Close app banner" : "बैनर बंद करें"}
            className="shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#C5DDF0] bg-white p-1 shadow-xs">
            <img
              src="/assets/logos/vyapar-hindi-logo.svg"
              alt="Vyapar Hindi"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold text-[#0B3558]">
              {isEn ? "Janmabhoomi Group App" : "जन्मभूमि समूह मोबाइल ऐप"}
            </p>
            <p className="truncate text-[10px] font-medium text-slate-500">
              {isEn ? "Fast Hindi trade news & Mandi alerts" : "तेज़ व्यापार समाचार व मंडी अलर्ट"}
            </p>
          </div>
        </div>
        <a
          href={GOOGLE_PLAY_APP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-full bg-[#016BB7] px-3 py-1.5 text-[11px] font-extrabold text-white shadow-xs transition hover:bg-[#0B3558]"
        >
          {isEn ? "Get App" : "ऐप पाएं"}
        </a>
      </div>
    </div>
  );
}

export function HomepageAppDownloadSection() {
  const { lang } = useApp();
  const isEn = lang === "en";

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
    GOOGLE_PLAY_APP_URL
  )}`;

  const features = isEn
    ? [
        "Instant Mandi, Bullion & Textile Market Alerts",
        "Seamless Vyapar Hindi e-Paper & Bookmarking",
        "All Janmabhoomi Group Publications in One App",
      ]
    : [
        "तत्काल मंडी, सर्राफा और टेक्सटाइल बाजार अलर्ट",
        "आसान व्यापार हिंदी ई-पेपर और सेव आर्टिकल सुविधा",
        "एक ही ऐप में जन्मभूमि समूह के सभी प्रकाशन",
      ];

  return (
    <section className="mx-auto my-6 max-w-7xl px-4">
      <div className="relative overflow-hidden rounded-2xl border border-[#C5DDF0] bg-gradient-to-br from-[#0B3558] via-[#01538F] to-[#016BB7] p-6 text-white shadow-lg sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Copy & Buttons */}
          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-amber-300">
              <Smartphone className="h-3.5 w-3.5" />
              <span>{isEn ? "OFFICIAL ANDROID APP" : "आधिकारिक मोबाइल ऐप"}</span>
            </div>

            <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">
              {isEn
                ? "Read Vyapar Hindi & Mandi Updates On the Go"
                : "चलते-फिरते पढ़ें व्यापार हिंदी और ताज़ा मंडी भाव"}
            </h2>

            <p className="max-w-2xl text-sm leading-relaxed text-sky-100">
              {isEn
                ? "Stay ahead in Indian trade, textiles, commodities, and corporate news with the official Janmabhoomi Group mobile app — lightweight, fast, and built for daily market readers."
                : "टेक्सटाइल, कमोडिटी, उद्योग और कॉर्पोरेट जगत की हर बड़ी खबर तथा मंडी भाव सीधे अपने मोबाइल पर पाएं — जन्मभूमि समूह के आधिकारिक तेज़ और भरोसेमंद ऐप के साथ।"}
            </p>

            <ul className="space-y-2 pt-1 text-xs sm:text-sm">
              {features.map((item) => (
                <li key={item} className="flex items-center gap-2 text-white/95">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <StoreDownloadButtons variant="light" size="md" />
            </div>
          </div>

          {/* Right QR & Phone Preview Card */}
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row lg:col-span-5 lg:justify-end">
            <div className="w-48 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-xs">
              <div className="rounded-xl bg-white p-3 text-slate-900 shadow-inner">
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                  <img
                    src="/assets/logos/vyapar-hindi-logo.svg"
                    alt="Vyapar Hindi App"
                    className="h-5 w-auto object-contain"
                  />
                  <span className="rounded bg-[#E3F0FA] px-1.5 py-0.5 text-[9px] font-extrabold text-[#016BB7]">
                    LIVE
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="h-2.5 w-4/5 rounded bg-[#0B3558]/80" />
                  <div className="h-2 w-full rounded bg-slate-200" />
                  <div className="h-2 w-5/6 rounded bg-slate-200" />
                  <div className="mt-2 grid grid-cols-2 gap-1.5 pt-1">
                    <div className="rounded-lg bg-emerald-50 p-1.5 text-center">
                      <div className="text-[9px] font-bold text-slate-500">GOLD</div>
                      <div className="text-[11px] font-extrabold text-emerald-700">₹78,450</div>
                    </div>
                    <div className="rounded-lg bg-sky-50 p-1.5 text-center">
                      <div className="text-[9px] font-bold text-slate-500">COTTON</div>
                      <div className="text-[11px] font-extrabold text-[#016BB7]">₹56,800</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center rounded-2xl bg-white p-4 text-center text-slate-900 shadow-xl">
              <img
                src={qrUrl}
                alt={isEn ? "Scan to download Google Play App" : "ऐप डाउनलोड करने के लिए QR स्कैन करें"}
                className="h-28 w-28 rounded-lg border border-slate-200 p-1"
              />
              <div className="mt-2 flex items-center gap-1 text-[11px] font-extrabold text-[#0B3558]">
                <QrCode className="h-3.5 w-3.5 text-[#016BB7]" />
                <span>{isEn ? "Scan to Download" : "स्कैन कर डाउनलोड करें"}</span>
              </div>
              <span className="text-[10px] font-medium text-slate-500">
                Android • Google Play
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PreFooterAppStrip() {
  const { lang } = useApp();
  const isEn = lang === "en";

  return (
    <div className="border-t border-[#C5DDF0] bg-[#EBF4FB]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 sm:flex-row">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C5DDF0] bg-white p-1.5 shadow-xs">
            <img
              src="/assets/logos/vyapar-hindi-logo.svg"
              alt="Vyapar Hindi"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#0B3558]">
              {isEn
                ? "Download the Official Janmabhoomi Group App"
                : "आधिकारिक जन्मभूमि समूह मोबाइल ऐप डाउनलोड करें"}
            </h3>
            <p className="text-xs text-slate-600">
              {isEn
                ? "Get Vyapar Hindi e-Paper, Textile & Mandi alerts on Android."
                : "अपने एंड्रॉयड फोन पर व्यापार हिंदी ई-पेपर, टेक्सटाइल और मंडी अलर्ट पाएं।"}
            </p>
          </div>
        </div>

        <a
          href={GOOGLE_PLAY_APP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#016BB7] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#0B3558]"
        >
          <Smartphone className="h-4 w-4" />
          <span>{isEn ? "Download on Google Play" : "Google Play से डाउनलोड करें"}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
