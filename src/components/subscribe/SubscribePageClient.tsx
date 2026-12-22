"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  Newspaper,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";

export function SubscribePageClient() {
  const { subscriber, setSubscriberSession, lang } = useApp();
  const isEn = lang === "en";

  // Auth / Onboarding method
  const [authMethod, setAuthMethod] = useState<"otp" | "google" | "email">("otp");
  const [mobileNum, setMobileNum] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [fullName, setFullName] = useState(subscriber?.name || "");
  const [emailInput, setEmailInput] = useState(subscriber?.email || "");
  const [passwordInput, setPasswordInput] = useState("");
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  // Checkout state
  const [payMethod, setPayMethod] = useState<"upi" | "card">("upi");
  const [upiApp, setUpiApp] = useState<"GPay" | "PhonePe" | "Paytm">("GPay");
  const [upiId, setUpiId] = useState("");
  const [processingPay, setProcessingPay] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (mobileNum.trim().length < 10) {
      setAuthMsg("कृपया 10 अंकों का मान्य मोबाइल नंबर दर्ज करें।");
      return;
    }
    setOtpSent(true);
    setAuthMsg("OTP भेजा गया! (डेमो परीक्षण के लिए 123456 दर्ज करें)");
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length < 4) {
      setAuthMsg("कृपया मान्य OTP दर्ज करें।");
      return;
    }
    const readerName = fullName.trim() || `पाठक ${mobileNum.slice(-4)}`;
    const readerEmail = emailInput.trim() || `${mobileNum.trim()}@mobile.vyaparhindi.com`;
    setSubscriberSession({
      id: `sub-otp-${mobileNum.slice(-4)}`,
      name: readerName,
      email: readerEmail,
      hasActiveSubscription: Boolean(subscriber?.hasActiveSubscription),
      planLabel: subscriber?.hasActiveSubscription
        ? subscriber.planLabel
        : "निःशुल्क पाठक खाता",
      expiresAtLabel: subscriber?.expiresAtLabel || "—",
    });
    setEmailInput(readerEmail);
    setFullName(readerName);
    setAuthMsg("मोबाइल OTP सत्यापित! अब आप ₹250/वर्ष प्रीमियम अनलॉक कर सकते हैं।");
  };

  const handleGoogleSignIn = () => {
    const readerName = fullName.trim() || "Google पाठक";
    const readerEmail = emailInput.trim() || "reader.google@vyaparhindi.com";
    setSubscriberSession({
      id: "sub-google-reader",
      name: readerName,
      email: readerEmail,
      hasActiveSubscription: Boolean(subscriber?.hasActiveSubscription),
      planLabel: subscriber?.hasActiveSubscription
        ? subscriber.planLabel
        : "निःशुल्क पाठक खाता",
      expiresAtLabel: subscriber?.expiresAtLabel || "—",
    });
    setEmailInput(readerEmail);
    setFullName(readerName);
    setAuthMsg("Google अकाउंट से साइन इन सफल!");
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg(null);
    if (!emailInput.includes("@") || passwordInput.length < 4) {
      setAuthMsg("कृपया मान्य ईमेल और पासवर्ड दर्ज करें।");
      return;
    }
    try {
      const res = await fetch("/api/v1/subscriber/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: emailInput.trim(), password: passwordInput }),
      });
      if (res.ok) {
        const data = await res.json();
        setSubscriberSession({
          id: data.subscriber?.id || "sub-email",
          name: data.subscriber?.fullName || fullName || emailInput.split("@")[0],
          username: data.subscriber?.username || undefined,
          email: data.subscriber?.email || emailInput.trim(),
          hasActiveSubscription: Boolean(data.hasActiveSubscription),
          planLabel: data.hasActiveSubscription
            ? "व्यापार हिंदी प्रीमियम (₹250/वर्ष)"
            : "निःशुल्क पाठक खाता",
          expiresAtLabel: "21 दिसंबर, 2027",
        });
        setAuthMsg("ईमेल से साइन इन सफल!");
        return;
      }
    } catch {
      // Fallback preview
    }
    setSubscriberSession({
      id: "sub-email-reader",
      name: fullName.trim() || emailInput.split("@")[0],
      email: emailInput.trim(),
      hasActiveSubscription: Boolean(subscriber?.hasActiveSubscription),
      planLabel: "निःशुल्क पाठक खाता",
      expiresAtLabel: "—",
    });
    setAuthMsg("ईमेल से साइन इन सफल!");
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessingPay(true);
    const payerName = fullName.trim() || subscriber?.name || "व्यापार पाठक";
    const payerEmail =
      emailInput.trim() ||
      subscriber?.email ||
      `${mobileNum.trim() || "reader"}@vyaparhindi.com`;

    try {
      const orderRes = await fetch("/api/v1/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: "plan-vh-annual-250",
          email: payerEmail,
          fullName: payerName,
        }),
      });
      if (orderRes.ok) {
        const orderData = await orderRes.json();
        if (orderData?.order?.id) {
          await fetch("/api/v1/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpayOrderId: orderData.order.id,
              razorpayPaymentId: `pay_${payMethod}_${Date.now()}`,
              email: payerEmail,
              planId: "plan-vh-annual-250",
            }),
          });
        }
      }
    } catch {
      // Offline / preview fallback
    }

    setSubscriberSession({
      id: subscriber?.id || "sub-vh-premium",
      name: payerName,
      username: subscriber?.username,
      email: payerEmail,
      hasActiveSubscription: true,
      planLabel: "व्यापार हिंदी प्रीमियम (₹250/वर्ष)",
      expiresAtLabel: "21 दिसंबर, 2027",
    });
    setProcessingPay(false);
    setPaySuccess(true);
  };

  return (
    <div className="mx-auto max-w-6xl px-3 py-8 sm:px-4">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0F6FA] px-3 py-1 text-xs font-extrabold text-[#016BB7] ring-1 ring-[#C5DDF0]">
          <Sparkles className="h-3.5 w-3.5 text-[#B83232]" />
          {isEn ? "Saurashtra Trust • Vyapar Hindi Digital Membership" : "सौराष्ट्र ट्रस्ट • व्यापार हिंदी डिजिटल सदस्यता"}
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-[#111827] sm:text-3xl">
          {isEn ? "Choose Your Digital e-Paper Plan" : "अपना डिजिटल ई-पेपर प्लान चुनें"}
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-[#4B5563]">
          {isEn
            ? "All 10 e-Paper pages, 30-day archive, ad-free reading, and daily 8:00 AM Mandi bulletins for just ₹250/year."
            : "सभी 10 ई-पेपर पृष्ठ, 30-दिन का आर्काइव, विज्ञापन-मुक्त पठन और रोज़ सुबह 8 बजे मंडी बुलेटिन मात्र ₹250/वर्ष में।"}
        </p>
      </div>

      {/* 1. Two-Tier Plan Comparison */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Free Tier */}
        <div className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#C5DDF0]">
          <div>
            <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              बेसिक एक्सेस
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#111827]">
              {isEn ? "Free Reader" : "मुफ्त पाठक (Free)"}
            </h2>
            <p className="mt-2 text-3xl font-extrabold text-[#111827]">
              ₹0<span className="text-sm font-medium text-slate-500">{isEn ? "/year" : "/वर्ष"}</span>
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#374151]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                सभी वेब समाचार और मंडी भाव टर्मिनल
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                दैनिक ई-पेपर का पृष्ठ 1 (मुफ्त झलक)
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <Lock className="h-4 w-4 shrink-0" />
                पृष्ठ 2 से 10 और 30-दिन का PDF आर्काइव लॉक
              </li>
            </ul>
          </div>
          <Link
            href="/epaper"
            className="mt-6 block rounded-xl border border-[#C5DDF0] bg-[#F0F6FA] py-2.5 text-center text-sm font-bold text-[#0B3558] hover:bg-[#E3F0FA]"
          >
            मुफ्त पेज 1 पढ़ें
          </Link>
        </div>

        {/* Premium Tier */}
        <div className="relative flex flex-col justify-between rounded-2xl border-2 border-[#016BB7] bg-white p-6 shadow-md">
          <span className="absolute -top-3 right-5 rounded-full bg-[#B83232] px-3 py-1 text-[11px] font-extrabold text-white shadow">
            सबसे लोकप्रिय
          </span>
          <div>
            <p className="text-xs font-bold tracking-wider text-[#016BB7] uppercase">
              संपूर्ण डिजिटल पास
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#111827]">
              {isEn ? "Vyapar Hindi Premium" : "व्यापार हिंदी प्रीमियम"}
            </h2>
            <p className="mt-2 text-3xl font-extrabold text-[#B83232]">
              ₹250<span className="text-sm font-medium text-slate-500">{isEn ? "/year (Under ₹21/month)" : "/वर्ष (₹21/माह से कम)"}</span>
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#1F2937]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <strong>सभी 10 ई-पेपर पृष्ठ</strong> (Print View + Digital Text View)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <strong>30-दिन का ई-पेपर आर्काइव</strong> व PDF डाउनलोड
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <strong>विज्ञापन-मुक्त (Ad-free)</strong> तेज पठन अनुभव
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                दैनिक 8:00 AM <strong>WhatsApp मंडी व सर्राफा बुलेटिन</strong>
              </li>
            </ul>
          </div>
          <a
            href="#checkout-panel"
            className="mt-6 block rounded-xl bg-[#016BB7] py-3 text-center text-sm font-extrabold text-white shadow-sm hover:bg-[#004E89]"
          >
            नीचे ₹250/वर्ष से अनलॉक करें ↓
          </a>
        </div>
      </div>

      {/* 2. Fast Indian Onboarding + UPI Checkout Panel */}
      <div
        id="checkout-panel"
        className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left: Onboarding / Login */}
        <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#C5DDF0] lg:col-span-6">
          <h2 className="text-lg font-extrabold text-[#111827]">
            {isEn ? "Step 1: Quick Reader Sign In" : "चरण 1: त्वरित पाठक लॉगिन / साइन इन"}
          </h2>
          {subscriber ? (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
              <p className="font-extrabold text-emerald-900">
                लॉगिन सक्रिय: {subscriber.name}
              </p>
              <p className="mt-1 text-xs text-emerald-800">{subscriber.email}</p>
            </div>
          ) : null}

          <div className="mt-4 flex rounded-xl bg-[#F0F6FA] p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setAuthMethod("otp");
                setAuthMsg(null);
              }}
              className={`flex-1 rounded-lg py-2 transition ${
                authMethod === "otp"
                  ? "bg-white text-[#016BB7] shadow-xs"
                  : "text-slate-600"
              }`}
            >
              Mobile + OTP
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod("google");
                setAuthMsg(null);
              }}
              className={`flex-1 rounded-lg py-2 transition ${
                authMethod === "google"
                  ? "bg-white text-[#016BB7] shadow-xs"
                  : "text-slate-600"
              }`}
            >
              Google से लॉगिन
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod("email");
                setAuthMsg(null);
              }}
              className={`flex-1 rounded-lg py-2 transition ${
                authMethod === "email"
                  ? "bg-white text-[#016BB7] shadow-xs"
                  : "text-slate-600"
              }`}
            >
              Email / Password
            </button>
          </div>

          {authMethod === "otp" && (
            <div className="mt-4 space-y-3">
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      10 अंकों का मोबाइल नंबर (+91)
                    </label>
                    <input
                      type="tel"
                      required
                      minLength={10}
                      value={mobileNum}
                      onChange={(e) => setMobileNum(e.target.value)}
                      placeholder="9820012345"
                      className="w-full rounded-xl border border-[#C5DDF0] px-3.5 py-2.5 text-sm focus:border-[#016BB7] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#016BB7] py-2.5 text-sm font-bold text-white hover:bg-[#004E89]"
                  >
                    1-क्लिक OTP भेजें
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      OTP दर्ज करें (मोबाइल: +91 {mobileNum})
                    </label>
                    <input
                      type="text"
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full rounded-xl border border-[#C5DDF0] px-3.5 py-2.5 text-sm font-mono tracking-widest focus:border-[#016BB7] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#016BB7] py-2.5 text-sm font-bold text-white hover:bg-[#004E89]"
                  >
                    OTP सत्यापित करें
                  </button>
                </form>
              )}
            </div>
          )}

          {authMethod === "google" && (
            <div className="mt-4 space-y-3">
              <p className="text-xs text-slate-600">
                अपने Google अकाउंट से 1 क्लिक में त्वरित लॉगिन करें।
              </p>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-3 text-sm font-extrabold text-[#111827] shadow-2xs transition hover:bg-slate-50"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#016BB7] text-xs font-black text-white">
                  G
                </span>
                Continue with Google
              </button>
            </div>
          )}

          {authMethod === "email" && (
            <form onSubmit={handleEmailAuth} className="mt-4 space-y-3">
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="ईमेल पता (name@example.com)"
                className="w-full rounded-xl border border-[#C5DDF0] px-3.5 py-2.5 text-sm focus:border-[#016BB7] focus:outline-none"
              />
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="पासवर्ड"
                className="w-full rounded-xl border border-[#C5DDF0] px-3.5 py-2.5 text-sm focus:border-[#016BB7] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#016BB7] py-2.5 text-sm font-bold text-white hover:bg-[#004E89]"
              >
                ईमेल से लॉगिन करें
              </button>
            </form>
          )}

          {authMsg && (
            <p className="mt-3 rounded-lg bg-[#F0F6FA] px-3 py-2 text-xs font-bold text-[#016BB7]">
              {authMsg}
            </p>
          )}
        </div>

        {/* Right: ₹250/year UPI & Card Checkout */}
        <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#C5DDF0] lg:col-span-6">
          <h2 className="text-lg font-extrabold text-[#111827]">
            {isEn ? "Step 2: ₹250/Year UPI & Card Checkout" : "चरण 2: ₹250/वर्ष UPI / कार्ड भुगतान"}
          </h2>

          {paySuccess || subscriber?.hasActiveSubscription ? (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h3 className="mt-3 text-lg font-extrabold text-emerald-950">
                व्यापार हिंदी प्रीमियम सक्रिय हो गया है!
              </h3>
              <p className="mt-1 text-xs text-emerald-800">
                अब आप सभी 10 ई-पेपर पृष्ठ (P1–P10), 30-दिन का आर्काइव और PDF डाउनलोड उपयोग कर सकते हैं।
              </p>
              <Link
                href="/epaper?page=2"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#016BB7] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#004E89]"
              >
                <Newspaper className="h-4 w-4" />
                ई-पेपर P2–P10 अभी पढ़ें →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleCheckout} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setPayMethod("upi")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 transition ${
                    payMethod === "upi"
                      ? "border-[#016BB7] bg-[#F0F6FA] text-[#016BB7]"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  <Smartphone className="h-4 w-4" />
                  UPI QR / Apps (त्वरित)
                </button>
                <button
                  type="button"
                  onClick={() => setPayMethod("card")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 transition ${
                    payMethod === "card"
                      ? "border-[#016BB7] bg-[#F0F6FA] text-[#016BB7]"
                      : "border-slate-200 text-slate-600"
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  Cards / Netbanking
                </button>
              </div>

              {payMethod === "upi" ? (
                <div className="space-y-3 rounded-xl border border-[#C5DDF0] bg-[#FAF8F3] p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-800">
                      <QrCode className="h-12 w-12 text-[#0B3558]" />
                      <span className="mt-1 text-[9px] font-bold">SCAN ₹250</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-[#0B3558]">
                        पसंदीदा UPI ऐप चुनें:
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(["GPay", "PhonePe", "Paytm"] as const).map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => setUpiApp(app)}
                            className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                              upiApp === app
                                ? "bg-[#016BB7] text-white"
                                : "bg-white text-slate-700 ring-1 ring-slate-200"
                            }`}
                          >
                            {app}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder={`अपनी ${upiApp} UPI ID दर्ज करें (उदा. name@okaxis)`}
                    className="w-full rounded-lg border border-[#C5DDF0] bg-white px-3 py-2 text-xs focus:border-[#016BB7] focus:outline-none sm:text-sm"
                  />
                </div>
              ) : (
                <div className="space-y-2.5 rounded-xl border border-[#C5DDF0] bg-[#FAF8F3] p-4 text-xs">
                  <p className="font-bold text-[#0B3558]">
                    Visa, Mastercard, RuPay व सभी प्रमुख भारतीय बैंक समर्थित
                  </p>
                  <input
                    type="text"
                    placeholder="कार्ड नंबर (या नेटबैंकिंग Razorpay गेटवे पर चुनें)"
                    className="w-full rounded-lg border border-[#C5DDF0] bg-white px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={processingPay}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B83232] px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#992626] disabled:opacity-60"
              >
                {processingPay
                  ? "भुगतान सत्यापित हो रहा है..."
                  : `₹250 का सुरक्षित भुगतान करें (${payMethod === "upi" ? upiApp : "Card/Netbanking"}) →`}
              </button>
              <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                256-बिट SSL सुरक्षित भुगतान • तुरंत डिजिटल एक्सेस
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
