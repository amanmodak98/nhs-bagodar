/**
 * Centralised metadata + structured-data (JSON-LD) helpers.
 *
 * Single source of truth for:
 *   • SITE_URL (canonical host)
 *   • JSON-LD builders for Schema.org types the site uses
 *   • `buildMetadata()` — produces a Next.js `Metadata` object with full OG/Twitter/canonical coverage
 *
 * Static export friendly: all values are deterministic strings (no Date.now, no Math.random).
 * The site is server-rendered, so we can safely inject `<script type="application/ld+json">`
 * via server components.
 */

import type { Metadata } from 'next';
import { SCHOOL } from './content';

/* -------------------------------------------------------------------------- */
/*  Constants                                                                  */
/* -------------------------------------------------------------------------- */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://nhsbagodar.in').replace(/\/$/, '');

/** Default OG image — placed at /public/og-default.png (1200×630). */
export const OG_DEFAULT = '/og-default.png';

/** Twitter handle of the school (placeholder until owners provide one). */
export const TWITTER_HANDLE = '@nhsbagodar';

/** Page-specific last-updated ISO strings (GEO: freshness signal). */
export const LAST_UPDATED = {
  home: '2026-10-01',
  about: '2026-09-15',
  academics: '2026-09-20',
  academicsCalendar: '2026-09-01',
  academicsSyllabus: '2026-09-15',
  facilities: '2026-09-10',
  facilitiesTransport: '2026-09-10',
  faculty: '2026-09-25',
  gallery: '2026-10-01',
  galleryVirtualTour: '2026-09-20',
  notices: '2026-10-01',
  noticesCirculars: '2026-10-01',
  disclosure: '2026-09-15',
  disclosureAffiliation: '2026-09-15',
  contact: '2026-09-01',
  admissions: '2026-10-01',
  alumni: '2026-09-10',
  downloads: '2026-10-01',
  faq: '2026-09-20',
  privacy: '2026-09-01',
  terms: '2026-09-01',
} as const;

/* -------------------------------------------------------------------------- */
/*  Canonical host + locale                                                    */
/* -------------------------------------------------------------------------- */

