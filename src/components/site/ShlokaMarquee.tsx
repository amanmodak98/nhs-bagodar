'use client';

import { useEffect, useState } from 'react';
import { SHLOKAS } from '@/lib/content';

export function ShlokaMarquee() {
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) setIsPaused(true);
    return undefined;
  }, []);

  const items = [...SHLOKAS, ...SHLOKAS];
  const half = SHLOKAS.length;

  return (
    <div
      role="region"
      aria-label="Sanskrit shlokas"
      aria-atomic="false"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="bg-forest-900 text-sand-100 border-b border-forest-800"
    >
      <div className="overflow-hidden">
        <div
          className={'shloka-track flex whitespace-nowrap py-2 xs:py-2.5 ' + (isPaused ? '[animation-play-state:paused]' : '')}
          aria-live="off"
        >
          {items.map((s, i) => (
            <span
              key={i}
              className="flex items-center px-6 xs:px-8 text-xs xs:text-sm"
              aria-hidden={i >= half ? 'true' : undefined}
            >
              <span aria-hidden className="mr-3 text-amber-400 font-display italic">"</span>
              <span className="hindi-sub text-sand-100 italic">{s.hindi}</span>
              <span aria-hidden className="mx-3 text-amber-400 font-display italic">"</span>
              <span className="text-[10px] xs:text-xs text-sand-300 uppercase tracking-institutional">
                — {s.source}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}