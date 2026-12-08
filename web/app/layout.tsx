import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  plusJakartaSans,
  ebGaramond,
  newsreader,
  ibmPlexMono,
} from "@/lib/fonts";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "IX-H Official Class Website | Together We Learn, Together We Grow.",
    template: "%s | IX-H Official Class Website",
  },
  description:
    "Portal resmi Kelas IX-H yang mendokumentasikan profil kelas, direktori 32 siswa, struktur kepengurusan, berita kegiatan, agenda, dan galeri resmi.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${ebGaramond.variable} ${newsreader.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-white font-sans text-slate-ink antialiased">
        {children}
      </body>
    </html>
  );
}
