"use client";

import { useCallback, useEffect, useState } from "react";
import { marked } from "marked";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type TabKey =
  | "overview"
  | "news"
  | "events"
  | "announcements"
  | "media"
  | "guestbook"
  | "gsc";

interface OverviewData {
  counts: {
    publishedNews: number;
    draftNews: number;
    scheduledNews: number;
    archivedNews: number;
    upcomingEvents: number;
    publishedAnnouncements: number;
    pendingGuestbook: number;
  };
  recentCommits: { hash: string; author: string; date: string; message: string }[];
  buildState: { status: string; lastBuildAt: string | null; output: string };
}

interface AdminArticle {
  slug: string;
  title: string;
  excerpt: string;
  contentType: "berita" | "laporan" | "pengumuman";
  category: string;
  author: string;
  publishedAt: string;
  scheduledFor?: string;
  status: "draft" | "review" | "scheduled" | "published" | "archived";
  featuredImage?: string;
  featuredImageAlt?: string;
  featuredImageCaption?: string;
  featuredImageCredit?: string;
  seoTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noindex?: boolean;
  body: string;
}

interface AdminEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  startDate: string;
  startTime?: string;
  endTime?: string;
  location: string;
  organizer: string;
  status: "scheduled" | "completed" | "cancelled" | "postponed";
  relatedArticleSlug?: string;
}

interface AdminAnnouncement {
  id: string;
  title: string;
  body: string;
  category: string;
  publishedAt: string;
  status: "draft" | "published" | "archived";
}

interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  thumbnailUrl?: string;
  alt: string;
  caption?: string;
  credit?: string;
  width?: number;
  height?: number;
  sizeBytes: number;
}

interface GuestbookItem {
  id: string;
  name: string;
  affiliation: string;
  message: string;
  createdAt: string;
  status: "pending" | "approved" | "rejected";
}

