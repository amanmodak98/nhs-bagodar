import type { Metadata, Viewport } from 'next';
import { Cinzel, Inter, Merriweather, Noto_Serif_Devanagari } from 'next/font/google';
import './globals.css';
import { Marquee } from '@/components/site/Marquee';
import { ShlokaMarquee } from '@/components/site/ShlokaMarquee';
import { TopBar } from '@/components/site/TopBar';
import { NavBar } from '@/components/site/NavBar';
import { Footer } from '@/components/site/Footer';
import { SchoolJsonLd } from '@/components/seo/SchoolJsonLd';
import { SCHOOL } from '@/lib/content';
import { ANNOUNCEMENTS } from '@/lib/content';
import { SITE_URL, OG_DEFAULT, canonical, LAST_UPDATED } from '@/lib/seo';

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cinzel',
  display: 'swap',
  preload: true,
  fallback: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
  adjustFontFallback: true,
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Helvetica Neue', 'sans-serif'],
  adjustFontFallback: true,
});

const notoDevanagari = Noto_Serif_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '600', '700'],
  variable: '--font-noto-devanagari',
  display: 'swap',
  // Only preload on pages that show Devanagari. Skipping preload keeps the initial
  // bundle small on devices that never render Hindi (most English-only views).
  preload: false,
  fallback: ['Mukta', 'Noto Sans Devanagari', 'sans-serif'],
  adjustFontFallback: true,
});

/**
 * Merriweather — editorial body serif. Used for the principal's English quote
 * and any other long-form body serif passages (Cinzel is a display face and
 * looks spindly at paragraph length, especially in italic).
 */
const merriweather = Merriweather({
  subsets: ['latin'],
  weight: ['300', '400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-merriweather',
  display: 'swap',
  preload: false, // only used on a handful of components — not worth preloading
  fallback: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
  adjustFontFallback: true,
});

/* -------------------------------------------------------------------------- */
/*  Viewport                                                                  */
/* -------------------------------------------------------------------------- */

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#1b4332' },
    { media: '(prefers-color-scheme: dark)', color: '#122a1f' },
  ],
  colorScheme: 'light',
  interactiveWidget: 'resizes-content',
  viewportFit: 'cover',
};

/* -------------------------------------------------------------------------- */
/*  Metadata                                                                  */
/* -------------------------------------------------------------------------- */

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SCHOOL.name} — ${SCHOOL.location}, ${SCHOOL.district}, ${SCHOOL.state}`,
    template: `%s · ${SCHOOL.name}`,
  },
  description: `${SCHOOL.name} (est. ${SCHOOL.established}) — Nursery to Class 10, English medium, CBSE / JAC pattern. Smart classrooms, separate hostel, school bus. Free education for orphan children. ${SCHOOL.location}, ${SCHOOL.district}, ${SCHOOL.state} — ${SCHOOL.pincode}.`,
  applicationName: SCHOOL.name,
  authors: [{ name: SCHOOL.name, url: SITE_URL }],
  generator: 'Next.js',
  keywords: [
    'National High School',
    'National High School Bagodar',
    'school Bagodar',
    'school Giridih',
    'JAC school Bagodar',
    'CBSE school Jharkhand',
    'best school Aura Dama',
    'hostel school Jharkhand',
    'free education orphan children',
    'राष्ट्रीय उच्च विद्यालय',
    'बागोदर में स्कूल',
    'गिरिडीह में स्कूल',
    'N.H.S. Bagodar',
    'Jharkhand school admission',
  ],
  category: 'education',
  classification: 'Education, School, K-12',
  referrer: 'origin-when-cross-origin',
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
  },
  openGraph: {
    type: 'website',
    siteName: SCHOOL.name,
    locale: 'en_IN',
    alternateLocale: ['hi_IN'],
    url: canonical('/'),
    title: `${SCHOOL.name} — ${SCHOOL.location}`,
    description: `${SCHOOL.name} — Nursery to Class 10, English medium, CBSE / JAC pattern. Smart classrooms, hostel, school bus. Free for orphan children.`,
    images: [
      {
        url: OG_DEFAULT,
        width: 1200,
        height: 630,
        alt: `${SCHOOL.name} — ${SCHOOL.location}`,
        type: 'image/png',
      },
    ],
    countryName: 'India',
    emails: [SCHOOL.email],
    phoneNumbers: [...SCHOOL.phones],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@nhsbagodar',
    creator: '@nhsbagodar',
    title: `${SCHOOL.name} — ${SCHOOL.location}`,
    description: `${SCHOOL.name} — Nursery to Class 10, English medium, CBSE / JAC pattern. Free for orphan children.`,
    images: [
      {
        url: OG_DEFAULT,
        width: 1200,
        height: 630,
        alt: `${SCHOOL.name} — ${SCHOOL.location}`,
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
    nocache: false,
  },
  alternates: {
    canonical: canonical('/'),
    languages: {
      'en-IN': canonical('/'),
      'hi-IN': canonical('/'),
      'x-default': canonical('/'),
    },
    media: {
      'only screen and (max-width: 640px)': canonical('/'),
    },
  },
  appLinks: {
    web: {
      url: canonical('/'),
      should_fallback: true,
    },
  },
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/logo-nav.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: ['/favicon-32.png'],
    other: [
      { rel: 'mask-icon', url: '/logo-mark.png', color: '#1b4332' },
    ],
  },
  manifest: '/manifest.webmanifest',
  other: {
    'theme-color': '#1b4332',
    'color-scheme': 'light',
    'msapplication-TileColor': '#1b4332',
    'msapplication-TileImage': '/icon-512.png',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'default',
    'apple-mobile-web-app-title': 'NHS Bagodar',
    'mobile-web-app-capable': 'yes',
    'application-name': SCHOOL.name,
    'subject': `${SCHOOL.name} — official school website`,
    'geo.region': 'IN-JH',
    'geo.placename': `${SCHOOL.location}, ${SCHOOL.district}`,
    'geo.position': '24.05;85.85',
    'ICBM': '24.05, 85.85',
    'rating': 'general',
    'distribution': 'global',
    'revisit-after': '7 days',
    'HandheldFriendly': 'true',
    'copyright': `© ${new Date().getFullYear()} ${SCHOOL.name}. All rights reserved.`,
  },
};

/* -------------------------------------------------------------------------- */
/*  Layout                                                                    */
/* -------------------------------------------------------------------------- */

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      dir="ltr"
      className={`${cinzel.variable} ${inter.variable} ${notoDevanagari.variable} ${merriweather.variable}`}
    >
      <head>
        <meta name="format-detection" content="telephone=no" />
        <link rel="canonical" href={canonical('/')} />
        {/* PWA manifest */}
        <link rel="manifest" href="/manifest.webmanifest" />
        {/* Preconnect for performance */}
        <link rel="preconnect" href={SITE_URL} crossOrigin="" />
        <link rel="dns-prefetch" href={SITE_URL} />
        {/* GEO freshness signals */}
        <meta name="last-modified" content={LAST_UPDATED.home} />
      </head>
      <body className="min-h-screen flex flex-col bg-paper text-ink">
        {/* Global JSON-LD: EducationalOrganization + WebSite + LocalBusiness */}
        <SchoolJsonLd />
        <div className="public-site-chrome contents">
          <Marquee items={ANNOUNCEMENTS} />
          <ShlokaMarquee />
          <TopBar />
          <NavBar />
        </div>
        <main className="flex-1" id="main-content">{children}</main>
        <div className="public-site-chrome contents"><Footer /></div>
      </body>
    </html>
  );
}