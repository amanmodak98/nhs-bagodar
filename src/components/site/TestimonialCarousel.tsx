'use client';

import { useEffect, useRef, useState } from 'react';
import { TESTIMONIALS } from '@/lib/content';

export function TestimonialCarousel() {
  const [idx, setIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReduce, setPrefersReduce] = useState(false);
  const total = TESTIMONIALS.length;
  const touchStartX = useRef<number | null>(null);

  function go(p: number) {
    setIdx(((p % total) + total) % total);
  }
  function next() { go(idx + 1); }
  function prev() { go(idx - 1); }

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = (e: MediaQueryListEvent | MediaQueryList) => setPrefersReduce(e.matches);
    onMq(mq);
    mq.addEventListener?.('change', onMq);
    return () => mq.removeEventListener?.('change', onMq);
  }, []);

  useEffect(() => {
    if (isPaused || prefersReduce) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % total), 7000);
    return () => clearInterval(t);
  }, [total, isPaused, prefersReduce]);

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      if (dx < 0) next();
      else prev();
    }
    touchStartX.current = null;
    // Resume auto-cycle a moment after touch.
    setTimeout(() => setIsPaused(false), 4000);
  }

  const t = TESTIMONIALS[idx];
  return (
    <div
      className="bg-forest-800 text-sand-100 p-6 sm:p-8 md:p-12 border border-forest-800 relative touch-pan-y"
      role="region"
      aria-roledescription="carousel"
      aria-label="Parent testimonials"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <span aria-hidden className="absolute top-4 left-6 text-amber-400 font-display text-6xl leading-none opacity-40">"</span>
      <div className="relative">
        <p className="font-display italic text-lg sm:text-xl md:text-2xl leading-snug mb-6 mt-2">
          {t.quote}
        </p>
        <p className="hindi-body text-base text-sand-200/80 italic mb-6">
          {t.quoteHi}
        </p>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="text-sm font-display text-amber-300">{t.parent}</div>
            <div className="text-xs text-sand-300/80 mt-0.5">{t.location}</div>
          </div>
          <div className="flex items-center gap-1" role="tablist" aria-label="Testimonial selectors">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === idx}
                aria-label={`Show testimonial ${i + 1} of ${total}`}
                onClick={() => go(i)}
                className="relative inline-flex items-center justify-center h-11 w-11 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-full"
              >
                <span
                  aria-hidden
                  className={
                    'block h-1.5 rounded-full transition-all ' +
                    (i === idx ? 'w-6 bg-amber-400' : 'w-2 bg-sand-100/30 hover:bg-sand-100/50')
                  }
                />
              </button>
            ))}
          </div>
        </div>
        <span className="sr-only" aria-live="polite">
          Testimonial {idx + 1} of {total}.
        </span>
      </div>
    </div>
  );
}