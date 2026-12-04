'use client';

import { useEffect, useState } from 'react';

export interface GalleryImage {
  stem: string;
  r2Key?: string | null;
  category: 'independence-day' | 'annual-function' | 'flag-ceremony' | 'leadership' | 'life-at-nhs';
  caption: string;
  captionHi?: string | null;
  isPublished: boolean;
  orderIndex: number;
}

export function srcFor(img: GalleryImage) {
  if (img.r2Key) return `/api/files/${img.r2Key}`;
  return `/images/${img.stem}.jpeg`;
}

export function usePublishedGallery() {
  const [images, setImages] = useState<GalleryImage[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let controller: AbortController;
    async function refresh() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      try {
        const response = await fetch('/api/gallery', { cache: 'no-store', signal });
        if (!response.ok) throw new Error('Gallery unavailable');
        const data = await response.json();
        if (!signal.aborted) {
          setImages(data.items);
          setLoadFailed(false);
        }
      } catch {
        if (!signal.aborted) setLoadFailed(true);
      }
    }
    function onVisible() {
      if (document.visibilityState === 'visible') void refresh();
    }

    void refresh();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      controller.abort();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return { images, loadFailed };
}
