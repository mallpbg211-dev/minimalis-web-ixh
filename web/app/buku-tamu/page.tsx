import { PublicShell } from "@/components/layout/PublicShell";
import { GuestbookClient } from "@/components/forms/GuestbookClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Buku Tamu Kelas IX-H",
  description:
    "Kirim pesan, salam, atau dukungan untuk Kelas IX-H melalui sistem buku tamu termoderasi.",
  pathname: "/buku-tamu/",
});

export default function BukuTamuPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-editorial px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="max-w-2xl border-b-2 border-navy pb-8">
          <p className="font-meta-mono text-xs uppercase text-brand-blue">
            PESAN PENGUNJUNG TERMODERASI
          </p>
          <h1 className="font-editorial-display mt-3 text-4xl font-medium text-navy sm:text-5xl">
            Buku Tamu IX-H
          </h1>
          <p className="mt-3 text-base text-slate-ink">
            Sampaikan pesan untuk siswa dan wali kelas IX-H. Pesan diproses
            melalui layanan API terpisah dan hanya tampil setelah disetujui
            administrator.
          </p>
        </header>

        <div className="mt-10">
          <GuestbookClient />
        </div>
      </section>
    </PublicShell>
  );
}