export const canonical = (path: string): string => {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${clean === '/' ? '/' : clean.replace(/\/$/, '') + '/'}`;
};

/* -------------------------------------------------------------------------- */
/*  Page metadata registry                                                     */
/* -------------------------------------------------------------------------- */

type PageKey =
  | 'home'
  | 'about'
  | 'academics'
  | 'academics-calendar'
  | 'academics-syllabus'
  | 'facilities'
  | 'facilities-transport'
  | 'faculty'
  | 'gallery'
  | 'gallery-virtual-tour'
  | 'notices'
  | 'notices-circulars'
  | 'disclosure'
  | 'disclosure-affiliation'
  | 'contact'
  | 'admissions'
  | 'alumni'
  | 'downloads'
  | 'faq'
  | 'privacy'
  | 'terms';

interface PageMeta {
  title: string;
  description: string;
  path: string;
  keywords: readonly string[];
}

export const PAGE_META: Record<PageKey, PageMeta> = {
  home: {
    title: `${SCHOOL.name} — ${SCHOOL.location}, ${SCHOOL.district}, ${SCHOOL.state}`,
    description: `${SCHOOL.name} — Nursery to Class 10 English-medium school in ${SCHOOL.location}, ${SCHOOL.district}, ${SCHOOL.state}. JAC-affiliated, CBSE-pattern curriculum. Free for orphan children.`,
    path: '/',
    keywords: [
      'National High School',
      'National High School Bagodar',
      'school Bagodar',
      'school Giridihih',
      'JAC school Bagodar',
      'CBSE school Jharkhand',
      'best school Aura Dama',
      'hostel school Jharkhand',
      'free education orphan children',
      'राष्ट्रीय उच्च विद्यालय',
      'बागोदर में स्कूल',
      'गिरिडीह में स्कूल',
    ],
  },
  about: {
    title: 'About the school',
    description: `Founded on 14 April 2021, ${SCHOOL.name} is a Nursery-to-Class 10 English-medium school in ${SCHOOL.location}, ${SCHOOL.district}. JAC-affiliated, CBSE-pattern curriculum, free education for orphan children.`,
    path: '/about',
    keywords: ['about National High School Bagodar', 'school history Giridih', 'N.H.S. Bagodar principal'],
  },
  academics: {
    title: 'Academics — four-stage programme',
    description: `Academic programme at ${SCHOOL.name} — Nursery to Class 10, English medium, CBSE / JAC pattern. Phonics-first foundational stage, concept-led primary and middle, board-oriented secondary (Classes 9–10).`,
    path: '/academics',
    keywords: ['Nursery to Class 10 Bagodar', 'CBSE pattern Jharkhand', 'JAC syllabus Bagodar', 'NCERT school Jharkhand'],
  },
  'academics-calendar': {
    title: 'Academic Calendar 2026–27',
    description: `Academic calendar for ${SCHOOL.name} 2026–27 — term dates, examination windows, holidays, result day.`,
    path: '/academics/calendar',
    keywords: ['school calendar Jharkhand 2026-27', 'term dates Bagodar school', 'annual exam schedule'],
  },
  'academics-syllabus': {
    title: 'Syllabus by class — NCERT / JAC',
    description: `NCERT and JAC syllabus reference for ${SCHOOL.name} — Classes 1, 5, 8, and 10 with subject-wise topic list.`,
    path: '/academics/syllabus',
    keywords: ['NCERT syllabus class 1 5 8 10', 'JAC syllabus Bagodar', 'school syllabus Jharkhand'],
  },
  facilities: {
    title: 'Facilities',
    description: `Facilities on one campus at ${SCHOOL.name}, Bagodar — classrooms, computer lab, hostel, buses, library, and sports ground.`,
    path: '/facilities',
    keywords: ['school facilities Bagodar', 'computer lab Jharkhand', 'school library Giridih'],
  },
  'facilities-transport': {
    title: 'Transport & bus routes',
    description: `School bus network of ${SCHOOL.name}, Bagodar — four routes: Bagodar local, Aura-Dama-Giridih, Dumri sector, Bishungarh. Pickup and drop timings issued term-wise.`,
    path: '/facilities/transport',
    keywords: ['school bus Bagodar Giridih', 'transport Bishungarh Dumri', 'bus routes Aura Dama'],
  },
  faculty: {
    title: 'Faculty directory',
    description: `Faculty directory at ${SCHOOL.name} — Principal, Vice Principal, Senior Teachers, PRT, TGT, PGT, Computer Instructor, Hostel Warden.`,
    path: '/faculty',
    keywords: ['teachers Bagodar', 'faculty N.H.S.', 'school staff Giridih'],
  },
  gallery: {
    title: 'Photo album — Life at N.H.S.',
    description: `Photographs from ${SCHOOL.name}, Bagodar. Filter by event, search by keyword, click any frame to enlarge.`,
    path: '/gallery',
    keywords: ['school photographs Bagodar', 'Independence Day rally N.H.S.', 'school events Jharkhand'],
  },
  'gallery-virtual-tour': {
    title: 'Virtual tour',
    description: `A walk through ${SCHOOL.name}, Bagodar — assembly ground, classrooms, hostel, library, computer lab.`,
    path: '/gallery/virtual-tour',
    keywords: ['virtual tour Bagodar school', 'N.H.S. campus photo', 'school tour Jharkhand'],
  },
  notices: {
    title: 'Notices & circulars',
    description: `Notices and circulars from ${SCHOOL.name}, Bagodar — admissions, holidays, examinations, events, transport updates.`,
    path: '/notices',
    keywords: ['school notices Bagodar', 'N.H.S. announcements Jharkhand', 'school circulars Giridih'],
  },
  'notices-circulars': {
    title: 'Circulars',
    description: `Circulars and official communications from ${SCHOOL.name}, Bagodar — fees, transport, examinations, calendar.`,
    path: '/notices/circulars',
    keywords: ['school circulars Bagodar', 'official notice N.H.S.', 'Jharkhand school circular'],
  },
  disclosure: {
    title: 'Mandatory Public Disclosure',
    description: `Mandatory public disclosure documents for ${SCHOOL.name}, Bagodar — society registration, NOC, fire safety, building safety, sanitation, fee structure, academic calendar.`,
    path: '/disclosure',
    keywords: ['mandatory public disclosure CBSE', 'school documents Jharkhand', 'N.H.S. compliance'],
  },
  'disclosure-affiliation': {
    title: 'Affiliation status',
    description: `Affiliation status of ${SCHOOL.name}, Bagodar — JAC-affiliated since 2021, CBSE-pattern curriculum, SARAS application status.`,
    path: '/disclosure/affiliation',
    keywords: ['JAC affiliation Bagodar', 'CBSE SARAS application', 'N.H.S. affiliation status'],
  },
  contact: {
    title: 'Contact & visit',
    description: `Contact and visit information for ${SCHOOL.name}, Bagodar, ${SCHOOL.district}, ${SCHOOL.state}. Phone, email, WhatsApp, and how to reach the campus.`,
    path: '/contact',
    keywords: ['school phone Bagodar', 'N.H.S. contact number', 'school address Giridih', 'WhatsApp N.H.S. Bagodar'],
  },
  admissions: {
    title: 'Apply for admission 2026–27',
    description: `Apply for admission to ${SCHOOL.name}, Bagodar — Nursery to Class 10, English medium, CBSE / JAC pattern. Free for orphan children. No application fee this month.`,
    path: '/admissions',
    keywords: ['admission 2026-27 Bagodar', 'school admission Giridih', 'N.H.S. admission form', 'free admission orphan'],
  },
  alumni: {
    title: 'Alumni · पूर्व छात्र',
    description: `Alumni network of ${SCHOOL.name}, Bagodar — founded 2021, the first graduating batch will be Class 10 of 2026–27.`,
    path: '/alumni',
    keywords: ['N.H.S. alumni', 'school alumni Bagodar', 'first batch N.H.S.'],
  },
  downloads: {
    title: 'Downloads — Notices, syllabus & book list',
    description: `Downloadable documents from ${SCHOOL.name}, Bagodar — admission forms, fee structure, syllabus, academic calendar, book list, transport forms, hostel application.`,
    path: '/downloads',
    keywords: ['N.H.S. download', 'school syllabus PDF', 'admission form Bagodar'],
  },
  faq: {
    title: 'Frequently asked questions',
    description: `Frequently asked questions about ${SCHOOL.name}, Bagodar — admissions, fees, hostel, transport, scholarships, syllabus.`,
    path: '/faq',
    keywords: ['frequently asked questions school', 'N.H.S. FAQ Bagodar', 'admission questions Jharkhand'],
  },
  privacy: {
    title: 'Privacy policy',
    description: `Privacy policy of ${SCHOOL.name}, Bagodar. How we collect, use, and protect admissions inquiry data.`,
    path: '/privacy',
    keywords: ['N.H.S. privacy policy', 'data protection school Bagodar'],
  },
  terms: {
    title: 'Terms of use',
    description: `Terms of use for ${SCHOOL.name}, Bagodar — admissions, intellectual property, external links, liability, governing law.`,
    path: '/terms',
    keywords: ['N.H.S. terms', 'school terms of use Jharkhand'],
  },
};

/* -------------------------------------------------------------------------- */
/*  buildMetadata                                                              */
/* -------------------------------------------------------------------------- */

interface BuildMetadataOptions {
  pageKey: PageKey;
  /** Override the path if the page sits at an unusual URL. */
  path?: string;
  /** Override description for the page. */
  description?: string;
  /** Override keywords for the page. */
  keywords?: string[];
  /** Override OG image. */
  image?: string;
  /** OG type — defaults to 'website'; use 'article' for content pages. */
  type?: 'website' | 'article';
  /** Noindex flag — used for admin pages. */
  noindex?: boolean;
  /** Last updated ISO string — appears in JSON-LD `dateModified`. */
  lastUpdated?: string;
}

export function buildMetadata(opts: BuildMetadataOptions): Metadata {
  const meta = PAGE_META[opts.pageKey];
  const path = opts.path ?? meta.path;
  const description = opts.description ?? meta.description;
  const keywords = opts.keywords ?? [...meta.keywords];
  const ogImage = opts.image ?? OG_DEFAULT;
  const ogUrl = canonical(path);
  const noindex = !!opts.noindex;

  return {
    title: meta.title,
    description,
    keywords,
    alternates: {
      canonical: ogUrl,
      languages: {
        'en-IN': ogUrl,
        'hi-IN': ogUrl,
      },
    },
    openGraph: {
      type: opts.type ?? 'website',
      url: ogUrl,
      siteName: SCHOOL.name,
      title: meta.title,
      description,
      locale: 'en_IN',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${SCHOOL.name} — ${SCHOOL.location}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description,
      images: [ogImage],
      creator: TWITTER_HANDLE,
      site: TWITTER_HANDLE,
    },
    robots: noindex
      ? { index: false, follow: false, nocache: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
  };
}

/* -------------------------------------------------------------------------- */
/*  Helpers — strip undefined keys before JSON.stringify                       */
/* -------------------------------------------------------------------------- */

export function clean<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(obj)) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') out[k] = obj[k];
  }
  return out as T;
}

/* -------------------------------------------------------------------------- */
/*  JSON-LD schemas (Schema.org)                                               */
/* -------------------------------------------------------------------------- */

const SCHOOL_ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress: SCHOOL.location,
  addressLocality: 'Bagodar',
  addressRegion: SCHOOL.state,
  postalCode: SCHOOL.pincode,
  addressCountry: 'IN',
};

const SCHOOL_GEO = {
  '@type': 'GeoCoordinates',
  // Approximate; owners to confirm precise coordinates.
  // Bagodar block, Giridih district, Jharkhand — ~24.05°N, 85.85°E.
  latitude: 24.05,
  longitude: 85.85,
};

const SCHOOL_NAICS = { '@type': 'EducationalOrganization', naics: '611110' };

export function schoolSchema() {
  const description = PAGE_META.home.description;
  return clean({
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${SITE_URL}/#organization`,
    name: SCHOOL.name,
    alternateName: [SCHOOL.shortName, SCHOOL.hindiName, 'N.H.S. Bagodar', 'राष्ट्रीय उच्च विद्यालय बागोदर'],
    url: SITE_URL,
    logo: `${SITE_URL}/logo-full.png`,
    image: `${SITE_URL}${OG_DEFAULT}`,
    description,
    foundingDate: SCHOOL.establishedDate,
    founder: clean({
      '@type': 'Person',
      name: 'Founding teachers of National High School',
    }),
    address: SCHOOL_ADDRESS,
    geo: SCHOOL_GEO,
    telephone: SCHOOL.phones,
    email: SCHOOL.email,
    contactPoint: [
      clean({
        '@type': 'ContactPoint',
        contactType: 'admissions',
        telephone: SCHOOL.phones[0],
        email: SCHOOL.email,
        areaServed: 'IN',
        availableLanguage: ['en', 'hi'],
        hoursAvailable: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '09:00',
          closes: '15:00',
        },
      }),
    ],
    sameAs: [
      // Owners to fill in once social profiles are created.
      // 'https://www.facebook.com/nhsbagodar',
      // 'https://www.youtube.com/@nhsbagodar',
    ],
    knowsAbout: [
      'Primary education',
      'Secondary education',
      'NCERT curriculum',
      'JAC syllabus',
      'CBSE pattern',
      'Hindi medium',
      'English medium',
      'Orphan education',
      'Jharkhand education',
    ],
    award: '100% free education for orphan children (tuition, books, uniform, bus)',
    hasCredential: [
      {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'Affiliation',
        name: 'Jharkhand Academic Council (JAC)',
        recognizedBy: { '@type': 'Organization', name: 'JAC' },
        validIn: { '@type': 'AdministrativeArea', name: 'Jharkhand' },
      },
    ],
    isicVocab: false,
    naics: SCHOOL_NAICS.naics,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '16:30',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday'],
        opens: '09:00',
        closes: '14:00',
      },
    ],
    slogan: SCHOOL.motto.english,
    parentOrganization: clean({
      '@type': 'EducationalOrganization',
      name: 'National High School Trust',
      address: SCHOOL_ADDRESS,
    }),
  });
}

