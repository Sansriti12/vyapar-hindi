"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Columns,
  Eye,
  FileText,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Scissors,
  Search,
  ShieldCheck,
  Square,
  Sun,
  Trash2,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useApp } from "@/lib/context/AppProviders";
import { useLocalizedArticles } from "@/lib/useTranslatedArticles";
import type {
  ArticleItem,
  DailyPdfArchiveItem,
  EPaperEdition,
  EPaperHotspot,
} from "@/lib/types";

export function EpaperViewerClient({
  editions,
  dailyPdfs,
  initialPage = 1,
  articles: rawArticles = [],
}: {
  editions: EPaperEdition[];
  dailyPdfs: DailyPdfArchiveItem[];
  initialPage?: number;
  articles?: ArticleItem[];
}) {
  const { subscriber, openAuthModal, lang } = useApp();
  const isEn = lang === "en";
  const topArticles = useMemo(() => rawArticles.slice(0, 6), [rawArticles]);
  const articles = useLocalizedArticles(topArticles, true);
  const viewerRef = useRef<HTMLDivElement | null>(null);

  const [selectedEditionId, setSelectedEditionId] = useState(editions[0]?.id || "");
  const [activePageNum, setActivePageNum] = useState(initialPage);
  const [viewMode, setViewMode] = useState<"print" | "digital" | "daily-pdf">("print");
  const [zoom, setZoom] = useState(1);
  const [fitMode, setFitMode] = useState<"custom" | "width" | "page">("width");
  const [readerTheme, setReaderTheme] = useState<"original" | "sepia" | "dark">("original");
  const [filmstripOpen, setFilmstripOpen] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [issueSearchOpen, setIssueSearchOpen] = useState(false);
  const [issueSearchQuery, setIssueSearchQuery] = useState("");
  const [activeHotspot, setActiveHotspot] = useState<EPaperHotspot | null>(null);
  const [articleFontSize, setArticleFontSize] = useState<16 | 18 | 21>(18);
  const [articleModalTab, setArticleModalTab] = useState<"text" | "clipping">("text");
  const [hotspotClippingUrl, setHotspotClippingUrl] = useState<string | null>(null);
  const [lastCropRect, setLastCropRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [clipMode, setClipMode] = useState(false);
  const [isSpreadView, setIsSpreadView] = useState(false);
  const [savedClips, setSavedClips] = useState<Array<{
    id: string;
    headlineText: string;
    pageNumber: number;
    savedAt: string;
    croppedImageDataUrl?: string;
    articleSlug?: string;
  }>>([]);
  const [savedClipsDrawerOpen, setSavedClipsDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [fullViewOpen, setFullViewOpen] = useState(false);
  const [fullViewZoom, setFullViewZoom] = useState(1.4);
  const pageImgRef = useRef<HTMLImageElement | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragRect, setDragRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  const edition = useMemo(
    () => editions.find((e) => e.id === selectedEditionId) || editions[0],
    [editions, selectedEditionId]
  );

  const currentPage = useMemo(
    () =>
      edition?.pages.find((p) => p.pageNumber === activePageNum) ||
      edition?.pages[0],
    [edition, activePageNum]
  );

  const hasAccess = Boolean(subscriber?.hasActiveSubscription);
  const isPageLocked = Boolean(currentPage && !currentPage.isFreePreview && !hasAccess);
  const secondSpreadPage = useMemo(
    () =>
      isSpreadView && currentPage
        ? edition?.pages.find((p) => p.pageNumber === currentPage.pageNumber + 1)
        : undefined,
    [edition, isSpreadView, currentPage]
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem("vh_saved_epaper_clips_v1");
      if (raw) setSavedClips(JSON.parse(raw));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 3200);
  };

  const handleSaveCurrentClip = () => {
    if (!activeHotspot || !currentPage) return;
    const item = {
      id: `clip-${Date.now()}`,
      headlineText: activeHotspot.headline,
      pageNumber: currentPage.pageNumber,
      savedAt: edition?.displayDateHi || "",
      croppedImageDataUrl: hotspotClippingUrl || undefined,
      articleSlug: activeHotspot.articleSlug,
    };
    const next = [item, ...savedClips].slice(0, 12);
    setSavedClips(next);
    try {
      localStorage.setItem("vh_saved_epaper_clips_v1", JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    triggerToast(isEn ? "Saved to My Saved Clips" : "मेरे सेव क्लिप्स में सेव हो गया");
  };

  const removeSavedClip = (id: string) => {
    const next = savedClips.filter((c) => c.id !== id);
    setSavedClips(next);
    try {
      localStorage.setItem("vh_saved_epaper_clips_v1", JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const matchingPages = useMemo(() => {
    const q = issueSearchQuery.trim().toLowerCase();
    if (!q || !edition) return [];
    return edition.pages.filter(
      (p) =>
        p.sectionHi.toLowerCase().includes(q) ||
        p.leadHeadline.toLowerCase().includes(q) ||
        p.secondaryHeadlines.some((h) => h.toLowerCase().includes(q))
    );
  }, [edition, issueSearchQuery]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIssueSearchOpen(false);
        stopSpeech();
        setActiveHotspot(null);
        setFullViewOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const detectSmartArticleRect = (
    img: HTMLImageElement,
    clickX: number,
    clickY: number
  ): { x: number; y: number; w: number; h: number } => {
    const fallback = {
      x: Math.max(0, Math.min(36, clickX - 30)),
      y: Math.max(0, Math.min(46, clickY - 22)),
      w: 64,
      h: 54,
    };

    try {
      const W = 200;
      const H = 300;
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const ctx = c.getContext("2d");
      if (!ctx) return fallback;
      ctx.drawImage(img, 0, 0, W, H);
      const data = ctx.getImageData(0, 0, W, H).data;

      const isBrightPixel = (px: number, py: number) => {
        const idx = (py * W + px) * 4;
        return data[idx] > 236 && data[idx + 1] > 236 && data[idx + 2] > 236;
      };

      const cx = Math.max(1, Math.min(W - 2, Math.round((clickX / 100) * W)));
      const cy = Math.max(1, Math.min(H - 2, Math.round((clickY / 100) * H)));

      // Scan left/right from click to find vertical column gutters (white strips)
      const isColWhite = (x: number, y1: number, y2: number) => {
        let white = 0;
        const total = Math.max(1, y2 - y1 + 1);
        for (let y = y1; y <= y2; y++) {
          if (isBrightPixel(x, y)) white++;
        }
        return white / total > 0.92;
      };

      const isRowWhite = (y: number, x1: number, x2: number) => {
        let white = 0;
        const total = Math.max(1, x2 - x1 + 1);
        for (let x = x1; x <= x2; x++) {
          if (isBrightPixel(x, y)) white++;
        }
        return white / total > 0.92;
      };

      const bandY1 = Math.max(0, cy - 22);
      const bandY2 = Math.min(H - 1, cy + 22);

      let left = Math.max(0, cx - 18);
      for (let x = cx - 12; x >= Math.max(0, cx - 95); x--) {
        if (isColWhite(x, bandY1, bandY2) && isColWhite(Math.max(0, x - 1), bandY1, bandY2)) {
          left = x;
          break;
        }
        left = x;
      }

      let right = Math.min(W - 1, cx + 18);
      for (let x = cx + 12; x <= Math.min(W - 1, cx + 95); x++) {
        if (isColWhite(x, bandY1, bandY2) && isColWhite(Math.min(W - 1, x + 1), bandY1, bandY2)) {
          right = x;
          break;
        }
        right = x;
      }

      let top = Math.max(0, cy - 24);
      for (let y = cy - 14; y >= Math.max(0, cy - 110); y--) {
        if (isRowWhite(y, left, right) && isRowWhite(Math.max(0, y - 1), left, right)) {
          top = y;
          break;
        }
        top = y;
      }

      let bottom = Math.min(H - 1, cy + 24);
      for (let y = cy + 14; y <= Math.min(H - 1, cy + 125); y++) {
        if (isRowWhite(y, left, right) && isRowWhite(Math.min(H - 1, y + 1), left, right)) {
          bottom = y;
          break;
        }
        bottom = y;
      }

      // Add generous padding so headlines & side columns are never cut off
      const xPct = Math.max(0, ((left / W) * 100) - 6);
      const yPct = Math.max(0, ((top / H) * 100) - 7);
      const rPct = Math.min(100, ((right / W) * 100) + 6);
      const bPct = Math.min(100, ((bottom / H) * 100) + 6);

      const wPct = Math.max(58, Math.min(96, rPct - xPct));
      const hPct = Math.max(48, Math.min(90, bPct - yPct));

      return {
        x: Math.max(0, Math.min(100 - wPct, xPct)),
        y: Math.max(0, Math.min(100 - hPct, yPct)),
        w: wPct,
        h: hPct,
      };
    } catch {
      return fallback;
    }
  };

  const cropFromPageImage = async (rectPct: { x: number; y: number; w: number; h: number }) => {
    const img = pageImgRef.current;
    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    const sx = Math.max(0, Math.round((rectPct.x / 100) * img.naturalWidth));
    const sy = Math.max(0, Math.round((rectPct.y / 100) * img.naturalHeight));
    const sw = Math.max(60, Math.round((rectPct.w / 100) * img.naturalWidth));
    const sh = Math.max(60, Math.round((rectPct.h / 100) * img.naturalHeight));

    const targetW = Math.min(1200, Math.max(640, sw));
    const targetH = Math.round((sh / sw) * targetW);

    const drawToCanvases = (source: CanvasImageSource) => {
      // 1. Clean article image for unobstructed reading
      const cleanCanvas = document.createElement("canvas");
      cleanCanvas.width = targetW;
      cleanCanvas.height = targetH;
      const cleanCtx = cleanCanvas.getContext("2d");
      if (!cleanCtx) return null;
      cleanCtx.drawImage(source, sx, sy, sw, sh, 0, 0, targetW, targetH);

      // 2. Watermarked PNG for download
      const headerH = 52;
      const footerH = 32;
      const dlCanvas = document.createElement("canvas");
      dlCanvas.width = targetW;
      dlCanvas.height = targetH + headerH + footerH;
      const dlCtx = dlCanvas.getContext("2d");
      if (dlCtx) {
        dlCtx.fillStyle = "#016BB7";
        dlCtx.fillRect(0, 0, targetW, headerH);
        dlCtx.fillStyle = "#FFFFFF";
        dlCtx.font = "bold 20px sans-serif";
        dlCtx.fillText(
          `व्यापार हिंदी • ${edition?.displayDateHi || ""} • पृष्ठ ${currentPage?.pageNumber || 1}`,
          20,
          34
        );
        dlCtx.drawImage(source, sx, sy, sw, sh, 0, headerH, targetW, targetH);
        dlCtx.fillStyle = "#0B3558";
        dlCtx.fillRect(0, headerH + targetH, targetW, footerH);
        dlCtx.fillStyle = "#E0F2FE";
        dlCtx.font = "bold 13px sans-serif";
        dlCtx.fillText("vyaparhindi.com/epaper • सौराष्ट्र ट्रस्ट प्रकाशन", 20, headerH + targetH + 21);
      }

      return {
        preview: cleanCanvas.toDataURL("image/png"),
        download: dlCanvas.toDataURL("image/png"),
      };
    };

    let result: { preview: string; download: string } | null = null;
    try {
      result = drawToCanvases(img);
    } catch {
      try {
        const res = await fetch(img.currentSrc || img.src);
        const blob = await res.blob();
        const bitmap = await createImageBitmap(blob);
        result = drawToCanvases(bitmap);
        bitmap.close();
      } catch {
        result = null;
      }
    }

    if (result) {
      setLastCropRect(rectPct);
      setHotspotClippingUrl(result.preview);
      setClipMode(false);
      setActiveHotspot({
        id: `clip-${Date.now()}`,
        xPercent: rectPct.x,
        yPercent: rectPct.y,
        widthPercent: rectPct.w,
        heightPercent: rectPct.h,
        headline: currentPage?.leadHeadline || `${edition?.displayDateHi || ""} — पृष्ठ ${currentPage?.pageNumber || 1}`,
        categoryHi: currentPage?.sectionHi || "अखबार कटिंग",
        bodyParagraphs: [],
      });
      setArticleModalTab("clipping");
    } else {
      setFullViewZoom(1.4);
      setFullViewOpen(true);
    }
  };

  const cropRectToDataUrl = async (rectPct: { x: number; y: number; w: number; h: number }): Promise<string | null> => {
    const img = pageImgRef.current;
    if (!img || !img.naturalWidth || !img.naturalHeight) return null;
    const sx = Math.max(0, Math.round((rectPct.x / 100) * img.naturalWidth));
    const sy = Math.max(0, Math.round((rectPct.y / 100) * img.naturalHeight));
    const sw = Math.max(60, Math.round((rectPct.w / 100) * img.naturalWidth));
    const sh = Math.max(60, Math.round((rectPct.h / 100) * img.naturalHeight));
    const targetW = Math.min(1200, Math.max(640, sw));
    const targetH = Math.round((sh / sw) * targetW);

    const draw = (source: CanvasImageSource) => {
      const c = document.createElement("canvas");
      c.width = targetW;
      c.height = targetH;
      const ctx = c.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(source, sx, sy, sw, sh, 0, 0, targetW, targetH);
      return c.toDataURL("image/png");
    };

    try {
      return draw(img);
    } catch {
      try {
        const res = await fetch(img.currentSrc || img.src);
        const blob = await res.blob();
        const bitmap = await createImageBitmap(blob);
        const out = draw(bitmap);
        bitmap.close();
        return out;
      } catch {
        return null;
      }
    }
  };

  const openHotspotArticle = (hs: EPaperHotspot, defaultTab: "text" | "clipping" = "text") => {
    stopSpeech();
    setActiveHotspot(hs);
    setArticleModalTab(hs.bodyParagraphs.length > 0 ? defaultTab : "clipping");
    setHotspotClippingUrl(null);
    if (currentPage?.imageUrl) {
      void cropRectToDataUrl({
        x: hs.xPercent,
        y: hs.yPercent,
        w: hs.widthPercent || 100,
        h: hs.heightPercent || 100,
      }).then((url) => {
        if (url) setHotspotClippingUrl(url);
      });
    }
  };

  const generateClipImage = (headline: string, bodyText: string) => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Paper background
    ctx.fillStyle = "#FAF8F3";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Vyapar Hindi Header Watermark Bar
    ctx.fillStyle = "#016BB7";
    ctx.fillRect(0, 0, canvas.width, 74);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("व्यापार हिंदी • सौराष्ट्र ट्रस्ट प्रकाशन", 32, 46);
    ctx.font = "bold 16px sans-serif";
    ctx.fillStyle = "#E0F2FE";
    ctx.fillText(
      `${edition?.displayDateHi || "21 दिसंबर, 2026"} • पृष्ठ ${currentPage?.pageNumber || 1}`,
      610,
      45
    );

    // Red accent line
    ctx.fillStyle = "#B83232";
    ctx.fillRect(0, 74, canvas.width, 5);

    // Headline
    ctx.fillStyle = "#111827";
    ctx.font = "bold 30px sans-serif";
    const words = headline.split(" ");
    let line = "";
    let y = 135;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 880) {
        ctx.fillText(line, 36, y);
        line = w;
        y += 42;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, 36, y);
      y += 48;
    }

    // Body excerpt
    ctx.fillStyle = "#374151";
    ctx.font = "20px sans-serif";
    const bodyWords = bodyText.slice(0, 320).split(" ");
    let bLine = "";
    for (const w of bodyWords) {
      const test = bLine ? `${bLine} ${w}` : w;
      if (ctx.measureText(test).width > 880) {
        ctx.fillText(bLine, 36, y);
        bLine = w;
        y += 32;
        if (y > 460) break;
      } else {
        bLine = test;
      }
    }
    if (bLine && y <= 460) ctx.fillText(`${bLine}...`, 36, y);

    // Footer watermark
    ctx.fillStyle = "#0B3558";
    ctx.fillRect(0, 494, canvas.width, 46);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("vyaparhindi.com/epaper • डिजिटल क्लिप", 36, 523);

    setHotspotClippingUrl(canvas.toDataURL("image/png"));
    setClipMode(false);
    setActiveHotspot({
      id: `clip-${Date.now()}`,
      xPercent: 0,
      yPercent: 0,
      widthPercent: 100,
      heightPercent: 100,
      headline,
      categoryHi: currentPage?.sectionHi || "अखबार कटिंग",
      bodyParagraphs: bodyText ? [bodyText] : [],
    });
    setArticleModalTab("clipping");
  };

  const toggleFullscreen = async () => {
    if (!viewerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await viewerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  const handleDownloadPdf = () => {
    if (!hasAccess) {
      openAuthModal("subscribe");
      return;
    }
    alert(
      `PDF तैयार है: ${edition.pdfFilename}\n(प्रोडक्शन मोड में यह सीधे आपके सर्वर से सुरक्षित PDF डाउनलोड करेगा।)`
    );
  };

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const toggleHotspotSpeech = (hotspot: EPaperHotspot) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const fallbackBody =
      hotspot.bodyParagraphs.length > 0
        ? hotspot.bodyParagraphs.join(" ")
        : articles
            .slice(0, 2)
            .map((a) => `${a.headline}. ${a.summary}`)
            .join(" ");
    const text = `${hotspot.headline}. ${hotspot.subHeadline || ""} ${fallbackBody}`.trim();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "hi-IN";
    const voices = window.speechSynthesis.getVoices();
    const hiVoice = voices.find((v) => v.lang.toLowerCase().startsWith("hi"));
    if (hiVoice) utter.voice = hiVoice;
    utter.rate = 1;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!edition || !currentPage) return null;

  const readerShellBg =
    readerTheme === "dark"
      ? "bg-slate-950 text-slate-100"
      : readerTheme === "sepia"
      ? "bg-[#F4ECD8] text-[#3B2F2F]"
      : "bg-[#FAF8F3] text-slate-900";

  const broadsheetContainerClass =
    readerTheme === "dark"
      ? "border-slate-700 bg-slate-900 text-slate-100"
      : readerTheme === "sepia"
      ? "border-amber-900/20 bg-[#FBF5E6] text-[#2F241D]"
      : "border-slate-300 bg-[#FFFEFA] text-slate-900";

  return (
    <div ref={viewerRef} className={`min-h-[calc(100vh-110px)] pb-28 transition-colors ${readerShellBg}`}>
      <h1 className="sr-only">
        व्यापार हिंदी ई-पेपर — {edition.displayDateHi} ({currentPage.sectionHi})
      </h1>
      {/* 1. Floating Glassmorphic Top Reader Toolbar */}
      <div className="sticky top-[56px] z-30 border-b border-slate-200/80 bg-white/90 px-4 py-2.5 text-slate-900 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          {/* Edition Selector & Interactive Archive Date Picker */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5">
              <Calendar className="h-4 w-4 text-[#C81E1E]" />
              <select
                aria-label="ई-पेपर अंक चुनें"
                value={selectedEditionId}
                onChange={(e) => {
                  setSelectedEditionId(e.target.value);
                  setActivePageNum(1);
                }}
                className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none sm:text-sm"
              >
                {editions.map((ed) => (
                  <option key={ed.id} value={ed.id}>
                    {ed.displayDateHi} ({ed.cityHi})
                  </option>
                ))}
              </select>
            </div>
            <input
              type="date"
              aria-label="पुरानी तारीख चुनें"
              value={edition.editionDate}
              onChange={(e) => {
                const picked = e.target.value;
                const match =
                  editions.find((ed) => ed.editionDate === picked) ||
                  editions[editions.length - 1];
                if (match) {
                  setSelectedEditionId(match.id);
                  setActivePageNum(1);
                }
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#016BB7] focus:outline-none"
            />
            <span className="hidden text-xs font-medium text-slate-500 xl:inline">
              {edition.totalPages} {isEn ? "Pages" : "पृष्ठ"}
            </span>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center rounded-xl bg-slate-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setViewMode("print")}
              className={`rounded-lg px-3 py-1.5 transition ${
                viewMode === "print"
                  ? "bg-white text-[#0F2942] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Print View
            </button>
            <button
              type="button"
              onClick={() => setViewMode("digital")}
              className={`rounded-lg px-3 py-1.5 transition ${
                viewMode === "digital"
                  ? "bg-white text-[#0F2942] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Digital Text View
            </button>
            <button
              type="button"
              onClick={() => setViewMode("daily-pdf")}
              className={`rounded-lg px-3 py-1.5 transition ${
                viewMode === "daily-pdf"
                  ? "bg-white text-[#0F2942] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {isEn ? "Daily PDF" : "दैनिक PDF"}
            </button>
          </div>

          {/* Zoom Presets, Crop & Share, Fullscreen + Subscribe CTA */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Zoom Presets & Fit Controls */}
            <div className="hidden items-center rounded-lg border border-slate-300 bg-slate-50 p-0.5 text-[11px] font-bold sm:flex">
              {[
                { label: "75%", val: 0.75 },
                { label: "100%", val: 1 },
                { label: "125%", val: 1.25 },
                { label: "150%", val: 1.5 },
                { label: "200%", val: 2 },
              ].map((z) => (
                <button
                  key={z.label}
                  type="button"
                  onClick={() => {
                    setFitMode("custom");
                    setZoom(z.val);
                  }}
                  className={`rounded-md px-2 py-1 transition ${
                    fitMode === "custom" && Math.abs(zoom - z.val) < 0.05
                      ? "bg-[#016BB7] text-white"
                      : "text-slate-700 hover:bg-white"
                  }`}
                >
                  {z.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setFitMode("width");
                  setZoom(1);
                }}
                className={`rounded-md px-2 py-1 transition ${
                  fitMode === "width"
                    ? "bg-[#0F2942] text-white"
                    : "text-slate-700 hover:bg-white"
                }`}
              >
                {isEn ? "Fit Width" : "चौड़ाई फिट"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFitMode("page");
                  setZoom(0.85);
                }}
                className={`rounded-md px-2 py-1 transition ${
                  fitMode === "page"
                    ? "bg-[#0F2942] text-white"
                    : "text-slate-700 hover:bg-white"
                }`}
              >
                {isEn ? "Fit Page" : "पृष्ठ फिट"}
              </button>
            </div>

            {/* Theme Switcher: Original / Sepia / Dark */}
            <div className="flex items-center rounded-lg border border-slate-300 bg-slate-50 p-0.5 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setReaderTheme("original")}
                title={isEn ? "Original Print View" : "मूल प्रिंट व्यू"}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                  readerTheme === "original"
                    ? "bg-white text-[#0F2942] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{isEn ? "Original" : "मूल"}</span>
              </button>
              <button
                type="button"
                onClick={() => setReaderTheme("sepia")}
                title={isEn ? "Sepia Eye-Comfort" : "सेपिया आई-कम्फर्ट"}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                  readerTheme === "sepia"
                    ? "bg-[#F4ECD8] text-[#5B4636] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{isEn ? "Sepia" : "सेपिया"}</span>
              </button>
              <button
                type="button"
                onClick={() => setReaderTheme("dark")}
                title={isEn ? "Dark Mode" : "डार्क मोड"}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
                  readerTheme === "dark"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{isEn ? "Dark" : "डार्क"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setFilmstripOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
              title={isEn ? "Show or hide page list" : "पृष्ठ सूची दिखाएं या छुपाएं"}
            >
              {filmstripOpen ? (
                <PanelLeftClose className="h-3.5 w-3.5" />
              ) : (
                <PanelLeftOpen className="h-3.5 w-3.5" />
              )}
              <span className="hidden lg:inline">
                {filmstripOpen
                  ? isEn
                    ? "Hide Pages"
                    : "पृष्ठ सूची छुपाएं"
                  : isEn
                  ? "Pages"
                  : "पृष्ठ सूची"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsSpreadView((v) => !v)}
              className={`hidden items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition xl:inline-flex ${
                isSpreadView
                  ? "border-[#016BB7] bg-[#016BB7] text-white"
                  : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
              }`}
              title={isEn ? "Toggle 2-Page Book Spread" : "2-पृष्ठ बुक व्यू"}
            >
              <Columns className="h-3.5 w-3.5" />
              <span>{isEn ? "Spread" : "बुक व्यू"}</span>
            </button>

            <button
              type="button"
              onClick={() => setClipMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                clipMode
                  ? "border-[#B83232] bg-[#B83232] text-white"
                  : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Scissors className="h-3.5 w-3.5" />
              <span>{isEn ? "Clip Article" : "अखबार कटिंग"}</span>
            </button>

            <button
              type="button"
              onClick={() => setSavedClipsDrawerOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
              title={isEn ? "My Saved Clips" : "मेरे सेव क्लिप्स"}
            >
              <Bookmark className="h-3.5 w-3.5 text-[#016BB7]" />
              <span className="hidden md:inline">
                {isEn ? `Clips (${savedClips.length})` : `क्लिप्स (${savedClips.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
              aria-label={isEn ? "Toggle Fullscreen" : "फुलस्क्रीन टॉगल"}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>

            {hasAccess ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#0B3558]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#016BB7]" />
                {isEn ? "Digital Pass" : "ई-पेपर पास"}
              </span>
            ) : (
              <Link
                href="/subscribe"
                className="rounded-lg bg-[#C81E1E] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#991B1B]"
              >
                {isEn ? "Subscribe ₹250/yr (UPI)" : "₹250/वर्ष सदस्यता (UPI)"}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* 2. Daily PDF Archive Tab */}
      {viewMode === "daily-pdf" ? (
        <div className="mx-auto max-w-4xl px-4 py-8">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h1 className="text-xl font-extrabold text-slate-950">
              दैनिक ई-पेपर PDF आर्काइव
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              सीधे डाउनलोड या पढ़ने के लिए किसी भी तारीख का अंक चुनें।
            </p>
            <div className="mt-5 divide-y divide-slate-200">
              {dailyPdfs.map((pdf) => (
                <div
                  key={pdf.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#C81E1E]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {pdf.titleHi}
                      </p>
                      <p className="text-xs text-slate-500">
                        {pdf.displayDateHi} • {pdf.sizeLabel}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#091B2C]"
                  >
                    {!hasAccess && <Lock className="h-3.5 w-3.5" />}
                    PDF खोलें
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* 3. Main Split Workspace: Collapsible Page Thumbnail Filmstrip + Center Broadsheet / Digital Text */
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 pt-6 lg:grid-cols-12">
          {/* Left Collapsible Thumbnail Filmstrip */}
          {filmstripOpen && (
            <aside className="lg:col-span-3">
              <div className="rounded-2xl bg-white p-3 text-slate-900 shadow-xs ring-1 ring-slate-200">
                <div className="flex items-center justify-between px-2 pb-2">
                  <p className="text-xs font-extrabold tracking-wide text-slate-500 uppercase">
                    {isEn
                      ? `All Pages (P1 – P${edition.pages.length})`
                      : `सभी पृष्ठ (P1 – P${edition.pages.length})`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setFilmstripOpen(false)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
                    aria-label="पृष्ठ सूची बंद करें"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mb-2 flex flex-wrap gap-1 px-1">
                  {edition.pages.map((pg) => (
                    <button
                      key={`pill-${pg.id}`}
                      type="button"
                      onClick={() => setActivePageNum(pg.pageNumber)}
                      className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold transition ${
                        pg.pageNumber === currentPage.pageNumber
                          ? "bg-[#016BB7] text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      P{pg.pageNumber}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 lg:max-h-[82vh] lg:flex-col lg:overflow-y-auto lg:pb-0">
                  {edition.pages.map((pg) => {
                    const selected = pg.pageNumber === currentPage.pageNumber;
                    const locked = !pg.isFreePreview && !hasAccess;
                    return (
                      <button
                        key={pg.id}
                        type="button"
                        onClick={() => setActivePageNum(pg.pageNumber)}
                        className={`flex max-w-[210px] shrink-0 items-center gap-2.5 rounded-xl border p-1.5 text-left transition sm:max-w-[260px] lg:w-full lg:max-w-none ${
                          selected
                            ? "border-[#0F2942] bg-sky-50/70 ring-1 ring-[#0F2942]"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div
                          style={{ borderTopColor: pg.accentColor }}
                          className="relative flex h-12 w-9 shrink-0 flex-col items-center justify-center overflow-hidden rounded border border-slate-300 border-t-4 bg-white text-[10px] font-extrabold text-slate-800"
                        >
                          {pg.imageUrl ? (
                            <img
                              src={pg.imageUrl}
                              alt={`P${pg.pageNumber}`}
                              className={`h-full w-full object-cover ${locked ? "blur-[1.5px] opacity-75" : ""}`}
                            />
                          ) : (
                            <span>P{pg.pageNumber}</span>
                          )}
                          <span className="absolute right-0.5 bottom-0.5 rounded bg-slate-900/80 px-1 text-[9px] font-bold text-white">
                            P{pg.pageNumber}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate text-xs font-bold text-slate-900">
                              {isEn
                                ? pg.pageNumber === 1
                                  ? "Front Page"
                                  : `Page ${pg.pageNumber}`
                                : pg.sectionHi}
                            </span>
                            {locked ? (
                              <Lock className="h-3 w-3 shrink-0 text-amber-600" />
                            ) : (
                              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700">
                                {isEn ? "Free" : "फ्री"}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-500">
                            {pg.leadHeadline}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          )}

          {/* Center Reader Canvas */}
          <div className={filmstripOpen ? "lg:col-span-9" : "lg:col-span-12"}>
            {viewMode === "digital" ? (
              /* DIGITAL TEXT VIEW */
              <div className="rounded-2xl bg-[#FAF5EB] p-5 shadow-sm ring-1 ring-amber-900/15 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-900/15 pb-4">
                  <div>
                    <span className="rounded-full bg-[#C81E1E] px-2.5 py-0.5 text-xs font-bold text-white">
                      पृष्ठ {currentPage.pageNumber} • {currentPage.sectionHi}
                    </span>
                    <h1 className="mt-2 text-2xl font-extrabold text-slate-950">
                      {currentPage.leadHeadline}
                    </h1>
                  </div>
                </div>

                {isPageLocked ? (
                  <PaywallOverlay
                    pageNumber={currentPage.pageNumber}
                    onSubscribe={() => openAuthModal("subscribe")}
                    onLogin={() => openAuthModal("login")}
                  />
                ) : (
                  <div className="mt-6 space-y-5">
                    {currentPage.hotspots.length > 0 ? (
                      currentPage.hotspots.map((hs) => (
                        <article
                          key={hs.id}
                          className="rounded-xl bg-white p-5 shadow-xs ring-1 ring-slate-200"
                        >
                          <span className="text-xs font-bold text-[#C81E1E]">
                            {hs.categoryHi}
                          </span>
                          <h2 className="mt-1 text-lg font-extrabold text-slate-950">
                            {hs.headline}
                          </h2>
                          {hs.subHeadline && (
                            <p className="mt-1 text-sm font-semibold text-slate-600">
                              {hs.subHeadline}
                            </p>
                          )}
                          <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-800">
                            {hs.bodyParagraphs.map((p, i) => (
                              <p key={i}>{p}</p>
                            ))}
                          </div>
                          {hs.articleSlug && (
                            <Link
                              href={`/article/${hs.articleSlug}`}
                              className="mt-3 inline-block text-xs font-bold text-[#1E3A8A] hover:underline"
                            >
                              पूर्ण वेब रिपोर्ट पढ़ें →
                            </Link>
                          )}
                        </article>
                      ))
                    ) : (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-950">
                          <span>
                            इस संस्करण के पृष्ठ {currentPage.pageNumber} की प्रमुख डिजिटल खबरें नीचे उपलब्ध हैं:
                          </span>
                          <button
                            type="button"
                            onClick={() => setViewMode("print")}
                            className="rounded-lg bg-[#016BB7] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#004E89]"
                          >
                            मूल अखबार पृष्ठ (Print View) देखें
                          </button>
                        </div>
                        {(() => {
                          const pageMatched = articles.filter(
                            (a) => a.epaperPageNumber === currentPage.pageNumber
                          );
                          const startIdx = ((currentPage.pageNumber - 1) * 3) % Math.max(1, articles.length);
                          const fallbackSlice =
                            pageMatched.length > 0
                              ? pageMatched
                              : articles.slice(startIdx, startIdx + 3).length > 0
                              ? articles.slice(startIdx, startIdx + 3)
                              : articles.slice(0, 3);

                          if (fallbackSlice.length === 0) {
                            return (
                              <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
                                <h2 className="text-lg font-bold text-slate-900">
                                  {currentPage.leadHeadline}
                                </h2>
                                {currentPage.secondaryHeadlines.length > 0 && (
                                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
                                    {currentPage.secondaryHeadlines.map((h, i) => (
                                      <li key={i}>{h}</li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            );
                          }

                          return fallbackSlice.map((art) => (
                            <article
                              key={art.id}
                              className="rounded-xl bg-white p-5 shadow-xs ring-1 ring-slate-200"
                            >
                              <span className="text-xs font-bold text-[#C81E1E]">
                                {art.categoryNameHi}
                              </span>
                              <h2 className="mt-1 text-lg font-extrabold text-slate-950">
                                {art.headline}
                              </h2>
                              {art.summary && (
                                <p className="mt-1 text-sm font-semibold text-slate-600">
                                  {art.summary}
                                </p>
                              )}
                              <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-800">
                                {(art.paragraphs || []).slice(0, 3).map((p, idx) => (
                                  <p key={idx}>{p}</p>
                                ))}
                              </div>
                              <Link
                                href={`/article/${art.slug}`}
                                className="mt-3 inline-block text-xs font-bold text-[#1E3A8A] hover:underline"
                              >
                                पूर्ण वेब रिपोर्ट पढ़ें →
                              </Link>
                            </article>
                          ));
                        })()}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* PRINT VIEW BROADSHEET CANVAS */
              <div
                className={`relative overflow-auto rounded-2xl p-3 shadow-inner sm:p-6 ${
                  readerTheme === "dark"
                    ? "bg-slate-900/90"
                    : readerTheme === "sepia"
                    ? "bg-[#E9DEC4]"
                    : "bg-slate-200/80"
                }`}
              >
                <div
                  style={
                    zoom === 1
                      ? undefined
                      : { width: `${Math.round(zoom * 100)}%`, maxWidth: "none" }
                  }
                  className={`mx-auto rounded-xl border p-5 shadow-xl transition-all sm:p-8 ${
                    zoom === 1 ? (fitMode === "width" ? "max-w-4xl" : "max-w-3xl") : ""
                  } ${broadsheetContainerClass} ${
                    readerTheme === "sepia" ? "sepia-[.25]" : ""
                  }`}
                >
                  {/* Broadsheet Masthead */}
                  <div className="border-b-4 border-[#B83232] pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#4B5563]">
                      <span>
                        {isEn ? "Mumbai Edition" : edition.cityHi} • {edition.displayDateHi}
                      </span>
                      <span>
                        {isEn
                          ? `Page ${currentPage.pageNumber}/${edition.totalPages}`
                          : `पृष्ठ ${currentPage.pageNumber}/${edition.totalPages} (${currentPage.sectionHi})`}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                      <img
                        src="/assets/logos/vyapar-hindi-logo.svg"
                        alt="व्यापार हिंदी"
                        className="h-12 w-auto object-contain sm:h-14"
                      />
                      <span className="text-xs font-bold text-[#4B5563] sm:text-sm">
                        {edition.periodLabelHi} • मूल्य {edition.coverPrice}
                      </span>
                    </div>
                  </div>

                  {/* Broadsheet Content Area + Clickable Hotspots */}
                  <div className="relative mt-5 min-h-[460px]">
                    {isPageLocked ? (
                      <div className="relative">
                        <div className="pointer-events-none select-none blur-sm opacity-45 space-y-4">
                          <h2 className="text-2xl font-extrabold text-slate-900">
                            {currentPage.leadHeadline}
                          </h2>
                          <div className="grid grid-cols-2 gap-4">
                            {currentPage.secondaryHeadlines.map((h, idx) => (
                              <div
                                key={idx}
                                className="rounded border border-slate-300 p-3 text-sm font-bold"
                              >
                                {h}
                              </div>
                            ))}
                          </div>
                        </div>
                        <PaywallOverlay
                          pageNumber={currentPage.pageNumber}
                          onSubscribe={() => openAuthModal("subscribe")}
                          onLogin={() => openAuthModal("login")}
                        />
                      </div>
                    ) : currentPage.imageUrl ? (
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C5DDF0] bg-[#F0F6FA] px-3 py-2 text-xs">
                          <span className="font-semibold text-[#0B3558]">
                            {clipMode
                              ? isEn
                                ? "Drag a box over any article on the page to clip it cleanly"
                                : "माउस से किसी भी खबर पर सटीक बॉक्स खींचकर कटिंग देखें"
                              : isEn
                              ? "Click page to toggle 1x ↔ 1.75x zoom, or use Clip Article to select any story"
                              : "पेज ज़ूम (1x ↔ 1.75x) करने के लिए क्लिक करें, या 'अखबार कटिंग' से खबर चुनें"}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setFullViewZoom(1.4);
                              setFullViewOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#016BB7] px-3 py-1 font-bold text-white hover:bg-[#004E89]"
                          >
                            <Maximize2 className="h-3.5 w-3.5" />
                            {isEn ? "Full Page Zoom" : "पूर्ण पृष्ठ ज़ूम व्यू"}
                          </button>
                        </div>

                        <div className={isSpreadView && secondSpreadPage ? "grid grid-cols-1 gap-4 xl:grid-cols-2" : ""}>
                          <div
                            className={`relative overflow-hidden rounded-lg border border-slate-200 bg-white select-none ${
                              clipMode
                                ? "cursor-crosshair"
                                : zoom > 1.2
                                ? "cursor-zoom-out"
                                : "cursor-zoom-in"
                            }`}
                            onMouseDown={(e) => {
                              if (!clipMode) return;
                              const rect = e.currentTarget.getBoundingClientRect();
                              const x = ((e.clientX - rect.left) / rect.width) * 100;
                              const y = ((e.clientY - rect.top) / rect.height) * 100;
                              setDragStart({ x, y });
                              setDragRect({ x, y, w: 0, h: 0 });
                            }}
                            onMouseMove={(e) => {
                              if (!clipMode || !dragStart) return;
                              const rect = e.currentTarget.getBoundingClientRect();
                              const curX = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                              const curY = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
                              setDragRect({
                                x: Math.min(dragStart.x, curX),
                                y: Math.min(dragStart.y, curY),
                                w: Math.abs(curX - dragStart.x),
                                h: Math.abs(curY - dragStart.y),
                              });
                            }}
                            onMouseUp={() => {
                              if (!clipMode) {
                                setFitMode("custom");
                                setZoom((z) => (Math.abs(z - 1) < 0.05 ? 1.75 : 1));
                                return;
                              }
                              if (dragRect && dragRect.w > 2 && dragRect.h > 2) {
                                void cropFromPageImage(dragRect);
                              } else {
                                triggerToast(
                                  isEn
                                    ? "Drag a larger box over the article to clip it"
                                    : "लेख क्लिप करने के लिए माउस खींचकर बड़ा बॉक्स बनाएं"
                                );
                              }
                              setDragStart(null);
                              setDragRect(null);
                            }}
                          >
                            <img
                              ref={pageImgRef}
                              src={currentPage.imageUrl}
                              alt={`${edition.displayDateHi} पृष्ठ ${currentPage.pageNumber}`}
                              draggable={false}
                              style={{ imageRendering: "-webkit-optimize-contrast" }}
                              className="h-auto w-full object-contain"
                            />
                            {dragRect && dragRect.w > 1 && dragRect.h > 1 && (
                              <div
                                style={{
                                  left: `${dragRect.x}%`,
                                  top: `${dragRect.y}%`,
                                  width: `${dragRect.w}%`,
                                  height: `${dragRect.h}%`,
                                }}
                                className="pointer-events-none absolute border-2 border-[#B83232] bg-[#016BB7]/15"
                              />
                            )}
                            {!clipMode &&
                              currentPage.hotspots.map((hs) => (
                                <button
                                  key={hs.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openHotspotArticle(hs, "text");
                                  }}
                                  style={{
                                    left: `${hs.xPercent}%`,
                                    top: `${hs.yPercent}%`,
                                    width: `${hs.widthPercent}%`,
                                    height: `${hs.heightPercent}%`,
                                  }}
                                  title={hs.headline}
                                  className="group absolute rounded border border-transparent transition-all hover:border-emerald-400 hover:bg-emerald-400/15"
                                >
                                  <span className="pointer-events-none absolute top-2 left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full bg-slate-900/90 px-2.5 py-1 text-[10px] font-bold whitespace-nowrap text-white shadow-lg group-hover:inline-flex">
                                    <BookOpen className="h-3 w-3 text-emerald-400" />
                                    <span>{isEn ? "Read Article" : "लेख पढ़ें"}</span>
                                    <ArrowRight className="h-3 w-3" />
                                  </span>
                                </button>
                              ))}
                          </div>

                          {isSpreadView && secondSpreadPage && secondSpreadPage.imageUrl && (
                            <div
                              className="relative cursor-pointer overflow-hidden rounded-lg border border-slate-200 bg-white select-none"
                              onClick={() => setActivePageNum(secondSpreadPage.pageNumber)}
                            >
                              <img
                                src={secondSpreadPage.imageUrl}
                                alt={`${edition.displayDateHi} पृष्ठ ${secondSpreadPage.pageNumber}`}
                                draggable={false}
                                className="h-auto w-full object-contain"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 gap-5 border-b border-slate-300 pb-5 md:grid-cols-12">
                          <div className="md:col-span-8 md:border-r md:border-slate-300 md:pr-5">
                            <button
                              type="button"
                              onClick={() =>
                                openHotspotArticle(
                                  currentPage.hotspots[0] || {
                                    id: "default-lead",
                                    xPercent: 0,
                                    yPercent: 0,
                                    widthPercent: 100,
                                    heightPercent: 100,
                                    headline: currentPage.leadHeadline,
                                    categoryHi: currentPage.sectionHi,
                                    bodyParagraphs: [
                                      "इस पृष्ठ की मुख्य रिपोर्ट विस्तार से पढ़ने के लिए डिजिटल टेक्स्ट मोड का उपयोग करें।",
                                    ],
                                  }
                                )
                              }
                              className="group w-full text-left transition hover:bg-amber-50/40"
                            >
                              <span className="inline-block bg-[#B83232] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                                {currentPage.sectionHi} • मुख्य समाचार
                              </span>
                              <h2 className="mt-2 text-xl font-black leading-snug text-[#111827] group-hover:text-[#B83232] sm:text-2xl">
                                {currentPage.leadHeadline}
                              </h2>
                              <img
                                src="/images/articles/trade-shipping.jpg"
                                alt={currentPage.leadHeadline}
                                className="mt-3 aspect-[16/9] w-full rounded object-cover"
                              />
                              <p className="mt-2.5 text-xs leading-relaxed text-[#374151]">
                                {currentPage.hotspots[0]?.subHeadline ||
                                  "पूरी रिपोर्ट और बाजार विश्लेषण साफ़ डिजिटल टेक्स्ट में पढ़ने के लिए क्लिक करें।"}
                              </p>
                            </button>
                          </div>

                          <div className="divide-y divide-slate-300 md:col-span-4">
                            {currentPage.secondaryHeadlines.map((hl, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  openHotspotArticle(
                                    currentPage.hotspots[idx + 1] || {
                                      id: `sec-${idx}`,
                                      xPercent: 0,
                                      yPercent: 0,
                                      widthPercent: 100,
                                      heightPercent: 100,
                                      headline: hl,
                                      categoryHi: currentPage.sectionHi,
                                      bodyParagraphs: [hl],
                                    },
                                    "text"
                                  )
                                }
                                className="w-full py-3 text-left text-xs font-bold leading-snug text-[#1F2937] transition first:pt-0 hover:text-[#016BB7]"
                              >
                                {hl}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Bottom Floating Control Dock */}
      {viewMode !== "daily-pdf" && (
        <div className="sticky bottom-4 z-30 mx-auto mt-6 flex w-fit items-center gap-1 rounded-full bg-[#0F2942]/95 px-3 py-2 text-xs font-bold text-white shadow-2xl ring-1 ring-white/15 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
            className="rounded-full p-2 hover:bg-white/10"
            aria-label="ज़ूम आउट"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
            className="rounded-full p-2 hover:bg-white/10"
            aria-label="ज़ूम इन"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="hidden rounded-full px-2.5 py-1 hover:bg-white/10 sm:inline"
          >
            Fit Width
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="rounded-full p-2 hover:bg-white/10"
            aria-label="फुलस्क्रीन"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setIssueSearchOpen((v) => !v)}
            className="rounded-full p-2 hover:bg-white/10"
            aria-label="अंक में खोजें"
          >
            <Search className="h-4 w-4" />
          </button>

          <div className="mx-1 h-4 w-px bg-white/20" />

          <button
            type="button"
            disabled={activePageNum <= 1}
            onClick={() => setActivePageNum((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 hover:bg-white/10 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Prev</span>
          </button>
          <span className="px-1 font-mono text-[11px] text-sky-300">
            {currentPage.pageNumber}/{edition.pages.length}
          </span>
          <button
            type="button"
            disabled={activePageNum >= edition.pages.length}
            onClick={() =>
              setActivePageNum((p) => Math.min(edition.pages.length, p + 1))
            }
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 hover:bg-white/10 disabled:opacity-40"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Issue Search Modal */}
      {issueSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900">
                इस ई-पेपर अंक में खोजें
              </h3>
              <button
                type="button"
                onClick={() => setIssueSearchOpen(false)}
                aria-label="खोज बंद करें"
                className="rounded p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="search"
              autoFocus
              value={issueSearchQuery}
              onChange={(e) => setIssueSearchQuery(e.target.value)}
              placeholder="टेक्सटाइल, सरसों, अदाणी, बजट..."
              className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F2942] focus:outline-none"
            />
            <div className="mt-3 max-h-60 divide-y divide-slate-100 overflow-y-auto">
              {matchingPages.map((pg) => (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => {
                    setActivePageNum(pg.pageNumber);
                    setIssueSearchOpen(false);
                  }}
                  className="block w-full py-2.5 text-left hover:bg-slate-50"
                >
                  <span className="text-xs font-bold text-[#C81E1E]">
                    पृष्ठ {pg.pageNumber} • {pg.sectionHi}
                  </span>
                  <p className="text-xs font-semibold text-slate-800">
                    {pg.leadHeadline}
                  </p>
                </button>
              ))}
              {issueSearchQuery && matchingPages.length === 0 && (
                <p className="py-4 text-center text-xs text-slate-500">
                  कोई संबंधित पृष्ठ नहीं मिला।
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Newspaper Clipping Mode Banner */}
      {clipMode && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2.5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-950">
            <span>
              अखबार कटिंग मोड सक्रिय — पृष्ठ पर किसी भी खबर पर क्लिक करें या बॉक्स खींचकर लेख व्यू में पढ़ें:
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  generateClipImage(
                    currentPage.leadHeadline,
                    currentPage.hotspots[0]?.bodyParagraphs?.join(" ") ||
                      currentPage.secondaryHeadlines.join(" • ")
                  )
                }
                className="rounded-lg bg-[#016BB7] px-3 py-1.5 text-white hover:bg-[#004E89]"
              >
                वर्तमान पृष्ठ देखें
              </button>
              <button
                type="button"
                onClick={() => setClipMode(false)}
                className="rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-amber-900"
              >
                रद्द करें
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Full-Text & Newspaper Clipping Article View Modal ("लेख व्यू") */}
      {activeHotspot && (() => {
        const hotspotsList = currentPage.hotspots;
        const currentIdx = hotspotsList.findIndex((h) => h.id === activeHotspot.id);
        const hasPrev = currentIdx > 0;
        const hasNext = currentIdx >= 0 && currentIdx < hotspotsList.length - 1;

        return (
          <div
            className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-white"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex h-full w-full flex-col overflow-hidden bg-white">
              {/* Full-Screen Modal Header with Text Reading & Audio Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0F2942] px-4 py-3 text-white shadow-sm sm:px-6">
                <span className="text-xs font-extrabold text-sky-300 sm:text-sm">
                  {isEn
                    ? `Page ${currentPage.pageNumber} • Article View`
                    : `${activeHotspot.categoryHi} • लेख व्यू`}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Reading Mode Pill Switch */}
                  <div className="flex items-center rounded-lg bg-white/10 p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setArticleModalTab("text")}
                      className={`rounded-md px-2.5 py-1 transition ${
                        articleModalTab === "text"
                          ? "bg-white text-[#0F2942] shadow-xs"
                          : "text-slate-200 hover:text-white"
                      }`}
                    >
                      {isEn ? "Text View" : "टेक्स्ट व्यू"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setArticleModalTab("clipping")}
                      className={`rounded-md px-2.5 py-1 transition ${
                        articleModalTab === "clipping"
                          ? "bg-white text-[#0F2942] shadow-xs"
                          : "text-slate-200 hover:text-white"
                      }`}
                    >
                      {isEn ? "Newspaper Clipping" : "अखबार कटिंग"}
                    </button>
                  </div>

                  {/* Font Size Adjuster: अ- / अ / अ+ (16px, 18px, 21px) */}
                  <div className="flex items-center rounded-md bg-white/10 p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() =>
                        setArticleFontSize((f) => (f === 21 ? 18 : 16))
                      }
                      className={`rounded px-2 py-0.5 hover:bg-white/15 ${
                        articleFontSize === 16 ? "bg-white/20" : ""
                      }`}
                      aria-label="फ़ॉन्ट छोटा करें"
                    >
                      अ-
                    </button>
                    <button
                      type="button"
                      onClick={() => setArticleFontSize(18)}
                      className={`rounded px-2 py-0.5 hover:bg-white/15 ${
                        articleFontSize === 18 ? "bg-white/20" : ""
                      }`}
                      aria-label="फ़ॉन्ट रीसेट करें"
                    >
                      अ
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setArticleFontSize((f) => (f === 16 ? 18 : 21))
                      }
                      className={`rounded px-2 py-0.5 hover:bg-white/15 ${
                        articleFontSize === 21 ? "bg-white/20" : ""
                      }`}
                      aria-label="फ़ॉन्ट बड़ा करें"
                    >
                      अ+
                    </button>
                  </div>

                  {/* Audio TTS Button */}
                  <button
                    type="button"
                    onClick={() => toggleHotspotSpeech(activeHotspot)}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                      isSpeaking
                        ? "bg-[#B83232] text-white"
                        : "bg-white/15 text-white hover:bg-white/25"
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <Square className="h-3 w-3" />
                        {isEn ? "Stop" : "रोकें"}
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        {isEn ? "Listen" : "लेख सुनें"}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      setActiveHotspot(null);
                    }}
                    aria-label="रीडर बंद करें"
                    className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Full-Screen Modal Body */}
              <div className="flex-1 overflow-y-auto bg-[#FAF8F3]/40 p-5 sm:p-8">
                {articleModalTab === "text" ? (
                  <article className="mx-auto max-w-4xl space-y-4 rounded-2xl bg-white p-5 shadow-xs ring-1 ring-slate-200 sm:p-8">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="rounded-full bg-[#B83232]/10 px-2.5 py-0.5 text-[#B83232]">
                        {activeHotspot.categoryHi}
                      </span>
                      <span className="text-slate-500">
                        {edition.cityHi} • {edition.displayDateHi} • पृष्ठ {currentPage.pageNumber}
                      </span>
                    </div>

                    <h2 className="text-xl font-extrabold leading-snug text-slate-950 sm:text-2xl">
                      {activeHotspot.headline}
                    </h2>

                    {activeHotspot.subHeadline && (
                      <p className="border-l-4 border-[#016BB7] pl-3 text-sm font-semibold leading-relaxed text-slate-700 sm:text-base">
                        {activeHotspot.subHeadline}
                      </p>
                    )}

                    {activeHotspot.imageUrl && (
                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                        <img
                          src={activeHotspot.imageUrl}
                          alt={activeHotspot.headline}
                          className="max-h-72 w-full object-cover"
                        />
                      </div>
                    )}

                    {activeHotspot.bodyParagraphs.length > 0 ? (
                      <div
                        style={{ fontSize: `${articleFontSize}px`, lineHeight: 1.8 }}
                        className="space-y-4 pt-1 text-slate-800"
                      >
                        {activeHotspot.bodyParagraphs.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-5 pt-2">
                        {articles.slice(0, 3).map((art) => (
                          <div
                            key={art.id}
                            className="rounded-xl border border-slate-200 bg-[#FAF8F3]/60 p-4"
                          >
                            <span className="text-xs font-bold text-[#B83232]">
                              {art.categoryNameHi}
                            </span>
                            <h3 className="mt-1 text-lg font-extrabold text-slate-950">
                              {art.headline}
                            </h3>
                            {art.summary && (
                              <p className="mt-1 text-sm font-semibold text-slate-600">
                                {art.summary}
                              </p>
                            )}
                            <div
                              style={{ fontSize: `${articleFontSize}px`, lineHeight: 1.8 }}
                              className="mt-2.5 space-y-2 text-slate-800"
                            >
                              {(art.paragraphs || []).slice(0, 2).map((p, idx) => (
                                <p key={idx}>{p}</p>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                ) : (
                  <div className="mx-auto flex max-w-5xl flex-col items-center">
                    <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
                      {lastCropRect && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextW = Math.min(100, lastCropRect.w + 14);
                            const nextH = Math.min(100, lastCropRect.h + 14);
                            const nextX = Math.max(0, Math.min(100 - nextW, lastCropRect.x - 7));
                            const nextY = Math.max(0, Math.min(100 - nextH, lastCropRect.y - 7));
                            void cropFromPageImage({ x: nextX, y: nextY, w: nextW, h: nextH });
                          }}
                          className="rounded-lg border border-[#016BB7] bg-white px-3 py-1.5 text-xs font-bold text-[#016BB7] hover:bg-sky-50"
                        >
                          {isEn ? "Expand Area +" : "क्षेत्र बढ़ाएं +"}
                        </button>
                      )}
                      {currentPage.imageUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveHotspot(null);
                            setFullViewZoom(1.4);
                            setFullViewOpen(true);
                          }}
                          className="rounded-lg bg-[#016BB7] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#004E89]"
                        >
                          {isEn ? "View Full Page" : "पूरा पृष्ठ देखें"}
                        </button>
                      )}
                    </div>
                    <div className="w-full overflow-y-auto rounded-xl border border-slate-200 bg-[#FAF8F3] p-4 text-center shadow-xs">
                      {hotspotClippingUrl ? (
                        <img
                          src={hotspotClippingUrl}
                          alt={activeHotspot.headline}
                          className="mx-auto h-auto w-full max-w-4xl rounded-lg object-contain shadow-xs"
                        />
                      ) : currentPage.imageUrl ? (
                        <img
                          src={currentPage.imageUrl}
                          alt={activeHotspot.headline}
                          className="mx-auto h-auto w-full max-w-4xl rounded-lg object-contain shadow-xs"
                        />
                      ) : (
                        <div className="mx-auto max-w-xl rounded-lg border border-slate-300 bg-white p-5 text-left shadow-xs">
                          <div className="border-b-2 border-[#B83232] pb-2 text-xs font-bold text-slate-600">
                            व्यापार हिंदी • {edition.cityHi} • {edition.displayDateHi} • पृष्ठ {currentPage.pageNumber}
                          </div>
                          <h3 className="mt-3 text-lg font-extrabold text-slate-950">
                            {activeHotspot.headline}
                          </h3>
                          {activeHotspot.subHeadline && (
                            <p className="mt-1 text-sm font-semibold text-slate-600">
                              {activeHotspot.subHeadline}
                            </p>
                          )}
                          <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-800">
                            {activeHotspot.bodyParagraphs.map((p, i) => (
                              <p key={i}>{p}</p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Action Bar: Sequential Previous / Next Article Navigation Only */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!hasPrev}
                    onClick={() => hasPrev && openHotspotArticle(hotspotsList[currentIdx - 1], articleModalTab)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    {isEn ? "Previous Article" : "पिछला लेख"}
                  </button>
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={() => hasNext && openHotspotArticle(hotspotsList[currentIdx + 1], articleModalTab)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isEn ? "Next Article" : "अगला लेख"}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  {currentIdx >= 0 && (
                    <span className="hidden text-xs font-semibold text-slate-500 sm:inline">
                      लेख {currentIdx + 1} / {hotspotsList.length}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveCurrentClip}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#016BB7] bg-sky-50 px-3 py-1.5 text-xs font-bold text-[#016BB7] hover:bg-sky-100"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {isEn ? "Save Clip" : "सेव क्लिप"}
                  </button>
                  {activeHotspot.articleSlug && (
                    <Link
                      href={`/article/${activeHotspot.articleSlug}`}
                      onClick={() => {
                        stopSpeech();
                        setActiveHotspot(null);
                      }}
                      className="rounded-lg bg-[#0F2942] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#091B2C]"
                    >
                      {isEn ? "Open Web Article →" : "वेब आर्टिकल खोलें →"}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Full-Page Zoomed Broadsheet Lightbox */}
      {fullViewOpen && currentPage.imageUrl && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between border-b border-white/15 bg-[#0B3558] px-4 py-3 text-white">
            <div className="text-xs font-extrabold sm:text-sm">
              {edition.displayDateHi} — पृष्ठ {currentPage.pageNumber}/{edition.totalPages} ({currentPage.sectionHi})
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFullViewZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
                aria-label="ज़ूम आउट"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="font-mono text-xs font-bold">{Math.round(fullViewZoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setFullViewZoom((z) => Math.min(2.4, +(z + 0.25).toFixed(2)))}
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
                aria-label="ज़ूम इन"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={activePageNum <= 1}
                onClick={() => setActivePageNum((p) => Math.max(1, p - 1))}
                className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold hover:bg-white/20 disabled:opacity-40"
              >
                ← Prev
              </button>
              <button
                type="button"
                disabled={activePageNum >= edition.pages.length}
                onClick={() => setActivePageNum((p) => Math.min(edition.pages.length, p + 1))}
                className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold hover:bg-white/20 disabled:opacity-40"
              >
                Next →
              </button>
              <button
                type="button"
                onClick={() => setFullViewOpen(false)}
                aria-label="बंद करें"
                className="rounded-lg bg-[#B83232] p-1.5 text-white hover:bg-[#992626]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-4 text-center">
            <img
              src={currentPage.imageUrl}
              alt={`${edition.displayDateHi} पृष्ठ ${currentPage.pageNumber}`}
              style={{ width: `${Math.round(fullViewZoom * 100)}%`, maxWidth: "none" }}
              className="mx-auto rounded-lg bg-white shadow-2xl"
            />
          </div>
        </div>
      )}

      {/* Saved Clips Slide-Over Drawer */}
      {savedClipsDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex h-full w-full max-w-md flex-col bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Bookmark className="h-5 w-5 text-[#016BB7]" />
                <h3 className="text-base font-extrabold text-slate-900">
                  {isEn ? "My Saved Clips" : "मेरे सेव किए गए क्लिप्स"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSavedClipsDrawerOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                aria-label={isEn ? "Close" : "बंद करें"}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
              {savedClips.length === 0 ? (
                <p className="py-12 text-center text-xs font-semibold text-slate-500">
                  {isEn
                    ? "No saved clippings yet. Open any article or clip and click 'Save Clip'."
                    : "अभी कोई क्लिप सेव नहीं है। किसी भी लेख को खोलकर 'सेव क्लिप' पर क्लिक करें।"}
                </p>
              ) : (
                savedClips.map((clip) => (
                  <div
                    key={clip.id}
                    className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#016BB7]">
                      <span>{isEn ? `Page ${clip.pageNumber}` : `पृष्ठ ${clip.pageNumber}`}</span>
                      <span className="text-slate-500">{clip.savedAt}</span>
                    </div>
                    <p className="line-clamp-2 text-xs font-extrabold text-slate-900">
                      {clip.headlineText}
                    </p>
                    {clip.croppedImageDataUrl && (
                      <img
                        src={clip.croppedImageDataUrl}
                        alt={clip.headlineText}
                        className="max-h-36 w-full rounded border border-slate-200 bg-white object-contain"
                      />
                    )}
                    <div className="flex items-center justify-between pt-1">
                      {clip.articleSlug ? (
                        <Link
                          href={`/article/${clip.articleSlug}`}
                          onClick={() => setSavedClipsDrawerOpen(false)}
                          className="text-xs font-bold text-[#016BB7] hover:underline"
                        >
                          {isEn ? "Read Full Story →" : "पूरी खबर पढ़ें →"}
                        </Link>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          {isEn ? "Broadsheet Clip" : "ब्रॉडशीट क्लिप"}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeSavedClip(clip.id)}
                        className="rounded p-1 text-rose-600 hover:bg-rose-50"
                        title={isEn ? "Remove clip" : "हटाएं"}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

function PaywallOverlay({
  pageNumber,
  onSubscribe,
  onLogin,
}: {
  pageNumber: number;
  onSubscribe: () => void;
  onLogin: () => void;
}) {
  return (
    <div className="my-6 rounded-2xl border border-amber-200 bg-white/95 p-6 text-center text-slate-900 shadow-xl backdrop-blur-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[#C81E1E]">
        <Lock className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-lg font-extrabold text-slate-950">
        पृष्ठ {pageNumber} से आगे पढ़ने के लिए डिजिटल ई-पेपर पास अनलॉक करें
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
        पृष्ठ 1 सभी पाठकों के लिए 100% मुफ्त है। पूरा 10-पृष्ठ संस्करण और मंडी टूल्स मात्र <strong>₹250/वर्ष</strong> में पाएं।
      </p>
      <ul className="mx-auto mt-4 max-w-md space-y-1.5 text-left text-xs font-medium text-slate-700">
        <li className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>पूरा 10-पृष्ठ दैनिक व्यापार हिंदी ई-पेपर + 30 दिन का आर्काइव</span>
        </li>
        <li className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>अनलिमिटेड आर्टिकल रीडर व्यू और मंडी क्लिपिंग डाउनलोड</span>
        </li>
        <li className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>रोज़ सुबह 8:00 बजे WhatsApp व्यापार व सर्राफा बुलेटिन</span>
        </li>
      </ul>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/subscribe"
          className="rounded-xl bg-[#C81E1E] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#991B1B]"
        >
          ₹250/वर्ष से अनलॉक करें (UPI / Card)
        </Link>
        <button
          type="button"
          onClick={onSubscribe}
          className="rounded-xl border border-[#016BB7] bg-sky-50 px-4 py-2.5 text-sm font-bold text-[#016BB7] hover:bg-sky-100"
        >
          मोबाइल OTP / Google से लॉगिन
        </button>
        <button
          type="button"
          onClick={onLogin}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50"
        >
          पहले से सदस्य हैं?
        </button>
      </div>
    </div>
  );
}