interface GscStatus {
  configured: boolean;
  connected: boolean;
  siteUrl: string | null;
  lastSyncedAt: string | null;
  note: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function emptyArticle(): AdminArticle {
  return {
    slug: "",
    title: "",
    excerpt: "",
    contentType: "berita",
    category: "Informasi Kelas",
    author: "Tim Redaksi IX-H",
    publishedAt: new Date().toISOString().slice(0, 16),
    status: "draft",
    featuredImage: "",
    featuredImageAlt: "",
    featuredImageCaption: "",
    featuredImageCredit: "",
    seoTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    noindex: false,
    body: "",
  };
}

export function AdminDashboard() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [csrfToken, setCsrfToken] = useState("");
  const [githubOAuthEnabled, setGithubOAuthEnabled] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [notice, setNotice] = useState<string | null>(null);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [editingArticle, setEditingArticle] = useState<AdminArticle | null>(null);
  const [isNewArticle, setIsNewArticle] = useState(true);
  const [previewMode, setPreviewMode] = useState<"edit" | "desktop" | "mobile">("edit");
  const [previewVerified, setPreviewVerified] = useState(false);
  const [factVerified, setFactVerified] = useState(false);

  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [newEvent, setNewEvent] = useState<Omit<AdminEvent, "id">>({
    slug: "",
    title: "",
    description: "",
    startDate: new Date().toISOString().slice(0, 10),
    startTime: "08:00",
    location: "",
    organizer: "Pengurus Kelas IX-H",
    status: "scheduled",
    relatedArticleSlug: "",
  });

  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>([]);
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: "",
    body: "",
    category: "Informasi Kelas",
    status: "published" as "draft" | "published" | "archived",
  });

  const [mediaItems, setMediaItems] = useState<MediaAsset[]>([]);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadAlt, setUploadAlt] = useState("");
  const [uploadCaption, setUploadCaption] = useState("");
  const [uploadCredit, setUploadCredit] = useState("");

  const [guestbook, setGuestbook] = useState<GuestbookItem[]>([]);
  const [gscStatus, setGscStatus] = useState<GscStatus | null>(null);

  const apiFetch = useCallback(
    async (path: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (csrfToken && init.method && init.method !== "GET") {
        headers.set("X-CSRF-Token", csrfToken);
      }
      return fetch(`${API_BASE}${path}`, {
        ...init,
        headers,
        credentials: "include",
      });
    },
    [csrfToken]
  );

  const loadAllAdminData = useCallback(async () => {
    const [ovRes, newsRes, evtRes, annRes, medRes, gbRes, gscRes] =
      await Promise.all([
        apiFetch("/api/admin/overview"),
        apiFetch("/api/admin/news"),
        apiFetch("/api/admin/events"),
        apiFetch("/api/admin/announcements"),
        apiFetch("/api/admin/media"),
        apiFetch("/api/guestbook/admin"),
        apiFetch("/api/admin/gsc/status"),
      ]);

    if (ovRes.ok) setOverview((await ovRes.json()) as OverviewData);
    if (newsRes.ok) setArticles(((await newsRes.json()) as { articles: AdminArticle[] }).articles);
    if (evtRes.ok) setEvents(((await evtRes.json()) as { events: AdminEvent[] }).events);
    if (annRes.ok) setAnnouncements(((await annRes.json()) as { announcements: AdminAnnouncement[] }).announcements);
    if (medRes.ok) setMediaItems(((await medRes.json()) as { items: MediaAsset[] }).items);
    if (gbRes.ok) setGuestbook(((await gbRes.json()) as { entries: GuestbookItem[] }).entries);
    if (gscRes.ok) setGscStatus((await gscRes.json()) as GscStatus);
  }, [apiFetch]);

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch(`${API_BASE}/api/auth/session`, {
          credentials: "include",
        });
        const data = (await res.json()) as {
          authenticated: boolean;
          admin?: { email: string };
          csrfToken?: string;
          githubOAuthEnabled?: boolean;
        };
        setGithubOAuthEnabled(Boolean(data.githubOAuthEnabled));
        if (data.authenticated && data.admin) {
          setAuthenticated(true);
          setAdminEmail(data.admin.email);
          setCsrfToken(data.csrfToken || "");
        }
      } catch {
        setLoginError("Server CMS tidak terjangkau pada " + API_BASE);
      } finally {
        setAuthLoading(false);
      }
    }
    checkSession();
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadAllAdminData();
    }
  }, [authenticated, loadAllAdminData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email: loginEmail, password: loginPassword }),
    });
    const data = (await res.json()) as {
      authenticated?: boolean;
      csrfToken?: string;
      error?: string;
    };
    if (!res.ok) {
      setLoginError(data.error || "Login gagal.");
      return;
    }
    setAuthenticated(true);
    setAdminEmail(loginEmail);
    setCsrfToken(data.csrfToken || "");
  }

  async function handleLogout() {
    await apiFetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setCsrfToken("");
  }

  async function handleSaveArticle(e: React.FormEvent) {
    e.preventDefault();
    if (!editingArticle) return;
    setNotice(null);

    if (editingArticle.status === "published" && (!previewVerified || !factVerified)) {
      setNotice(
        "Centang konfirmasi pratinjau dan verifikasi fakta pada checklist sebelum menerbitkan."
      );
      return;
    }

    const endpoint = isNewArticle
      ? "/api/admin/news"
      : `/api/admin/news/${editingArticle.slug}`;
    const method = isNewArticle ? "POST" : "PUT";

    const res = await apiFetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingArticle),
    });
    const data = (await res.json()) as { error?: string; slug?: string };
    if (!res.ok) {
      setNotice(data.error || "Gagal menyimpan artikel.");
      return;
    }

    setNotice(`Artikel "${editingArticle.title}" berhasil disimpan (${editingArticle.status}).`);
    setEditingArticle(null);
    await loadAllAdminData();
  }

  async function handleDeleteArticle(slug: string) {
    if (!window.confirm(`Hapus artikel "${slug}" secara permanen?`)) return;
    const res = await apiFetch(`/api/admin/news/${slug}`, { method: "DELETE" });
    if (res.ok) {
      setNotice(`Artikel "${slug}" dihapus.`);
      await loadAllAdminData();
    }
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...newEvent,
      slug: newEvent.slug || slugify(newEvent.title),
    };
    const res = await apiFetch("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setNotice("Agenda baru ditambahkan.");
      setNewEvent({
        slug: "",
        title: "",
        description: "",
        startDate: new Date().toISOString().slice(0, 10),
        startTime: "08:00",
        location: "",
        organizer: "Pengurus Kelas IX-H",
        status: "scheduled",
        relatedArticleSlug: "",
      });
      await loadAllAdminData();
    } else {
      setNotice("Gagal menyimpan agenda. Periksa kelengkapan kolom.");
    }
  }

  async function handleCreateAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAnnouncement),
    });
    if (res.ok) {
      setNotice("Pengumuman berhasil disimpan.");
      setNewAnnouncement({
        title: "",
        body: "",
        category: "Informasi Kelas",
        status: "published",
      });
      await loadAllAdminData();
    }
  }

  async function handleUploadMedia(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadFile) return;
    const form = new FormData();
    form.append("file", uploadFile);
    form.append("alt", uploadAlt);
    form.append("caption", uploadCaption);
    form.append("credit", uploadCredit);

    const res = await apiFetch("/api/admin/media/upload", {
      method: "POST",
      body: form,
    });
    const data = (await res.json()) as { error?: string; asset?: MediaAsset };
    if (!res.ok) {
      setNotice(data.error || "Gagal mengunggah gambar.");
      return;
    }
    setNotice(`Gambar dioptimasi dan disimpan ke ${data.asset?.url}`);
    setUploadFile(null);
    setUploadAlt("");
    setUploadCaption("");
    setUploadCredit("");
    await loadAllAdminData();
  }

  async function handleModerateGuestbook(
    id: string,
    status: "approved" | "rejected"
  ) {
    const res = await apiFetch(`/api/guestbook/admin/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setNotice(`Entri buku tamu diperbarui menjadi ${status}.`);
      await loadAllAdminData();
    }
  }

  async function handleTriggerBuild() {
    setNotice("Menjalankan build statis Next.js dan generator SEO...");
    const res = await apiFetch("/api/admin/deploy", { method: "POST" });
    if (res.ok) {
      setNotice("Build statis selesai tanpa error.");
    } else {
      setNotice("Build statis gagal. Periksa log build pada panel ringkasan.");
    }
    await loadAllAdminData();
  }

  function insertMarkdownSnippet(snippet: string) {
    if (!editingArticle) return;
    setEditingArticle({
      ...editingArticle,
      body: `${editingArticle.body}\n\n${snippet}`.trim(),
    });
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper p-6">
        <p className="font-meta-mono text-xs text-navy">
          MEMERIKSA SESI ADMINISTRATOR...
        </p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
        <div className="w-full max-w-md border border-navy bg-white p-8">
          <p className="font-meta-mono text-xs uppercase text-brand-blue">
            AREA REDAKSI TERTUTUP
          </p>
          <h1 className="font-editorial-display mt-2 text-3xl font-medium text-navy">
            Admin CMS IX-H
          </h1>
          <p className="mt-2 text-sm text-slate-muted">
            Hanya satu akun administrator terdaftar yang dapat masuk. Pendaftaran
            publik tidak tersedia.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-semibold text-navy"
              >
                Email Administrator
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="mt-1 min-h-[44px] w-full border border-rule px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-navy"
              >
                Kata Sandi
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="mt-1 min-h-[44px] w-full border border-rule px-3 py-2 text-sm"
              />
            </div>

            {loginError && (
              <p role="alert" className="border border-red-700 bg-red-50 p-3 text-xs text-red-900">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="min-h-[44px] w-full bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-blue"
            >
              Masuk ke CMS
            </button>
          </form>

          {githubOAuthEnabled && (
            <div className="mt-4 border-t border-rule pt-4">
              <a
                href={`${API_BASE}/api/auth/github`}
                className="flex min-h-[44px] w-full items-center justify-center border border-navy bg-white px-4 py-2 text-sm font-semibold text-navy hover:bg-brand-light"
              >
                Masuk dengan GitHub Allowlist
              </a>
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-slate-ink">
      <header className="border-b border-navy bg-white">
        <div className="mx-auto flex max-w-editorial flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="font-meta-mono text-[11px] uppercase text-brand-blue">
              EDITORIAL CMS &amp; ADMINISTRASI IX-H
            </p>
            <h1 className="font-sans text-lg font-bold text-navy">
              Panel Pengelola Konten ({adminEmail})
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleTriggerBuild}
              className="min-h-[44px] border border-navy bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-brand-blue"
            >
              Build Situs Statis
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] border border-rule bg-white px-4 py-2 text-xs font-semibold text-navy hover:bg-brand-light"
            >
              Keluar
            </button>
          </div>
        </div>

        <nav
          aria-label="Navigasi CMS Admin"
          className="mx-auto flex max-w-editorial gap-1 overflow-x-auto border-t border-rule px-4 sm:px-6"
        >
          {(
            [
              ["overview", "Ringkasan"],
              ["news", "Berita & Artikel"],
              ["events", "Agenda"],
              ["announcements", "Pengumuman"],
              ["media", "Media Manager"],
              ["guestbook", "Moderasi Buku Tamu"],
              ["gsc", "Search Console"],
            ] as [TabKey, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              aria-current={activeTab === key ? "page" : undefined}
              className={`min-h-[44px] shrink-0 px-4 py-2.5 text-xs font-semibold ${
                activeTab === key
                  ? "border-b-2 border-navy text-navy"
                  : "text-slate-muted hover:text-navy"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-editorial px-4 py-8 sm:px-6">
        {notice && (
          <div
            role="status"
            className="mb-6 border border-navy bg-brand-light px-4 py-3 text-sm text-navy"
          >
            {notice}
          </div>
        )}

        {activeTab === "overview" && overview && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="border border-rule bg-white p-5">
                <p className="font-meta-mono text-[11px] text-slate-muted">
                  BERITA TERBIT
                </p>
                <p className="mt-1 text-2xl font-bold text-navy">
                  {overview.counts.publishedNews}
                </p>
              </div>
              <div className="border border-rule bg-white p-5">
                <p className="font-meta-mono text-[11px] text-slate-muted">
                  DRAFT &amp; TINJAUAN
                </p>
                <p className="mt-1 text-2xl font-bold text-navy">
                  {overview.counts.draftNews}
                </p>
              </div>
              <div className="border border-rule bg-white p-5">
                <p className="font-meta-mono text-[11px] text-slate-muted">
                  AGENDA MENDATANG
                </p>
                <p className="mt-1 text-2xl font-bold text-navy">
                  {overview.counts.upcomingEvents}
                </p>
              </div>
              <div className="border border-rule bg-white p-5">
                <p className="font-meta-mono text-[11px] text-slate-muted">
                  BUKU TAMU MENUNGGU
                </p>
                <p className="mt-1 text-2xl font-bold text-navy">
                  {overview.counts.pendingGuestbook}
                </p>
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              <section className="border border-rule bg-white p-6">
                <h2 className="font-sans text-base font-bold text-navy">
                  Riwayat Revisi Git Konten
                </h2>
                {overview.recentCommits.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-muted">
                    Belum ada riwayat commit pada direktori konten.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-rule text-xs">
                    {overview.recentCommits.map((c) => (
                      <li key={c.hash} className="py-2.5">
                        <span className="font-meta-mono text-brand-blue">
                          {c.hash}
                        </span>{" "}
                        <span className="font-semibold text-navy">{c.message}</span>
                        <p className="mt-0.5 text-slate-muted">
                          {c.author} · {c.date}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="border border-rule bg-white p-6">
                <h2 className="font-sans text-base font-bold text-navy">
                  Status Build &amp; Search Console
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="font-meta-mono text-[11px] text-slate-muted">
                      STATUS BUILD STATIS
                    </dt>
                    <dd className="mt-0.5 font-semibold text-navy">
                      {overview.buildState.status.toUpperCase()}
                      {overview.buildState.lastBuildAt
                        ? ` (${overview.buildState.lastBuildAt})`
                        : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-meta-mono text-[11px] text-slate-muted">
                      GOOGLE SEARCH CONSOLE
                    </dt>
                    <dd className="mt-0.5 text-slate-ink">
                      {gscStatus?.connected
                        ? `Terhubung (${gscStatus.siteUrl})`
                        : "Belum terhubung (tidak ada data simulasi)"}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>
          </div>
        )}

        {activeTab === "news" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-news-headline text-2xl font-semibold text-navy">
                Manajemen Berita &amp; Artikel
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingArticle(emptyArticle());
                  setIsNewArticle(true);
                  setPreviewMode("edit");
                  setPreviewVerified(false);
                  setFactVerified(false);
                }}
                className="min-h-[44px] bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-brand-blue"
              >
                Tulis Artikel Baru
              </button>
            </div>

            {editingArticle ? (
              <form
                onSubmit={handleSaveArticle}
                className="space-y-6 border border-navy bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
                  <h3 className="font-sans text-lg font-bold text-navy">
                    {isNewArticle ? "Artikel Baru" : `Edit: ${editingArticle.slug}`}
                  </h3>
                  <div className="flex gap-2">
                    {(["edit", "desktop", "mobile"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setPreviewMode(mode);
                          if (mode !== "edit") setPreviewVerified(true);
                        }}
                        className={`min-h-[40px] border px-3 text-xs font-semibold ${
                          previewMode === mode
                            ? "border-navy bg-navy text-white"
                            : "border-rule bg-white text-navy"
                        }`}
                      >
                        {mode === "edit"
                          ? "Mode Editor"
                          : mode === "desktop"
                          ? "Pratinjau Desktop"
                          : "Pratinjau Ponsel"}
                      </button>
                    ))}
                  </div>
                </div>

                {previewMode !== "edit" ? (
                  <div
                    className={`mx-auto border border-rule bg-paper p-6 ${
                      previewMode === "mobile" ? "max-w-sm" : "max-w-3xl"
                    }`}
                  >
                    <p className="font-meta-mono text-xs text-brand-blue">
                      {editingArticle.category} · {editingArticle.publishedAt}
                    </p>
                    <h1 className="font-news-headline mt-2 text-3xl font-semibold text-navy">
                      {editingArticle.title || "(Judul belum diisi)"}
                    </h1>
                    <p className="mt-3 text-sm text-slate-muted">
                      {editingArticle.excerpt}
                    </p>
                    <div
                      className="mt-6 space-y-4 text-base leading-relaxed text-slate-ink"
                      dangerouslySetInnerHTML={{
                        __html: marked.parse(editingArticle.body || "", {
                          async: false,
                        }) as string,
                      }}
                    />
                  </div>
                ) : (
                  <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-8">
                      <div>
                        <label className="block text-xs font-semibold text-navy">
                          Judul Artikel
                        </label>
                        <input
                          type="text"
                          required
                          value={editingArticle.title}
                          onChange={(e) => {
                            const title = e.target.value;
                            setEditingArticle({
                              ...editingArticle,
                              title,
                              slug: isNewArticle
                                ? slugify(title)
                                : editingArticle.slug,
                            });
                          }}
                          className="mt-1 min-h-[44px] w-full border border-rule px-3 py-2 text-sm"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-navy">
                            Slug URL
                          </label>
                          <input
                            type="text"
                            required
                            value={editingArticle.slug}
                            onChange={(e) =>
                              setEditingArticle({
                                ...editingArticle,
                                slug: slugify(e.target.value),
                              })
                            }
                            className="font-meta-mono mt-1 min-h-[44px] w-full border border-rule px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-navy">
                            Status Publikasi
                          </label>
                          <select
                            value={editingArticle.status}
                            onChange={(e) =>
                              setEditingArticle({
                                ...editingArticle,
                                status: e.target.value as AdminArticle["status"],
                              })
                            }
                            className="mt-1 min-h-[44px] w-full border border-rule bg-white px-3 py-2 text-sm"
                          >
                            <option value="draft">Draft</option>
                            <option value="review">Review</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="published">Published</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-navy">
                          Ringkasan / Excerpt
                        </label>
                        <textarea
                          rows={2}
                          value={editingArticle.excerpt}
                          onChange={(e) =>
                            setEditingArticle({
                              ...editingArticle,
                              excerpt: e.target.value,
                            })
                          }
                          className="mt-1 w-full border border-rule px-3 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="block text-xs font-semibold text-navy">
                            Isi Artikel (Markdown Terstruktur)
                          </label>
                          <div className="flex flex-wrap gap-1">
                            {[
                              ["H2", "## Subjudul Bagian"],
                              ["H3", "### Subbagian"],
                              ["List", "- Poin pertama\n- Poin kedua"],
                              ["Kutipan", "> Kutipan narasumber atau kelas."],
                              ["Tautan", "[Teks tautan](/berita/)"],
                              ["Gambar", "![Alt text deskriptif](/images/uploads/contoh.webp)"],
                            ].map(([label, snippet]) => (
                              <button
                                key={label}
                                type="button"
                                onClick={() => insertMarkdownSnippet(snippet)}
                                className="border border-rule bg-paper px-2 py-1 text-[11px] font-semibold text-navy hover:bg-brand-light"
                              >
                                +{label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <textarea
                          rows={12}
                          required
                          value={editingArticle.body}
                          onChange={(e) =>
                            setEditingArticle({
                              ...editingArticle,
                              body: e.target.value,
                            })
                          }
                          className="font-meta-mono mt-2 w-full border border-rule p-3 text-xs leading-relaxed"
                        />
                      </div>
                    </div>

                    <aside className="space-y-4 border-t border-rule pt-4 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                      <h4 className="font-meta-mono text-xs uppercase text-brand-blue">
                        METADATA, MEDIA &amp; SEO
                      </h4>
                      <div className="grid gap-3">
                        <input
                          type="text"
                          placeholder="Kategori (contoh: Akademik)"
                          value={editingArticle.category}
                          onChange={(e) =>
                            setEditingArticle({
                              ...editingArticle,
                              category: e.target.value,
                            })
                          }
                          className="min-h-[40px] w-full border border-rule px-3 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Penulis / Byline"
                          value={editingArticle.author}
                          onChange={(e) =>
                            setEditingArticle({
                              ...editingArticle,
                              author: e.target.value,
                            })
                          }
                          className="min-h-[40px] w-full border border-rule px-3 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="URL Gambar Utama (/images/...)"
                          value={editingArticle.featuredImage || ""}
                          onChange={(e) =>
                            setEditingArticle({
                              ...editingArticle,
                              featuredImage: e.target.value,
                            })
                          }
                          className="min-h-[40px] w-full border border-rule px-3 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Alt Text Gambar Utama"
                          value={editingArticle.featuredImageAlt || ""}
                          onChange={(e) =>
                            setEditingArticle({
                              ...editingArticle,
                              featuredImageAlt: e.target.value,
                            })
                          }
                          className="min-h-[40px] w-full border border-rule px-3 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="SEO Title"
                          value={editingArticle.seoTitle || ""}
                          onChange={(e) =>
                            setEditingArticle({
                              ...editingArticle,
                              seoTitle: e.target.value,
                            })
                          }
                          className="min-h-[40px] w-full border border-rule px-3 text-xs"
                        />
                        <textarea
                          rows={2}
                          placeholder="Meta Description"
                          value={editingArticle.metaDescription || ""}
                          onChange={(e) =>
                            setEditingArticle({
                              ...editingArticle,
                              metaDescription: e.target.value,
                            })
                          }
                          className="w-full border border-rule p-2 text-xs"
                        />
                        <label className="flex items-center gap-2 text-xs text-slate-ink">
                          <input
                            type="checkbox"
                            checked={Boolean(editingArticle.noindex)}
                            onChange={(e) =>
                              setEditingArticle({
                                ...editingArticle,
                                noindex: e.target.checked,
                              })
                            }
                          />
                          Tandai noindex (khusus halaman non-publik/khusus)
                        </label>
                      </div>

                      {/* Approximate Google Snippet Preview */}
                      <div className="border border-rule bg-paper p-3">
                        <p className="font-meta-mono text-[10px] text-slate-muted">
                          PERKIRAAN SNIPPET GOOGLE (BUKAN JAMINAN)
                        </p>
                        <p className="mt-1 text-sm font-semibold text-blue-800">
                          {editingArticle.seoTitle || editingArticle.title || "Judul Artikel IX-H"}
                        </p>
                        <p className="font-meta-mono text-[11px] text-green-800">
                          /berita/{editingArticle.slug || "slug-artikel"}/
                        </p>
                        <p className="mt-1 text-xs text-slate-muted">
                          {editingArticle.metaDescription ||
                            editingArticle.excerpt ||
                            "Ringkasan deskripsi artikel untuk pembaca."}
                        </p>
                      </div>

                      {/* Pre-Publication Checklist */}
                      <div className="border border-navy bg-brand-light/40 p-3 text-xs">
                        <p className="font-bold text-navy">
                          Checklist Pra-Publikasi
                        </p>
                        <ul className="mt-2 space-y-1 text-slate-ink">
                          <li>
                            {editingArticle.title ? "[OK]" : "[!]"} Judul terisi
                          </li>
                          <li>
                            {editingArticle.body.trim().length > 20 ? "[OK]" : "[!]"} Isi artikel terisi
                          </li>
                          <li>
                            {!editingArticle.featuredImage || editingArticle.featuredImageAlt
                              ? "[OK]"
                              : "[!]"} Alt text gambar tersedia
                          </li>
                          <li>
                            {!editingArticle.noindex ? "[OK]" : "[!]"} Status index aktif
                          </li>
                        </ul>
                        <label className="mt-3 flex items-center gap-2 font-medium text-navy">
                          <input
                            type="checkbox"
                            checked={previewVerified}
                            onChange={(e) => setPreviewVerified(e.target.checked)}
                          />
                          Konten sudah dipratinjau
                        </label>
                        <label className="mt-1.5 flex items-center gap-2 font-medium text-navy">
                          <input
                            type="checkbox"
                            checked={factVerified}
                            onChange={(e) => setFactVerified(e.target.checked)}
                          />
                          Fakta dan tanggal sudah diverifikasi
                        </label>
                      </div>
                    </aside>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 border-t border-rule pt-4">
                  <button
                    type="submit"
                    className="min-h-[44px] bg-navy px-5 py-2 text-sm font-semibold text-white hover:bg-brand-blue"
                  >
                    Simpan Artikel
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingArticle(null)}
                    className="min-h-[44px] border border-rule px-5 py-2 text-sm font-semibold text-navy hover:bg-paper"
                  >
                    Batal
                  </button>
                </div>
              </form>
            ) : (
              <div className="overflow-x-auto border border-rule bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-rule bg-brand-light/60">
                    <tr>
                      <th className="font-meta-mono px-4 py-3 text-xs text-navy">JUDUL</th>
                      <th className="font-meta-mono px-4 py-3 text-xs text-navy">STATUS</th>
                      <th className="font-meta-mono px-4 py-3 text-xs text-navy">KATEGORI</th>
                      <th className="font-meta-mono px-4 py-3 text-xs text-navy">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {articles.map((a) => (
                      <tr key={a.slug}>
                        <td className="px-4 py-3 font-medium text-navy">{a.title}</td>
                        <td className="font-meta-mono px-4 py-3 text-xs uppercase">
                          {a.status}
                        </td>
                        <td className="px-4 py-3 text-slate-muted">{a.category}</td>
                        <td className="flex gap-2 px-4 py-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingArticle(a);
                              setIsNewArticle(false);
                              setPreviewMode("edit");
                              setPreviewVerified(false);
                              setFactVerified(false);
                            }}
                            className="min-h-[36px] border border-rule px-3 text-xs font-semibold text-navy hover:bg-brand-light"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteArticle(a.slug)}
                            className="min-h-[36px] border border-red-300 px-3 text-xs font-semibold text-red-800 hover:bg-red-50"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "events" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateEvent}
              className="space-y-4 border border-rule bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-sans text-lg font-bold text-navy">
                Tambah Agenda Kegiatan
              </h2>
              <input
                type="text"
                required
                placeholder="Nama kegiatan"
                value={newEvent.title}
                onChange={(e) =>
                  setNewEvent({
                    ...newEvent,
                    title: e.target.value,
                    slug: slugify(e.target.value),
                  })
                }
                className="min-h-[44px] w-full border border-rule px-3 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Deskripsi kegiatan"
                value={newEvent.description}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, description: e.target.value })
                }
                className="w-full border border-rule p-3 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  required
                  value={newEvent.startDate}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, startDate: e.target.value })
                  }
                  className="min-h-[44px] border border-rule px-3 text-sm"
                />
                <input
                  type="time"
                  value={newEvent.startTime}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, startTime: e.target.value })
                  }
                  className="min-h-[44px] border border-rule px-3 text-sm"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Lokasi kegiatan"
                value={newEvent.location}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, location: e.target.value })
                }
                className="min-h-[44px] w-full border border-rule px-3 text-sm"
              />
              <select
                value={newEvent.status}
                onChange={(e) =>
                  setNewEvent({
                    ...newEvent,
                    status: e.target.value as AdminEvent["status"],
                  })
                }
                className="min-h-[44px] w-full border border-rule bg-white px-3 text-sm"
              >
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="postponed">Postponed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button
                type="submit"
                className="min-h-[44px] w-full bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue"
              >
                Simpan Agenda
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              <h2 className="font-sans text-lg font-bold text-navy">
                Daftar Agenda ({events.length})
              </h2>
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-start justify-between gap-4 border border-rule bg-white p-4"
                >
                  <div>
                    <p className="font-meta-mono text-xs text-brand-blue">
                      {evt.startDate} · {evt.status.toUpperCase()}
                    </p>
                    <p className="mt-1 font-bold text-navy">{evt.title}</p>
                    <p className="text-xs text-slate-muted">{evt.location}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/admin/events/${evt.id}`, {
                        method: "DELETE",
                      });
                      await loadAllAdminData();
                    }}
                    className="min-h-[36px] border border-red-300 px-3 text-xs font-semibold text-red-800"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "announcements" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateAnnouncement}
              className="space-y-4 border border-rule bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-sans text-lg font-bold text-navy">
                Buat Pengumuman Baru
              </h2>
              <input
                type="text"
                required
                placeholder="Judul pengumuman"
                value={newAnnouncement.title}
                onChange={(e) =>
                  setNewAnnouncement({
                    ...newAnnouncement,
                    title: e.target.value,
                  })
                }
                className="min-h-[44px] w-full border border-rule px-3 text-sm"
              />
              <textarea
                required
                rows={4}
                placeholder="Isi pengumuman resmi"
                value={newAnnouncement.body}
                onChange={(e) =>
                  setNewAnnouncement({
                    ...newAnnouncement,
                    body: e.target.value,
                  })
                }
                className="w-full border border-rule p-3 text-sm"
              />
              <button
                type="submit"
                className="min-h-[44px] w-full bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue"
              >
                Terbitkan Pengumuman
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              <h2 className="font-sans text-lg font-bold text-navy">
                Pengumuman Tersimpan ({announcements.length})
              </h2>
              {announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="flex items-start justify-between gap-4 border border-rule bg-white p-4"
                >
                  <div>
                    <p className="font-meta-mono text-xs text-brand-blue">
                      {ann.category} · {ann.status}
                    </p>
                    <p className="mt-1 font-bold text-navy">{ann.title}</p>
                    <p className="mt-1 text-sm text-slate-ink">{ann.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/admin/announcements/${ann.id}`, {
                        method: "DELETE",
                      });
                      await loadAllAdminData();
                    }}
                    className="min-h-[36px] border border-red-300 px-3 text-xs font-semibold text-red-800"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "media" && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleUploadMedia}
              className="space-y-4 border border-rule bg-white p-6 lg:col-span-5"
            >
              <h2 className="font-sans text-lg font-bold text-navy">
                Unggah Gambar Teroptimasi
              </h2>
              <p className="text-xs text-slate-muted">
                Hanya JPEG, PNG, atau WebP (maks. 5MB). File executable ditolak
                otomatis di server.
              </p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="block w-full text-xs"
              />
              <input
                type="text"
                required
                placeholder="Alt text deskriptif (wajib)"
                value={uploadAlt}
                onChange={(e) => setUploadAlt(e.target.value)}
                className="min-h-[44px] w-full border border-rule px-3 text-sm"
              />
              <input
                type="text"
                placeholder="Caption foto (opsional)"
                value={uploadCaption}
                onChange={(e) => setUploadCaption(e.target.value)}
                className="min-h-[44px] w-full border border-rule px-3 text-sm"
              />
              <input
                type="text"
                placeholder="Kredit fotografer (opsional)"
                value={uploadCredit}
                onChange={(e) => setUploadCredit(e.target.value)}
                className="min-h-[44px] w-full border border-rule px-3 text-sm"
              />
              <button
                type="submit"
                className="min-h-[44px] w-full bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue"
              >
                Unggah &amp; Optimasi WebP
              </button>
            </form>

            <div className="lg:col-span-7">
              <h2 className="font-sans text-lg font-bold text-navy">
                Pustaka Media ({mediaItems.length})
              </h2>
              {mediaItems.length === 0 ? (
                <p className="mt-3 text-sm text-slate-muted">
                  Belum ada gambar yang diunggah melalui Media Manager.
                </p>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {mediaItems.map((m) => (
                    <div key={m.id} className="border border-rule bg-white p-3">
                      <p className="font-meta-mono text-xs text-brand-blue">
                        {m.url}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-navy">
                        {m.alt}
                      </p>
                      <p className="font-meta-mono mt-1 text-[11px] text-slate-muted">
                        {m.width}x{m.height} · {Math.round(m.sizeBytes / 1024)} KB
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "guestbook" && (
          <div className="space-y-4">
            <h2 className="font-news-headline text-2xl font-semibold text-navy">
              Moderasi Kiriman Buku Tamu ({guestbook.length})
            </h2>
            {guestbook.length === 0 ? (
              <p className="text-sm text-slate-muted">
                Belum ada kiriman buku tamu yang masuk.
              </p>
            ) : (
              <div className="space-y-3">
                {guestbook.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 border border-rule bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-meta-mono text-xs text-brand-blue">
                        STATUS: {item.status.toUpperCase()} · {item.createdAt}
                      </p>
                      <p className="mt-1 font-bold text-navy">
                        {item.name}{" "}
                        {item.affiliation ? `(${item.affiliation})` : ""}
                      </p>
                      <p className="mt-1 text-sm text-slate-ink">{item.message}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => handleModerateGuestbook(item.id, "approved")}
                        className="min-h-[40px] bg-navy px-3 text-xs font-semibold text-white"
                      >
                        Setujui
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModerateGuestbook(item.id, "rejected")}
                        className="min-h-[40px] border border-rule px-3 text-xs font-semibold text-slate-ink"
                      >
                        Tolak
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "gsc" && (
          <div className="space-y-6 border border-rule bg-white p-6">
            <h2 className="font-news-headline text-2xl font-semibold text-navy">
              Google Search Console &amp; Pengindeksan
            </h2>
            <p className="text-sm leading-relaxed text-slate-ink">
              {gscStatus?.note || "Memeriksa status integrasi Search Console..."}
            </p>
            <div className="border-t border-rule pt-4 text-sm text-slate-ink">
              <h3 className="font-bold text-navy">
                Panduan Verifikasi &amp; URL Inspection
              </h3>
              <ol className="mt-2 list-decimal space-y-2 pl-5">
                <li>
                  Verifikasi kepemilikan domain pada Google Search Console
                  menggunakan DNS TXT record atau HTML meta tag.
                </li>
                <li>
                  Kirimkan URL sitemap resmi: <code>/sitemap.xml</code> yang hanya
                  memuat halaman publik berstatus terbit.
                </li>
                <li>
                  Gunakan fitur URL Inspection di Search Console secara manual
                  apabila menerbitkan artikel penting. Pengiriman sitemap tidak
                  menjamin pengindeksan instan atau peringkat tertentu.
                </li>
              </ol>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
