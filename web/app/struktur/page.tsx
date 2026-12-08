import { PublicShell } from "@/components/layout/PublicShell";
import { getClassStructure } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Struktur Kelas IX-H",
  description:
    "Susunan wali kelas, pengurus inti, dan koordinator bidang Kelas IX-H.",
  pathname: "/struktur/",
});

export default function StrukturPage() {
  const officers = getClassStructure();
  const wali = officers.filter((o) => o.group === "wali");
  const inti = officers.filter((o) => o.group === "inti");
  const seksi = officers.filter((o) => o.group === "seksi");

  return (
    <PublicShell>
      <section className="mx-auto max-w-editorial px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="border-b-2 border-navy pb-8">
          <p className="font-meta-mono text-xs uppercase text-brand-blue">
            TATA KELOLA &amp; KEPENGURUSAN
          </p>
          <h1 className="font-editorial-display mt-3 text-4xl font-medium text-navy sm:text-5xl">
            Struktur Kelas IX-H
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-ink">
            Susunan pembimbing dan pengurus harian kelas yang bertugas mengoordinasikan
            kegiatan akademik, administrasi, dan dokumentasi IX-H.
          </p>
        </header>

        {/* Tier 1: Wali Kelas */}
        <div className="mt-10">
          <h2 className="font-meta-mono text-xs uppercase text-slate-muted">
            PEMBIMBING AKADEMIK
          </h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            {wali.map((person) => (
              <div
                key={person.id}
                className="border-l-4 border-navy bg-paper p-6"
              >
                <p className="font-meta-mono text-xs text-brand-blue">
                  {person.role}
                </p>
                <p className="font-editorial-display mt-2 text-2xl font-medium text-navy">
                  {person.name}
                </p>
                <p className="font-meta-mono mt-2 text-[11px] text-slate-muted">
                  PERIODE {person.period}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Tier 2: Pengurus Inti */}
        <div className="mt-12 border-t border-rule pt-10">
          <h2 className="font-meta-mono text-xs uppercase text-slate-muted">
            PENGURUS INTI HARIAN
          </h2>
          <div className="mt-4 grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
            {inti.map((person) => (
              <div key={person.id} className="bg-white p-6">
                <p className="font-meta-mono text-xs text-brand-blue">
                  {person.role}
                </p>
                <p className="mt-2 font-sans text-lg font-bold text-navy">
                  {person.name}
                </p>
                <p className="font-meta-mono mt-2 text-[11px] text-slate-muted">
                  {person.status === "verified" ? "TERVERIFIKASI" : "MENUNGGU DATA RESMI"}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Tier 3: Koordinator Bidang */}
        <div className="mt-12 border-t border-rule pt-10">
          <h2 className="font-meta-mono text-xs uppercase text-slate-muted">
            KOORDINATOR BIDANG
          </h2>
          <ul className="mt-4 divide-y divide-rule border-y border-rule">
            {seksi.map((person) => (
              <li
                key={person.id}
                className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-sans text-base font-semibold text-navy">
                    {person.role}
                  </p>
                  <p className="text-sm text-slate-ink">{person.name}</p>
                </div>
                <span className="font-meta-mono text-xs text-slate-muted">
                  {person.period}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PublicShell>
  );
}
