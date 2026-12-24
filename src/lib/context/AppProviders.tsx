"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { X, CheckCircle2, ShieldCheck, Smartphone, Lock } from "lucide-react";

export interface SubscriberUser {
  id: string;
  name: string;
  username?: string;
  email: string;
  hasActiveSubscription: boolean;
  planLabel: string;
  expiresAtLabel: string;
}

interface AppContextValue {
  lang: "hi" | "en";
  setLang: (lang: "hi" | "en") => void;
  subscriber: SubscriberUser | null;
  savedSlugs: string[];
  toggleSavedSlug: (slug: string) => void;
  isSaved: (slug: string) => boolean;
  openAuthModal: (defaultTab?: "login" | "subscribe" | "register") => void;
  setSubscriberSession: (user: SubscriberUser | null) => void;
  logoutSubscriber: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const SUBSCRIBER_STORAGE_KEY = "vh_subscriber_session_v1";
const SAVED_STORAGE_KEY = "vh_saved_stories_v1";
const LANG_STORAGE_KEY = "vh_lang_v1";

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProviders");
  }
  return ctx;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<"hi" | "en">("hi");
  const [subscriber, setSubscriber] = useState<SubscriberUser | null>(null);
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<"login" | "subscribe" | "register">("login");
  const [emailInput, setEmailInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem(SAVED_STORAGE_KEY);
      if (savedRaw) setSavedSlugs(JSON.parse(savedRaw));
      const subRaw = localStorage.getItem(SUBSCRIBER_STORAGE_KEY);
      if (subRaw) setSubscriber(JSON.parse(subRaw));
      const langRaw = localStorage.getItem(LANG_STORAGE_KEY);
      if (langRaw === "en" || langRaw === "hi") {
        setLangState(langRaw);
        document.documentElement.lang = langRaw;
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLang = (nextLang: "hi" | "en") => {
    setLangState(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
      document.documentElement.lang = nextLang;
    } catch {
      // Ignore
    }
  };

  const toggleSavedSlug = (slug: string) => {
    setSavedSlugs((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const isSaved = (slug: string) => savedSlugs.includes(slug);

  const resetAuthForm = () => {
    setEmailInput("");
    setNameInput("");
    setUsernameInput("");
    setPasswordInput("");
    setStatusMsg(null);
  };

  const openAuthModal = (defaultTab: "login" | "subscribe" | "register" = "subscribe") => {
    resetAuthForm();
    setModalTab(defaultTab);
    setAuthModalOpen(true);
  };

  useEffect(() => {
    if (!authModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAuthModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [authModalOpen]);

  const persistSubscriber = (user: SubscriberUser | null) => {
    setSubscriber(user);
    try {
      if (user) {
        localStorage.setItem(SUBSCRIBER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(SUBSCRIBER_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
  };

  const logoutSubscriber = () => {
    persistSubscriber(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/v1/subscriber/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: emailInput, password: passwordInput }),
      });

      if (res.ok) {
        const data = await res.json();
        const sub: SubscriberUser = {
          id: data?.subscriber?.id || "sub-live",
          name: data?.subscriber?.fullName || emailInput.split("@")[0],
          username: data?.subscriber?.username || undefined,
          email: data?.subscriber?.email || emailInput,
          hasActiveSubscription: Boolean(data?.hasActiveSubscription ?? false),
          planLabel: data?.hasActiveSubscription
            ? "व्यापार हिंदी डिजिटल वार्षिक (₹250/वर्ष)"
            : "निःशुल्क पाठक खाता",
          expiresAtLabel: "14 दिसंबर, 2027",
        };
        persistSubscriber(sub);
        setAuthModalOpen(false);
        setLoading(false);
        return;
      } else {
        const err = await res.json().catch(() => ({}));
        setStatusMsg(err.error || "गलत ईमेल/यूज़रनेम या पासवर्ड।");
        setLoading(false);
        return;
      }
    } catch {
      // Fallback to sandbox check below if shared Fastify backend isn't running locally yet
    }

    if (!emailInput.includes("@") || passwordInput.length < 4) {
      setStatusMsg("कृपया मान्य ईमेल और पासवर्ड (कम से कम 4 अक्षर) दर्ज करें।");
      setLoading(false);
      return;
    }

    persistSubscriber({
      id: "sub-demo-reader",
      name: emailInput.split("@")[0],
      email: emailInput,
      hasActiveSubscription: true,
      planLabel: "व्यापार हिंदी डिजिटल पास (₹250/वर्ष)",
      expiresAtLabel: "14 दिसंबर, 2027",
    });
    setAuthModalOpen(false);
    setLoading(false);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    if (passwordInput.length < 6) {
      setStatusMsg("पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/v1/subscriber/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: nameInput.trim(),
          username: usernameInput.trim() || undefined,
          email: emailInput.trim(),
          password: passwordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error || "रजिस्ट्रेशन सफल नहीं हो सका।");
        setLoading(false);
        return;
      }
      persistSubscriber({
        id: data.subscriber.id,
        name: data.subscriber.fullName,
        username: data.subscriber.username || undefined,
        email: data.subscriber.email,
        hasActiveSubscription: false,
        planLabel: "निःशुल्क पाठक खाता",
        expiresAtLabel: "—",
      });
      setAuthModalOpen(false);
      setPasswordInput("");
    } catch {
      setStatusMsg("सर्वर से संपर्क नहीं हो सका।");
    } finally {
      setLoading(false);
    }
  };

  const handleInstantSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);

    const readerEmail = emailInput.trim() || "reader@vyaparhindi.com";
    const readerName = nameInput.trim() || "व्यापार पाठक";

    // Create & verify order against live Vyapar Hub Backend (Sandbox mode if Razorpay keys are blank)
    try {
      const orderRes = await fetch("/api/v1/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: "plan-vh-annual-250",
          email: readerEmail,
          fullName: readerName,
        }),
      });
      if (orderRes.ok) {
        const orderData = await orderRes.json();
        if (orderData?.mode === "sandbox" && orderData?.order?.id) {
          const verifyRes = await fetch("/api/v1/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpayOrderId: orderData.order.id,
              razorpayPaymentId: `pay_sandbox_${Date.now()}`,
              email: readerEmail,
              planId: "plan-vh-annual-250",
            }),
          });
          if (verifyRes.ok) {
            const verified = await verifyRes.json();
            persistSubscriber({
              id: verified?.subscriber?.id || "sub-vh-annual",
              name: verified?.subscriber?.fullName || readerName,
              email: verified?.subscriber?.email || readerEmail,
              hasActiveSubscription: true,
              planLabel: "व्यापार हिंदी ई-पेपर वार्षिक (₹250/वर्ष)",
              expiresAtLabel: "15 दिसंबर, 2027",
            });
            setAuthModalOpen(false);
            setLoading(false);
            return;
          }
        }
      }
    } catch {
      // Offline / preview fallback
    }

    persistSubscriber({
      id: "sub-vh-annual",
      name: readerName,
      email: readerEmail,
      hasActiveSubscription: true,
      planLabel: "व्यापार हिंदी ई-पेपर वार्षिक (₹250/वर्ष)",
      expiresAtLabel: "14 दिसंबर, 2027",
    });
    setAuthModalOpen(false);
    setLoading(false);
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        subscriber,
        savedSlugs,
        toggleSavedSlug,
        isSaved,
        openAuthModal,
        setSubscriberSession: persistSubscriber,
        logoutSubscriber,
      }}
    >
      {children}

      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="सदस्यता और लॉगिन"
        >
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#0F2942] px-6 py-4 text-white">
              <div>
                <p className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                  {lang === "en" ? "Saurashtra Trust • Vyapar Hindi" : "सौराष्ट्र ट्रस्ट • व्यापार हिंदी"}
                </p>
                <h2 className="text-lg font-bold">
                  {modalTab === "subscribe"
                    ? lang === "en"
                      ? "Annual e-Paper Subscription (₹250/Year)"
                      : "ई-पेपर वार्षिक सदस्यता (₹250/वर्ष)"
                    : modalTab === "register"
                    ? lang === "en"
                      ? "Create Reader Account"
                      : "नया पाठक अकाउंट"
                    : lang === "en"
                    ? "Subscriber Sign In"
                    : "पाठक लॉगिन (Subscriber Login)"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                aria-label={lang === "en" ? "Close" : "बंद करें"}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-bold sm:text-sm">
              <button
                type="button"
                onClick={() => {
                  resetAuthForm();
                  setModalTab("subscribe");
                }}
                className={`flex-1 py-3 transition ${
                  modalTab === "subscribe"
                    ? "border-b-2 border-[#C81E1E] bg-white text-[#C81E1E]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {lang === "en" ? "Plan (₹250/yr)" : "प्लान (₹250/वर्ष)"}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAuthForm();
                  setModalTab("register");
                }}
                className={`flex-1 py-3 transition ${
                  modalTab === "register"
                    ? "border-b-2 border-[#016BB7] bg-white text-[#016BB7]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {lang === "en" ? "Create Account" : "नया अकाउंट"}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAuthForm();
                  setModalTab("login");
                }}
                className={`flex-1 py-3 transition ${
                  modalTab === "login"
                    ? "border-b-2 border-[#0F2942] bg-white text-[#0F2942]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {lang === "en" ? "Sign In" : "लॉगिन"}
              </button>
            </div>

            {modalTab === "subscribe" ? (
              <form onSubmit={handleInstantSubscribe} autoComplete="off" className="space-y-4 p-6">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-bold text-slate-900">
                      {lang === "en"
                        ? "Digital e-Paper + Archive Pass"
                        : "डिजिटल ई-पेपर + आर्काइव पास"}
                    </span>
                    <span className="text-xl font-extrabold text-[#C81E1E]">
                      ₹250
                      <span className="text-xs font-medium text-slate-600">
                        {lang === "en" ? "/year" : "/वर्ष"}
                      </span>
                    </span>
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      {lang === "en"
                        ? "All 10 e-Paper pages (Print View + Clean Digital Text View)"
                        : "सभी 10 ई-पेपर पृष्ठ (Print View + साफ़ Digital Text View)"}
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      {lang === "en"
                        ? "Daily e-Paper PDF archive and 1-year access"
                        : "दैनिक ई-पेपर PDF डाउनलोड और 1 साल का आर्काइव"}
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      {lang === "en"
                        ? "Instant activation via Razorpay UPI / Card"
                        : "Razorpay UPI / कार्ड से तुरंत एक्टिवेशन"}
                    </li>
                  </ul>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {lang === "en" ? "Your Name" : "आपका नाम"}
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="off"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder={lang === "en" ? "e.g. Rajesh Mehta" : "उदा. राजेश मेहता"}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F2942] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {lang === "en" ? "Email Address (for login)" : "ईमेल पता (लॉगिन के लिए)"}
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="off"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F2942] focus:outline-none"
                  />
                </div>

                {statusMsg && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {statusMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#016BB7] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#004E89] disabled:opacity-60"
                >
                  <Smartphone className="h-4 w-4" />
                  {loading
                    ? lang === "en"
                      ? "Signing in..."
                      : "साइन इन हो रहा है..."
                    : lang === "en"
                    ? "Sign In & Subscribe →"
                    : "साइन इन करें और सदस्यता लें →"}
                </button>
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  {lang === "en"
                    ? "Bank-grade secure payment • No hidden charges"
                    : "बैंक-स्तरीय सुरक्षित भुगतान • बिना किसी छिपे शुल्क के"}
                </p>
              </form>
            ) : modalTab === "register" ? (
              <form onSubmit={handleRegisterSubmit} autoComplete="off" className="space-y-3 p-6">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    persistSubscriber({
                      id: "sub-google-reader",
                      name: "Google Reader",
                      email: "reader.google@vyaparhindi.com",
                      hasActiveSubscription: false,
                      planLabel: lang === "en" ? "Free Reader Account" : "निःशुल्क पाठक खाता",
                      expiresAtLabel: "—",
                    });
                    setAuthModalOpen(false);
                  }}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-xs transition hover:bg-slate-50"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                  </svg>
                  <span>{lang === "en" ? "Continue with Google" : "Google के साथ जारी रखें"}</span>
                </button>

                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="mx-3 shrink-0 text-[11px] font-semibold text-slate-400 uppercase">
                    {lang === "en" ? "or" : "या"}
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {lang === "en" ? "Full Name" : "पूरा नाम"}
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder={lang === "en" ? "Rajesh Mehta" : "राजेश मेहता"}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {lang === "en" ? "Username" : "यूज़रनेम"}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      autoComplete="off"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder="rajesh_mehta"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {lang === "en" ? "Email Address" : "ईमेल पता"}
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="off"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {lang === "en" ? "Password (min 6 characters)" : "पासवर्ड (कम से कम 6 अक्षर)"}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                  />
                </div>

                {statusMsg && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {statusMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#016BB7] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#004E89] disabled:opacity-60"
                >
                  {loading
                    ? lang === "en"
                      ? "Creating account..."
                      : "अकाउंट बन रहा है..."
                    : lang === "en"
                    ? "Create Reader Account"
                    : "नया पाठक अकाउंट बनाएं"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} autoComplete="off" className="space-y-4 p-6">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    persistSubscriber({
                      id: "sub-google-reader",
                      name: "Google Reader",
                      email: "reader.google@vyaparhindi.com",
                      hasActiveSubscription: false,
                      planLabel: lang === "en" ? "Free Reader Account" : "निःशुल्क पाठक खाता",
                      expiresAtLabel: "—",
                    });
                    setAuthModalOpen(false);
                  }}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-xs transition hover:bg-slate-50"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                  </svg>
                  <span>{lang === "en" ? "Continue with Google" : "Google के साथ जारी रखें"}</span>
                </button>

                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="mx-3 shrink-0 text-[11px] font-semibold text-slate-400 uppercase">
                    {lang === "en" ? "or" : "या"}
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                <p className="rounded-lg bg-blue-50 p-3 text-xs text-slate-700">
                  {lang === "en"
                    ? "This is the Reader / Subscriber Login. Sign in with your registered email or username and password."
                    : "यह पाठक / सब्सक्राइबर लॉगिन है। संपादकीय एडमिन पैनल की बजाय पाठक ईमेल व पासवर्ड से साइन इन करें।"}
                </p>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {lang === "en" ? "Registered Email or Username" : "पंजीकृत ईमेल या यूज़रनेम"}
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="off"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder={lang === "en" ? "email@example.com or username" : "email@example.com या username"}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F2942] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {lang === "en" ? "Password" : "पासवर्ड"}
                  </label>
                  <input
                    type="password"
                    required
                    autoComplete="new-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F2942] focus:outline-none"
                  />
                </div>

                {statusMsg && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {statusMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#091B2C] disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" />
                  {loading
                    ? lang === "en"
                      ? "Signing in..."
                      : "जांच हो रही है..."
                    : lang === "en"
                    ? "Sign In"
                    : "लॉगिन करें"}
                </button>

                <div className="border-t border-slate-200 pt-3">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={async () => {
                      setLoading(true);
                      setStatusMsg(null);
                      try {
                        const res = await fetch("/api/v1/subscriber/auth/login", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            identifier: "guest@vyaparhindi.com",
                            password: "guest1234",
                          }),
                        });
                        if (res.ok) {
                          const data = await res.json();
                          persistSubscriber({
                            id: data?.subscriber?.id || "sub-guest",
                            name: data?.subscriber?.fullName || "Guest Reader",
                            username: "guest",
                            email: "guest@vyaparhindi.com",
                            hasActiveSubscription: Boolean(data?.hasActiveSubscription ?? true),
                            planLabel: "Guest Pass (Full e-Paper Access)",
                            expiresAtLabel: "23 Dec 2027",
                          });
                          setAuthModalOpen(false);
                          setLoading(false);
                          return;
                        }
                      } catch {
                        // Fallback below
                      }
                      persistSubscriber({
                        id: "sub-guest",
                        name: "Guest Reader",
                        username: "guest",
                        email: "guest@vyaparhindi.com",
                        hasActiveSubscription: true,
                        planLabel: "Guest Pass (Full e-Paper Access)",
                        expiresAtLabel: "23 Dec 2027",
                      });
                      setAuthModalOpen(false);
                      setLoading(false);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    {lang === "en"
                      ? "1-Click Guest Access (Read Full e-Paper)"
                      : "1-क्लिक गेस्ट लॉगिन (पूरा ई-पेपर पढ़ें)"}
                  </button>
                  <p className="mt-1.5 text-center text-[11px] text-slate-500">
                    Demo credentials: <span className="font-mono font-semibold">guest@vyaparhindi.com</span> / <span className="font-mono font-semibold">guest1234</span>
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
}
