import { FacilitiesList } from '@/components/site/FacilitiesList';
import { StructuredData } from '@/lib/structured-data';
import { buildMetadata, breadcrumbSchema, itemListSchema, LAST_UPDATED } from '@/lib/seo';
import { lastUpdatedDisplay } from '@/lib/last-updated';

export const metadata = buildMetadata({
  pageKey: 'facilities',
  lastUpdated: LAST_UPDATED.facilities,
});

export default function FacilitiesPage() {
  return (
    <>
      <StructuredData
        id="ld-facilities-breadcrumb"
        schema={breadcrumbSchema([{ name: 'Home', href: '/' }, { name: 'Facilities', href: '/facilities' }])}
      />
      <header className="bg-paper border-b border-rule">
        <div className="max-w-edition mx-auto px-4 xs:px-6 pt-12 pb-10">
          <div className="grid grid-cols-12 gap-8 items-end">
            <div className="col-span-12 md:col-span-8">
              <div className="eyebrow">Facilities</div>
              <h1 className="font-display text-fluid-4xl text-ink mt-3 leading-[1.05]">
                Each in daily use. Since the date below.
              </h1>
              <p className="mt-5 text-lg text-slate-700 max-w-reading">
                Schools love to list twenty facilities. We list only what is actually in use on campus.
                Each one has a date it became operational, and that date is published alongside the photo.
              </p>
            </div>
          </div>
        </div>
      </header>

      <FacilitiesList />
    </>
  );
}
