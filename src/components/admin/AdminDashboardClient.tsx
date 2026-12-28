"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  X,
} from "lucide-react";
import { VYAPAR_CATEGORIES } from "@/lib/data/categories";

interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

interface AdminStats {
  hiArticles: number;
  guArticles: number;
  editions: number;
  activeSubscriptions: number;
}

interface AdminArticleRow {
  id: string;
  publicationId: string;
  categoryId: string;
  status: string;
  isBreaking: boolean;
  isLeadStory: boolean;
  featuredImageUrl?: string | null;
  tags?: string[];
  publishedAt: string;
  category?: { id: string; slug: string; nameHi: string; nameGu: string; nameEn: string };
  translations: Array<{
    language: string;
    slug: string;
    headline: string;
    summary: string;
    paragraphs: string[];
  }>;
}

interface AdminEditionRow {
  id: string;
  editionDate: string;
  displayDateHi: string;
  cityHi: string;
  totalPages: number;
  pdfFilename: string;
}

interface AdminMandiRow {
  id: string;
  commodityHi: string;
  marketCenter: string;
  unit: string;
  rate: string;
  change: string;
  isUp: boolean;
  displayOrder: number;
}

interface AdminSubscriberRow {
  id: string;
  email: string;
  fullName: string;
  createdAt: string;
  subscriptions: Array<{
    id: string;
    status: string;
    expiresAt: string;
    plan?: { nameHi: string; priceInr: string };
  }>;
}

const ADMIN_TOKEN_KEY = "vh_admin_token_v1";

