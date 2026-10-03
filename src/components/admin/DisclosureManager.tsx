'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Disclosure, DisclosureCategory } from '@/lib/types';
import { FileUploader } from '@/components/admin/FileUploader';
import { AdminInput, AdminTextarea, AdminSelect } from '@/components/admin/AdminField';
import { AdminTable } from '@/components/admin/AdminTable';

const CATEGORIES: { id: DisclosureCategory; label: string }[] = [
  { id: 'society-registration', label: 'Society Registration' },
  { id: 'noc', label: 'No Objection Certificate (NOC)' },
  { id: 'fire-safety', label: 'Fire Safety Certificate' },
  { id: 'building-safety', label: 'Building Safety Certificate' },
  { id: 'water-sanitation', label: 'Water & Sanitation' },
  { id: 'fee-structure', label: 'Fee Structure' },
  { id: 'academic-calendar', label: 'Academic Calendar' },
  { id: 'student-teacher-ratio', label: 'Student–Teacher Ratio' },
  { id: 'affiliation-letter', label: 'Affiliation Letter' },
  { id: 'annual-report', label: 'Annual Report' },
];

export function DisclosureManager({ initial }: { initial: Disclosure[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState({
    documentTitle: '',
    category: 'affiliation-letter' as DisclosureCategory,
    description: '',
    fileUrl: '',
    updatedAt: new Date().toISOString().slice(0, 10),
  });
  const [error, setError] = useState<string | null>(null);

  async function add() {
    setError(null);
    try {
      const res = await fetch('/api/admin/disclosure', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(draft),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Add failed (${res.status})`);
      }
      const data = await res.json();
      setItems((p) => [{ ...draft, id: data.id }, ...p]);
      setDraft({ ...draft, documentTitle: '', description: '', fileUrl: '' });
      router.refresh();
    } catch (e: any) {
      setError(e?.message || 'Failed to add disclosure.');
    }
  }

  async function remove(id: number) {
    if (!confirm('Delete this disclosure? The PDF URL will no longer be reachable from the public page.')) return;
    setItems((p) => p.filter((x) => x.id !== id));
    await fetch('/api/admin/disclosure', {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-10">
      <section className="card-hair p-4 md:p-6">
        <h2 className="font-display text-base md:text-lg text-ink mb-4">Upload disclosure</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminInput
            id="doc-title"
            label="Document title"
            span={2}
            value={draft.documentTitle}
            onChange={(e) => setDraft({ ...draft, documentTitle: e.target.value })}
          />
          <AdminSelect
            id="doc-category"
            label="Category"
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value as DisclosureCategory })}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </AdminSelect>
          <AdminInput
            id="doc-updated"
            type="date"
            label="Last updated"
            value={draft.updatedAt}
            onChange={(e) => setDraft({ ...draft, updatedAt: e.target.value })}
          />
          <AdminTextarea
            id="doc-desc"
            label="Description"
            span={2}
            rows={2}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          />
          <div className="md:col-span-2">
            <label className="block text-xs uppercase tracking-institutional text-amber-600 font-semibold">
              Upload PDF
            </label>
            <div className="mt-1 flex items-center gap-3 flex-wrap">
              <FileUploader
                folder="disclosures"
                accept=".pdf,.doc,.docx"
                label="Upload to R2"
                onUploaded={(info) => setDraft((d) => ({ ...d, fileUrl: info.url }))}
              />
              {draft.fileUrl && (
                <div className="flex items-center gap-2 text-xs text-slate-600 min-w-0">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="text-forest-800 shrink-0"
                    aria-hidden
                  >
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span
                    className="font-mono truncate max-w-[200px] xs:max-w-[280px]"
                    title={draft.fileUrl}
                  >
                    {draft.fileUrl}
                  </span>
                </div>
              )}
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Or paste an external URL below if the file lives outside R2.</p>
            <input
              value={draft.fileUrl}
              onChange={(e) => setDraft({ ...draft, fileUrl: e.target.value })}
              className="input-rule min-h-[44px] md:min-h-0 w-full text-base md:text-sm mt-2 font-mono py-2.5 md:py-1"
              placeholder="https://files.nhsbagodar.in/disclosures/society-registration.pdf"
            />
          </div>
        </div>
        {error && (
          <div role="alert" className="mt-3 text-sm text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2">
            {error}
          </div>
        )}
        <button
          onClick={add}
          disabled={!draft.documentTitle || !draft.fileUrl}
          className="btn-primary mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Publish disclosure
        </button>
      </section>

      <section>
        <h2 className="font-display text-base md:text-lg text-ink mb-4">All disclosures ({items.length})</h2>
        <AdminTable
          getRowKey={(d) => d.id}
          rows={items}
          emptyMessage="No disclosures uploaded yet."
          columns={[
            {
              key: 'updated',
              label: 'Updated',
              render: (d) => (
                <span className="font-display text-amber-600">
                  {new Date(d.updatedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              ),
              cellClassName: 'font-display text-amber-600 w-32',
              mobileHide: true,
            },
            {
              key: 'title',
              label: 'Title',
              render: (d) => <span className="text-ink font-medium">{d.documentTitle}</span>,
            },
            {
              key: 'category',
              label: 'Category',
              render: (d) => <span className="pill text-[10px]">{d.category}</span>,
              mobileHide: true,
            },
            {
              key: 'actions',
              label: 'Actions',
              headerClassName: 'text-right',
              cellClassName: 'text-right',
              render: (d) => (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <a
                    href={d.fileUrl}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center min-h-[44px] md:min-h-0 px-3 text-xs text-forest-800 hover:underline"
                  >
                    Open PDF ↗
                  </a>
                  <button
                    onClick={() => remove(d.id)}
                    className="inline-flex items-center min-h-[44px] md:min-h-0 px-3 text-xs text-amber-700 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}