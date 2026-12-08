import { PublicShell } from "@/components/layout/PublicShell";
import { getSiteProfile } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Tentang Kelas IX-H",
  description:
    "Profil resmi, visi, misi, dan catatan perjalanan Kelas IX-H yang telah diverifikasi.",
  pathname: "/tentang-kami/",
});

export default function TentangKamiPage() {
  const profile = getSiteProfile();

  return (
    <PublicShell>
      <article className="mx-auto max-w-editorial px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="border-b-2 border-navy pb-8">
          <p className="font-meta-mono text-xs uppercase text-brand-blue">
            PROFIL &amp; SEJARAH KELAS
          </p>
          <h1 className="font-editorial-display mt-3 text-4xl font-medium text-navy sm:text-5xl">
            Tentang {profile.className}
          </h1>
          <p className="font-editorial-display mt-3 text-xl italic text-slate-muted">
            &ldquo;{profile.tagline}&rdquo;
          </p>
        </header>

        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="border border-rule bg-paper p-6">
              <h2 className="font-meta-mono text-xs uppercase text-navy">
                RINGKASAN IDENTITAS
              </h2>
              <dl className="mt-4 divide-y divide-rule text-sm">
                <div className="py-3 first:pt-0">
                  <dt className="font-meta-mono text-[11px] text-slate-muted">KELAS</dt>
                  <dd className="mt-1 font-semibold text-navy">{profile.className}</dd>
                </div>
                <div className="py-3">
                  <dt className="font-meta-mono text-[11px] text-slate-muted">SEKOLAH</dt>
                  <dd className="mt-1 text-slate-ink">{profile.schoolName}</dd>
                </div>
                <div className="py-3">
                  <dt className="font-meta-mono text-[11px] text-slate-muted">TAHUN AJARAN</dt>
                  <dd className="mt-1 text-slate-ink">{profile.academicYear}</dd>
                </div>
                <div className="py-3 last:pb-0">
                  <dt className="font-meta-mono text-[11px] text-slate-muted">JUMLAH SISWA</dt>
                  <dd className="mt-1 font-semibold text-navy">
                    {profile.studentCount} siswa terdaftar
                  </dd>
                </div>
              </dl>
            </div>
          </aside>

          <div className="space-y-12 lg:col-span-8">
            <section>
              <h2 className="font-news-headline text-2xl font-semibold text-navy">
                Pengantar Kelas
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-ink">
                {profile.introduction}
              </p>
            </section>

            <section className="border-t border-rule pt-8">
              <h2 className="font-news-headline text-2xl font-semibold text-navy">
                Visi &amp; Misi
              </h2>
              <blockquote className="mt-4 border-l-4 border-navy bg-brand-light/50 p-5">
                <p className="font-meta-mono text-[11px] uppercase text-brand-blue">
                  VISI KELAS
                </p>
                <p className="font-editorial-display mt-2 text-xl text-navy">
                  {profile.vision}
                </p>
              </blockquote>

              <div className="mt-6">
                <h3 className="font-meta-mono text-xs uppercase text-slate-muted">
                  MISI BERSAMA
                </h3>
                <ol className="mt-3 divide-y divide-rule">
                  {profile.mission.map((item, idx) => (
                    <li key={idx} className="flex gap-4 py-3 text-base text-slate-ink">
                      <span className="font-meta-mono pt-1 text-xs font-medium text-brand-blue">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            <section className="border-t border-rule pt-8">
              <h2 className="font-news-headline text-2xl font-semibold text-navy">
                Jejak Perjalanan Kelas
              </h2>
              {profile.history.length > 0 ? (
                <ol className="mt-6 space-y-6 border-l-2 border-rule pl-6">
                  {profile.history.map((entry, idx) => (
                    <li key={idx} className="relative">
                      <span
                        className="absolute -left-[31px] top-1.5 h-3 w-3 border-2 border-navy bg-white"
                        aria-hidden="true"
                      />
                      <p className="font-meta-mono text-xs text-brand-blue">
                        {entry.period}
                      </p>
                      <h3 className="mt-1 font-sans text-lg font-bold text-navy">
                        {entry.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-ink">
                        {entry.description}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 text-sm text-slate-muted">
                  Catatan sejarah kelas akan ditambahkan setelah diverifikasi oleh wali kelas.
                </p>
              )}
            </section>
          </div>
        </div>
      </article>
    </PublicShell>
  );
}
