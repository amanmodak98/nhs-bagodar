'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';

const CATEGORIES = [
  { id: 'independence-day', label: 'Independence Day', labelHi: 'स्वतंत्रता दिवस' },
  { id: 'annual-function', label: 'Annual Function', labelHi: 'वार्षिक उत्सव' },
  { id: 'flag-ceremony', label: 'Flag-hoisting', labelHi: 'ध्वजारोहण' },
  { id: 'leadership', label: 'Leadership', labelHi: 'नेतृत्व' },
  { id: 'life-at-nhs', label: 'Life at NHS', labelHi: 'जीवन' },
] as const;
type CategoryId = (typeof CATEGORIES)[number]['id'];

export interface GalleryImage {
  stem: string;
  r2Key?: string | null;
  category: CategoryId;
  caption: string;
  captionHi?: string | null;
  isPublished: boolean;
  orderIndex: number;
}

function srcFor(img: GalleryImage) {
  if (img.r2Key) return `/api/files/${img.r2Key}`;
  return `/images/${img.stem}.jpeg`;
}

function categoryLabel(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}
function categoryLabelHi(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)?.labelHi ?? '';
}

/** Generate a human-friendly fallback for stems when a caption is absent. */
function stemToAlt(stem: string, category?: CategoryId): string {
  if (!stem) return 'School photograph';
  const cleaned = stem.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const cat = category ? categoryLabel(category).toLowerCase() : 'school';
  return `${cleaned} — photograph from ${cat}`;
}

function altFor(img: GalleryImage): string {
  return img.caption?.trim() ? img.caption : stemToAlt(img.stem, img.category);
}

