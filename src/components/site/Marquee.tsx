'use client';

import { useEffect, useState } from 'react';

export function Marquee({ items }: { items: readonly string[] }) {
  const [isPaused, setIsPaused] = useState(false);

  // Respect reduced-motion at runtime.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) setIsPaused(true);
    return undefined;
  }, []);

  // Duplicate items so the marquee animation loops seamlessly.
  const repeated = [...items, ...items];
  const half = items.length;

  return (
    <div
      role="region"
      aria-label="School announcements"
      aria-atomic="false"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="bg-forest-800 text-sand-100 text-[11px] xs:text-xs border-b border-forest-700"
    >
      <div className="overflow-hidden">
        <div
          className={'marquee-track flex whitespace-nowrap py-2 ' + (isPaused ? '[animation-play-state:paused]' : '')}
          aria-live="off"
        >
          {repeated.map((item, i) => (
            <span
              key={i}
              className="flex items-center px-6 xs:px-8 font-medium tracking-wide"
              aria-hidden={i >= half ? 'true' : undefined}
            >
              <span aria-hidden className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 mr-3" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}