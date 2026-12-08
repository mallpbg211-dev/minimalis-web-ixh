# Panduan Deployment VPS Linux + Nginx & Google Search Console

## 1. Prasyarat Server

- Ubuntu 22.04 / Debian 12 VPS dengan Node.js 18+ (disarankan Node.js 20 LTS), Nginx, Git, dan Certbot.
- Domain resmi yang mengarah ke IP VPS (contoh: `ixh.example.sch.id`).

## 2. Konfigurasi Environment Variables

Salin `.env.example` menjadi `/var/www/ixh/.env` dan isi seluruh variabel:

1. Generate hash kata sandi administrator:
   ```bash
   cd /var/www/ixh/repo/server
   npx tsx src/hash-password.ts "KataSandiKuatAnda"
   ```
2. Tempel hasil `ADMIN_PASSWORD_HASH=...` ke `/var/www/ixh/.env`.
3. Isi `SESSION_SECRET` dengan string acak 64 karakter hex (`openssl rand -hex 32`).
4. Isi `NEXT_PUBLIC_SITE_URL` dan `FRONTEND_ORIGIN` dengan domain HTTPS resmi.

## 3. Setup Nginx & Systemd

1. Salin `deploy/nginx-ixh.conf` ke `/etc/nginx/sites-available/ixh` dan sesuaikan `server_name`.
2. Aktifkan konfigurasi dan pasang sertifikat HTTPS:
   ```bash
   sudo ln -s /etc/nginx/sites-available/ixh /etc/nginx/sites-enabled/
   sudo certbot --nginx -d ixh.example.sch.id
   ```
3. Pasang service backend CMS:
   ```bash
   sudo cp deploy/ixh-cms.service /etc/systemd/system/ixh-cms.service
   sudo systemctl daemon-reload
   sudo systemctl enable --now ixh-cms
   ```

## 4. Deploy, Backup, dan Rollback

- **Deploy rilis baru:** `./deploy/deploy.sh`
- **Backup konten & unggahan:** `./deploy/backup.sh`
- **Rollback rilis sebelumnya:** `./deploy/rollback.sh <timestamp-rilis>`

## 5. Verifikasi Google Search Console

1. Buka Google Search Console dan tambahkan properti Domain atau URL-prefix sesuai domain resmi.
2. Verifikasi kepemilikan melalui DNS TXT record pada pengelola domain.
3. Setelah verifikasi berhasil, kirimkan `https://domain-resmi/sitemap.xml` pada menu **Sitemaps**.
4. Gunakan menu **URL Inspection** secara manual untuk memeriksa status crawl artikel baru. Pengiriman sitemap tidak menjamin halaman langsung terindeks atau memperoleh peringkat tertentu.
5. (Opsional) Jika ingin melihat metrik klik/tayangan di Admin CMS, buat OAuth Client ID di Google Cloud Console dengan redirect URI `https://domain-resmi/api/admin/gsc/callback` lalu isi `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, dan `GSC_SITE_URL`.
