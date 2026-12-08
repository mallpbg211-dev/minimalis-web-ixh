import { PublicShell } from "@/components/layout/PublicShell";
import { GalleryClient } from "@/components/media/GalleryClient";
import { getGalleryItems } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Galeri Aktivitas IX-H",
  description:
    "Dokumentasi foto kegiatan akademik, acara kelas, dan kebersamaan Kelas IX-H.",
  pathname: "/galeri/",
});

export default function GaleriPage() {
  const items = getGalleryItems();

  return (
    <PublicShell>
      <section className="mx-auto max-w-editorial px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="max-w-2xl pb-8">
          <p className="font-meta-mono text-xs uppercase text-brand-blue">
            DOKUMENTASI VISUAL
          </p>
          <h1 className="font-editorial-display mt-3 text-4xl font-medium text-navy sm:text-5xl">
            Galeri Kelas IX-H
          </h1>
          <p className="mt-3 text-base text-slate-ink">
            Kumpulan foto kegiatan yang telah memperoleh persetujuan publikasi
            beserta keterangan tanggal dan sumber dokumentasi.
          </p>
        </header>

        <GalleryClient items={items} />
      </section>
    </PublicShell>
  );
}
