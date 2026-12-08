# Arsitektur Teknis IX-H Official Class Website

## Ringkasan Arsitektur

Website Kelas IX-H menggunakan arsitektur **Static-First Public Frontend + Dedicated Node.js Editorial CMS Server** tanpa database terpisah:

1. **Public Frontend (`web/`)**:
   - Dibangun dengan Next.js 14 (App Router), TypeScript, dan Tailwind CSS.
   - Menggunakan `output: "export"` dengan `trailingSlash: true` sehingga seluruh halaman publik (`/`, `/tentang-kami/`, `/anggota/`, `/struktur/`, `/galeri/`, `/berita/`, `/berita/[slug]/`, `/agenda/`, `/buku-tamu/`) dikompilasi menjadi HTML/CSS/JS statis di `web/out/`.
   - Four-font typography (`Plus Jakarta Sans`, `EB Garamond`, `Newsreader`, `IBM Plex Mono`) dimuat via `next/font/google` dengan bobot minimal.
   - Three.js (`@react-three/fiber` dan `@react-three/drei`) diisolasi khusus pada komponen Hero Homepage melalui dynamic import (`ssr: false`), batas DPR `[1, 1.5]`, jeda otomatis saat tab tidak aktif, penghormatan `prefers-reduced-motion`, serta fallback SVG statis.

2. **Content & Revision History (`web/content/`)**:
   - Konten berita disimpan dalam Markdown + YAML frontmatter (`web/content/news/*.md`).
   - Data terstruktur (profil, 32 siswa, struktur kelas, agenda, pengumuman, galeri, buku tamu, pustaka media) disimpan dalam JSON di `web/content/`.
   - Setiap perubahan dari Admin CMS otomatis dicatat sebagai commit Git melalui `server/src/gitSync.ts`.

3. **Backend CMS, Auth, Media & Guestbook (`server/`)**:
   - Server Express + TypeScript berjalan terpisah di port `4000` di balik Nginx reverse proxy (`/api/`).
   - Autentikasi single-admin menggunakan signed `HttpOnly` cookie + CSRF token (`X-CSRF-Token`) + verifikasi `scrypt` atau GitHub OAuth allowlist. Tidak ada pendaftaran publik.
   - Upload media divalidasi dengan `sharp` (hanya JPEG, PNG, WebP), dioptimasi ke WebP, dan mewajibkan `alt` text deskriptif.
   - Buku tamu publik dilindungi rate-limit (5 kiriman / 15 menit / IP), honeypot anti-spam, sanitasi HTML, dan antrean moderasi sebelum tampil publik.

4. **SEO & Google Search Console**:
   - Skrip pasca-build `web/scripts/generate-seo.mjs` menghasilkan `sitemap.xml` (hanya URL publik berstatus `published` dan bukan `noindex`) serta `robots.txt`.
   - Halaman berita menyertakan JSON-LD `NewsArticle` dan halaman agenda menyertakan JSON-LD `Event`.
   - Integrasi Google Search Console API menggunakan OAuth 2.0 server-side (`server/src/routes/gscRoutes.ts`) dan menampilkan status sebenarnya jika belum terhubung.
