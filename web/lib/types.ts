export type ContentStatus =
  | "draft"
  | "review"
  | "scheduled"
  | "published"
  | "archived";

export type ContentType = "berita" | "laporan" | "pengumuman";

export interface NewsArticle {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  contentHtml?: string;
  contentType: ContentType;
  category: string;
  author: string;
  publishedAt: string;
  modifiedAt?: string;
  scheduledFor?: string;
  status: ContentStatus;
  featuredImage?: string;
  featuredImageAlt?: string;
  featuredImageCaption?: string;
  featuredImageCredit?: string;
  gallery?: string[];
  seoTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noindex?: boolean;
  isPlaceholder?: boolean;
}

export type EventStatus = "scheduled" | "completed" | "cancelled" | "postponed";

export interface ClassEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  startDate: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  location: string;
  organizer: string;
  image?: string;
  imageAlt?: string;
  status: EventStatus;
  relatedArticleSlug?: string;
  isPlaceholder?: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: string;
  publishedAt: string;
  displayUntil?: string;
  status: "draft" | "published" | "archived";
  isPlaceholder?: boolean;
}

export interface StudentRecord {
  absen: number;
  id: string;
  name: string;
  initials: string;
  role?: string;
  division?: string;
  publicNote: string;
  photoUrl?: string;
  photoAlt?: string;
  consentVerified: boolean;
  status: "verified" | "placeholder";
}

export interface ClassOfficer {
  id: string;
  role: string;
  group: "wali" | "inti" | "seksi";
  name: string;
  period: string;
  photoUrl?: string;
  status: "verified" | "placeholder";
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  date: string;
  caption: string;
  credit: string;
  imageUrl: string;
  alt: string;
  width: number;
  height: number;
  consentVerified: boolean;
  isPlaceholder?: boolean;
}

export interface GuestbookEntry {
  id: string;
  name: string;
  affiliation: string;
  message: string;
  createdAt: string;
  status: "pending" | "approved" | "rejected";
}

export interface SiteProfile {
  className: string;
  tagline: string;
  schoolName: string;
  academicYear: string;
  studentCount: number;
  introduction: string;
  vision: string;
  mission: string[];
  history: {
    period: string;
    title: string;
    description: string;
    isPlaceholder?: boolean;
  }[];
  contactEmail?: string;
  isPlaceholder?: boolean;
}

export interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  alt: string;
  caption?: string;
  credit?: string;
  uploadedAt: string;
}
