import { SCHOOL, SCHOLARSHIPS } from '@/lib/content';
import { AdmissionForm } from '@/components/site/AdmissionForm';
import { StructuredData } from '@/lib/structured-data';
import { buildMetadata, breadcrumbSchema, howToSchema, LAST_UPDATED } from '@/lib/seo';
import { lastUpdatedDisplay } from '@/lib/last-updated';

export const metadata = buildMetadata({
  pageKey: 'admissions',
  lastUpdated: LAST_UPDATED.admissions,
});

export default function AdmissionsPage() {
  const howToJsonLd = howToSchema(
    'How to apply for admission to National High School, Bagodar (2026–27)',
    'Step-by-step admission procedure for Nursery to Class 10 at National High School, Bagodar. Free for orphan children. No application fee this month.',
    [
      {
        name: 'Walk in to the school office',
        text: 'Visit the school office any weekday between 09:00 and 15:00. Office hours: Mon–Sat, 08:00–16:30 IST.',
      },
      {
        name: 'Bring two photographs of the child',
        text: 'Carry two recent passport-size photographs of the child.',
      },
      {
        name: 'Carry Aadhaar card of either parent',
        text: 'Bring the Aadhaar card of the mother or father (or both). This is used only for record keeping.',
      },
      {
        name: 'Carry the birth certificate',
        text: 'Bring the original birth certificate of the child plus one self-attested photocopy.',
      },
      {
        name: 'Fill the inquiry form',
        text: 'Fill the admissions inquiry form on this page or at the school office. The office will call back within two working days.',
      },
      {
        name: 'Confirm admission',
        text: 'Visit the office once more to confirm admission, complete fee payment, and collect the school calendar and bus timetable (if applicable).',
      },
    ],
  );

  return (
    <>
      <StructuredData id="ld-admissions-howto" schema={howToJsonLd} />
      <StructuredData
        id="ld-admissions-breadcrumb"
        schema={breadcrumbSchema([{ name: 'Home', href: '/' }, { name: 'Admissions', href: '/admissions' }])}
      />
      <header className="bg-paper border-b border-rule">
        <div className="max-w-edition mx-auto px-4 xs:px-6 pt-12 pb-10">
          <div className="grid grid-cols-12 gap-8 items-end">
            <div className="col-span-12 md:col-span-8">
              <div className="eyebrow">Admissions 2026–27</div>
              <h1 className="font-display text-fluid-4xl text-ink mt-3 leading-[1.05]">
                Application for {SCHOOL.levels}.
              </h1>
              <p className="mt-5 text-lg text-slate-700 max-w-reading">
                Applications are open year-round at the school office. This month — admission fee is waived for every applicant. Bring two photographs, Aadhaar card of parent, and birth certificate.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="pill pill-amber">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Free admission this month
                </span>
                <span className="pill pill-forest">No application fee</span>
                <span className="pill">100% free for orphan children</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="border-b border-rule">
        <div className="max-w-edition mx-auto px-4 xs:px-6 py-12 md:py-16 grid grid-cols-12 gap-10">
          {/* Left: form */}
          <div className="col-span-12 md:col-span-7">
            <div className="eyebrow">Apply</div>
            <h2 className="font-display text-2xl text-ink mt-2 mb-1">Inquiry form</h2>
            <p className="text-sm text-slate-600 mb-6">
              Submissions are routed to the admissions office. The office will call you back within two working days.
            </p>
            <AdmissionForm />
          </div>

          {/* Right: scholarships + contact */}
          <aside className="col-span-12 md:col-span-5 space-y-8">
            <div>
              <div className="eyebrow">Scholarships & concessions</div>
              <ul className="mt-3 divide-y divide-rule-soft border-y border-rule-soft">
                {SCHOLARSHIPS.map((s) => (
                  <li key={s.title} className="py-3">
                    <h3 className="font-display text-base text-ink">{s.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{s.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-hair bg-forest-800 text-sand-100 border-forest-800">
              <div className="eyebrow text-amber-400 mb-3">Questions first?</div>
              <p className="text-sm text-sand-200/90 leading-relaxed mb-4">
                Call {SCHOOL.phones[0]} between 09:00 and 15:00 on weekdays. Or walk in — the admissions desk is at the front gate.
              </p>
              <div className="flex flex-wrap gap-2">
                <a href={`tel:${SCHOOL.phones[0].replace(/\s/g, '')}`} className="btn-primary bg-amber-500 border-amber-500 hover:bg-amber-600 text-sm">
                  Call {SCHOOL.phones[0]}
                </a>
                <a
                  href={`https://wa.me/${SCHOOL.whatsapp.replace(/[^0-9]/g, '')}`}
                  className="btn-secondary text-sand-100 border-sand-100 hover:bg-sand-100 hover:text-forest-800 text-sm"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}