/**
 * Server component that emits the global JSON-LD payloads every page needs:
 *   - EducationalOrganization (school identity, address, contact, motto)
 *   - WebSite (with SearchAction)
 *   - LocalBusiness (geo, opening hours, area served)
 *
 * Inject once in the root layout. Static-rendered, safe for output: 'export'.
 */

import { schoolSchema, websiteSchema, localBusinessSchema } from '@/lib/seo';
import { StructuredData } from '@/lib/structured-data';

export function SchoolJsonLd() {
  return (
    <>
      <StructuredData id="ld-school" schema={schoolSchema()} />
      <StructuredData id="ld-website" schema={websiteSchema()} />
      <StructuredData id="ld-localbusiness" schema={localBusinessSchema()} />
    </>
  );
}