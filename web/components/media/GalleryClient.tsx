"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryItem } from "@/lib/types";

export function GalleryClient({ items }: { items: GalleryItem[] }) {
  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category));
    return ["Semua", ...Array.from(set)];
  }, [items]);

  const [activeCategory, setActiveCategory] = useState("Semua");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const filtered = useMemo(() => {
    if (activeCategory === "Semua") return items;
    return items.filter((i) => i.category === activeCategory);
  }, [items, activeCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
        lastTriggerRef.current?.focus();
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((idx) =>
          idx === null ? null : (idx + 1) % filtered.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((idx) =>
          idx === null ? null : (idx - 1 + filtered.length) % filtered.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, filtered.length]);

  const activeItem =
    lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  return (
    <div>
      <div className="flex flex-wrap gap-2 border-y border-rule py-4" role="tablist" aria-label="Kategori galeri">
        {categories.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveCategory(cat);
                setLightboxIndex(null);
              }}
              className={`min-h-[44px] border px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "border-navy bg-navy text-white"
                  : "border-rule bg-white text-slate-ink hover:bg-brand-light"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 border border-rule bg-paper p-8 text-center">
          <p className="font-sans text-base font-semibold text-navy">
            Belum ada foto pada kategori ini.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => (
            <figure key={item.id} className="flex flex-col border border-rule bg-white">
              <button
                type="button"
                onClick={(e) => {
                  lastTriggerRef.current = e.currentTarget;
                  setLightboxIndex(idx);
                }}
                aria-label={`Perbesar foto: ${item.title}`}
                className="group relative block w-full overflow-hidden bg-brand-light text-left"
              >
                <img
                  src={item.imageUrl}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading={idx < 2 ? "eager" : "lazy"}
                  className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>
              <figcaption className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-meta-mono text-[11px] text-brand-blue">
                      {item.category}
                    </span>
                    <time dateTime={item.date} className="font-meta-mono text-[11px] text-slate-muted">
                      {item.date}
                    </time>
                  </div>
                  <h2 className="mt-2 font-sans text-base font-bold text-navy">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-ink">
                    {item.caption}
                  </p>
                </div>
                <p className="font-meta-mono mt-4 border-t border-rule pt-3 text-[11px] text-slate-muted">
                  Kredit: {item.credit}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${activeItem.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/90 p-4"
        >
          <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col bg-white p-4 sm:p-6">
            <div className="flex items-center justify-between gap-4 border-b border-rule pb-3">
              <div>
                <p className="font-meta-mono text-xs text-brand-blue">
                  {activeItem.category} · {activeItem.date}
                </p>
                <h3 className="font-sans text-base font-bold text-navy sm:text-lg">
                  {activeItem.title}
                </h3>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => {
                  setLightboxIndex(null);
                  lastTriggerRef.current?.focus();
                }}
                aria-label="Tutup lightbox"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-rule bg-white text-navy hover:bg-brand-light"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex flex-1 items-center justify-center overflow-hidden bg-paper">
              <img
                src={activeItem.imageUrl}
                alt={activeItem.alt}
                width={activeItem.width}
                height={activeItem.height}
                className="max-h-[58vh] w-auto object-contain"
              />
            </div>

            <div className="mt-4 flex flex-col justify-between gap-4 border-t border-rule pt-4 sm:flex-row sm:items-center">
              <div className="text-sm text-slate-ink">
                <p>{activeItem.caption}</p>
                <p className="font-meta-mono mt-1 text-[11px] text-slate-muted">
                  Kredit: {activeItem.credit}
                </p>
              </div>
              {filtered.length > 1 && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (idx) =>
                          idx === null
                            ? 0
                            : (idx - 1 + filtered.length) % filtered.length
                      )
                    }
                    aria-label="Foto sebelumnya"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-rule bg-white text-navy hover:bg-brand-light"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((idx) =>
                        idx === null ? 0 : (idx + 1) % filtered.length
                      )
                    }
                    aria-label="Foto berikutnya"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-rule bg-white text-navy hover:bg-brand-light"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
