/**
 * Per-page last-updated ISO strings. Centralised so JSON-LD `dateModified`
 * and visible "Last updated" footers agree.
 */

import { LAST_UPDATED } from './seo';

export type LastUpdatedKey = keyof typeof LAST_UPDATED;

/** Map a route to its last-updated ISO string. */
export const lastUpdatedFor = (path: string): string => {
  const norm = path.replace(/\/$/, '') || '/';
  switch (norm) {
    case '/':
      return LAST_UPDATED.home;
    case '/about':
      return LAST_UPDATED.about;
    case '/academics':
      return LAST_UPDATED.academics;
    case '/academics/calendar':
      return LAST_UPDATED.academicsCalendar;
    case '/academics/syllabus':
      return LAST_UPDATED.academicsSyllabus;
    case '/facilities':
      return LAST_UPDATED.facilities;
    case '/facilities/transport':
      return LAST_UPDATED.facilitiesTransport;
    case '/faculty':
      return LAST_UPDATED.faculty;
    case '/gallery':
      return LAST_UPDATED.gallery;
    case '/gallery/virtual-tour':
      return LAST_UPDATED.galleryVirtualTour;
    case '/notices':
      return LAST_UPDATED.notices;
    case '/notices/circulars':
      return LAST_UPDATED.noticesCirculars;
    case '/disclosure':
      return LAST_UPDATED.disclosure;
    case '/disclosure/affiliation':
      return LAST_UPDATED.disclosureAffiliation;
    case '/contact':
      return LAST_UPDATED.contact;
    case '/admissions':
      return LAST_UPDATED.admissions;
    case '/alumni':
      return LAST_UPDATED.alumni;
    case '/downloads':
      return LAST_UPDATED.downloads;
    case '/faq':
      return LAST_UPDATED.faq;
    case '/privacy':
      return LAST_UPDATED.privacy;
    case '/terms':
      return LAST_UPDATED.terms;
    default:
      return LAST_UPDATED.home;
  }
};

/** Render a friendly "Last updated" date for display. */
export const lastUpdatedDisplay = (iso: string): string => {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
};