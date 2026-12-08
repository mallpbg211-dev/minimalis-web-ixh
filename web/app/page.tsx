import Link from "next/link";
import { PublicShell } from "@/components/layout/PublicShell";
import { HeroSection } from "@/components/hero/HeroSection";
import {
  formatIndonesianDate,
  getAllNewsArticles,
  getEvents,
  getGalleryItems,
  getPublishedAnnouncements,
  getSiteProfile,
} from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "IX-H Official Class Website | Together We Learn, Together We Grow.",
  description:
    "Halaman utama resmi Kelas IX-H: profil kelas, direktori 32 siswa, struktur pengurus, berita kegiatan, agenda mendatang, dan galeri dokumentasi.",
  pathname: "/",
});

export default function HomePage() {
  const profile = getSiteProfile();
  const articles = getAllNewsArticles(false).slice(0, 3);
  const announcements = getPublishedAnnouncements().slice(0, 2);
  const upcomingEvents = getEvents()
    .filter((e) => e.status === "scheduled" || e.status === "postponed")
    .slice(0, 3);
  const galleryPreview = getGalleryItems().slice(0, 3);

  const leadArticle = articles[0];
  const secondaryArticles = articles.slice(1);

  return (
    <PublicShell>
      <HeroSection
        classNameTitle={profile.className}
        tagline={profile.tagline}
        introduction={profile.introduction}
        studentCount={profile.studentCount}
        academicYear={profile.academicYear}
      />

      {/* Verified Class Facts & Active Announcements Strip */}
      <section className="border-b border-rule bg-white">
        <div className="mx-auto grid max-w-editorial gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="grid grid-cols-2 gap-6 border-b border-rule pb-6 sm:grid-cols-3 lg:col-span-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
            <div>
              <p className="font-meta-mono text-[11px] uppercase text-slate-muted">
                KAPASITAS KELAS
              </p>
              <p className="mt-1 font-sans text-2xl font-bold text-navy">
                {profile.studentCount} Siswa
              </p>
            </div>
            <div>
              <p className="font-meta-mono text-[11px] uppercase text-slate-muted">
                BERITA TERBIT
              </p>
              <p className="mt-1 font-sans text-2xl font-bold text-navy">
                {articles.length}
              </p>
            </div>
            <div>
              <p className="font-meta-mono text-[11px] uppercase text-slate-muted">
                AGENDA AKTIF
              </p>
              <p className="mt-1 font-sans text-2xl font-bold text-navy">
                {upcomingEvents.length}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="font-meta-mono text-[11px] uppercase text-brand-blue">
              PENGUMUMAN TERKINI
            </p>
            {announcements.length > 0 ? (
              <ul className="mt-2 space-y-2">
                {announcements.map((ann) => (
                  <li key={ann.id} className="text-sm leading-relaxed text-slate-ink">
                    <span className="font-semibold text-navy">{ann.title}: </span>
                    <span>{ann.body}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-muted">
                Belum ada pengumuman aktif saat ini.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Editorial News Lead + Secondary Index */}
      <section className="mx-auto max-w-editorial px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b-2 border-navy pb-3">
          <h2 className="font-news-headline text-2xl font-semibold text-navy sm:text-3xl">
            Berita &amp; Catatan Kelas
          </h2>
          <Link
            href="/berita/"
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-brand-blue hover:text-navy hover:underline"
          >
            Lihat semua berita
          </Link>
        </div>

        {leadArticle ? (
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <article className="lg:col-span-7">
              {leadArticle.featuredImage && (
                <Link href={`/berita/${leadArticle.slug}/`} className="block overflow-hidden border border-rule">
                  <img
                    src={leadArticle.featuredImage}
                    alt={leadArticle.featuredImageAlt || leadArticle.title}
                    width={1200}
                    height={800}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </Link>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="font-meta-mono bg-brand-light px-2 py-1 text-[11px] text-navy">
                  {leadArticle.category}
                </span>
                <time
                  dateTime={leadArticle.publishedAt}
                  className="font-meta-mono text-[11px] text-slate-muted"
                >
                  {formatIndonesianDate(leadArticle.publishedAt)}
                </time>
              </div>
              <h3 className="font-news-headline mt-3 text-2xl font-semibold text-navy sm:text-3xl">
                <Link href={`/berita/${leadArticle.slug}/`} className="hover:text-brand-blue">
                  {leadArticle.title}
                </Link>
              </h3>
              <p className="mt-3 text-base leading-relaxed text-slate-ink">
                {leadArticle.excerpt}
              </p>
            </article>

            <div className="flex flex-col justify-between border-t border-rule pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <div>
                <h3 className="font-meta-mono text-xs uppercase text-slate-muted">
                  AGENDA MENDATANG
                </h3>
                {upcomingEvents.length > 0 ? (
                  <ul className="mt-4 divide-y divide-rule">
                    {upcomingEvents.map((evt) => (
                      <li key={evt.id} className="py-4 first:pt-0">
                        <p className="font-meta-mono text-[11px] text-brand-blue">
                          {formatIndonesianDate(evt.startDate)}
                          {evt.startTime ? ` · ${evt.startTime} WIB` : ""}
                        </p>
                        <p className="mt-1 font-sans text-base font-semibold text-navy">
                          {evt.title}
                        </p>
                        <p className="mt-1 text-sm text-slate-muted">{evt.location}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-slate-muted">
                    Belum ada agenda terjadwal.
                  </p>
                )}
                <Link
                  href="/agenda/"
                  className="mt-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-brand-blue hover:text-navy hover:underline"
                >
                  Buka kalender agenda lengkap
                </Link>
              </div>

              {secondaryArticles.length > 0 && (
                <div className="mt-8 border-t border-rule pt-6">
                  <h3 className="font-meta-mono text-xs uppercase text-slate-muted">
                    ARTIKEL LAINNYA
                  </h3>
                  <ul className="mt-3 space-y-4">
                    {secondaryArticles.map((art) => (
                      <li key={art.slug}>
                        <Link
                          href={`/berita/${art.slug}/`}
                          className="font-news-headline text-lg font-medium text-navy hover:text-brand-blue"
                        >
                          {art.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-6 text-sm text-slate-muted">
            Belum ada berita yang diterbitkan.
          </p>
        )}
      </section>

      {/* Gallery & Navigation Highlights */}
      <section className="border-t border-rule bg-paper-warm/70">
        <div className="mx-auto max-w-editorial px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="font-meta-mono text-xs uppercase text-brand-blue">
                DOKUMENTASI VISUAL
              </p>
              <h2 className="font-editorial-display mt-1 text-3xl font-medium text-navy">
                Sorotan Galeri &amp; Arsip Kelas
              </h2>
            </div>
            <Link
              href="/galeri/"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-brand-blue hover:text-navy hover:underline"
            >
              Jelajahi galeri foto
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {galleryPreview.map((item) => (
              <figure key={item.id} className="border border-rule bg-white">
                <img
                  src={item.imageUrl}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  className="aspect-[3/2] w-full object-cover"
                />
                <figcaption className="p-4">
                  <span className="font-meta-mono text-[11px] text-brand-blue">
                    {item.category}
                  </span>
                  <p className="mt-1 font-sans text-sm font-semibold text-navy">
                    {item.title}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-10 grid gap-4 border-t border-rule pt-8 sm:grid-cols-3">
            <Link
              href="/tentang-kami/"
              className="group border border-rule bg-white p-5 transition-colors hover:border-navy"
            >
              <p className="font-meta-mono text-[11px] text-slate-muted">01 / PROFIL</p>
              <p className="mt-1 font-sans text-base font-bold text-navy group-hover:text-brand-blue">
                Tentang Kelas IX-H
              </p>
              <p className="mt-1 text-sm text-slate-muted">
                Perjalanan kelas, visi, dan misi yang disepakati bersama.
              </p>
            </Link>
            <Link
              href="/struktur/"
              className="group border border-rule bg-white p-5 transition-colors hover:border-navy"
            >
              <p className="font-meta-mono text-[11px] text-slate-muted">02 / ORGANISASI</p>
              <p className="mt-1 font-sans text-base font-bold text-navy group-hover:text-brand-blue">
                Struktur Kepengurusan
              </p>
              <p className="mt-1 text-sm text-slate-muted">
                Wali kelas, perangkat inti, dan koordinator bidang.
              </p>
            </Link>
            <Link
              href="/buku-tamu/"
              className="group border border-rule bg-white p-5 transition-colors hover:border-navy"
            >
              <p className="font-meta-mono text-[11px] text-slate-muted">03 / INTERAKSI</p>
              <p className="mt-1 font-sans text-base font-bold text-navy group-hover:text-brand-blue">
                Buku Tamu Kelas
              </p>
              <p className="mt-1 text-sm text-slate-muted">
                Kirim salam atau pesan untuk IX-H dengan moderasi redaksi.
              </p>
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
