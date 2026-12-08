"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/tentang-kami/", label: "Tentang Kami" },
  { href: "/anggota/", label: "Anggota" },
  { href: "/struktur/", label: "Struktur Kelas" },
  { href: "/galeri/", label: "Galeri" },
  { href: "/berita/", label: "Berita & Acara" },
  { href: "/buku-tamu/", label: "Buku Tamu" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-editorial items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 text-navy focus-visible:outline-offset-4"
        >
          <BrandMark className="h-9 w-9 shrink-0" />
          <div className="leading-tight">
            <span className="block font-sans text-sm font-bold tracking-tight text-navy sm:text-base">
              IX-H Official
            </span>
            <span className="font-meta-mono hidden text-[11px] text-slate-muted sm:block">
              ARCHIVES &amp; JOURNAL
            </span>
          </div>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-[44px] items-center px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "border-b-2 border-navy font-semibold text-navy"
                        : "text-slate-ink hover:bg-brand-light/70 hover:text-navy"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          ref={triggerRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 border border-rule bg-white px-3 text-sm font-medium text-navy hover:bg-brand-light lg:hidden"
        >
          {mobileOpen ? (
            <>
              <X className="h-5 w-5" aria-hidden="true" />
              <span>Tutup</span>
            </>
          ) : (
            <>
              <Menu className="h-5 w-5" aria-hidden="true" />
              <span>Menu</span>
            </>
          )}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Navigasi seluler"
          className="border-t border-rule bg-white px-4 py-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[44px] items-center justify-between px-3 py-2 text-base ${
                      active
                        ? "border-l-4 border-navy bg-brand-light font-semibold text-navy"
                        : "text-slate-ink hover:bg-paper"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="font-meta-mono text-[11px] text-brand-blue">
                        AKTIF
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