export function websiteSchema() {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SCHOOL.name,
    inLanguage: ['en', 'hi'],
    description: PAGE_META.home.description,
    publisher: { '@id': `${SITE_URL}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  });
}

export function localBusinessSchema() {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE_URL}/#localbusiness`,
    name: SCHOOL.name,
    image: `${SITE_URL}${OG_DEFAULT}`,
    url: SITE_URL,
    telephone: SCHOOL.phones[0],
    email: SCHOOL.email,
    priceRange: '₹₹',
    address: SCHOOL_ADDRESS,
    geo: SCHOOL_GEO,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '16:30',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday'],
        opens: '09:00',
        closes: '14:00',
      },
    ],
    areaServed: [
      { '@type': 'City', name: 'Bagodar' },
      { '@type': 'City', name: 'Giridih' },
      { '@type': 'City', name: 'Aura' },
      { '@type': 'City', name: 'Dama' },
      { '@type': 'City', name: 'Dumri' },
      { '@type': 'City', name: 'Bishungarh' },
    ],
    sameAs: [],
  });
}

export function breadcrumbSchema(items: { name: string; href: string }[]) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: canonical(it.href),
    })),
  });
}

export function faqPageSchema(items: { q: string; a: string }[]) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${SITE_URL}/faq#faqpage`,
    url: canonical('/faq'),
    inLanguage: ['en', 'hi'],
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.speakable'],
    },
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: it.a,
      },
    })),
  });
}

