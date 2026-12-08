import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-navy bg-paper text-slate-ink">
      <div className="mx-auto max-w-editorial px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark className="h-9 w-9 shrink-0" />
              <div>
                <p className="font-sans text-base font-bold text-navy">
                  IX-H Official Class Website
                </p>
                <p className="font-editorial-display text-sm italic text-slate-muted">
                  Together We Learn, Together We Grow.
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-muted">
              Publikasi resmi Kelas IX-H untuk dokumentasi kegiatan belajar, arsip
              berita, agenda sekolah, struktur kepengurusan, dan direktori 32
              siswa yang terverifikasi.
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-meta-mono text-xs font-medium uppercase text-navy">
              Halaman Publik
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <li>
                <Link href="/tentang-kami/" className="inline-block py-1 hover:text-brand-blue hover:underline">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link href="/anggota/" className="inline-block py-1 hover:text-brand-blue hover:underline">
                  Anggota (32)
                </Link>
              </li>
              <li>
                <Link href="/struktur/" className="inline-block py-1 hover:text-brand-blue hover:underline">
                  Struktur Kelas
                </Link>
              </li>
              <li>
                <Link href="/galeri/" className="inline-block py-1 hover:text-brand-blue hover:underline">
                  Galeri
                </Link>
              </li>
              <li>
                <Link href="/berita/" className="inline-block py-1 hover:text-brand-blue hover:underline">
                  Berita &amp; Acara
                </Link>
              </li>
              <li>
                <Link href="/agenda/" className="inline-block py-1 hover:text-brand-blue hover:underline">
                  Agenda
                </Link>
              </li>
              <li>
                <Link href="/buku-tamu/" className="inline-block py-1 hover:text-brand-blue hover:underline">
                  Buku Tamu
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-meta-mono text-xs font-medium uppercase text-navy">
              Standar Publikasi
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-muted">
              Seluruh informasi siswa, foto dokumentasi, dan kiriman buku tamu
              melalui pemeriksaan administrator sebelum ditampilkan secara publik.
            </p>
            <p className="font-meta-mono mt-4 text-xs text-slate-muted">
              EDISI STATIS / ARSIP IX-H
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-rule pt-6 text-xs text-slate-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Kelas IX-H. Seluruh konten resmi dikelola oleh tim redaksi kelas.</p>
          <p className="font-meta-mono">
            <Link href="/sitemap.xml" className="hover:text-navy hover:underline">
              sitemap.xml
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
