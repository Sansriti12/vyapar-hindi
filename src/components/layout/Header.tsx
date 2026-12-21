"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Menu,
  X,
  Newspaper,
  User,
  LogOut,
  Bookmark,
} from "lucide-react";
import { NAV_CATEGORIES } from "@/lib/data/categories";
import { MARKET_BENCHMARKS, MANDI_COMMODITY_RATES } from "@/lib/data/mockDataset";
import { useApp } from "@/lib/context/AppProviders";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { subscriber, savedSlugs, openAuthModal, logoutSubscriber } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#C5DDF0] bg-white/95 shadow-xs backdrop-blur-md">
      {/* 1. Official Janmabhoomi Heritage Blue Utility & Live Market Strip */}
      <div className="bg-[#016BB7] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-2 text-xs sm:px-4 sm:text-[13px]">
          <div className="no-scrollbar flex min-w-0 items-center gap-4 overflow-x-auto">
            <span className="hidden shrink-0 font-medium text-sky-100 md:inline">
              मंगलवार, 15 दिसंबर, 2026 • मुंबई
            </span>
            <div className="flex shrink-0 items-center gap-3.5">
              {MARKET_BENCHMARKS.map((m) => (
                <div key={m.symbol} className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="font-bold text-white">{m.labelHi}</span>
                  <span className="font-mono text-sky-100">{m.value}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${
                      m.isUp
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-red-500/20 text-red-300"
                    }`}
                  >
                    {m.isUp ? "▲" : "▼"} {m.percent}
                  </span>
                </div>
              ))}
            </div>
            <div className="hidden items-center gap-2 border-l border-white/20 pl-3 2xl:flex">
              <span className="font-semibold text-amber-300">मंडी:</span>
              <span className="whitespace-nowrap text-sky-100">
                {MANDI_COMMODITY_RATES[0].commodityHi} {MANDI_COMMODITY_RATES[0].rate}
              </span>
              <span className="text-white/40">•</span>
              <span className="whitespace-nowrap text-sky-100">
                कपास {MANDI_COMMODITY_RATES[2].rate}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {savedSlugs.length > 0 && (
              <Link
                href="/saved"
                className="hidden items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-sky-100 hover:bg-white/10 sm:inline-flex"
              >
                <Bookmark className="h-3.5 w-3.5 text-amber-300" />
                सेव ({savedSlugs.length})
              </Link>
            )}
            {subscriber ? (
              <div className="flex items-center gap-2">
                <span className="hidden items-center gap-1 text-xs font-semibold text-emerald-300 sm:inline-flex">
                  <User className="h-3.5 w-3.5" />
                  {subscriber.name}
                </span>
                <button
                  type="button"
                  onClick={logoutSubscriber}
                  className="inline-flex items-center gap-1 rounded bg-white/10 px-2.5 py-1 text-xs font-medium hover:bg-white/20"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">लॉगआउट</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="rounded px-2 py-1 text-xs font-semibold text-sky-100 hover:bg-white/10"
                >
                  लॉगिन
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("subscribe")}
                  className="rounded-md bg-[#B83232] px-2.5 py-1 text-xs font-bold text-white transition hover:bg-[#992626]"
                >
                  सदस्यता ₹250/वर्ष
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Official Vyapar Hindi Masthead + Single-Row Navigation */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-2.5 sm:px-4">
        <Link href="/" className="flex shrink-0 items-center">
          <img
            src="/assets/logos/vyapar-hindi-logo.svg"
            alt="व्यापार हिंदी — सौराष्ट्र ट्रस्ट प्रकाशन"
            className="h-11 w-auto object-contain sm:h-12"
          />
        </Link>

        {/* Desktop Single-Row Nav */}
        <nav
          aria-label="मुख्य नेविगेशन"
          className="hidden items-center gap-1 lg:flex"
        >
          <Link
            href="/"
            className={`rounded-lg px-2.5 py-1.5 text-[15px] font-bold transition ${
              pathname === "/"
                ? "bg-[#E3F0FA] text-[#016BB7]"
                : "text-[#1F2937] hover:bg-[#F0F6FA] hover:text-[#016BB7]"
            }`}
          >
            होम
          </Link>
          {NAV_CATEGORIES.map((cat) => {
            const href = `/category/${cat.slug}`;
            const active = pathname === href;
            return (
              <Link
                key={cat.id}
                href={href}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[15px] font-bold transition ${
                  active
                    ? "bg-[#016BB7] text-white"
                    : "text-[#1F2937] hover:bg-[#F0F6FA] hover:text-[#016BB7]"
                }`}
              >
                {cat.nameHi}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Search + Bright e-Paper CTA + Mobile Menu */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="rounded-lg border border-[#C5DDF0] bg-[#F0F6FA] p-2 text-[#0B3558] transition hover:bg-[#E3F0FA]"
            aria-label="खोजें"
          >
            <Search className="h-4 w-4" />
          </button>

          <Link
            href="/epaper"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-bold shadow-sm transition ${
              pathname?.startsWith("/epaper")
                ? "bg-[#0B3558] text-white"
                : "bg-[#B83232] text-white hover:bg-[#992626]"
            }`}
          >
            <Newspaper className="h-4 w-4" />
            <span>ई-पेपर</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg border border-[#C5DDF0] bg-white p-2 text-[#0B3558] hover:bg-[#F0F6FA] lg:hidden"
            aria-label="मेनू खोलें"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#C5DDF0] bg-[#F0F6FA] px-4 py-3">
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-3xl items-center gap-2"
          >
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="कमोडिटी, टेक्सटाइल, अदाणी, टाटा, बजट या मंडी भाव खोजें..."
              className="w-full rounded-lg border border-[#C5DDF0] bg-white px-4 py-2.5 text-sm text-[#1F2937] focus:border-[#016BB7] focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-[#016BB7] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#015a99]"
            >
              खोजें
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-[#C5DDF0] bg-white px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg bg-[#E3F0FA] px-3 py-2.5 text-[15px] font-bold text-[#016BB7]"
            >
              होम
            </Link>
            <Link
              href="/latest"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg bg-[#FAF8F3] px-3 py-2.5 text-[15px] font-bold text-[#1F2937] hover:bg-[#F0F6FA]"
            >
              ताजा खबर
            </Link>
            {NAV_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg bg-[#FAF8F3] px-3 py-2.5 text-[15px] font-bold text-[#1F2937] hover:bg-[#F0F6FA]"
              >
                {cat.nameHi}
              </Link>
            ))}
            <Link
              href="/category/vyapar-textile"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg bg-[#FAF8F3] px-3 py-2.5 text-[15px] font-bold text-[#1F2937] hover:bg-[#F0F6FA]"
            >
              व्यापार टेक्सटाइल
            </Link>
            <Link
              href="/category/company-news"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg bg-[#FAF8F3] px-3 py-2.5 text-[15px] font-bold text-[#1F2937] hover:bg-[#F0F6FA]"
            >
              कंपनी समाचार
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