export function howToSchema(name: string, description: string, steps: { name: string; text: string }[]) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name,
    description,
    totalTime: 'P2D',
    inLanguage: 'en',
    step: steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  });
}

export function personSchema(p: {
  name: string;
  jobTitle?: string;
  worksFor?: string;
  image?: string;
  sameAs?: string[];
  email?: string;
  telephone?: string;
}) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    jobTitle: p.jobTitle,
    worksFor: p.worksFor ?? { '@id': `${SITE_URL}/#organization` },
    image: p.image ? canonical(p.image.replace(/^\//, '/')) : '',
    sameAs: p.sameAs,
    email: p.email,
    telephone: p.telephone,
    affiliation: { '@id': `${SITE_URL}/#organization` },
  });
}

export function itemListSchema(list: { name: string; url?: string; description?: string }[], kind = 'ItemList') {
  return clean({
    '@context': 'https://schema.org',
    '@type': kind,
    itemListElement: list.map((it, i) =>
      clean({
        '@type': 'ListItem',
        position: i + 1,
        name: it.name,
        url: it.url ? canonical(it.url) : undefined,
        description: it.description,
      }),
    ),
  });
}

export function courseSchema(c: {
  name: string;
  description: string;
  provider?: string;
  educationalLevel?: string;
  inLanguage?: string;
}) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: c.name,
    description: c.description,
    provider: { '@id': `${SITE_URL}/#organization` },
    educationalLevel: c.educationalLevel,
    inLanguage: c.inLanguage ?? 'en',
    offers: {
      '@type': 'Offer',
      category: 'Tuition',
      price: '0',
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      eligibleCustomerType: 'https://schema.org/Student',
    },
  });
}

