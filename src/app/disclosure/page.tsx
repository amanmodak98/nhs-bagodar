import { DisclosureDocuments } from '@/components/site/DisclosureDocuments';
import { SCHOOL } from '@/lib/content';
import { StructuredData } from '@/lib/structured-data';
import {
  buildMetadata,
  breadcrumbSchema,
  governmentServiceSchema,
  LAST_UPDATED,
} from '@/lib/seo';

export const metadata = buildMetadata({
  pageKey: 'disclosure',
  lastUpdated: LAST_UPDATED.disclosure,
});

export default function DisclosurePage() {
  const disclosureJsonLd = governmentServiceSchema({
    name: `${SCHOOL.name} — Mandatory Public Disclosure`,
    description:
      'Mandatory public disclosure documents for National High School, Bagodar — society registration, NOC, fire safety, building safety, sanitation, fee structure, academic calendar.',
    url: '/disclosure',
  });

  return (
    <>
      <StructuredData id="ld-disclosure" schema={disclosureJsonLd} />
      <StructuredData
        id="ld-disclosure-breadcrumb"
        schema={breadcrumbSchema([
          { name: 'Home', href: '/' },
          { name: 'Disclosure', href: '/disclosure' },
        ])}
      />

      <DisclosureDocuments />
    </>
  );
}