export function GalleryClient({ totalLabel }: { totalLabel: string }) {
  const [images, setImages] = useState<GalleryImage[] | null>(null);
  const [active, setActive] = useState<CategoryId | 'all'>('all');
  const [search, setSearch] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/gallery')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => {
        if (cancelled) return;
        const list: GalleryImage[] = (d?.items ?? []).filter((x: GalleryImage) => x.isPublished);
        setImages(list);
      })
      .catch(() => {
        if (!cancelled) setImages([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: 0 };
    (images ?? []).forEach((it) => {
      c.all++;
      c[it.category] = (c[it.category] || 0) + 1;
    });
    return c;
  }, [images]);

  const filtered = useMemo(() => {
    let list = images ?? [];
    if (active !== 'all') list = list.filter((i) => i.category === active);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (i) =>
          (i.caption || '').toLowerCase().includes(q) ||
          (i.captionHi || '').toLowerCase().includes(q) ||
          i.stem.toLowerCase().includes(q) ||
          categoryLabel(i.category).toLowerCase().includes(q),
      );
    }
    return list;
  }, [images, active, search]);

  /* ----------------------------- Lightbox -------------------------------- */
  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const nextLightbox = useCallback(
    () => setLightboxIdx((i) => (i === null ? null : (i + 1) % filtered.length)),
    [filtered.length],
  );
  const prevLightbox = useCallback(
    () => setLightboxIdx((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length)),
    [filtered.length],
  );

  // Lightbox keyboard nav
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextLightbox();
      if (e.key === 'ArrowLeft') prevLightbox();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightboxIdx, closeLightbox, nextLightbox, prevLightbox]);

  // Lightbox touch swipe
  const touchStartX = useRef<number | null>(null);
  function onLightboxTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }
  function onLightboxTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      if (dx < 0) nextLightbox();
      else prevLightbox();
    }
    touchStartX.current = null;
  }

  // Lightbox body scroll lock + focus trap (focus the close button on open,
  // restore the previously-focused element on close).
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    lastFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    // Reserve space for the now-missing scrollbar so layout doesn't jump.
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    document.body.style.overflow = 'hidden';

    // Focus close button
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    function trapTab(ev: KeyboardEvent) {
      if (ev.key !== 'Tab' || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
    }
    document.addEventListener('keydown', trapTab);

    return () => {
      document.removeEventListener('keydown', trapTab);
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      lastFocusRef.current?.focus?.();
    };
  }, [lightboxIdx]);

  if (images === null) {
    return <p className="text-sm text-slate-500 italic font-display py-12 text-center">Loading photographs…</p>;
  }

  if (images.length === 0) {
    return (
      <div className="border border-rule p-10 text-center bg-sand-50">
        <p className="font-display text-lg text-ink">No photographs published yet.</p>
        <p className="text-xs text-slate-500 mt-2">
          The admin team can manage the gallery via{' '}
          <a href="/admin/login" className="text-forest-800 underline underline-offset-2">
            the admin panel
          </a>
          .
        </p>
      </div>
    );
  }

  const lightboxImg = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <>
      <div className="border-b border-rule bg-paper sticky top-16 md:top-[68px] z-30">
        <div className="max-w-edition mx-auto px-4 xs:px-6 py-3 flex flex-wrap items-center gap-2 xs:gap-3">
          <input
            type="search"
            placeholder="Search photographs…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-rule flex-1 min-w-[160px] max-w-xs py-3 text-sm h-12"
            aria-label="Search gallery photographs"
          />
          <div className="flex items-center gap-2 flex-wrap text-xs scrollbar-none overflow-x-auto">
            <button
              onClick={() => setActive('all')}
              className={
                'min-h-[44px] md:min-h-0 px-3 py-1.5 border uppercase tracking-institutional ' +
                (active === 'all' ? 'bg-forest-800 text-sand-100 border-forest-800' : 'border-rule text-ink hover:bg-sand-50')
              }
              aria-pressed={active === 'all'}
            >
              All <span className="text-[10px] opacity-70 ml-1">{counts.all}</span>
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActive(cat.id)}
                className={
                  'min-h-[44px] md:min-h-0 px-3 py-1.5 border uppercase tracking-institutional ' +
                  (active === cat.id ? 'bg-forest-800 text-sand-100 border-forest-800' : 'border-rule text-ink hover:bg-sand-50')
                }
                aria-pressed={active === cat.id}
              >
                {cat.label}{' '}
                <span className="text-[10px] opacity-70 ml-1">{counts[cat.id] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-edition mx-auto px-6 py-10">
        <p className="text-sm text-slate-600 mb-6">
          Showing <strong className="text-ink">{filtered.length}</strong> of{' '}
          <strong className="text-ink">{totalLabel}</strong>
          {active !== 'all' && (
            <>
              {' '}in <strong className="text-ink">{categoryLabel(active)}</strong>
            </>
          )}
          {search && (
            <>
              {' '}matching "<em>{search}</em>"
            </>
          )}
        </p>

        {filtered.length === 0 ? (
          <p className="py-20 text-center text-slate-500 font-display italic">No photographs match the current filter.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {filtered.map((img, i) => (
              <button
                key={img.stem}
                type="button"
                onClick={() => setLightboxIdx(i)}
                className="group relative aspect-square overflow-hidden bg-sand-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
                aria-label={`Open photograph: ${altFor(img)}`}
              >
                <Image
                  src={srcFor(img)}
                  alt={altFor(img)}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  className="object-cover photo-warm transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                  <span className="text-sand-100 text-xs font-display italic line-clamp-2">
                    {img.caption || img.stem}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {lightboxImg && (
        <div
          ref={dialogRef}
          className="lightbox touch-pan-y"
          role="dialog"
          aria-modal="true"
          aria-label={altFor(lightboxImg)}
          onClick={closeLightbox}
          onTouchStart={onLightboxTouchStart}
          onTouchEnd={onLightboxTouchEnd}
        >
          <button
            ref={closeBtnRef}
            type="button"
            className="absolute top-4 right-4 w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sand-100 hover:text-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-full"
            onClick={(e) => { e.stopPropagation(); closeLightbox(); }}
            aria-label="Close photograph"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" /></svg>
          </button>
          <button
            type="button"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sand-100 hover:text-amber-400 bg-forest-900/40 hover:bg-forest-900/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-full"
            onClick={(e) => { e.stopPropagation(); prevLightbox(); }}
            aria-label="Previous photograph"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button
            type="button"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sand-100 hover:text-amber-400 bg-forest-900/40 hover:bg-forest-900/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-full"
            onClick={(e) => { e.stopPropagation(); nextLightbox(); }}
            aria-label="Next photograph"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <figure className="max-w-6xl w-full max-h-[90vh] flex flex-col items-center px-4" onClick={(e) => e.stopPropagation()}>
            <div className="relative w-full h-[80vh] max-h-[80vh] flex items-center justify-center">
              <Image
                src={srcFor(lightboxImg)}
                alt={altFor(lightboxImg)}
                fill
                sizes="(max-width: 1536px) 100vw, 1536px"
                className="object-contain select-none"
                priority
                draggable={false}
              />
            </div>
            <figcaption className="text-center text-sand-100 mt-4 max-w-2xl">
              <p className="font-display italic text-base">{lightboxImg.caption || lightboxImg.stem}</p>
              {lightboxImg.captionHi ? (
                <p className="hindi-body text-sm mt-2">{lightboxImg.captionHi}</p>
              ) : null}
              <p className="text-xs text-sand-300 mt-2">
                {(lightboxIdx ?? 0) + 1} of {filtered.length} · {categoryLabel(lightboxImg.category)} · {categoryLabelHi(lightboxImg.category)}
              </p>
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}