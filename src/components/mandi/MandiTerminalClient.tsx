"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  BellRing,
  CheckCircle2,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import {
  MANDI_CATEGORY_TABS,
  MANDI_TERMINAL_ROWS,
  type MandiCategoryKey,
} from "@/lib/data/mandiTerminalData";

type SortKey = "commodityHi" | "mandiHi" | "priceNumeric" | "changePercentNum";

export function MandiTerminalClient() {
  const { lang } = useApp();
  const isEn = lang === "en";
  const [activeTab, setActiveTab] = useState<"all" | MandiCategoryKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("commodityHi");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [whatsappNum, setWhatsappNum] = useState("");
  const [bulletinSaved, setBulletinSaved] = useState(false);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "priceNumeric" || key === "changePercentNum" ? "desc" : "asc");
    }
  };

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const rows = MANDI_TERMINAL_ROWS.filter((row) => {
      if (activeTab !== "all" && row.category !== activeTab) return false;
      if (!q) return true;
      return (
        row.commodityHi.toLowerCase().includes(q) ||
        row.mandiHi.toLowerCase().includes(q) ||
        row.city.toLowerCase().includes(q)
      );
    });

    return [...rows].sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortKey === "priceNumeric" || sortKey === "changePercentNum") {
        return (a[sortKey] - b[sortKey]) * mul;
      }
      return a[sortKey].localeCompare(b[sortKey], "hi") * mul;
    });
  }, [activeTab, searchQuery, sortDir, sortKey]);

  const gainersCount = MANDI_TERMINAL_ROWS.filter((r) => r.isUp).length;
  const declinersCount = MANDI_TERMINAL_ROWS.length - gainersCount;

  const handleWhatsappSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (whatsappNum.trim().length < 10) return;
    setBulletinSaved(true);
    setWhatsappNum("");
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4 sm:py-8">
      {/* Terminal Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#C5DDF0] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-extrabold text-emerald-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              {isEn ? "LIVE Mandi Terminal" : "LIVE मंडी टर्मिनल"}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {isEn ? "Spot & Futures Prices" : "हाजिर व वायदा भाव"}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-[#111827] sm:text-3xl">
            {isEn
              ? "Major Mandi and Bullion Rates (Mandi & Bullion Hub)"
              : "प्रमुख मंडी व सर्राफा भाव (Mandi & Bullion Hub)"}
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            {isEn
              ? "Latest commodity, textile yarn and bullion prices from Mumbai, Surat, Ahmedabad, Rajkot, Jaipur, Bhilwara and Indore."
              : "मुंबई, सूरत, अहमदाबाद, राजकोट, जयपुर, भीलवाड़ा और इंदौर के ताजा कमोडिटी, टेक्सटाइल यार्न और सर्राफा भाव।"}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800">
            {isEn
              ? `Bullish (Up): ${gainersCount} commodities`
              : `तेजी: ${gainersCount} कमोडिटी`}
          </div>
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[#B83232]">
            {isEn
              ? `Bearish (Soft): ${declinersCount} commodities`
              : `नरमी: ${declinersCount} कमोडिटी`}
          </div>
        </div>
      </div>

      {/* Morning Bulletin Capture Banner */}
      <div className="mt-6 rounded-2xl bg-gradient-to-r from-[#016BB7] to-[#0B3558] p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-300">
              <BellRing className="h-3.5 w-3.5" />
              सुबह 8:00 AM दैनिक मंडी रेट शीट
            </div>
            <h2 className="mt-2 text-lg font-extrabold sm:text-xl">
              हर सुबह अपने WhatsApp पर पाएं ताजा सर्राफा, कपास और मंडी भाव की PDF शीट
            </h2>
            <p className="mt-1 text-xs text-sky-100 sm:text-sm">
              झवेरी बाजार, राजकोट कॉटन, सूरत यार्न और इंदौर-जयपुर मंडियों के शुरुआती भाव सीधे मोबाइल पर।
            </p>
          </div>

          {bulletinSaved ? (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/20 px-4 py-3 text-sm font-bold text-emerald-200 ring-1 ring-emerald-400/40">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
              धन्यवाद! आपका नंबर सुबह 8:00 AM मंडी बुलेटिन के लिए जुड़ गया है।
            </div>
          ) : (
            <form
              onSubmit={handleWhatsappSubscribe}
              className="flex w-full max-w-md flex-col gap-2 sm:flex-row"
            >
              <input
                type="tel"
                required
                minLength={10}
                value={whatsappNum}
                onChange={(e) => setWhatsappNum(e.target.value)}
                placeholder="10 अंकों का WhatsApp नंबर..."
                className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white px-4 py-2.5 text-sm text-[#111827] focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#B83232] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#992626]"
              >
                बुलेटिन पाएं →
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Category Tabs + Live Search Bar */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl bg-white p-4 shadow-xs ring-1 ring-[#C5DDF0] lg:flex-row lg:items-center">
        <div
          role="tablist"
          aria-label="कमोडिटी श्रेणी चुनें"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
        >
          {MANDI_CATEGORY_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "bg-[#016BB7] text-white shadow-xs"
                    : "bg-[#F0F6FA] text-[#0B3558] hover:bg-[#E3F0FA]"
                }`}
              >
                {isEn ? tab.labelEn : tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="कमोडिटी या शहर खोजें (जैसे: सोना, सूरत)..."
            className="w-full rounded-xl border border-[#C5DDF0] bg-[#F5F9FC] py-2 pr-3 pl-9 text-sm text-[#1F2937] focus:border-[#016BB7] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Sortable Mandi & Bullion Table */}
      <div className="mt-4 overflow-hidden rounded-2xl bg-white shadow-xs ring-1 ring-[#C5DDF0]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#C5DDF0] bg-[#F0F6FA] text-xs font-extrabold text-[#0B3558]">
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleSort("commodityHi")}
                    className="inline-flex items-center gap-1 hover:text-[#016BB7]"
                  >
                    कमोडिटी
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleSort("mandiHi")}
                    className="inline-flex items-center gap-1 hover:text-[#016BB7]"
                  >
                    मंडी/केंद्र
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3.5">इकाई</th>
                <th className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("priceNumeric")}
                    className="inline-flex items-center gap-1 hover:text-[#016BB7]"
                  >
                    ताजा भाव
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("changePercentNum")}
                    className="inline-flex items-center gap-1 hover:text-[#016BB7]"
                  >
                    बदलाव (₹ व %)
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3.5 text-center">7-दिन का ट्रेंड</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                    इस खोज के लिए कोई मंडी भाव उपलब्ध नहीं है।
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.id} className="transition hover:bg-[#F5F9FC]">
                    <td className="px-4 py-3.5 font-extrabold text-[#111827]">
                      {row.commodityHi}
                    </td>
                    <td className="px-4 py-3.5 text-[#374151]">{row.mandiHi}</td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-500">
                      {row.unit}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-base font-extrabold text-[#111827]">
                      {row.priceFormatted}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          row.isUp
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-[#B83232]"
                        }`}
                      >
                        {row.isUp ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {row.changeInr} ({row.changePercentStr})
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-center">
                        <svg
                          viewBox="0 0 48 16"
                          className="h-5 w-16"
                          aria-hidden="true"
                        >
                          <polyline
                            fill="none"
                            stroke={row.isUp ? "#059669" : "#B83232"}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={row.sparkline}
                          />
                        </svg>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interconnected Links */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C5DDF0] bg-[#F0F6FA] px-5 py-4 text-xs sm:text-sm">
        <span className="font-semibold text-[#0B3558]">
          कमोडिटी और टेक्सटाइल से जुड़े ताजा समाचार व बाजार विश्लेषण पढ़ें:
        </span>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/category/commodity"
            className="rounded-lg bg-white px-3 py-1.5 font-bold text-[#016BB7] ring-1 ring-[#C5DDF0] hover:bg-[#E3F0FA]"
          >
            कमोडिटी समाचार →
          </Link>
          <Link
            href="/category/textile"
            className="rounded-lg bg-white px-3 py-1.5 font-bold text-[#016BB7] ring-1 ring-[#C5DDF0] hover:bg-[#E3F0FA]"
          >
            टेक्सटाइल हब →
          </Link>
        </div>
      </div>
    </div>
  );
}
