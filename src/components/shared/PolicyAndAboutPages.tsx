"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Mail,
  MapPin,
  ShieldCheck,
  FileText,
  Scale,
  AlertTriangle,
  CheckCircle2,
  Send,
  Newspaper,
  Users,
  Award,
  Globe,
} from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";

export function AboutPageClient() {
  const { lang } = useApp();
  const isEn = lang === "en";

  const stats = [
    {
      value: "1931",
      label: isEn ? "Saurashtra Trust Founded" : "सौराष्ट्र ट्रस्ट की स्थापना",
      icon: Award,
    },
    {
      value: "93+",
      label: isEn ? "Years of Journalism Legacy" : "पत्रकारिता के गौरवशाली वर्ष",
      icon: Newspaper,
    },
    {
      value: "5M+",
      label: isEn ? "Group Print & Digital Readers" : "समूह के प्रिंट व डिजिटल पाठक",
      icon: Users,
    },
    {
      value: "6",
      label: isEn ? "Flagship Group Publications" : "प्रमुख समूह प्रकाशन",
      icon: Globe,
    },
  ];

  const publications = [
    {
      name: isEn ? "Vyapar Hindi (Weekly)" : "व्यापार हिंदी (साप्ताहिक)",
      desc: isEn
        ? "India's trusted Hindi business, textile, commodity & mandi weekly."
        : "भारत का विश्वसनीय हिंदी व्यापार, टेक्सटाइल, कमोडिटी व मंडी साप्ताहिक।",
    },
    {
      name: isEn ? "Vyapar (Gujarati)" : "व्यापार (गुजराती)",
      desc: isEn
        ? "Premier Gujarati financial, equity, and commercial bi-weekly."
        : "प्रमुख गुजराती वित्तीय, शेयर बाजार एवं वाणिज्यिक प्रकाशन।",
    },
    {
      name: isEn ? "Janmabhoomi (Daily)" : "जन्मभूमि (दैनिक)",
      desc: isEn
        ? "Mumbai's iconic Gujarati evening daily founded in 1934."
        : "1934 में स्थापित मुंबई का प्रतिष्ठित गुजराती सांध्य दैनिक।",
    },
    {
      name: isEn ? "Janmabhoomi Pravasi" : "जन्मभूमि प्रवासी",
      desc: isEn
        ? "Sunday weekly reaching Gujarati readers across India and abroad."
        : "देश-विदेश के पाठकों तक पहुँचने वाला रविवार साप्ताहिक।",
    },
    {
      name: isEn ? "Kutchmitra" : "कच्छमित्र",
      desc: isEn
        ? "Leading regional daily serving Kutch and Saurashtra."
        : "कच्छ और सौराष्ट्र की अग्रणी एवं विश्वसनीय दैनिक आवाज।",
    },
    {
      name: isEn ? "Phulchhab" : "फूलछाब",
      desc: isEn
        ? "Historic Saurashtra daily rooted in Rajkot since 1921."
        : "1921 से राजकोट से प्रकाशित सौराष्ट्र का ऐतिहासिक दैनिक।",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="overflow-hidden rounded-2xl border border-[#C5DDF0] bg-white shadow-sm">
        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-[#0B3558] to-[#016BB7] px-6 py-8 text-white sm:px-10 sm:py-10">
          <p className="text-xs font-bold tracking-wider text-amber-300 uppercase">
            {isEn
              ? "Saurashtra Trust • Janmabhoomi Group (Est. 1931)"
              : "सौराष्ट्र ट्रस्ट • जन्मभूमि समूह (स्थापना 1931)"}
          </p>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-4xl">
            {isEn ? "About Vyapar Hindi & Janmabhoomi Group" : "व्यापार हिंदी व जन्मभूमि समूह के बारे में"}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-sky-100 sm:text-base">
            {isEn
              ? "Independent, fearless, and accurate business journalism serving Indian traders, industrialists, textile clusters, and commodity markets for over four decades."
              : "पिछले चार दशकों से भारतीय व्यापारियों, उद्योगपतियों, टेक्सटाइल क्लस्टर और कमोडिटी बाजारों के लिए स्वतंत्र, निर्भीक और सटीक आर्थिक पत्रकारिता।"}
          </p>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 divide-x divide-y divide-slate-100 border-b border-slate-200 bg-[#F8FBFE] sm:grid-cols-4 sm:divide-y-0">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="p-5 text-center">
                <Icon className="mx-auto h-5 w-5 text-[#016BB7]" />
                <div className="mt-2 text-2xl font-extrabold text-[#0B3558]">{item.value}</div>
                <div className="mt-0.5 text-xs font-medium text-slate-600">{item.label}</div>
              </div>
            );
          })}
        </div>

        {/* Main Narrative */}
        <div className="space-y-6 px-6 py-8 text-sm leading-relaxed text-slate-700 sm:px-10 sm:text-base">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B3558] sm:text-xl">
              {isEn ? "Our Heritage & Mission" : "हमारी विरासत और उद्देश्य"}
            </h2>
            <p className="mt-2">
              {isEn
                ? "Vyapar Hindi is a flagship Hindi business publication of Saurashtra Trust (Janmabhoomi Group), headquartered at Janmabhoomi Bhavan, Fort, Mumbai. Founded on the nationalist journalistic ideals of Amritlal Sheth in 1931, the Trust has built an enduring reputation for editorial integrity, public service, and factual reporting."
                : "व्यापार हिंदी, सौराष्ट्र ट्रस्ट (जन्मभूमि समूह) का प्रमुख हिंदी आर्थिक एवं व्यापारिक प्रकाशन है, जिसका मुख्यालय जन्मभूमि भवन, फोर्ट, मुंबई में स्थित है। 1931 में अमृतलाल सेठ द्वारा स्थापित पत्रकारिता मूल्यों पर आधारित यह ट्रस्ट अपनी संपादकीय निष्पक्षता और विश्वसनीय रिपोर्टिंग के लिए जाना जाता है।"}
            </p>
            <p className="mt-3">
              {isEn
                ? "For over 40 years (Vol. 40), Vyapar Hindi has connected India's core trading hubs — from Mumbai's Zaveri Bazaar and Bhiwandi powerlooms to Surat's synthetic hubs, Ahmedabad cotton mills, Bhilwara suiting clusters, and Indore's grain mandis — with verified market intelligence."
                : "40 वर्षों से अधिक समय से व्यापार हिंदी ने मुंबई के झवेरी बाजार और भिवंडी पावरलूम से लेकर सूरत के सिंथेटिक हब, अहमदाबाद की कॉटन मिलों, भीलवाड़ा सूटिंग क्लस्टर और इंदौर की अनाज मंडियों तक देश के प्रमुख व्यापारिक केंद्रों को सटीक बाजार विश्लेषण से जोड़ा है।"}
            </p>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#0B3558] sm:text-xl">
              {isEn ? "Janmabhoomi Group Publications" : "जन्मभूमि समूह के प्रमुख प्रकाशन"}
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {publications.map((pub) => (
                <div
                  key={pub.name}
                  className="rounded-xl border border-[#C5DDF0] bg-[#F8FBFE] p-4"
                >
                  <h3 className="text-sm font-extrabold text-[#016BB7]">{pub.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{pub.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div>
              <p className="text-sm font-bold text-[#0B3558]">
                {isEn
                  ? "Want to reach our editorial desk or subscribe to the Digital e-Paper?"
                  : "संपादकीय विभाग से संपर्क करना चाहते हैं या डिजिटल ई-पेपर सदस्यता लेना चाहते हैं?"}
              </p>
              <p className="text-xs text-slate-600">
                {isEn
                  ? "Explore our full 10-page weekly e-Paper edition or contact our Mumbai office."
                  : "हमारा 10-पृष्ठीय डिजिटल ई-पेपर पढ़ें या मुंबई कार्यालय से संपर्क करें।"}
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/epaper"
                className="rounded-lg bg-[#016BB7] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B3558]"
              >
                {isEn ? "Read e-Paper" : "ई-पेपर पढ़ें"}
              </Link>
              <Link
                href="/contact"
                className="rounded-lg border border-[#016BB7] px-4 py-2 text-xs font-bold text-[#016BB7] hover:bg-[#EBF4FB]"
              >
                {isEn ? "Contact Us" : "संपर्क करें"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyClient() {
  const { lang } = useApp();
  const isEn = lang === "en";

  const sections = isEn
    ? [
        {
          title: "1. Information We Collect",
          body: "When you create a reader account, subscribe to the Vyapar Hindi Digital e-Paper, or submit an inquiry via our Contact page, we may collect your name, username, email address, and basic preference settings (such as saved articles and language preference).",
        },
        {
          title: "2. How We Use Information & Payment Security",
          body: "Your information is strictly used to authenticate your reader account, deliver your ₹250/year e-Paper Digital Pass, and respond to support requests. All online subscription payments are processed securely through encrypted payment gateways; we never store your UPI PIN, CVV, or bank card numbers on our servers.",
        },
        {
          title: "3. Cookies & Essential Storage",
          body: "We use essential browser storage and HTTP-only session cookies to keep you signed in, remember your Hindi/English preference, and preserve your bookmarked articles across visits.",
        },
        {
          title: "4. Data Protection & Contact",
          body: "Saurashtra Trust (Janmabhoomi Group) does not sell, rent, or trade reader personal data to third-party marketers. For privacy inquiries or account deletion requests, please email editor@vyaparhindi.com.",
        },
      ]
    : [
        {
          title: "1. हम कौन-सी जानकारी एकत्र करते हैं",
          body: "जब आप पाठक अकाउंट बनाते हैं, व्यापार हिंदी डिजिटल ई-पेपर की सदस्यता लेते हैं या संपर्क फ़ॉर्म के माध्यम से संदेश भेजते हैं, तो हम आपका नाम, यूज़रनेम, ईमेल पता तथा आपकी पठन प्राथमिकताएं (जैसे सेव किए गए लेख और भाषा विकल्प) सुरक्षित रखते हैं।",
        },
        {
          title: "2. जानकारी का उपयोग और भुगतान सुरक्षा",
          body: "आपकी जानकारी का उपयोग केवल आपके पाठक खाते को प्रमाणित करने, ₹250/वर्ष ई-पेपर डिजिटल पास प्रदान करने और सहायता अनुरोधों का उत्तर देने के लिए किया जाता है। सभी ऑनलाइन भुगतान एन्क्रिप्टेड पेमेंट गेटवे के माध्यम से प्रोसेस होते हैं; हम अपने सर्वर पर आपका यूपीआई पिन या कार्ड विवरण संग्रहीत नहीं करते।",
        },
        {
          title: "3. कुकीज़ और आवश्यक स्टोरेज",
          body: "हम आपको लॉगिन रखने, हिंदी/अंग्रेजी भाषा प्राथमिकता याद रखने और आपके बुकमार्क किए गए लेखों को सुरक्षित रखने के लिए आवश्यक ब्राउज़र स्टोरेज व सुरक्षित सत्र कुकीज़ का उपयोग करते हैं।",
        },
        {
          title: "4. डेटा सुरक्षा और संपर्क",
          body: "सौराष्ट्र ट्रस्ट (जन्मभूमि समूह) पाठकों का व्यक्तिगत डेटा किसी भी तीसरे पक्ष को बेचता या साझा नहीं करता है। गोपनीयता से जुड़े किसी भी प्रश्न या खाता हटाने के अनुरोध के लिए editor@vyaparhindi.com पर ईमेल करें।",
        },
      ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="overflow-hidden rounded-2xl border border-[#C5DDF0] bg-white shadow-sm">
        <div className="bg-gradient-to-r from-[#0B3558] to-[#016BB7] px-6 py-7 text-white sm:px-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-amber-300 uppercase">
            <ShieldCheck className="h-4 w-4" />
            <span>{isEn ? "Legal & Compliance" : "विधिक दस्तावेज"}</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
            {isEn ? "Privacy Policy" : "गोपनीयता नीति (Privacy Policy)"}
          </h1>
          <p className="mt-1 text-xs text-sky-100">
            {isEn
              ? "Saurashtra Trust • Janmabhoomi Group • Last updated: December 2026"
              : "सौराष्ट्र ट्रस्ट • जन्मभूमि समूह • अंतिम अद्यतन: दिसंबर 2026"}
          </p>
        </div>

        <div className="space-y-6 px-6 py-8 sm:px-8">
          {sections.map((sec) => (
            <section key={sec.title} className="border-b border-slate-100 pb-5 last:border-b-0 last:pb-0">
              <h2 className="text-base font-extrabold text-[#0B3558] sm:text-lg">{sec.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{sec.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TermsPageClient() {
  const { lang } = useApp();
  const isEn = lang === "en";

  const sections = isEn
    ? [
        {
          title: "1. Acceptance of Terms",
          body: "By accessing or using the Vyapar Hindi website and Digital e-Paper (operated by Saurashtra Trust / Janmabhoomi Group), you agree to be bound by these Terms & Conditions and all applicable Indian laws.",
        },
        {
          title: "2. Intellectual Property & Copyright",
          body: "All news reports, editorial columns, mandi rate tables, e-Paper broadsheet pages, photographs, and logos published on Vyapar Hindi are the exclusive intellectual property of Saurashtra Trust. Unauthorized reproduction, scraping, or commercial redistribution without written permission is strictly prohibited.",
        },
        {
          title: "3. Digital e-Paper Subscription",
          body: "An active Vyapar Hindi Annual Digital Pass (₹250/year) grants personal, non-transferable access to all 10 pages of the digital edition and archives. Sharing subscriber credentials across multiple commercial entities is not permitted.",
        },
        {
          title: "4. Limitation of Liability",
          body: "While our editorial team takes utmost care to verify market prices, corporate announcements, and policy updates, Saurashtra Trust shall not be liable for any direct or indirect financial losses arising from trading or investment decisions made using published content.",
        },
        {
          title: "5. Governing Law & Jurisdiction",
          body: "These Terms & Conditions are governed by the laws of India. Any disputes arising in connection with Vyapar Hindi shall be subject to the exclusive jurisdiction of the courts in Mumbai, Maharashtra.",
        },
      ]
    : [
        {
          title: "1. शर्तों की स्वीकृति",
          body: "सौराष्ट्र ट्रस्ट (जन्मभूमि समूह) द्वारा संचालित व्यापार हिंदी वेबसाइट और डिजिटल ई-पेपर का उपयोग करके आप इन नियमों व शर्तों तथा भारत के सभी लागू कानूनों का पालन करने के लिए सहमत होते हैं।",
        },
        {
          title: "2. बौद्धिक संपदा और कॉपीराइट",
          body: "व्यापार हिंदी पर प्रकाशित सभी समाचार, संपादकीय लेख, मंडी भाव तालिकाएं, ई-पेपर पृष्ठ, फोटो और लोगो सौराष्ट्र ट्रस्ट की बौद्धिक संपदा हैं। लिखित अनुमति के बिना इनका व्यावसायिक पुनप्रकाशन या वितरण पूर्णतः वर्जित है।",
        },
        {
          title: "3. डिजिटल ई-पेपर सदस्यता",
          body: "₹250/वर्ष का डिजिटल पास पाठक को 10-पृष्ठीय ई-पेपर और आर्काइव के व्यक्तिगत पठन का अधिकार देता है। सदस्यता लॉगिन विवरण का व्यावसायिक साझाकरण अनुमत नहीं है।",
        },
        {
          title: "4. दायित्व की सीमा",
          body: "यद्यपि हमारा संपादकीय विभाग बाजार भाव और कॉर्पोरेट सूचनाओं की पुष्टि का पूरा प्रयास करता है, फिर भी प्रकाशित जानकारी के आधार पर लिए गए किसी भी व्यापारिक या निवेश निर्णय से होने वाले लाभ-हानि के लिए सौराष्ट्र ट्रस्ट उत्तरदायी नहीं होगा।",
        },
        {
          title: "5. न्यायिक क्षेत्राधिकार",
          body: "ये नियम और शर्तें भारतीय कानूनों के अंतर्गत शासित हैं। किसी भी विवाद की स्थिति में न्यायिक क्षेत्राधिकार केवल मुंबई (महाराष्ट्र) के न्यायालयों के अधीन होगा।",
        },
      ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="overflow-hidden rounded-2xl border border-[#C5DDF0] bg-white shadow-sm">
        <div className="bg-gradient-to-r from-[#0B3558] to-[#016BB7] px-6 py-7 text-white sm:px-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-amber-300 uppercase">
            <Scale className="h-4 w-4" />
            <span>{isEn ? "Legal & Regulatory" : "विधिक नियम"}</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
            {isEn ? "Terms & Conditions" : "उपयोग की शर्तें (Terms & Conditions)"}
          </h1>
          <p className="mt-1 text-xs text-sky-100">
            {isEn
              ? "Saurashtra Trust • Janmabhoomi Group • Mumbai Jurisdiction"
              : "सौराष्ट्र ट्रस्ट • जन्मभूमि समूह • मुंबई क्षेत्राधिकार"}
          </p>
        </div>

        <div className="space-y-6 px-6 py-8 sm:px-8">
          {sections.map((sec) => (
            <section key={sec.title} className="border-b border-slate-100 pb-5 last:border-b-0 last:pb-0">
              <h2 className="text-base font-extrabold text-[#0B3558] sm:text-lg">{sec.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{sec.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DisclaimerPageClient() {
  const { lang } = useApp();
  const isEn = lang === "en";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="overflow-hidden rounded-2xl border border-[#C5DDF0] bg-white shadow-sm">
        <div className="bg-gradient-to-r from-[#0B3558] to-[#016BB7] px-6 py-7 text-white sm:px-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-amber-300 uppercase">
            <AlertTriangle className="h-4 w-4" />
            <span>{isEn ? "Editorial & Market Notice" : "संपादकीय व बाजार सूचना"}</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
            {isEn ? "Disclaimer" : "अस्वीकरण (Disclaimer)"}
          </h1>
        </div>

        <div className="space-y-5 px-6 py-8 text-sm leading-relaxed text-slate-700 sm:px-8 sm:text-base">
          <p>
            {isEn
              ? "All stock market indices, bullion quotes (Gold/Silver), cotton, textile, grain, and regional mandi rates published on Vyapar Hindi are compiled strictly for informational and journalistic purposes."
              : "व्यापार हिंदी पर प्रकाशित शेयर बाजार सूचकांक, सर्राफा (सोना-चांदी), कपास, टेक्सटाइल, अनाज और मंडी भाव की जानकारी केवल सूचनात्मक और पत्रकारिता उद्देश्यों के लिए है।"}
          </p>
          <p>
            {isEn
              ? "Vyapar Hindi and Saurashtra Trust do not provide SEBI-registered investment, trading, or tax advisory services. Readers are strongly advised to verify live spot/exchange rates and consult certified financial advisors before executing any commercial or investment transaction."
              : "व्यापार हिंदी या सौराष्ट्र ट्रस्ट सेबी-पंजीकृत निवेश, ट्रेडिंग या कर सलाह प्रदान नहीं करते। किसी भी व्यापारिक या निवेश निर्णय से पहले वास्तविक हाजिर भाव की पुष्टि करें और अपने प्रमाणित वित्तीय सलाहकार से परामर्श अवश्य लें।"}
          </p>
          <p>
            {isEn
              ? "Links to sister publications within the Janmabhoomi Group or external official resources are provided for reader convenience. Saurashtra Trust maintains independent editorial standards across each publication."
              : "जन्मभूमि समूह के सहयोगी प्रकाशनों या बाहरी वेबसाइटों के लिंक पाठकों की सुविधा के लिए दिए गए हैं।"}
          </p>
        </div>
      </div>
    </div>
  );
}

export function ContactPageClient() {
  const { lang } = useApp();
  const isEn = lang === "en";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="overflow-hidden rounded-2xl border border-[#C5DDF0] bg-white shadow-sm">
        <div className="bg-gradient-to-r from-[#0B3558] to-[#016BB7] px-6 py-7 text-white sm:px-8">
          <p className="text-xs font-bold tracking-wider text-amber-300 uppercase">
            {isEn ? "Editorial & Reader Desk" : "संपादकीय व पाठक सहायता"}
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
            {isEn ? "Contact Vyapar Hindi" : "संपर्क करें (Contact Us)"}
          </h1>
          <p className="mt-1 text-xs text-sky-100 sm:text-sm">
            {isEn
              ? "Reach out to the Saurashtra Trust / Janmabhoomi Group office in Mumbai for news tips, e-Paper support, or advertising."
              : "समाचार, ई-पेपर सदस्यता सहायता या विज्ञापन संबंधी जानकारी के लिए मुंबई कार्यालय से संपर्क करें।"}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
          {/* Left Office Details */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-xl border border-[#C5DDF0] bg-[#F8FBFE] p-5">
              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#016BB7]" />
                <div>
                  <h2 className="text-sm font-extrabold text-[#0B3558]">
                    {isEn ? "Head Office — Janmabhoomi Group" : "प्रधान कार्यालय — जन्मभूमि समूह"}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {isEn
                      ? "Janmabhoomi Bhavan, Janmabhoomi Marg, Fort, Mumbai - 400001, Maharashtra, India"
                      : "जन्मभूमि भवन, जन्मभूमि मार्ग, फोर्ट, मुंबई - 400001, महाराष्ट्र, भारत"}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 p-5 text-xs">
              <div className="flex items-center gap-2.5 text-slate-700">
                <Mail className="h-4 w-4 shrink-0 text-[#016BB7]" />
                <div>
                  <span className="font-bold text-[#0B3558]">
                    {isEn ? "Editorial Desk: " : "संपादकीय ईमेल: "}
                  </span>
                  <a href="mailto:editor@vyaparhindi.com" className="text-[#016BB7] hover:underline">
                    editor@vyaparhindi.com
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <FileText className="h-4 w-4 shrink-0 text-[#016BB7]" />
                <div>
                  <span className="font-bold text-[#0B3558]">
                    {isEn ? "e-Paper & Subscription Support: " : "ई-पेपर व सदस्यता सहायता: "}
                  </span>
                  <a href="mailto:support@vyaparhindi.com" className="text-[#016BB7] hover:underline">
                    support@vyaparhindi.com
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <MapPin className="h-4 w-4 shrink-0 text-[#016BB7]" />
                <span>
                  {isEn ? "Official Handle: @janmabhoomigroup" : "आधिकारिक हैंडल: @janmabhoomigroup"}
                </span>
              </div>
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 lg:col-span-7">
            <h2 className="text-base font-extrabold text-[#0B3558]">
              {isEn ? "Send us a Message" : "हमें संदेश भेजें"}
            </h2>
            {submitted ? (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span>
                    {isEn ? "Thank you! Message received." : "धन्यवाद! आपका संदेश प्राप्त हो गया है।"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-emerald-800">
                  {isEn
                    ? "Our Mumbai editorial / reader support team will respond to your email shortly."
                    : "हमारी मुंबई संपादकीय व पाठक सहायता टीम शीघ्र ही आपसे संपर्क करेगी।"}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName("");
                    setEmail("");
                    setSubject("");
                    setMessage("");
                  }}
                  className="mt-3 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  {isEn ? "Send Another Message" : "एक और संदेश भेजें"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {isEn ? "Your Name" : "आपका नाम"}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isEn ? "Enter full name" : "पूरा नाम लिखें"}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      {isEn ? "Email Address" : "ईमेल पता"}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {isEn ? "Subject" : "विषय"}
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={isEn ? "e-Paper, News Tip, or Advertising" : "ई-पेपर, समाचार या विज्ञापन"}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {isEn ? "Message" : "संदेश"}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={isEn ? "Write your message here..." : "अपना संदेश यहाँ लिखें..."}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#016BB7] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#016BB7] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#0B3558]"
                >
                  <Send className="h-4 w-4" />
                  <span>{isEn ? "Submit Message" : "संदेश भेजें"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