export function AdminDashboardClient() {
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [publicationId, setPublicationId] = useState<"pub-vyapar-hi" | "pub-vyapar-gu">(
    "pub-vyapar-hi"
  );
  const [activeTab, setActiveTab] = useState<
    "overview" | "articles" | "epaper" | "mandi"
  >("overview");

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [articles, setArticles] = useState<AdminArticleRow[]>([]);
  const [editions, setEditions] = useState<AdminEditionRow[]>([]);
  const [mandiRates, setMandiRates] = useState<AdminMandiRow[]>([]);
  const [subscribers, setSubscribers] = useState<AdminSubscriberRow[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Article Create/Edit Modal
  const [articleModalOpen, setArticleModalOpen] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [artHeadline, setArtHeadline] = useState("");
  const [artSubHeadline, setArtSubHeadline] = useState("");
  const [artSlug, setArtSlug] = useState("");
  const [artCategory, setArtCategory] = useState("cat-mukhya-samachar");
  const [artSubcategory, setArtSubcategory] = useState("");
  const [artBody, setArtBody] = useState("");
  const [artImageUrl, setArtImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [artBreaking, setArtBreaking] = useState(false);
  const [artLead, setArtLead] = useState(false);
  const [artPublishMode, setArtPublishMode] = useState<"now" | "schedule">("now");
  const [artScheduledAt, setArtScheduledAt] = useState("");
  const [savingArticle, setSavingArticle] = useState(false);

  // e-Paper Upload State
  const formatEditionDate = (iso: string, pubId: string) => {
    try {
      const [y, m, d] = iso.split("-").map(Number);
      if (!y || !m || !d) return iso;
      return new Intl.DateTimeFormat(pubId === "pub-vyapar-gu" ? "gu-IN" : "hi-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(Date.UTC(y, m - 1, d)));
    } catch {
      return iso;
    }
  };
  const todayIso = new Date().toISOString().slice(0, 10);
  const [epDate, setEpDate] = useState(todayIso);
  const [epDisplayDate, setEpDisplayDate] = useState(() =>
    formatEditionDate(todayIso, "pub-vyapar-hi")
  );
  const [epCity, setEpCity] = useState("Mumbai Edition");
  const [epVolume, setEpVolume] = useState("Vol : 40, Issue : 37");
  const [epFile, setEpFile] = useState<File | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ADMIN_TOKEN_KEY);
      if (saved) setToken(saved);
    } catch {
      // Ignore
    }
  }, []);

  const loadDashboardData = useCallback(
    async (authToken: string, pubId: string) => {
      setLoadingData(true);
      const headers = { Authorization: `Bearer ${authToken}` };
      try {
        const [statsRes, artRes, edRes, mandiRes, subRes] = await Promise.all([
          fetch("/api/v1/admin/stats", { headers }),
          fetch(`/api/v1/admin/articles?publication=${pubId}`, { headers }),
          fetch(`/api/v1/admin/epaper/editions?publication=${pubId}`, { headers }),
          fetch(`/api/v1/mandi-rates?publication=${pubId}`),
          fetch("/api/v1/admin/subscribers", { headers }),
        ]);

        if (statsRes.status === 401 || artRes.status === 401) {
          setToken(null);
          localStorage.removeItem(ADMIN_TOKEN_KEY);
          showToast("Your admin session expired. Please sign in again.");
          setLoadingData(false);
          return;
        }

        if (statsRes.ok) {
          const s = await statsRes.json();
          setStats(s.stats);
        }
        if (artRes.ok) {
          const a = await artRes.json();
          setArticles(a.data || []);
        }
        if (edRes.ok) {
          const e = await edRes.json();
          setEditions(e.editions || []);
        }
        if (mandiRes.ok) {
          const m = await mandiRes.json();
          setMandiRates(m.data || []);
        }
        if (subRes.ok) {
          const sub = await subRes.json();
          setSubscribers(sub.subscribers || []);
        }
      } catch {
        showToast("Could not load data from the backend.");
      } finally {
        setLoadingData(false);
      }
    },
    []
  );

  useEffect(() => {
    if (token) {
      void loadDashboardData(token, publicationId);
    }
  }, [token, publicationId, loadDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/v1/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        setLoginError(data.error || "Invalid email or password.");
        setLoggingIn(false);
        return;
      }
      localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setAdminUser(data.user);
      setToken(data.token);
    } catch {
      setLoginError("Cannot connect to backend server (Port 4001).");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken(null);
    setAdminUser(null);
  };

  const handleExpiredSession = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken(null);
    setAdminUser(null);
    setArticleModalOpen(false);
    showToast("Your admin session expired. Please sign in again.");
  };

  const toLocalDateTimeValue = (iso?: string) => {
    const d = iso ? new Date(iso) : new Date(Date.now() + 60 * 60 * 1000);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  };

  const openCreateModal = () => {
    setEditingArticleId(null);
    setArtHeadline("");
    setArtSubHeadline("");
    setArtSlug(`news-${Date.now()}`);
    setArtCategory("cat-mukhya-samachar");
    setArtSubcategory("");
    setArtBody("");
    setArtImageUrl("");
    setArtBreaking(false);
    setArtLead(false);
    setArtPublishMode("now");
    setArtScheduledAt(toLocalDateTimeValue());
    setArticleModalOpen(true);
  };

  const openEditModal = (art: AdminArticleRow) => {
    const tr = art.translations[0];
    setEditingArticleId(art.id);
    setArtHeadline(tr?.headline || "");
    setArtSubHeadline(tr?.summary || "");
    setArtSlug(tr?.slug || art.id);
    setArtCategory(art.categoryId);
    setArtSubcategory(Array.isArray(art.tags) && art.tags.length > 0 ? String(art.tags[0]) : "");
    setArtBody(Array.isArray(tr?.paragraphs) ? tr.paragraphs.join("\n\n") : "");
    setArtImageUrl(art.featuredImageUrl || "");
    setArtBreaking(art.isBreaking);
    setArtLead(art.isLeadStory);
    const isFutureSched =
      art.status === "SCHEDULED" && new Date(art.publishedAt).getTime() > Date.now();
    setArtPublishMode(isFutureSched ? "schedule" : "now");
    setArtScheduledAt(toLocalDateTimeValue(isFutureSched ? art.publishedAt : undefined));
    setArticleModalOpen(true);
  };

  const handleImageUpload = async (file: File | null) => {
    if (!file || !token) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/v1/admin/upload-image", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (res.status === 401) {
        handleExpiredSession();
        return;
      }
      const data = await res.json();
      if (res.ok && data.url) {
        setArtImageUrl(data.url);
        showToast("Custom image uploaded!");
      } else {
        showToast(data.error || "Image upload failed.");
      }
    } catch {
      showToast("Failed to upload image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingArticle(true);
    const lang = publicationId === "pub-vyapar-gu" ? "gu" : "hi";
    const paragraphs = artBody
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const subHeadline =
      artSubHeadline.trim() || paragraphs[0]?.slice(0, 180) || artHeadline.trim();
    const tags = artSubcategory.trim() ? [artSubcategory.trim()] : [];

    try {
      const url = editingArticleId
        ? `/api/v1/admin/articles/${editingArticleId}`
        : "/api/v1/admin/articles";
      const method = editingArticleId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          publicationId,
          categoryId: artCategory,
          language: lang,
          slug: artSlug || `news-${Date.now()}`,
          headline: artHeadline,
          summary: subHeadline,
          paragraphs: paragraphs.length > 0 ? paragraphs : [subHeadline],
          featuredImageUrl: artImageUrl.trim() || undefined,
          tags,
          isBreaking: artBreaking,
          isLeadStory: artLead,
          scheduledAt:
            artPublishMode === "schedule" && artScheduledAt
              ? new Date(artScheduledAt).toISOString()
              : "",
        }),
      });

      if (res.status === 401) {
        handleExpiredSession();
        return;
      }

      if (res.ok) {
        setArticleModalOpen(false);
        showToast(
          artPublishMode === "schedule" && artScheduledAt
            ? `Article scheduled for ${new Date(artScheduledAt).toLocaleString()}!`
            : editingArticleId
            ? "Article updated!"
            : "New article published!"
        );
        await loadDashboardData(token, publicationId);
      } else {
        const err = await res.json();
        showToast(err.error || "Failed to save article.");
      }
    } finally {
      setSavingArticle(false);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!token || !confirm("Are you sure you want to delete this article?")) return;
    const res = await fetch(`/api/v1/admin/articles/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast("Article deleted.");
      await loadDashboardData(token, publicationId);
    }
  };

  const handleUploadEpaperPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setUploadingPdf(true);
    try {
      const formData = new FormData();
      formData.append("publicationId", publicationId);
      formData.append("editionDate", epDate);
      formData.append("displayDateHi", epDisplayDate);
      formData.append("cityHi", epCity);
      formData.append("volumeLabel", epVolume);
      if (epFile) formData.append("file", epFile);

      const res = await fetch("/api/v1/admin/epaper/editions", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        showToast(
          `e-Paper published! ${data.edition?.totalPages || 1} page(s) ready.`
        );
        setEpFile(null);
        await loadDashboardData(token, publicationId);
      } else {
        showToast("Failed to upload e-Paper PDF.");
      }
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleDeleteEdition = async (id: string) => {
    if (!token || !confirm("Delete this e-Paper edition?")) return;
    const res = await fetch(`/api/v1/admin/epaper/editions/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast("e-Paper edition deleted.");
      await loadDashboardData(token, publicationId);
    }
  };

  const handleSaveMandi = async (row: AdminMandiRow) => {
    if (!token) return;
    const res = await fetch("/api/v1/admin/mandi-rates", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ...row, publicationId: "pub-vyapar-hi" }),
    });
    if (res.ok) {
      showToast(`${row.commodityHi} rate updated!`);
    }
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-[#C5DDF0]">
          <div className="bg-[#0B3558] px-6 py-5 text-white">
            <div className="flex items-center gap-2 text-xs font-bold text-sky-200 uppercase">
              <Shield className="h-4 w-4" />
              Vyapar Hub Unified Admin
            </div>
            <h1 className="mt-1 text-xl font-extrabold">
              Admin Login (Hindi & Gujarati)
            </h1>
            <p className="mt-1 text-xs text-sky-100">
              One login to manage news, e-Paper PDFs, Mandi rates, and subscribers.
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4 p-6">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1F2937]">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-lg border border-[#C5DDF0] px-3 py-2.5 text-sm focus:border-[#016BB7] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#1F2937]">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[#C5DDF0] px-3 py-2.5 text-sm focus:border-[#016BB7] focus:outline-none"
              />
            </div>
            {loginError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-[#B83232]">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-[#016BB7] px-4 py-3 text-sm font-bold text-white hover:bg-[#015a99] disabled:opacity-60"
            >
              {loggingIn ? "Signing in..." : "Sign In to Admin Panel"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {toast && (
        <div className="fixed right-4 bottom-4 z-50 rounded-xl bg-[#0B3558] px-4 py-3 text-sm font-bold text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* Admin Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0B3558] p-5 text-white shadow-sm">
        <div>
          <p className="text-xs font-bold text-sky-200 uppercase">
            Vyapar Hub Control Panel • {adminUser?.email || "Admin"}
          </p>
          <h1 className="mt-0.5 text-xl font-extrabold sm:text-2xl">
            Manage News, e-Paper PDFs & Subscribers
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Select Publication"
            value={publicationId}
            onChange={(e) => {
              const nextPub = e.target.value as "pub-vyapar-hi" | "pub-vyapar-gu";
              setPublicationId(nextPub);
              setEpDisplayDate(formatEditionDate(epDate, nextPub));
            }}
            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm font-bold text-white focus:outline-none"
          >
            <option value="pub-vyapar-hi" className="text-slate-900">
              Vyapar Hindi (Weekly)
            </option>
            <option value="pub-vyapar-gu" className="text-slate-900">
              Vyapar Gujarati (Bi-Weekly)
            </option>
          </select>

          <button
            type="button"
            onClick={() => loadDashboardData(token, publicationId)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-bold hover:bg-white/20"
          >
            <RefreshCw className={`h-4 w-4 ${loadingData ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B83232] px-3 py-2 text-xs font-bold hover:bg-[#992626]"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#C5DDF0] pb-3">
        {[
          { id: "overview", label: "Dashboard", icon: LayoutDashboard },
          { id: "articles", label: "News Articles", icon: FileText },
          { id: "epaper", label: "Upload e-Paper PDF", icon: Newspaper },
          { id: "mandi", label: "Mandi Rates & Subscribers", icon: TrendingUp },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                active
                  ? "bg-[#016BB7] text-white shadow-xs"
                  : "bg-white text-[#1F2937] ring-1 ring-[#C5DDF0] hover:bg-[#F0F6FA]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Overview */}
      {activeTab === "overview" && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Vyapar Hindi Articles" value={stats?.hiArticles ?? 0} />
            <StatCard label="Vyapar Gujarati Articles" value={stats?.guArticles ?? 0} />
            <StatCard label="Published e-Paper Editions" value={stats?.editions ?? 0} />
            <StatCard
              label="Active Paid Subscribers"
              value={stats?.activeSubscriptions ?? 0}
            />
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#C5DDF0]">
            <h2 className="text-lg font-extrabold text-[#111827]">
              Quick Start Guide
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#4B5563]">
              <li>
                Use the top-right dropdown to switch between{" "}
                <strong>Vyapar Hindi</strong> and <strong>Vyapar Gujarati</strong>.
              </li>
              <li>
                Go to <strong>News Articles</strong> to write, edit, or delete stories (you can type headlines and news in Hindi or Gujarati).
              </li>
              <li>
                Go to <strong>Upload e-Paper PDF</strong> to upload 1 PDF file—the system automatically splits every page into images for the website.
              </li>
              <li>
                Go to <strong>Mandi Rates &amp; Subscribers</strong> to update Gold, Silver, Cotton, Mustard, and Soybean prices and check active readers.
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB 2: Articles CRUD */}
      {activeTab === "articles" && (
        <div className="mt-6 rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#C5DDF0]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <h2 className="text-lg font-extrabold text-[#111827]">
              {publicationId === "pub-vyapar-hi"
                ? "Vyapar Hindi Articles"
                : "Vyapar Gujarati Articles"}{" "}
              ({articles.length})
            </h2>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B83232] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#992626]"
            >
              <Plus className="h-4 w-4" /> Add New Article
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-[#4B5563] uppercase">
                  <th className="py-3 pr-4">Headline</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Placement</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {articles.map((art) => {
                  const tr = art.translations[0];
                  return (
                    <tr key={art.id} className="hover:bg-[#FAF8F3]">
                      <td className="py-3 pr-4 font-bold text-[#1F2937]">
                        <Link
                          href={`/article/${tr?.slug || art.id}`}
                          className="hover:text-[#016BB7]"
                        >
                          {tr?.headline || "Untitled"}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold text-[#016BB7]">
                        {art.category?.nameEn || art.categoryId}
                      </td>
                      <td className="py-3 pr-4 text-xs">
                        {art.status === "SCHEDULED" &&
                          new Date(art.publishedAt).getTime() > Date.now() && (
                            <span className="mr-1 rounded bg-sky-100 px-2 py-0.5 font-bold text-[#016BB7]">
                              Scheduled •{" "}
                              {new Date(art.publishedAt).toLocaleString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          )}
                        {art.isLeadStory && (
                          <span className="mr-1 rounded bg-red-100 px-2 py-0.5 font-bold text-[#B83232]">
                            Lead Story
                          </span>
                        )}
                        {art.isBreaking && (
                          <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                            Breaking
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditModal(art)}
                          className="mr-2 inline-flex items-center gap-1 rounded-lg border border-[#C5DDF0] px-2.5 py-1 text-xs font-bold text-[#016BB7] hover:bg-[#F0F6FA]"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteArticle(art.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-bold text-[#B83232] hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: e-Paper PDF Upload */}
      {activeTab === "epaper" && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleUploadEpaperPdf}
            className="space-y-4 rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#C5DDF0] lg:col-span-5"
          >
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#111827]">
              <Upload className="h-5 w-5 text-[#B83232]" />
              Upload New e-Paper PDF
            </h2>
            <p className="text-xs text-[#4B5563]">
              Upload 1 PDF file — the server automatically converts every page into images and publishes them to /epaper.
            </p>
            <div>
              <label className="mb-1 block text-xs font-bold">Publish Date</label>
              <input
                type="date"
                value={epDate}
                onChange={(e) => {
                  const nextIso = e.target.value;
                  setEpDate(nextIso);
                  setEpDisplayDate(formatEditionDate(nextIso, publicationId));
                }}
                className="w-full rounded-lg border border-[#C5DDF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">
                Display Date Label (e.g. 15 December 2026)
              </label>
              <input
                type="text"
                value={epDisplayDate}
                onChange={(e) => setEpDisplayDate(e.target.value)}
                className="w-full rounded-lg border border-[#C5DDF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Edition City</label>
              <input
                type="text"
                value={epCity}
                onChange={(e) => setEpCity(e.target.value)}
                className="w-full rounded-lg border border-[#C5DDF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Choose PDF File</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setEpFile(e.target.files?.[0] || null)}
                className="w-full rounded-lg border border-dashed border-[#016BB7] bg-[#F0F6FA] p-3 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={uploadingPdf}
              className="w-full rounded-xl bg-[#B83232] px-4 py-3 text-sm font-bold text-white hover:bg-[#992626] disabled:opacity-60"
            >
              {uploadingPdf ? "Processing PDF Pages..." : "Publish e-Paper Edition"}
            </button>
          </form>

          <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#C5DDF0] lg:col-span-7">
            <h3 className="text-lg font-extrabold text-[#111827]">
              Published e-Paper Editions ({editions.length})
            </h3>
            <div className="mt-4 divide-y divide-slate-100">
              {editions.map((ed) => (
                <div
                  key={ed.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-bold text-[#1F2937]">
                      {ed.displayDateHi} • {ed.cityHi}
                    </p>
                    <p className="text-xs text-[#4B5563]">
                      {ed.totalPages} pages • {ed.pdfFilename}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteEdition(ed.id)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-[#B83232] hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Mandi Rates & Subscribers */}
      {activeTab === "mandi" && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#C5DDF0] lg:col-span-6">
            <h2 className="text-lg font-extrabold text-[#111827]">
              Update Live Mandi &amp; Bullion Rates
            </h2>
            <p className="mt-1 text-xs text-[#4B5563]">
              Edit the price or daily change and click Save—it updates on the homepage immediately.
            </p>
            <div className="mt-4 space-y-3">
              {mandiRates.map((m, idx) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-[#FAF8F3] p-3"
                >
                  <span className="w-28 text-sm font-bold text-[#1F2937]">
                    {m.commodityHi}
                  </span>
                  <input
                    type="text"
                    value={m.rate}
                    onChange={(e) => {
                      const next = [...mandiRates];
                      next[idx] = { ...m, rate: e.target.value };
                      setMandiRates(next);
                    }}
                    className="w-28 rounded border border-[#C5DDF0] bg-white px-2.5 py-1 text-sm font-mono font-bold"
                  />
                  <input
                    type="text"
                    value={m.change}
                    onChange={(e) => {
                      const next = [...mandiRates];
                      next[idx] = { ...m, change: e.target.value };
                      setMandiRates(next);
                    }}
                    className="w-24 rounded border border-[#C5DDF0] bg-white px-2.5 py-1 text-sm font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveMandi(mandiRates[idx])}
                    className="ml-auto rounded-lg bg-[#016BB7] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#015a99]"
                  >
                    Save
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-xs ring-1 ring-[#C5DDF0] lg:col-span-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#111827]">
              <Users className="h-5 w-5 text-[#016BB7]" />
              Registered Readers &amp; Subscribers ({subscribers.length})
            </h2>
            <div className="mt-4 divide-y divide-slate-100">
              {subscribers.map((s) => (
                <div key={s.id} className="py-3 text-sm">
                  <p className="font-bold text-[#1F2937]">
                    {s.fullName} ({s.email})
                  </p>
                  <p className="text-xs text-emerald-700">
                    {s.subscriptions[0]
                      ? `Active Plan: ${s.subscriptions[0].plan?.nameHi || "Annual"}`
                      : "Free Reader"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Article Create/Edit Modal */}
      {articleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#0B3558] px-6 py-4 text-white">
              <h3 className="text-lg font-extrabold">
                {editingArticleId ? "Edit News Article" : "Publish New Article"}
              </h3>
              <button
                type="button"
                onClick={() => setArticleModalOpen(false)}
                className="rounded p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveArticle} className="max-h-[80vh] space-y-4 overflow-y-auto p-6">
              <div>
                <label className="mb-1 block text-xs font-bold">
                  Headline (Type in Hindi or Gujarati)
                </label>
                <input
                  type="text"
                  required
                  value={artHeadline}
                  onChange={(e) => setArtHeadline(e.target.value)}
                  className="w-full rounded-lg border border-[#C5DDF0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">
                  Sub-headline (Optional)
                </label>
                <input
                  type="text"
                  value={artSubHeadline}
                  onChange={(e) => setArtSubHeadline(e.target.value)}
                  placeholder="Optional secondary headline shown below the main headline"
                  className="w-full rounded-lg border border-[#C5DDF0] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">Category</label>
                  <select
                    value={artCategory}
                    onChange={(e) => setArtCategory(e.target.value)}
                    className="w-full rounded-lg border border-[#C5DDF0] px-3 py-2 text-sm"
                  >
                    {VYAPAR_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nameEn} ({c.nameHi})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Subcategory
                  </label>
                  <input
                    type="text"
                    list="vyapar-subcategories"
                    value={artSubcategory}
                    onChange={(e) => setArtSubcategory(e.target.value)}
                    placeholder="e.g. सर्राफा, बैंकिंग, निर्यात, MSME"
                    className="w-full rounded-lg border border-[#C5DDF0] px-3 py-2 text-sm"
                  />
                  <datalist id="vyapar-subcategories">
                    <option value="MSME व नीति" />
                    <option value="बैंकिंग व RBI" />
                    <option value="शेयर बाजार" />
                    <option value="निर्यात-आयात" />
                    <option value="सर्राफा व बुलियन" />
                    <option value="कपास व यार्न" />
                    <option value="कमोडिटी मंडी" />
                    <option value="जीएसटी व टैक्स" />
                    <option value="कॉर्पोरेट नतीजे" />
                  </datalist>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">
                  Custom Article Image (Upload JPG/PNG/WebP or paste image URL)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <label className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#016BB7] bg-[#F0F6FA] px-3 py-2 text-xs font-bold text-[#016BB7] hover:bg-[#E3F0FA]">
                    {uploadingImage ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      disabled={uploadingImage}
                      onChange={(e) => void handleImageUpload(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={artImageUrl}
                    onChange={(e) => setArtImageUrl(e.target.value)}
                    placeholder="Or paste custom image URL (optional)"
                    className="w-full rounded-lg border border-[#C5DDF0] px-3 py-2 text-sm"
                  />
                  {artImageUrl && (
                    <img
                      src={artImageUrl}
                      alt="Article preview"
                      className="h-12 w-20 shrink-0 rounded-lg border border-[#C5DDF0] object-cover"
                    />
                  )}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Full Article Body</label>
                <textarea
                  required
                  rows={5}
                  value={artBody}
                  onChange={(e) => setArtBody(e.target.value)}
                  className="w-full rounded-lg border border-[#C5DDF0] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-6 text-sm font-semibold">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={artLead}
                    onChange={(e) => setArtLead(e.target.checked)}
                  />
                  Show as Hero Lead Story
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={artBreaking}
                    onChange={(e) => setArtBreaking(e.target.checked)}
                  />
                  Show in Breaking News Ticker
                </label>
              </div>
              <div className="rounded-xl border border-[#C5DDF0] bg-[#F8FBFE] p-3">
                <p className="mb-2 text-xs font-bold text-[#0B3558]">Publish Schedule</p>
                <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#1F2937]">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name="publishMode"
                      checked={artPublishMode === "now"}
                      onChange={() => setArtPublishMode("now")}
                    />
                    Publish Immediately
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name="publishMode"
                      checked={artPublishMode === "schedule"}
                      onChange={() => setArtPublishMode("schedule")}
                    />
                    Schedule for Specific Date &amp; Time
                  </label>
                </div>
                {artPublishMode === "schedule" && (
                  <div className="mt-2.5">
                    <input
                      type="datetime-local"
                      required
                      value={artScheduledAt}
                      onChange={(e) => setArtScheduledAt(e.target.value)}
                      className="w-full rounded-lg border border-[#C5DDF0] bg-white px-3 py-2 text-sm text-[#1F2937]"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={savingArticle}
                className="w-full rounded-xl bg-[#016BB7] px-4 py-3 text-sm font-bold text-white hover:bg-[#015a99]"
              >
                {savingArticle
                  ? "Saving..."
                  : artPublishMode === "schedule"
                  ? "Schedule Article"
                  : "Publish / Save Article"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-xs ring-1 ring-[#C5DDF0]">
      <p className="text-xs font-bold text-[#4B5563] uppercase">{label}</p>
      <p className="mt-2 text-3xl font-extrabold text-[#0B3558]">{value}</p>
    </div>
  );
}
