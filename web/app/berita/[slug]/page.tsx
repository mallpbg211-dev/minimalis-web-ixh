import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/layout/PublicShell";
import {
  formatIndonesianDate,
  getAllNewsArticles,
  getPublishedNewsBySlug,
} from "@/lib/content";
import { buildNewsArticleJsonLd, canonicalUrl, SITE_URL } from "@/lib/seo";

export function generateStaticParams() {
  return getAllNewsArticles(false).map((article) => ({
    slug: article.slug,
  }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const article = getPublishedNewsBySlug(params.slug);
  if (!article) return { title: "Artikel Tidak Ditemukan" };

  const title = article.seoTitle || article.title;
  const description = article.metaDescription || article.excerpt;
  const url = article.canonicalUrl || canonicalUrl(`/berita/${article.slug}/`);
  const ogImg = article.ogImage || article.featuredImage;

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: article.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: article.ogTitle || title,
      description: article.ogDescription || description,
      url,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.modifiedAt || article.publishedAt,
      ...(ogImg
        ? {
            images: [
              { url: ogImg.startsWith("http") ? ogImg : `${SITE_URL}${ogImg}` },
            ],
          }
        : {}),
    },
  };
}

export default function BeritaDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const article = getPublishedNewsBySlug(params.slug);
  if (!article) notFound();

  const related = getAllNewsArticles(false)
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);
  const jsonLd = buildNewsArticleJsonLd(article);

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="mx-auto max-w-editorial px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <nav aria-label="Breadcrumb" className="font-meta-mono mb-6 text-xs text-slate-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-navy hover:underline">
                Beranda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/berita/" className="hover:text-navy hover:underline">
                Berita
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-navy" aria-current="page">
              {article.category}
            </li>
          </ol>
        </nav>

        <header className="mx-auto max-w-3xl border-b border-rule pb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-meta-mono bg-brand-light px-2.5 py-1 text-xs text-navy">
              {article.category}
            </span>
            <time
              dateTime={article.publishedAt}
              className="font-meta-mono text-xs text-slate-muted"
            >
              Diterbitkan {formatIndonesianDate(article.publishedAt)}
            </time>
            {article.modifiedAt && article.modifiedAt !== article.publishedAt && (
              <time
                dateTime={article.modifiedAt}
                className="font-meta-mono text-xs text-slate-muted"
              >
                (Diperbarui {formatIndonesianDate(article.modifiedAt)})
              </time>
            )}
          </div>

          <h1 className="font-news-headline mt-4 text-3xl font-semibold text-navy sm:text-4xl lg:text-5xl">
            {article.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-muted">
            {article.excerpt}
          </p>
          <p className="font-meta-mono mt-4 text-xs text-slate-ink">
            PENULIS: {article.author}
          </p>
        </header>

        {article.featuredImage && (
          <figure className="mx-auto mt-8 max-w-3xl">
            <img
              src={article.featuredImage}
              alt={article.featuredImageAlt || article.title}
              width={1200}
              height={800}
              fetchPriority="high"
              className="aspect-[3/2] w-full border border-rule object-cover"
            />
            {(article.featuredImageCaption || article.featuredImageCredit) && (
              <figcaption className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-slate-muted">
                <span>{article.featuredImageCaption}</span>
                {article.featuredImageCredit && (
                  <span className="font-meta-mono">
                    Kredit: {article.featuredImageCredit}
                  </span>
                )}
              </figcaption>
            )}
          </figure>
        )}

        <div
          className="prose-editorial mx-auto mt-10 max-w-3xl space-y-5 text-base leading-relaxed text-slate-ink [&_a]:text-brand-blue [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-navy [&_blockquote]:bg-paper [&_blockquote]:px-5 [&_blockquote]:py-3 [&_blockquote]:font-editorial-display [&_blockquote]:text-lg [&_blockquote]:italic [&_h2]:font-news-headline [&_h2]:pt-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-navy [&_h3]:pt-2 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-navy [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6"
          dangerouslySetInnerHTML={{ __html: article.contentHtml || "" }}
        />

        {related.length > 0 && (
          <aside className="mx-auto mt-14 max-w-3xl border-t-2 border-navy pt-8">
            <h2 className="font-meta-mono text-xs uppercase text-slate-muted">
              ARTIKEL TERKAIT LAINNYA
            </h2>
            <ul className="mt-4 divide-y divide-rule">
              {related.map((item) => (
                <li key={item.slug} className="py-3">
                  <Link
                    href={`/berita/${item.slug}/`}
                    className="font-news-headline text-lg font-medium text-navy hover:text-brand-blue"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </article>
    </PublicShell>
  );
}
