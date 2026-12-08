import fs from "fs";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import { Router } from "express";
import { z } from "zod";
import { requireAdmin, requireCsrf } from "../auth.js";
import { config } from "../config.js";
import { commitContentChange, getGitHistory } from "../gitSync.js";

const execFileAsync = promisify(execFile);
export const cmsRouter = Router();

interface BuildStatus {
  status: "idle" | "running" | "success" | "failed";
  lastBuildAt: string | null;
  output: string;
}

let buildState: BuildStatus = {
  status: "idle",
  lastBuildAt: null,
  output: "",
};

const NEWS_DIR = path.join(config.contentRoot, "news");
const EVENTS_FILE = path.join(config.contentRoot, "events", "events.json");
const ANNOUNCEMENTS_FILE = path.join(
  config.contentRoot,
  "announcements",
  "announcements.json"
);
const GUESTBOOK_FILE = path.join(
  config.contentRoot,
  "guestbook",
  "submissions.json"
);

function parseFrontmatterSimple(raw: string): {
  data: Record<string, string | boolean>;
  body: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const [, yamlBlock, body] = match;
  const data: Record<string, string | boolean> = {};
  for (const line of yamlBlock.split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (val === "true") data[key] = true;
    else if (val === "false") data[key] = false;
    else data[key] = val;
  }
  return { data, body: body.trim() };
}

function serializeFrontmatter(
  data: Record<string, string | boolean | undefined>,
  body: string
): string {
  const lines = Object.entries(data)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => {
      if (typeof v === "boolean") return `${k}: ${v}`;
      const escaped = String(v).replace(/"/g, '\\"');
      return `${k}: "${escaped}"`;
    });
  return `---\n${lines.join("\n")}\n---\n\n${body.trim()}\n`;
}

