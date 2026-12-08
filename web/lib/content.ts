import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import type {
  Announcement,
  ClassEvent,
  ClassOfficer,
  GalleryItem,
  NewsArticle,
  SiteProfile,
  StudentRecord,
} from "./types";

const CONTENT_ROOT = path.join(process.cwd(), "content");

function readJsonFile<T>(relativePath: string, fallback: T): T {
  const fullPath = path.join(CONTENT_ROOT, relativePath);
  if (!fs.existsSync(fullPath)) return fallback;
  const raw = fs.readFileSync(fullPath, "utf8");
  return JSON.parse(raw) as T;
}

export function sanitizeRichHtml(dirtyHtml: string): string {
  return sanitizeHtml(dirtyHtml, {
    allowedTags: [
      "h2",
      "h3",
      "h4",
      "p",
      "br",
      "ul",
      "ol",
      "li",
      "blockquote",
      "strong",
      "em",
      "a",
      "img",
      "figure",
      "figcaption",
      "code",
      "pre",
      "hr",
    ],
    allowedAttributes: {
      a: ["href", "title", "rel", "target"],
      img: ["src", "alt", "title", "width", "height", "loading"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href || "";
        const isExternal = href.startsWith("http://") || href.startsWith("https://");
        return {
          tagName,
          attribs: {
            ...attribs,
            ...(isExternal ? { rel: "noopener noreferrer", target: "_blank" } : {}),
          },
        };
      },
    },
  });
}

export function getSiteProfile(): SiteProfile {
  return readJsonFile<SiteProfile>("site/profile.json", {
    className: "Kelas IX-H",
    tagline: "Together We Learn, Together We Grow.",
    schoolName: "[Nama Sekolah Menunggu Konfirmasi]",
    academicYear: "2026/2027",
    studentCount: 32,
    introduction: "",
    vision: "",
    mission: [],
    history: [],
  });
}

export function getClassStructure(): ClassOfficer[] {
  return readJsonFile<ClassOfficer[]>("site/structure.json", []);
}

export function getStudents(): StudentRecord[] {
  return readJsonFile<StudentRecord[]>("students/students.json", []);
}

export function getEvents(): ClassEvent[] {
  const events = readJsonFile<ClassEvent[]>("events/events.json", []);
  return events.sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export function getPublishedAnnouncements(): Announcement[] {
  const items = readJsonFile<Announcement[]>("announcements/announcements.json", []);
  return items
    .filter((item) => item.status === "published")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getGalleryItems(): GalleryItem[] {
  return readJsonFile<GalleryItem[]>("gallery/gallery.json", []);
}

export function getAllNewsArticles(includeNonPublished = false): NewsArticle[] {
  const newsDir = path.join(CONTENT_ROOT, "news");
  if (!fs.existsSync(newsDir)) return [];

  const files = fs
    .readdirSync(newsDir)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

  const articles: NewsArticle[] = files.map((filename) => {
    const raw = fs.readFileSync(path.join(newsDir, filename), "utf8");
    const { data, content } = matter(raw);
    const slug = (data.slug as string) || filename.replace(/\.mdx?$/, "");
    const rendered = marked.parse(content, { async: false }) as string;
    const contentHtml = sanitizeRichHtml(rendered);

    return {
      slug,
      title: (data.title as string) || slug,
      excerpt: (data.excerpt as string) || "",
      content,
      contentHtml,
      contentType: (data.contentType as NewsArticle["contentType"]) || "berita",
      category: (data.category as string) || "Umum",
      author: (data.author as string) || "Tim Redaksi IX-H",
      publishedAt: (data.publishedAt as string) || new Date().toISOString(),
      modifiedAt: data.modifiedAt as string | undefined,
      scheduledFor: data.scheduledFor as string | undefined,
      status: (data.status as NewsArticle["status"]) || "draft",
      featuredImage: data.featuredImage as string | undefined,
      featuredImageAlt: data.featuredImageAlt as string | undefined,
      featuredImageCaption: data.featuredImageCaption as string | undefined,
      featuredImageCredit: data.featuredImageCredit as string | undefined,
      gallery: data.gallery as string[] | undefined,
      seoTitle: data.seoTitle as string | undefined,
      metaDescription: data.metaDescription as string | undefined,
      canonicalUrl: data.canonicalUrl as string | undefined,
      ogTitle: data.ogTitle as string | undefined,
      ogDescription: data.ogDescription as string | undefined,
      ogImage: data.ogImage as string | undefined,
      noindex: Boolean(data.noindex),
      isPlaceholder: Boolean(data.isPlaceholder),
    };
  });

  const filtered = includeNonPublished
    ? articles
    : articles.filter((a) => a.status === "published");

  return filtered.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getPublishedNewsBySlug(slug: string): NewsArticle | null {
  const articles = getAllNewsArticles(false);
  return articles.find((a) => a.slug === slug) ?? null;
}

export function formatIndonesianDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
