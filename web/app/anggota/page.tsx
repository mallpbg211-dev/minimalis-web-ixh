import { PublicShell } from "@/components/layout/PublicShell";
import { StudentDirectory } from "@/components/editorial/StudentDirectory";
import { getStudents } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Direktori Anggota (32 Siswa)",
  description:
    "Daftar resmi 32 siswa Kelas IX-H beserta informasi publik yang telah disetujui.",
  pathname: "/anggota/",
});

export default function AnggotaPage() {
  const students = getStudents();

  return (
    <PublicShell>
      <section className="mx-auto max-w-editorial px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="max-w-2xl pb-8">
          <p className="font-meta-mono text-xs uppercase text-brand-blue">
            DIREKTORI RESMI / {students.length} SISWA
          </p>
          <h1 className="font-editorial-display mt-3 text-4xl font-medium text-navy sm:text-5xl">
            Anggota Kelas IX-H
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-ink">
            Direktori ini hanya menampilkan nama dan peran publik yang telah
            memperoleh persetujuan. Nomor telepon, alamat rumah, dan data pribadi
            lainnya tidak dipublikasikan.
          </p>
        </header>

        <StudentDirectory students={students} />
      </section>
    </PublicShell>
  );
}
