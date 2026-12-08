import type { Metadata } from "next";
import type { ClassEvent, NewsArticle } from "./types";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://ixh.example.sch.id"
).replace(/\/$/, "");

export function canonicalUrl(pathname: string): string {
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const withSlash = clean.endsWith("/") ? clean : `${clean}/`;
  return `${SITE_URL}${withSlash}`;
}

export function buildPageMetadata({
  title,
  description,
  pathname,
  ogImage,
  noindex = false,
}: {
  title: string;
  description: string;
  pathname: string;
  ogImage?: string;
  noindex?: boolean;
}): Metadata {
  const url = canonicalUrl(pathname);
  const fullTitle = title.includes("IX-H")
    ? title
    : `${title} | IX-H Official Class Website`;

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: url,
    },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: "IX-H Official Class Website",
      locale: "id_ID",
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage.startsWith("http") ? ogImage : `${SITE_URL}${ogImage}` }] } : {}),
    },
  };
}

export function buildNewsArticleJsonLd(article: NewsArticle) {
  const url = article.canonicalUrl || canonicalUrl(`/berita/${article.slug}/`);
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.seoTitle || article.title,
    description: article.metaDescription || article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.modifiedAt || article.publishedAt,
    author: {
      "@type": "Organization",
      name: article.author || "Tim Redaksi IX-H",
    },
    publisher: {
      "@type": "Organization",
      name: "IX-H Official Class Website",
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    ...(article.featuredImage
      ? {
          image: [
            article.featuredImage.startsWith("http")
              ? article.featuredImage
              : `${SITE_URL}${article.featuredImage}`,
          ],
        }
      : {}),
  };
}

export function buildEventJsonLd(event: ClassEvent) {
  const statusMap: Record<ClassEvent["status"], string> = {
    scheduled: "https://schema.org/EventScheduled",
    completed: "https://schema.org/EventScheduled",
    cancelled: "https://schema.org/EventCancelled",
    postponed: "https://schema.org/EventPostponed",
  };

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description,
    startDate: event.startTime
      ? `${event.startDate}T${event.startTime}:00+07:00`
      : event.startDate,
    ...(event.endDate
      ? {
          endDate: event.endTime
            ? `${event.endDate}T${event.endTime}:00+07:00`
            : event.endDate,
        }
      : {}),
    eventStatus: statusMap[event.status],
    location: {
      "@type": "Place",
      name: event.location,
    },
    organizer: {
      "@type": "Organization",
      name: event.organizer,
    },
  };
}
