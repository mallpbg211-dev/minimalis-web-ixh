"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { NewsArticle } from "@/lib/types";

export function NewsListClient({ articles }: { articles: NewsArticle[] }) {
  const categories = useMemo(() => {
    const set = new Set(articles.map((a) => a.category));
    return ["Semua", ...Array.from(set)];
  }, [articles]);

  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (category !== "Semua" && a.category !== category) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [articles, category, query]);

  return (
    <div>
      <div className="flex flex-col gap-4 border-y border-rule bg-paper p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`min-h-[44px] border px-3 py-2 text-xs font-semibold transition-colors ${
                category === cat
                  ? "border-navy bg-navy text-white"
                  : "border-rule bg-white text-slate-ink hover:bg-brand-light"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <label htmlFor="news-search" className="sr-only">
            Cari berita kelas
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted"
            aria-hidden="true"
          />
          <input
            id="news-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul atau topik..."
            className="min-h-[44px] w-full border border-rule bg-white py-2 pl-10 pr-3 text-sm text-slate-ink placeholder:text-slate-muted"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 border border-rule bg-paper p-8 text-center">
          <p className="font-sans text-base font-semibold text-navy">
            Belum ada artikel yang sesuai dengan filter Anda.
          </p>
        </div>
      ) : (
        <div className="mt-10 divide-y divide-rule border-b border-rule">
          {filtered.map((article) => (
            <article
              key={article.slug}
              className="grid gap-6 py-8 first:pt-0 md:grid-cols-12 md:items-start"
            >
              <div className="md:col-span-3">
                <time
                  dateTime={article.publishedAt}
                  className="font-meta-mono block text-xs text-slate-muted"
                >
                  {new Intl.DateTimeFormat("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }).format(new Date(article.publishedAt))}
                </time>
                <span className="font-meta-mono mt-2 inline-block bg-brand-light px-2 py-1 text-[11px] text-navy">
                  {article.category}
                </span>
                <p className="mt-2 text-xs text-slate-muted">Oleh {article.author}</p>
              </div>

              <div className={article.featuredImage ? "md:col-span-6" : "md:col-span-9"}>
                <h2 className="font-news-headline text-2xl font-semibold text-navy sm:text-3xl">
                  <Link href={`/berita/${article.slug}/`} className="hover:text-brand-blue">
                    {article.title}
                  </Link>
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-ink">
                  {article.excerpt}
                </p>
                <Link
                  href={`/berita/${article.slug}/`}
                  className="mt-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-brand-blue hover:text-navy hover:underline"
                >
                  Baca selengkapnya
                </Link>
              </div>

              {article.featuredImage && (
                <div className="md:col-span-3">
                  <Link href={`/berita/${article.slug}/`} className="block border border-rule">
                    <img
                      src={article.featuredImage}
                      alt={article.featuredImageAlt || article.title}
                      width={1200}
                      height={800}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover"
                    />
                  </Link>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
