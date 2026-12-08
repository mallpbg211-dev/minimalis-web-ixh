"use client";

import dynamic from "next/dynamic";
import Link from "next/link";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-brand-light">
      <span className="font-meta-mono text-xs text-navy">MEMUAT VISUAL IX-H</span>
    </div>
  ),
});

interface HeroSectionProps {
  classNameTitle: string;
  tagline: string;
  introduction: string;
  studentCount: number;
  academicYear: string;
}

export function HeroSection({
  classNameTitle,
  tagline,
  introduction,
  studentCount,
  academicYear,
}: HeroSectionProps) {
  return (
    <section className="border-b border-rule bg-paper">
      <div className="mx-auto grid max-w-editorial gap-8 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8">
        <div className="lg:col-span-7">
          <p className="font-meta-mono text-xs uppercase text-brand-blue">
            PORTAL RESMI KELAS / {academicYear}
          </p>
          <h1 className="font-editorial-display mt-3 text-4xl font-medium text-navy sm:text-5xl lg:text-6xl">
            {classNameTitle}
          </h1>
          <p className="font-editorial-display mt-3 text-xl italic text-slate-ink sm:text-2xl">
            &ldquo;{tagline}&rdquo;
          </p>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-ink">
            {introduction}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/anggota/"
              className="inline-flex min-h-[44px] items-center bg-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue"
            >
              Direktori {studentCount} Siswa
            </Link>
            <Link
              href="/berita/"
              className="inline-flex min-h-[44px] items-center border border-navy bg-white px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-brand-light"
            >
              Arsip Berita &amp; Agenda
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="aspect-[4/3] w-full overflow-hidden border border-rule bg-brand-light">
            <HeroCanvas />
          </div>
          <p className="font-meta-mono mt-2 text-[11px] text-slate-muted">
            FIG. 01 / IDENTITAS VISUAL IX-H (INTERAKTIF PADA PERANGKAT WEBGL)
          </p>
        </div>
      </div>
    </section>
  );
}