function listNewsFiles() {
  if (!fs.existsSync(NEWS_DIR)) return [];
  return fs
    .readdirSync(NEWS_DIR)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"))
    .map((filename) => {
      const raw = fs.readFileSync(path.join(NEWS_DIR, filename), "utf8");
      const { data, body } = parseFrontmatterSimple(raw);
      return {
        filename,
        slug: String(data.slug || filename.replace(/\.mdx?$/, "")),
        title: String(data.title || ""),
        excerpt: String(data.excerpt || ""),
        contentType: String(data.contentType || "berita"),
        category: String(data.category || "Umum"),
        author: String(data.author || "Tim Redaksi IX-H"),
        publishedAt: String(data.publishedAt || new Date().toISOString()),
        modifiedAt: data.modifiedAt ? String(data.modifiedAt) : "",
        scheduledFor: data.scheduledFor ? String(data.scheduledFor) : "",
        status: String(data.status || "draft"),
        featuredImage: data.featuredImage ? String(data.featuredImage) : "",
        featuredImageAlt: data.featuredImageAlt
          ? String(data.featuredImageAlt)
          : "",
        featuredImageCaption: data.featuredImageCaption
          ? String(data.featuredImageCaption)
          : "",
        featuredImageCredit: data.featuredImageCredit
          ? String(data.featuredImageCredit)
          : "",
        seoTitle: data.seoTitle ? String(data.seoTitle) : "",
        metaDescription: data.metaDescription
          ? String(data.metaDescription)
          : "",
        canonicalUrl: data.canonicalUrl ? String(data.canonicalUrl) : "",
        ogTitle: data.ogTitle ? String(data.ogTitle) : "",
        ogDescription: data.ogDescription ? String(data.ogDescription) : "",
        ogImage: data.ogImage ? String(data.ogImage) : "",
        noindex: Boolean(data.noindex),
        body,
      };
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

function readJson<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
}

function writeJson(filePath: string, data: unknown) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

const newsSchema = z.object({
  title: z.string().min(3).max(180),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."),
  excerpt: z.string().max(400).default(""),
  contentType: z.enum(["berita", "laporan", "pengumuman"]).default("berita"),
  category: z.string().min(2).max(60).default("Informasi Kelas"),
  author: z.string().min(2).max(80).default("Tim Redaksi IX-H"),
  publishedAt: z.string().min(4),
  modifiedAt: z.string().optional(),
  scheduledFor: z.string().optional(),
  status: z.enum(["draft", "review", "scheduled", "published", "archived"]),
  featuredImage: z.string().optional(),
  featuredImageAlt: z.string().optional(),
  featuredImageCaption: z.string().optional(),
  featuredImageCredit: z.string().optional(),
  seoTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  canonicalUrl: z.string().optional(),
  ogTitle: z.string().optional(),
  ogDescription: z.string().optional(),
  ogImage: z.string().optional(),
  noindex: z.boolean().optional().default(false),
  body: z.string().min(1),
});

cmsRouter.get("/overview", requireAdmin, async (_req, res) => {
  const articles = listNewsFiles();
  const events = readJson<Array<{ status: string }>>(EVENTS_FILE, []);
  const announcements = readJson<Array<{ status: string }>>(ANNOUNCEMENTS_FILE, []);
  const guestbook = readJson<Array<{ status: string }>>(GUESTBOOK_FILE, []);
  const recentCommits = await getGitHistory(8);

  res.json({
    counts: {
      publishedNews: articles.filter((a) => a.status === "published").length,
      draftNews: articles.filter((a) => a.status === "draft" || a.status === "review").length,
      scheduledNews: articles.filter((a) => a.status === "scheduled").length,
      archivedNews: articles.filter((a) => a.status === "archived").length,
      upcomingEvents: events.filter(
        (e) => e.status === "scheduled" || e.status === "postponed"
      ).length,
      publishedAnnouncements: announcements.filter((a) => a.status === "published").length,
      pendingGuestbook: guestbook.filter((g) => g.status === "pending").length,
    },
    recentCommits,
    buildState,
  });
});

cmsRouter.get("/news", requireAdmin, (_req, res) => {
  res.json({ articles: listNewsFiles() });
});

cmsRouter.post("/news", requireAdmin, requireCsrf, async (req, res) => {
  const parsed = newsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Data artikel tidak valid." });
    return;
  }

  const data = parsed.data;
  const targetFile = path.join(NEWS_DIR, `${data.slug}.md`);
  if (fs.existsSync(targetFile)) {
    res.status(409).json({ error: `Slug "${data.slug}" sudah digunakan oleh artikel lain.` });
    return;
  }

  fs.mkdirSync(NEWS_DIR, { recursive: true });
  const md = serializeFrontmatter(
    {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt,
      contentType: data.contentType,
      category: data.category,
      author: data.author,
      publishedAt: data.publishedAt,
      modifiedAt: new Date().toISOString(),
      scheduledFor: data.scheduledFor,
      status: data.status,
      featuredImage: data.featuredImage,
      featuredImageAlt: data.featuredImageAlt,
      featuredImageCaption: data.featuredImageCaption,
      featuredImageCredit: data.featuredImageCredit,
      seoTitle: data.seoTitle,
      metaDescription: data.metaDescription,
      canonicalUrl: data.canonicalUrl,
      ogTitle: data.ogTitle,
      ogDescription: data.ogDescription,
      ogImage: data.ogImage,
      noindex: data.noindex,
    },
    data.body
  );
  fs.writeFileSync(targetFile, md, "utf8");
  await commitContentChange(`Create article ${data.slug} (${data.status})`, [
    `web/content/news/${data.slug}.md`,
  ]);
  res.status(201).json({ slug: data.slug });
});

cmsRouter.put("/news/:slug", requireAdmin, requireCsrf, async (req, res) => {
  const parsed = newsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Data artikel tidak valid." });
    return;
  }

  const oldSlug = req.params.slug;
  const data = parsed.data;
  const oldFile = path.join(NEWS_DIR, `${oldSlug}.md`);
  const newFile = path.join(NEWS_DIR, `${data.slug}.md`);

  if (!fs.existsSync(oldFile)) {
    res.status(404).json({ error: "Artikel tidak ditemukan." });
    return;
  }
  if (oldSlug !== data.slug && fs.existsSync(newFile)) {
    res.status(409).json({ error: `Slug baru "${data.slug}" sudah digunakan.` });
    return;
  }

  const md = serializeFrontmatter(
    {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt,
      contentType: data.contentType,
      category: data.category,
      author: data.author,
      publishedAt: data.publishedAt,
      modifiedAt: new Date().toISOString(),
      scheduledFor: data.scheduledFor,
      status: data.status,
      featuredImage: data.featuredImage,
      featuredImageAlt: data.featuredImageAlt,
      featuredImageCaption: data.featuredImageCaption,
      featuredImageCredit: data.featuredImageCredit,
      seoTitle: data.seoTitle,
      metaDescription: data.metaDescription,
      canonicalUrl: data.canonicalUrl,
      ogTitle: data.ogTitle,
      ogDescription: data.ogDescription,
      ogImage: data.ogImage,
      noindex: data.noindex,
    },
    data.body
  );

  fs.writeFileSync(newFile, md, "utf8");
  const touched = [`web/content/news/${data.slug}.md`];
  if (oldSlug !== data.slug) {
    fs.unlinkSync(oldFile);
    touched.push(`web/content/news/${oldSlug}.md`);
  }

  await commitContentChange(`Update article ${data.slug} (${data.status})`, touched);
  res.json({ slug: data.slug });
});

