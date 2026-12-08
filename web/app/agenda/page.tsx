import Link from "next/link";
import { PublicShell } from "@/components/layout/PublicShell";
import { formatIndonesianDate, getEvents } from "@/lib/content";
import { buildEventJsonLd, buildPageMetadata } from "@/lib/seo";
import type { ClassEvent } from "@/lib/types";

export const metadata = buildPageMetadata({
  title: "Agenda & Jadwal Kegiatan IX-H",
  description:
    "Jadwal kegiatan mendatang dan arsip agenda yang telah terlaksana di Kelas IX-H.",
  pathname: "/agenda/",
});

const STATUS_LABEL: Record<ClassEvent["status"], string> = {
  scheduled: "Terjadwal",
  completed: "Terlaksana",
  cancelled: "Dibatalkan",
  postponed: "Ditunda",
};

export default function AgendaPage() {
  const events = getEvents();
  const upcoming = events.filter(
    (e) => e.status === "scheduled" || e.status === "postponed"
  );
  const past = events.filter(
    (e) => e.status === "completed" || e.status === "cancelled"
  );

  return (
    <PublicShell>
      {upcoming.map((evt) => (
        <script
          key={evt.id}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildEventJsonLd(evt)),
          }}
        />
      ))}

      <section className="mx-auto max-w-editorial px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="border-b-2 border-navy pb-8">
          <p className="font-meta-mono text-xs uppercase text-brand-blue">
            KALENDER KEGIATAN KELAS
          </p>
          <h1 className="font-editorial-display mt-3 text-4xl font-medium text-navy sm:text-5xl">
            Agenda Kelas IX-H
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-ink">
            Daftar kegiatan kelas yang mencantumkan tanggal pelaksanaan, waktu,
            lokasi, dan tautan laporan berita apabila telah dipublikasikan.
          </p>
        </header>

        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-news-headline text-2xl font-semibold text-navy">
              Agenda Mendatang
            </h2>
            {upcoming.length === 0 ? (
              <div className="mt-4 border border-rule bg-paper p-6">
                <p className="text-sm text-slate-muted">
                  Belum ada agenda mendatang yang dijadwalkan.
                </p>
              </div>
            ) : (
              <ul className="mt-6 space-y-6">
                {upcoming.map((evt) => (
                  <li
                    key={evt.id}
                    className="border-l-4 border-navy bg-paper p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-meta-mono text-xs font-medium text-brand-blue">
                        TANGGAL PELAKSANAAN: {formatIndonesianDate(evt.startDate)}
                        {evt.startTime ? ` (${evt.startTime}${evt.endTime ? ` - ${evt.endTime}` : ""} WIB)` : ""}
                      </p>
                      <span className="font-meta-mono border border-navy bg-white px-2 py-0.5 text-[11px] text-navy">
                        {STATUS_LABEL[evt.status]}
                      </span>
                    </div>
                    <h3 className="mt-2 font-sans text-lg font-bold text-navy">
                      {evt.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-ink">
                      {evt.description}
                    </p>
                    <dl className="mt-4 grid gap-2 border-t border-rule pt-3 text-xs sm:grid-cols-2">
                      <div>
                        <dt className="font-meta-mono text-slate-muted">LOKASI</dt>
                        <dd className="mt-0.5 font-medium text-slate-ink">{evt.location}</dd>
                      </div>
                      <div>
                        <dt className="font-meta-mono text-slate-muted">PENYELENGGARA</dt>
                        <dd className="mt-0.5 font-medium text-slate-ink">{evt.organizer}</dd>
                      </div>
                    </dl>
                    {evt.relatedArticleSlug && (
                      <Link
                        href={`/berita/${evt.relatedArticleSlug}/`}
                        className="mt-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-brand-blue hover:text-navy hover:underline"
                      >
                        Baca artikel terkait
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside className="lg:col-span-5">
            <h2 className="font-news-headline text-2xl font-semibold text-navy">
              Arsip Agenda Terlaksana
            </h2>
            {past.length === 0 ? (
              <p className="mt-4 text-sm text-slate-muted">
                Belum ada arsip agenda yang selesai.
              </p>
            ) : (
              <ul className="mt-6 divide-y divide-rule border-y border-rule">
                {past.map((evt) => (
                  <li key={evt.id} className="py-5">
                    <div className="flex items-center justify-between gap-2">
                      <time
                        dateTime={evt.startDate}
                        className="font-meta-mono text-xs text-slate-muted"
                      >
                        {formatIndonesianDate(evt.startDate)}
                      </time>
                      <span className="font-meta-mono text-[11px] text-slate-muted">
                        {STATUS_LABEL[evt.status]}
                      </span>
                    </div>
                    <h3 className="mt-1 font-sans text-base font-bold text-navy">
                      {evt.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-ink">{evt.description}</p>
                    <p className="font-meta-mono mt-2 text-[11px] text-slate-muted">
                      {evt.location}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
