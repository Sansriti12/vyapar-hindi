import React from "react";
import Link from "next/link";
import { Mail, MapPin } from "lucide-react";

const SISTER_PUBLICATIONS = [
  { name: "जन्मभूमि (दैनिक)", url: "https://epaper.janmabhoominewspapers.com" },
  { name: "जन्मभूमि प्रवासी", url: "https://pravasi-epaper.janmabhoominewspapers.com" },
  { name: "व्यापार (गुजराती)", url: "https://vgepaper.janmabhoominewspapers.com" },
  { name: "कच्छमित्र", url: "https://epaper.kutchmitradaily.com" },
  { name: "फूलछाब", url: "https://epaper.phulchhab.com" },
  { name: "जन्मभूमि पंचांग", url: "https://panchang.janmabhoominewspapers.com" },
];

export function Footer() {
  return (
    <footer className="border-t-2 border-[#016BB7] bg-[#016BB7] text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:py-7">
        <div className="grid grid-cols-1 gap-6 border-b border-white/20 pb-5 md:grid-cols-2 lg:grid-cols-12">
          {/* Col 1: Vyapar Hindi Brand */}
          <div className="space-y-2.5 lg:col-span-4">
            <Link href="/" className="inline-block rounded-md bg-white px-2.5 py-1 shadow-2xs">
              <img
                src="/assets/logos/vyapar-hindi-logo.svg"
                alt="व्यापार हिंदी — सौराष्ट्र ट्रस्ट प्रकाशन"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="max-w-sm text-xs leading-relaxed text-white/90">
              सौराष्ट्र ट्रस्ट (जन्मभूमि समूह) का विश्वसनीय हिंदी व्यापारिक समाचार पत्र — उद्योग, कमोडिटी, टेक्सटाइल, कॉर्पोरेट और मंडी भाव की सटीक रिपोर्टिंग।
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/90">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                जन्मभूमि भवन, फोर्ट, मुंबई - 400001
              </span>
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                editor@vyaparhindi.com
              </span>
            </div>
          </div>

          {/* Col 2: Quick Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-wider text-white uppercase">
              प्रमुख विभाग
            </h3>
            <ul className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-white/90">
              <li>
                <Link href="/category/mukhya-samachar" className="hover:text-white hover:underline">
                  मुख्य समाचार
                </Link>
              </li>
              <li>
                <Link href="/category/udyog" className="hover:text-white hover:underline">
                  उद्योग व बैंकिंग
                </Link>
              </li>
              <li>
                <Link href="/category/textile" className="hover:text-white hover:underline">
                  टेक्सटाइल
                </Link>
              </li>
              <li>
                <Link href="/category/commodity" className="hover:text-white hover:underline">
                  कमोडिटी व मंडी
                </Link>
              </li>
              <li>
                <Link href="/category/corporate" className="hover:text-white hover:underline">
                  कॉर्पोरेट
                </Link>
              </li>
              <li>
                <Link href="/category/budget" className="hover:text-white hover:underline">
                  बजट व कर नीति
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Info & Legal */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold tracking-wider text-white uppercase">
              संस्थान एवं नियम
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-white/90">
              <li>
                <Link href="/about" className="hover:text-white hover:underline">
                  हमारे बारे में
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white hover:underline">
                  संपर्क करें
                </Link>
              </li>
              <li>
                <Link href="/advertise" className="hover:text-white hover:underline">
                  विज्ञापन दें
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white hover:underline">
                  गोपनीयता व शर्तें
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: e-Paper & Group Publications */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold tracking-wider text-white uppercase">
                डिजिटल ई-पेपर व समूह
              </h3>
              <Link
                href="/epaper"
                className="rounded-md bg-[#B83232] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#992626]"
              >
                ई-पेपर ₹250/वर्ष →
              </Link>
            </div>
            <ul className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-white/90">
              {SISTER_PUBLICATIONS.map((pub) => (
                <li key={pub.name}>
                  <a
                    href={pub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white hover:underline"
                  >
                    {pub.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 flex flex-col items-center justify-between gap-2 text-xs text-white/85 sm:flex-row">
          <p>© {new Date().getFullYear()} व्यापार हिंदी — सौराष्ट्र ट्रस्ट (जन्मभूमि समूह)। सर्वाधिकार सुरक्षित।</p>
          <p className="flex items-center gap-2">
            <Link href="/latest" className="hover:text-white hover:underline">
              ताजा समाचार
            </Link>
            <span className="text-white/40">•</span>
            <Link href="/saved" className="hover:text-white hover:underline">
              सेव की गई खबरें
            </Link>
            <span className="text-white/40">•</span>
            <Link href="/disclaimer" className="hover:text-white hover:underline">
              अस्वीकरण
            </Link>
            <span className="text-white/40">•</span>
            <Link href="/sitemap.xml" className="hover:text-white hover:underline">
              साइटमैप
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
