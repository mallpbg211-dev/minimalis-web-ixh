# Panduan Pengisian Data Resmi & Alur Editorial IX-H

## Data yang Masih Berstatus Placeholder

Sebelum rilis produksi, administrator perlu mengganti seluruh data placeholder berikut pada direktori `web/content/` atau melalui Admin CMS (`/admin/`):

1. `web/content/site/profile.json`: Nama sekolah resmi, tahun ajaran, visi, misi, dan riwayat perjalanan kelas yang disetujui wali kelas.
2. `web/content/students/students.json`: Data 32 siswa yang sudah memperoleh persetujuan publikasi (hanya nama, nomor absen, peran, dan catatan publik; dilarang mencantumkan nomor telepon, alamat rumah, atau identitas sensitif).
3. `web/content/site/structure.json`: Nama resmi wali kelas, ketua, wakil, sekretaris, bendahara, dan koordinator seksi.
4. `web/content/gallery/gallery.json`: Foto dokumentasi kegiatan resmi yang diunggah via Media Manager (`/admin/`).
5. `web/content/news/` dan `web/content/events/events.json`: Hapus atau perbarui artikel contoh berlabel `[Contoh Editorial]` / `[Contoh Agenda]` dengan berita dan agenda nyata.

## Alur Kerja Editorial

`Draft -> Review -> Pratinjau (Desktop & Ponsel) + Checklist SEO -> Published -> Build Situs Statis -> Google Discovery -> Monitoring Search Console`
