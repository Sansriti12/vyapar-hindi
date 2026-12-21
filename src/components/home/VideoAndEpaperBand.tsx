"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Newspaper,
  ArrowRight,
  UserPlus,
  LogIn,
  ShieldCheck,
  Eye,
  EyeOff,
  Bookmark,
  CheckCircle2,
} from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import type { EPaperEdition, VideoBriefItem } from "@/lib/types";

export function VideoAndEpaperBand({
  latestEdition,
}: {
  videos?: VideoBriefItem[];
  latestEdition: EPaperEdition;
}) {
  const { subscriber, setSubscriberSession, openAuthModal, savedSlugs } = useApp();
  const [mode, setMode] = useState<"register" | "login">("register");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (password.length < 6) {
      setErrorMsg("पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/v1/subscriber/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          username: username.trim() || undefined,
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "रजिस्ट्रेशन सफल नहीं हो सका।");
        setLoading(false);
        return;
      }

      setSubscriberSession({
        id: data.subscriber.id,
        name: data.subscriber.fullName,
        username: data.subscriber.username || undefined,
        email: data.subscriber.email,
        hasActiveSubscription: false,
        planLabel: "निःशुल्क पाठक खाता",
        expiresAtLabel: "—",
      });
      setSuccessMsg("आपका पाठक अकाउंट सफलतापूर्वक बन गया है!");
      setPassword("");
    } catch {
      setErrorMsg("सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/subscriber/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "गलत ईमेल/यूज़रनेम या पासवर्ड।");
        setLoading(false);
        return;
      }

      setSubscriberSession({
        id: data.subscriber.id,
        name: data.subscriber.fullName,
        username: data.subscriber.username || undefined,
        email: data.subscriber.email,
        hasActiveSubscription: Boolean(data.hasActiveSubscription),
        planLabel: data.hasActiveSubscription
          ? "व्यापार हिंदी डिजिटल वार्षिक (₹250/वर्ष)"
          : "निःशुल्क पाठक खाता",
        expiresAtLabel: "14 दिसंबर, 2027",
      });
      setSuccessMsg("सफलतापूर्वक साइन इन हो गया!");
      setPassword("");
    } catch {
      setErrorMsg("सर्वर से संपर्क नहीं हो सका।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-[#004E89] py-10 text-white">
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-sky-200 uppercase">
              पाठक अकाउंट और डिजिटल ब्रॉडशीट
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-white">
              व्यापार हिंदी पाठक लॉगिन व ई-पेपर संस्करण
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
          {/* Left 2 Columns: Reader Registration & Sign-In Card */}
          <div className="rounded-2xl border border-white/15 bg-white p-6 text-slate-900 shadow-lg lg:col-span-2">
            {subscriber ? (
              <div className="flex h-full flex-col justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    सक्रिय पाठक खाता
                  </div>
                  <h3 className="mt-3 text-xl font-extrabold text-[#0B3558]">
                    स्वागत है, {subscriber.name}
                    {subscriber.username ? (
                      <span className="ml-2 text-sm font-semibold text-[#016BB7]">
                        @{subscriber.username}
                      </span>
                    ) : null}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    ईमेल: {subscriber.email} • प्लान: <strong>{subscriber.planLabel}</strong>
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Link
                    href="/saved"
                    className="flex items-center justify-between rounded-xl border border-[#C5DDF0] bg-[#F5F9FC] p-4 transition hover:bg-[#E3F0FA]"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#016BB7]">सेव की गई खबरें</p>
                      <p className="mt-0.5 text-sm font-extrabold text-[#0B3558]">
                        {savedSlugs.length} सहेजे गए लेख देखें
                      </p>
                    </div>
                    <Bookmark className="h-5 w-5 text-[#016BB7]" />
                  </Link>
                  {!subscriber.hasActiveSubscription ? (
                    <button
                      type="button"
                      onClick={() => openAuthModal("subscribe")}
                      className="flex items-center justify-between rounded-xl bg-[#B83232] p-4 text-left text-white transition hover:bg-[#992626]"
                    >
                      <div>
                        <p className="text-xs font-semibold text-red-100">वार्षिक डिजिटल पास</p>
                        <p className="mt-0.5 text-sm font-extrabold">
                          ₹250/वर्ष से ई-पेपर अनलॉक करें →
                        </p>
                      </div>
                    </button>
                  ) : (
                    <Link
                      href="/epaper"
                      className="flex items-center justify-between rounded-xl bg-[#016BB7] p-4 text-white transition hover:bg-[#004E89]"
                    >
                      <div>
                        <p className="text-xs font-semibold text-sky-100">ई-पेपर एक्सेस सक्रिय</p>
                        <p className="mt-0.5 text-sm font-extrabold">आज का पूरा अंक पढ़ें →</p>
                      </div>
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#0B3558]">
                      {mode === "register"
                        ? "नया पाठक अकाउंट बनाएं (New User Sign Up)"
                        : "अपने पाठक अकाउंट में साइन इन करें"}
                    </h3>
                    <p className="text-xs text-slate-600">
                      खबरें सेव करने, दैनिक बुलेटिन पाने और ई-पेपर पढ़ने के लिए सुरक्षित अकाउंट बनाएं।
                    </p>
                  </div>
                  <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setMode("register");
                        setErrorMsg(null);
                      }}
                      className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 transition ${
                        mode === "register"
                          ? "bg-[#016BB7] text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      नया अकाउंट
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setErrorMsg(null);
                      }}
                      className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 transition ${
                        mode === "login"
                          ? "bg-[#016BB7] text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      साइन इन
                    </button>
                  </div>
                </div>

                {mode === "register" ? (
                  <form onSubmit={handleRegister} className="mt-4 space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          पूरा नाम (Full Name)
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="उदा. राजेश मेहता"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          यूज़रनेम (Username)
                        </label>
                        <input
                          type="text"
                          required
                          minLength={3}
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="rajesh_mehta"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          ईमेल पता (Email)
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          पासवर्ड (Password, कम से कम 6 अक्षर)
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            required
                            minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-9 text-sm focus:border-[#016BB7] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label="पासवर्ड दिखाएं/छिपाएं"
                            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {errorMsg && (
                      <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                        {errorMsg}
                      </p>
                    )}
                    {successMsg && (
                      <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                        {successMsg}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                        एन्क्रिप्टेड पासवर्ड व सुरक्षित सेशन टोकन
                      </span>
                      <button
                        type="submit"
                        disabled={loading}
                        className="rounded-xl bg-[#016BB7] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#004E89] disabled:opacity-60"
                      >
                        {loading ? "अकाउंट बन रहा है..." : "नया अकाउंट बनाएं →"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleLogin} className="mt-4 space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          ईमेल या यूज़रनेम (Email or Username)
                        </label>
                        <input
                          type="text"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="name@example.com या username"
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          पासवर्ड (Password)
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 pr-9 text-sm focus:border-[#016BB7] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label="पासवर्ड दिखाएं/छिपाएं"
                            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {errorMsg && (
                      <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                        {errorMsg}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                        ईमेल या यूज़रनेम दोनों से लॉगिन करें
                      </span>
                      <button
                        type="submit"
                        disabled={loading}
                        className="rounded-xl bg-[#016BB7] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#004E89] disabled:opacity-60"
                      >
                        {loading ? "लॉगिन हो रहा है..." : "साइन इन करें →"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Interactive e-Paper Edition Card */}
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
                  <div
                    key={pg.id}
                    className="flex items-center justify-between border-b border-white/10 pb-1.5 text-xs"
                  >
                    <span className="truncate font-semibold text-slate-100">
                      P{pg.pageNumber} • {pg.sectionHi}
                    </span>
                    <span className="shrink-0 text-[11px] font-bold text-sky-200">
                      {pg.isFreePreview ? "मुफ्त झलक" : "सदस्यता"}
                    </span>
                  </div>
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
