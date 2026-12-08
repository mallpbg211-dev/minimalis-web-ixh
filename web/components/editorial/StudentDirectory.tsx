"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { StudentRecord } from "@/lib/types";

export function StudentDirectory({ students }: { students: StudentRecord[] }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "verified" | "placeholder">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        String(s.absen).includes(q) ||
        (s.role || "").toLowerCase().includes(q)
      );
    });
  }, [students, query, statusFilter]);

  const selectedStudent = students.find((s) => s.id === selectedId) ?? null;

  return (
    <div>
      <div className="flex flex-col gap-4 border-y border-rule bg-paper p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <label htmlFor="student-search" className="sr-only">
            Cari nama atau nomor absen siswa
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-muted"
            aria-hidden="true"
          />
          <input
            id="student-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nomor absen atau nama siswa..."
            className="min-h-[44px] w-full border border-rule bg-white py-2 pl-10 pr-3 text-sm text-slate-ink placeholder:text-slate-muted"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter status data siswa">
          {(
            [
              { key: "all", label: `Semua (${students.length})` },
              {
                key: "verified",
                label: `Terverifikasi (${students.filter((s) => s.status === "verified").length})`,
              },
              {
                key: "placeholder",
                label: `Menunggu Data (${students.filter((s) => s.status === "placeholder").length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              aria-pressed={statusFilter === tab.key}
              className={`min-h-[44px] border px-3 py-2 text-xs font-semibold transition-colors ${
                statusFilter === tab.key
                  ? "border-navy bg-navy text-white"
                  : "border-rule bg-white text-slate-ink hover:bg-brand-light"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 border border-rule bg-paper p-8 text-center">
          <p className="font-sans text-base font-semibold text-navy">
            Tidak ada data siswa yang cocok dengan pencarian Anda.
          </p>
          <p className="mt-1 text-sm text-slate-muted">
            Coba hapus kata kunci pencarian atau pilih filter &ldquo;Semua&rdquo;.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className={selectedStudent ? "lg:col-span-8" : "lg:col-span-12"}>
            <div className="overflow-x-auto border border-rule">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-rule bg-brand-light/70">
                  <tr>
                    <th scope="col" className="font-meta-mono px-4 py-3 text-xs text-navy">
                      NO
                    </th>
                    <th scope="col" className="font-meta-mono px-4 py-3 text-xs text-navy">
                      NAMA LENGKAP
                    </th>
                    <th scope="col" className="font-meta-mono hidden px-4 py-3 text-xs text-navy sm:table-cell">
                      PERAN
                    </th>
                    <th scope="col" className="font-meta-mono px-4 py-3 text-xs text-navy">
                      DETAIL
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule bg-white">
                  {filtered.map((student) => {
                    const isSelected = selectedId === student.id;
                    return (
                      <tr
                        key={student.id}
                        className={isSelected ? "bg-brand-light/50" : "hover:bg-paper"}
                      >
                        <td className="font-meta-mono px-4 py-3 font-medium text-navy">
                          {String(student.absen).padStart(2, "0")}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {student.photoUrl && student.consentVerified ? (
                              <img
                                src={student.photoUrl}
                                alt={student.photoAlt || student.name}
                                width={36}
                                height={36}
                                className="h-9 w-9 border border-rule object-cover"
                              />
                            ) : (
                              <span
                                className="font-meta-mono inline-flex h-9 w-9 shrink-0 items-center justify-center border border-rule bg-brand-light text-xs font-medium text-navy"
                                aria-hidden="true"
                              >
                                {student.initials}
                              </span>
                            )}
                            <span className="font-medium text-slate-ink">
                              {student.name}
                            </span>
                          </div>
                        </td>
                        <td className="hidden px-4 py-3 text-slate-muted sm:table-cell">
                          {student.role || "Anggota Kelas"}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedId(isSelected ? null : student.id)
                            }
                            aria-expanded={isSelected}
                            className="min-h-[44px] px-2 text-xs font-semibold text-brand-blue hover:text-navy hover:underline"
                          >
                            {isSelected ? "Tutup" : "Lihat"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {selectedStudent && (
            <aside
              aria-label="Detail profil siswa"
              className="border border-navy bg-paper p-6 lg:col-span-4 lg:self-start"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-meta-mono text-xs text-brand-blue">
                    ABSEN #{String(selectedStudent.absen).padStart(2, "0")}
                  </p>
                  <h2 className="mt-1 font-sans text-lg font-bold text-navy">
                    {selectedStudent.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Tutup panel detail siswa"
                  className="min-h-[44px] min-w-[44px] border border-rule bg-white px-2 text-xs font-semibold text-navy hover:bg-brand-light"
                >
                  Tutup
                </button>
              </div>
              <dl className="mt-4 space-y-3 border-t border-rule pt-4 text-sm">
                <div>
                  <dt className="font-meta-mono text-[11px] text-slate-muted">PERAN</dt>
                  <dd className="mt-0.5 text-slate-ink">
                    {selectedStudent.role || "Anggota Kelas"}
                  </dd>
                </div>
                <div>
                  <dt className="font-meta-mono text-[11px] text-slate-muted">CATATAN PUBLIK</dt>
                  <dd className="mt-0.5 leading-relaxed text-slate-ink">
                    {selectedStudent.publicNote}
                  </dd>
                </div>
                <div>
                  <dt className="font-meta-mono text-[11px] text-slate-muted">
                    STATUS PUBLIKASI
                  </dt>
                  <dd className="mt-0.5 text-xs text-slate-muted">
                    {selectedStudent.consentVerified
                      ? "Disetujui untuk publikasi"
                      : "Menunggu verifikasi & persetujuan publikasi"}
                  </dd>
                </div>
              </dl>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
