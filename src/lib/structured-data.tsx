/**
 * Tiny server component that serialises a JSON-LD object into the document head.
 * Strips undefined/null keys via the `clean()` helper in seo.ts.
 *
 * Usage in a server component:
 *   import { StructuredData } from '@/lib/structured-data';
 *   import { faqPageSchema } from '@/lib/seo';
 *   return (
 *     <>
 *       <StructuredData schema={faqPageSchema([...])} />
 *       <Page />
 *     </>
 *   );
 */

import { clean } from './seo';

interface StructuredDataProps {
  schema: Record<string, unknown> | Record<string, unknown>[];
  /** Optional override id (so multiple blocks on the same page get distinct script IDs). */
  id?: string;
}

export function StructuredData({ schema, id }: StructuredDataProps) {
  const payload = Array.isArray(schema) ? schema.map((s) => clean(s)) : clean(schema);
  const json = JSON.stringify(payload).replace(/</g, '\\u003c');
  return (
    <script
      type="application/ld+json"
      id={id}
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}