cmsRouter.delete("/news/:slug", requireAdmin, requireCsrf, async (req, res) => {
  const targetFile = path.join(NEWS_DIR, `${req.params.slug}.md`);
  if (!fs.existsSync(targetFile)) {
    res.status(404).json({ error: "Artikel tidak ditemukan." });
    return;
  }
  fs.unlinkSync(targetFile);
  await commitContentChange(`Delete article ${req.params.slug}`, [
    `web/content/news/${req.params.slug}.md`,
  ]);
  res.json({ ok: true });
});

// Events CRUD
const eventSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(2).max(120),
  title: z.string().min(3).max(180),
  description: z.string().min(3).max(1000),
  startDate: z.string().min(8),
  endDate: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  location: z.string().min(2).max(160),
  organizer: z.string().min(2).max(120),
  status: z.enum(["scheduled", "completed", "cancelled", "postponed"]),
  relatedArticleSlug: z.string().optional(),
});

cmsRouter.get("/events", requireAdmin, (_req, res) => {
  res.json({ events: readJson(EVENTS_FILE, []) });
});

cmsRouter.post("/events", requireAdmin, requireCsrf, async (req, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Data agenda tidak valid." });
    return;
  }
  const events = readJson<Array<Record<string, unknown>>>(EVENTS_FILE, []);
  const item = {
    ...parsed.data,
    id: parsed.data.id || `evt-${Date.now().toString(36)}`,
  };
  events.unshift(item);
  writeJson(EVENTS_FILE, events);
  await commitContentChange(`Create event ${item.slug}`, ["web/content/events/events.json"]);
  res.status(201).json({ event: item });
});

cmsRouter.delete("/events/:id", requireAdmin, requireCsrf, async (req, res) => {
  const events = readJson<Array<{ id: string }>>(EVENTS_FILE, []);
  const next = events.filter((e) => e.id !== req.params.id);
  writeJson(EVENTS_FILE, next);
  await commitContentChange(`Delete event ${req.params.id}`, ["web/content/events/events.json"]);
  res.json({ ok: true });
});

// Announcements CRUD
const announcementSchema = z.object({
  title: z.string().min(3).max(160),
  body: z.string().min(5).max(800),
  category: z.string().min(2).max(60),
  publishedAt: z.string().optional(),
  displayUntil: z.string().optional(),
  status: z.enum(["draft", "published", "archived"]),
});

cmsRouter.get("/announcements", requireAdmin, (_req, res) => {
  res.json({ announcements: readJson(ANNOUNCEMENTS_FILE, []) });
});

cmsRouter.post("/announcements", requireAdmin, requireCsrf, async (req, res) => {
  const parsed = announcementSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Data pengumuman tidak valid." });
    return;
  }
  const list = readJson<Array<Record<string, unknown>>>(ANNOUNCEMENTS_FILE, []);
  const item = {
    id: `ann-${Date.now().toString(36)}`,
    ...parsed.data,
    publishedAt: parsed.data.publishedAt || new Date().toISOString(),
  };
  list.unshift(item);
  writeJson(ANNOUNCEMENTS_FILE, list);
  await commitContentChange(`Create announcement ${item.id}`, [
    "web/content/announcements/announcements.json",
  ]);
  res.status(201).json({ announcement: item });
});

cmsRouter.delete("/announcements/:id", requireAdmin, requireCsrf, async (req, res) => {
  const list = readJson<Array<{ id: string }>>(ANNOUNCEMENTS_FILE, []);
  const next = list.filter((a) => a.id !== req.params.id);
  writeJson(ANNOUNCEMENTS_FILE, next);
  await commitContentChange(`Delete announcement ${req.params.id}`, [
    "web/content/announcements/announcements.json",
  ]);
  res.json({ ok: true });
});

// Build & Static Export Deploy
cmsRouter.post("/deploy", requireAdmin, requireCsrf, async (_req, res) => {
  if (buildState.status === "running") {
    res.status(409).json({ error: "Proses build sedang berjalan." });
    return;
  }
  buildState = { status: "running", lastBuildAt: new Date().toISOString(), output: "" };

  try {
    const { stdout, stderr } = await execFileAsync("npm", ["run", "build"], {
      cwd: config.webRoot,
      timeout: 180000,
    });
    buildState = {
      status: "success",
      lastBuildAt: new Date().toISOString(),
      output: `${stdout}\n${stderr}`.trim().slice(-2000),
    };
    res.json({ buildState });
  } catch (err) {
    buildState = {
      status: "failed",
      lastBuildAt: new Date().toISOString(),
      output: err instanceof Error ? err.message : "Build gagal.",
    };
    res.status(500).json({ buildState });
  }
});