export function governmentServiceSchema(s: { name: string; description: string; url: string }) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'GovernmentService',
    name: s.name,
    description: s.description,
    url: canonical(s.url),
    provider: { '@id': `${SITE_URL}/#organization` },
    serviceType: 'Mandatory Public Disclosure',
    areaServed: { '@type': 'AdministrativeArea', name: 'Jharkhand' },
  });
}

export function imageGallerySchema(images: { name: string; url: string; description?: string }[]) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    name: `${SCHOOL.name} — Photo album`,
    description: `Photographs from ${SCHOOL.name}, Bagodar.`,
    hasPart: images.map((img) =>
      clean({
        '@type': 'ImageObject',
        name: img.name,
        contentUrl: canonical(img.url),
        description: img.description,
        contentLocation: {
          '@type': 'Place',
          name: `${SCHOOL.name}, ${SCHOOL.location}`,
          address: SCHOOL_ADDRESS,
        },
      }),
    ),
  });
}

export function articleSchema(a: {
  headline: string;
  description: string;
  url: string;
  dateModified: string;
  datePublished?: string;
  authorName?: string;
  image?: string;
}) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.headline,
    description: a.description,
    url: canonical(a.url),
    datePublished: a.datePublished ?? a.dateModified,
    dateModified: a.dateModified,
    inLanguage: 'en',
    author: {
      '@type': 'Organization',
      name: a.authorName ?? SCHOOL.name,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: SCHOOL.name,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo-full.png` },
    },
    image: a.image ? canonical(a.image) : `${SITE_URL}${OG_DEFAULT}`,
    isPartOf: { '@id': `${SITE_URL}/#website` },
  });
}

export function eventSchema(e: { name: string; startDate: string; endDate?: string; location?: string; description?: string }) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: e.name,
    startDate: e.startDate,
    endDate: e.endDate,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: e.location
      ? { '@type': 'Place', name: e.location, address: SCHOOL_ADDRESS }
      : { '@type': 'Place', name: SCHOOL.name, address: SCHOOL_ADDRESS },
    description: e.description,
    organizer: { '@id': `${SITE_URL}/#organization` },
  });
}

/* -------------------------------------------------------------------------- */
/*  Service schema (for bus routes)                                           */
/* -------------------------------------------------------------------------- */

export function serviceSchema(s: { name: string; description: string; areaServed?: string[]; provider?: string }) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.name,
    description: s.description,
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: s.areaServed?.map((a) => ({ '@type': 'City', name: a })),
    serviceType: 'School transport',
  });
}