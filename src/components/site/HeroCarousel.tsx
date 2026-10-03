'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const SLIDES = [
  { src: '/images/independence-day-rally-banner-front.jpeg', caption: 'Independence Day rally, 15 August 2025' },
  { src: '/images/annual-function-stage-saree-dance-lineup-colorful.jpeg', caption: 'Annual Function 2025 — cultural program' },
  { src: '/images/flag-hoisting-ceremony-flag-rising-01.jpeg', caption: 'Flag-hoisting ceremony' },
  { src: '/images/chief-guest-welcome-bouquet-presentation.jpeg', caption: 'Welcoming the chief guest' },
  { src: '/images/annual-function-fairy-costume-pink-wings.jpeg', caption: 'Annual Function — student performance' },
  { src: '/images/independence-day-school-girls-portrait.jpeg', caption: "Founders' Day group photo" },
];

/** Compute horizontal swipe distance. Returns null if not a real horizontal swipe. */
function useSwipe(onLeft: () => void, onRight: () => void, threshold = 40) {
  const startX = useRef<number | null>(null);
  const startY = useRef<number | null>(null);

  return {
    onTouchStart(e: React.TouchEvent) {
      const t = e.touches[0];
      startX.current = t.clientX;
      startY.current = t.clientY;
    },
    onTouchMove(e: React.TouchEvent) {
      // Lock vertical scroll: only handle swipes whose dominant axis is horizontal.
      if (startX.current == null || startY.current == null) return;
      const t = e.touches[0];
      const dx = Math.abs(t.clientX - startX.current);
      const dy = Math.abs(t.clientY - startY.current);
      if (dx > dy && dx > 8) {
        // Prevent the page from horizontally swiping-back when we're dragging.
        if (e.cancelable) e.preventDefault();
      }
    },
    onTouchEnd(e: React.TouchEvent) {
      if (startX.current == null) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - startX.current;
      if (Math.abs(dx) > threshold) {
        if (dx < 0) onLeft();
        else onRight();
      }
      startX.current = null;
      startY.current = null;
    },
  };
}

export function HeroCarousel() {
  const [idx, setIdx] = useState(0);
  const [isCoarse, setIsCoarse] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReduce, setPrefersReduce] = useState(false);

  function next() {
    setIdx((i) => (i + 1) % SLIDES.length);
  }
  function prev() {
    setIdx((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  }
  function go(i: number) {
    setIdx(i);
  }

  // Detect coarse pointer (touch-only / hybrid) — set once on mount.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: none) and (pointer: coarse)');
    const onMq = (e: MediaQueryListEvent | MediaQueryList) => setIsCoarse(e.matches);
    onMq(mq);
    mq.addEventListener?.('change', onMq);
    return () => mq.removeEventListener?.('change', onMq);
  }, []);

  // Respect reduced-motion.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = (e: MediaQueryListEvent | MediaQueryList) => setPrefersReduce(e.matches);
    onMq(mq);
    mq.addEventListener?.('change', onMq);
    return () => mq.removeEventListener?.('change', onMq);
  }, []);

  // Auto-rotate every 6 seconds; pause when reduced-motion, when hovered/focused,
  // or when the document is hidden.
  useEffect(() => {
    if (isPaused || prefersReduce) return;
    const interval = setInterval(next, 6000);

    const onVisibility = () => {
      if (document.hidden) clearInterval(interval);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused, prefersReduce]);

  const swipe = useSwipe(next, prev);

  return (
    <div
      className="relative group touch-pan-y"
      role="region"
      aria-roledescription="carousel"
      aria-label="School photographs"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={swipe.onTouchStart}
      onTouchMove={swipe.onTouchMove}
      onTouchEnd={swipe.onTouchEnd}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-sand-100 rounded-sm">
        {SLIDES.map((s, i) => (
          <div
            key={s.src}
            className="absolute inset-0 transition-opacity duration-700"
            style={{ opacity: i === idx ? 1 : 0 }}
            role="group"
            aria-roledescription="slide"
            aria-label={`Slide ${i + 1} of ${SLIDES.length}: ${s.caption}`}
            aria-hidden={i !== idx}
          >
            <Image
              src={s.src}
              alt={s.caption}
              fill
              priority={i === 0}
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover photo-warm select-none"
              draggable={false}
            />
          </div>
        ))}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 pointer-events-none">
          <p className="text-sand-100 text-sm font-display italic">{SLIDES[idx].caption}</p>
        </div>
      </div>

      {/* Arrows: always visible on coarse pointers (touch), hover-only on fine. */}
      <button
        type="button"
        onClick={prev}
        className={
          'carousel-arrow left-3 ' +
          (isCoarse ? 'opacity-90' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100')
        }
        aria-label={`Previous slide (${SLIDES.length} total)`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button
        type="button"
        onClick={next}
        className={
          'carousel-arrow right-3 ' +
          (isCoarse ? 'opacity-90' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100')
        }
        aria-label={`Next slide (${SLIDES.length} total)`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>

      {/* Dots — wrapped in a 44px hit area for accessibility */}
      <div className="absolute -bottom-2 left-0 right-0 flex justify-center gap-1.5" role="tablist" aria-label="Carousel slide selectors">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === idx}
            aria-label={`Go to slide ${i + 1}: ${SLIDES[i].caption}`}
            onClick={() => go(i)}
            className="relative inline-flex items-center justify-center h-11 w-11 -m-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-full"
          >
            <span
              aria-hidden
              className={
                'block h-1.5 rounded-full transition-all ' +
                (i === idx ? 'w-6 bg-amber-500' : 'w-2 bg-slate-300 group-hover:bg-slate-400')
              }
            />
          </button>
        ))}
      </div>
    </div>
  );
}