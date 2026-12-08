import Link from "next/link";
import { PublicShell } from "@/components/layout/PublicShell";
import { NewsListClient } from "@/components/editorial/NewsListClient";
import { getAllNewsArticles } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Berita & Laporan Kegiatan IX-H",
  description:
    "Daftar berita resmi, laporan kegiatan, dan catatan editorial Kelas IX-H.",
  pathname: "/berita/",
});

export default function BeritaPage() {
  const articles = getAllNewsArticles(false);

  return (
    <PublicShell>
      <section className="mx-auto max-w-editorial px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-meta-mono text-xs uppercase text-brand-blue">
              REDAKSI &amp; PUBLIKASI KELAS
            </p>
            <h1 className="font-news-headline mt-3 text-4xl font-semibold text-navy sm:text-5xl">
              Berita &amp; Catatan Kegiatan
            </h1>
            <p className="mt-3 text-base text-slate-ink">
              Dokumentasi tertulis kegiatan kelas, pencapaian, dan informasi resmi
              yang telah ditinjau sebelum diterbitkan.
            </p>
          </div>
          <Link
            href="/agenda/"
            className="inline-flex min-h-[44px] shrink-0 items-center border border-navy px-4 py-2 text-sm font-semibold text-navy hover:bg-brand-light"
          >
            Lihat Agenda Kegiatan
          </Link>
        </header>

        <NewsListClient articles={articles} />
      </section>
    </PublicShell>
  );
}
