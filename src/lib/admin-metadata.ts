import type { Metadata } from 'next';

/**
 * Admin pages must never appear in public search results.
 * Apply this to every `/admin/**` page metadata export.
 */
export const adminNoIndex: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      'max-image-preview': 'none',
      'max-snippet': 0,
      'max-video-preview': 0,
    },
  },
  title: 'Admin',
  description: 'Administration panel — not for public indexing.',
};

/** Convenience: merge `adminNoIndex` with per-page title/description. */
export function adminMetadata(overrides: Metadata = {}): Metadata {
  return {
    ...overrides,
    ...adminNoIndex,
    // Ensure robots from adminNoIndex isn't replaced by overrides.
    robots: adminNoIndex.robots,
  };
}