"use client";

import { useEffect, useState } from "react";
import type { GuestbookEntry } from "@/lib/types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function GuestbookClient() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [message, setMessage] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    async function loadMessages() {
      setLoading(true);
      setLoadError(null);
      try {
        const res = await fetch(`${API_BASE}/api/guestbook`);
        if (!res.ok) {
          throw new Error("Layanan buku tamu sedang tidak tersedia.");
        }
        const data = (await res.json()) as { entries: GuestbookEntry[] };
        if (active) {
          setEntries(data.entries || []);
        }
      } catch {
        if (active) {
          setLoadError(
            "Daftar pesan belum dapat dimuat karena layanan API buku tamu belum terhubung."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMessages();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitStatus(null);

    if (name.trim().length < 2) {
      setSubmitStatus({
        type: "error",
        text: "Nama pengirim minimal 2 karakter.",
      });
      return;
    }
    if (message.trim().length < 10) {
      setSubmitStatus({
        type: "error",
        text: "Pesan minimal 10 karakter agar informatif.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/guestbook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          affiliation: affiliation.trim(),
          message: message.trim(),
          website: websiteHoneypot,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengirim pesan.");
      }

      setName("");
      setAffiliation("");
      setMessage("");
      setSubmitStatus({
        type: "success",
        text:
          data.message ||
          "Pesan Anda telah diterima dan menunggu moderasi administrator sebelum ditampilkan.",
      });
    } catch (err) {
      setSubmitStatus({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Terjadi kendala saat menghubungi server buku tamu.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="border border-rule bg-paper p-6"
        >
          <h2 className="font-sans text-lg font-bold text-navy">
            Tulis Pesan untuk IX-H
          </h2>
          <p className="mt-1 text-sm text-slate-muted">
            Setiap kiriman akan diperiksa terlebih dahulu oleh administrator
            untuk mencegah spam sebelum tampil di halaman publik.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="gb-name"
                className="block text-sm font-semibold text-navy"
              >
                Nama Pengirim
              </label>
              <input
                id="gb-name"
                name="name"
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama lengkap atau inisial Anda"
                className="mt-1.5 min-h-[44px] w-full border border-rule bg-white px-3 py-2 text-sm text-slate-ink"
              />
            </div>

            <div>
              <label
                htmlFor="gb-affiliation"
                className="block text-sm font-semibold text-navy"
              >
                Asal / Peran (Opsional)
              </label>
              <input
                id="gb-affiliation"
                name="affiliation"
                type="text"
                maxLength={80}
                value={affiliation}
                onChange={(e) => setAffiliation(e.target.value)}
                placeholder="Contoh: Orang Tua Siswa, Alumni, Guru"
                className="mt-1.5 min-h-[44px] w-full border border-rule bg-white px-3 py-2 text-sm text-slate-ink"
              />
            </div>

            {/* Honeypot anti-spam field */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="gb-website">Website</label>
              <input
                id="gb-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteHoneypot}
                onChange={(e) => setWebsiteHoneypot(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="gb-message"
                className="block text-sm font-semibold text-navy"
              >
                Pesan
              </label>
              <textarea
                id="gb-message"
                name="message"
                required
                rows={4}
                maxLength={600}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tulis salam, kesan, atau doa untuk kelas IX-H..."
                className="mt-1.5 w-full border border-rule bg-white px-3 py-2 text-sm text-slate-ink"
              />
            </div>

            {submitStatus && (
              <div
                role="status"
                aria-live="polite"
                className={`border p-3 text-sm ${
                  submitStatus.type === "success"
                    ? "border-navy bg-brand-light text-navy"
                    : "border-red-700 bg-red-50 text-red-900"
                }`}
              >
                {submitStatus.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] w-full bg-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue disabled:opacity-60"
            >
              {submitting ? "Mengirim pesan..." : "Kirim ke Moderasi"}
            </button>
          </div>
        </form>
      </div>

      <div className="lg:col-span-7">
        <h2 className="font-news-headline text-2xl font-semibold text-navy">
          Pesan yang Telah Disetujui
        </h2>

        {loading && (
          <div className="mt-6 border border-rule bg-paper p-6">
            <p className="font-meta-mono text-xs text-slate-muted">
              MEMUAT DAFTAR PESAN BUKU TAMU...
            </p>
          </div>
        )}

        {!loading && loadError && (
          <div className="mt-6 border border-rule bg-paper p-6">
            <p className="text-sm font-medium text-navy">{loadError}</p>
            <p className="mt-1 text-xs text-slate-muted">
              Pastikan backend API server berjalan pada {API_BASE}.
            </p>
          </div>
        )}

        {!loading && !loadError && entries.length === 0 && (
          <div className="mt-6 border border-rule bg-paper p-6">
            <p className="text-sm font-medium text-navy">
              Belum ada pesan yang disetujui untuk ditampilkan.
            </p>
            <p className="mt-1 text-xs text-slate-muted">
              Kirim pesan pertama melalui formulir di samping.
            </p>
          </div>
        )}

        {!loading && !loadError && entries.length > 0 && (
          <ul className="mt-6 divide-y divide-rule border-y border-rule">
            {entries.map((entry) => (
              <li key={entry.id} className="py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-sans text-base font-bold text-navy">
                    {entry.name}
                    {entry.affiliation && (
                      <span className="ml-2 text-sm font-normal text-slate-muted">
                        ({entry.affiliation})
                      </span>
                    )}
                  </p>
                  <time
                    dateTime={entry.createdAt}
                    className="font-meta-mono text-[11px] text-slate-muted"
                  >
                    {new Intl.DateTimeFormat("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(entry.createdAt))}
                  </time>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-ink">
                  {entry.message}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
