'use client';

import { useEffect, useState } from 'react';
import type { Disclosure, DisclosureCategory } from '@/lib/types';
import { SCHOOL } from '@/lib/content';

const SECTION_FOR: Record<DisclosureCategory, string> = {
  'affiliation-letter': 'general',
  'society-registration': 'documents',
  noc: 'documents',
  'annual-report': 'result',
  'student-teacher-ratio': 'staff',
  'fire-safety': 'infrastructure',
  'building-safety': 'infrastructure',
  'water-sanitation': 'infrastructure',
  'fee-structure': 'academic',
  'academic-calendar': 'academic',
};

const CATEGORY_GROUPS: { id: string; title: string; intro: string }[] = [
  { id: 'general', title: 'General Information', intro: 'Name, address, principal, contact, and affiliated board.' },
  { id: 'documents', title: 'Documents & Affiliation Status', intro: 'Affiliation letter, society registration, NOC, recognition certificate.' },
  { id: 'result', title: 'Result & Academic Performance', intro: 'Annual academic result and quality assurance report.' },
  { id: 'staff', title: 'Staff (Teaching)', intro: 'Faculty list and staff details.' },
  { id: 'infrastructure', title: 'Infrastructure & Facilities', intro: 'Building plan, fire safety, building safety, water & sanitation.' },
  { id: 'academic', title: 'Academic Calendar, Fee Structure & Curriculum', intro: 'Term dates, fees, and curriculum documents.' },
];

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
}

export function DisclosureDocuments() {
  const [disclosures, setDisclosures] = useState<Disclosure[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    async function load() {
      try {
        const response = await fetch('/api/disclosure', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('Disclosures unavailable');
        const { items } = await response.json();
        if (!controller.signal.aborted) setDisclosures(items);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  return (
    <>
      <header className="bg-paper border-b border-rule">
        <div className="max-w-edition mx-auto px-4 xs:px-6 pt-12 pb-10">
          <div className="grid grid-cols-12 gap-8 items-end">
            <div className="col-span-12 md:col-span-8">
              <div className="eyebrow">Mandatory Public Disclosure</div>
              <h1 className="font-display text-fluid-4xl text-ink mt-3 leading-[1.05]">
                Every document, downloadable.
              </h1>
              <p className="mt-5 text-lg text-slate-700 max-w-reading">
                This page is published in compliance with CBSE Affiliation Bye-Laws §13 and the Jharkhand State Education Act. Published documents are available for download below.
              </p>
            </div>
            <div className="col-span-12 md:col-span-4">
              <div className="card-hair">
                <div className="eyebrow mb-2">Last updated</div>
                {disclosures?.length ? (
                  <>
                    <p className="text-sm text-slate-700">{fmtDate(disclosures[0].updatedAt)}</p>
                    <p className="text-xs text-slate-500 mt-2">{disclosures.length} {disclosures.length === 1 ? 'document' : 'documents'} on file.</p>
                  </>
                ) : <p className="text-sm text-slate-700">{disclosures ? 'No documents on file.' : '—'}</p>}
              </div>
            </div>
          </div>
        </div>
      </header>

      <section>
        <div className="max-w-edition mx-auto px-4 xs:px-6 py-12 md:py-16 space-y-12">
          {error && <p role="alert">Disclosures could not be loaded. <button className="btn-link" onClick={() => setAttempt(value => value + 1)}>Try again</button></p>}
          {!error && disclosures === null && <p role="status">Loading disclosures…</p>}
          {disclosures && CATEGORY_GROUPS.map((group) => {
            const documents = disclosures.filter(doc => (SECTION_FOR[doc.category] ?? 'general') === group.id);
            if (!documents.length) return null;
            return (
              <article key={group.id} id={group.id} className="grid grid-cols-12 gap-6 md:gap-10">
                <header className="col-span-12 md:col-span-4">
                  <div className="eyebrow">{`Section ${group.id}`}</div>
                  <h2 className="font-display text-2xl text-ink mt-2">{group.title}</h2>
                  <p className="text-sm text-slate-600 mt-2">{group.intro}</p>
                </header>
                <div className="col-span-12 md:col-span-8">
                  <ul className="divide-y divide-rule border-y border-rule">
                    {documents.map((d) => (
                      <li key={d.id} className="py-4 flex flex-wrap items-start gap-4">
                        <div className="flex-1 min-w-0 break-words">
                          <h3 className="font-display text-base text-ink">{d.documentTitle}</h3>
                          {d.description && (
                            <p className="text-sm text-slate-600 mt-1">{d.description}</p>
                          )}
                          <p className="text-xs text-slate-500 mt-1 font-mono">
                            Updated {fmtDate(d.updatedAt)}
                          </p>
                        </div>
                        <a href={d.fileUrl} className="btn-link whitespace-nowrap">
                          Download document →
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
          <p className="text-xs text-slate-500">General school information is available on the{' '}
            <a href="/about" className="text-forest-800 underline underline-offset-2">About page</a>. Office hours are {SCHOOL.hours.office}.
          </p>
        </div>
      </section>
    </>
  );
}
