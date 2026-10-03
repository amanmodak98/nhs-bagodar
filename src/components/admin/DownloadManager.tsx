'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileUploader } from '@/components/admin/FileUploader';
import { AdminInput, AdminSelect, AdminTextarea } from '@/components/admin/AdminField';
import { AdminTable } from '@/components/admin/AdminTable';

interface Download {
  id: number;
  title: string;
  titleHi?: string | null;
  category: string;
  description?: string | null;
  fileUrl: string;
  r2Key?: string | null;
  fileSize?: number | null;
  updatedAt: string;
}

const CATEGORIES = [
  { id: 'admissions', label: 'Admissions' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'book-list', label: 'Book List' },
  { id: 'academic', label: 'Academic Calendar' },
  { id: 'transport', label: 'Transport' },
  { id: 'hostel', label: 'Hostel' },
  { id: 'scholarships', label: 'Scholarships' },
  { id: 'general', label: 'General' },
];

type SourceMode = 'upload' | 'url';

function fmtDate(iso?: string) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
}

function fmtSize(bytes?: number | null) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function DownloadManager({ initial }: { initial: Download[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [mode, setMode] = useState<SourceMode>('upload');
  const [draft, setDraft] = useState({
    title: '',
    titleHi: '',
    category: 'general',
    description: '',
    fileUrl: '',
    r2Key: '',
    fileSize: 0,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = !!draft.title.trim() && !!draft.fileUrl.trim() && !saving;

  async function create() {
    setError(null);
    if (!draft.title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!draft.fileUrl.trim()) {
      setError(mode === 'upload' ? 'Upload a file first, then publish.' : 'File URL is required.');
      return;
    }
    setSaving(true);
    try {
      const r = await fetch('/api/admin/downloads', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: draft.title.trim(),
          titleHi: draft.titleHi.trim() || null,
          category: draft.category,
          description: draft.description.trim() || null,
          fileUrl: draft.fileUrl.trim(),
          r2Key: draft.r2Key || null,
          fileSize: draft.fileSize || null,
          updatedAt: new Date().toISOString().slice(0, 10),
        }),
      });
      const data = await r.json().catch(() => ({} as any));
      if (!r.ok) {
        throw new Error(data.error || `Failed (${r.status})`);
      }
      const created: Download = {
        id: data.id,
        title: draft.title.trim(),
        titleHi: draft.titleHi.trim() || null,
        category: draft.category,
        description: draft.description.trim() || null,
        fileUrl: draft.fileUrl.trim(),
        r2Key: draft.r2Key || null,
        fileSize: draft.fileSize || null,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setItems((p) => [created, ...p]);
      setDraft({ title: '', titleHi: '', category: 'general', description: '', fileUrl: '', r2Key: '', fileSize: 0 });
      setMode('upload');
      router.refresh();
    } catch (e: any) {
      setError(e?.message || 'Failed to publish.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number) {
    if (!confirm('Delete this download?')) return;
    const snapshot = items;
    setItems((p) => p.filter((x) => x.id !== id));
    try {
      const r = await fetch('/api/admin/downloads', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id }),
      });
      if (!r.ok) throw new Error(`Delete failed (${r.status})`);
      router.refresh();
    } catch (e: any) {
      setItems(snapshot);
      setError(e?.message || 'Failed to delete.');
    }
  }

  return (
    <div className="space-y-10">
      <section className="card-hair p-4 md:p-6">
        <header className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <h2 className="font-display text-base md:text-lg text-ink">Publish a download</h2>
          <span className="text-[10px] uppercase tracking-institutional text-amber-600 font-semibold">
            File source
          </span>
        </header>

        {/* Source-mode toggle — touch-friendly */}
        <div
          className="flex items-stretch border border-rule w-fit mb-5 overflow-hidden"
          role="tablist"
          aria-label="File source"
        >
          {(['upload', 'url'] as const).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMode(m);
                  if (m === 'url') setDraft((d) => ({ ...d, fileUrl: '', r2Key: '', fileSize: 0 }));
                }}
                className={
                  'inline-flex items-center justify-center min-h-[44px] md:min-h-0 px-4 py-2 text-xs font-semibold tracking-wide uppercase ' +
                  (active
                    ? 'bg-forest-800 text-sand-100'
                    : 'text-ink hover:bg-sand-50')
                }
              >
                {m === 'upload' ? 'Upload to R2' : 'External URL'}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminInput
            id="dl-title-en"
            label={
              <>
                Title (English){' '}
                <span className="text-amber-700" aria-hidden>*</span>
              </>
            }
            required
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            placeholder="e.g. Admission Form 2026–27"
          />
          <AdminInput
            id="dl-title-hi"
            label="Title (Hindi) · शीर्षक"
            value={draft.titleHi}
            onChange={(e) => setDraft({ ...draft, titleHi: e.target.value })}
            placeholder="प्रवेश फॉर्म 2026–27"
          />
          <AdminSelect
            id="dl-category"
            label="Category"
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </AdminSelect>
          <AdminInput
            id="dl-desc"
            label="Description"
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            placeholder="Short note shown on /downloads"
          />

          {/* File source — depends on mode */}
          <div className="md:col-span-2">
            {mode === 'upload' ? (
              <>
                <label className="block text-xs uppercase tracking-institutional text-amber-600 font-semibold">
                  File · Upload to Cloudflare R2 <span className="text-amber-700">*</span>
                </label>
                <div className="mt-1 flex items-center gap-3 flex-wrap">
                  <FileUploader
                    folder={draft.category}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png"
                    label={draft.fileUrl ? 'Replace file' : 'Choose file'}
                    onUploaded={(info) =>
                      setDraft((d) => ({ ...d, fileUrl: info.url, r2Key: info.key, fileSize: info.size }))
                    }
                  />
                  {draft.fileUrl && (
                    <div className="flex items-center gap-3 text-xs text-slate-600 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 text-forest-800">
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          aria-hidden
                        >
                          <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Uploaded to R2
                      </span>
                      <span className="font-mono truncate max-w-[200px] xs:max-w-[300px]" title={draft.fileUrl}>
                        {draft.fileUrl}
                      </span>
                      {draft.fileSize ? <span className="pill text-[10px]">{fmtSize(draft.fileSize)}</span> : null}
                      <button
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, fileUrl: '', r2Key: '', fileSize: 0 }))}
                        className="inline-flex items-center min-h-[44px] md:min-h-0 px-2 text-amber-700 hover:underline"
                      >
                        remove
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Stored in the <code className="font-mono">nhs-bagodar-files</code> R2 bucket, served via{' '}
                  <code className="font-mono">/api/files/&lt;key&gt;</code>. Max 10 MB per upload.
                </p>
              </>
            ) : (
              <AdminInput
                id="dl-url"
                label={
                  <>
                    External URL <span className="text-amber-700">*</span>
                  </>
                }
                required
                value={draft.fileUrl}
                onChange={(e) => setDraft({ ...draft, fileUrl: e.target.value })}
                placeholder="https://example.com/file.pdf"
                className="font-mono"
                hint="Use this only if the file already lives on a CDN or another host."
              />
            )}
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-3 text-sm text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2">
            {error}
          </div>
        )}

        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={create}
            disabled={!canSubmit}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Publishing…' : 'Publish download'}
          </button>
          {mode === 'upload' && !draft.fileUrl && (
            <span className="text-xs text-slate-500 italic">Pick a file to enable publishing.</span>
          )}
        </div>
      </section>

      <section>
        <h2 className="font-display text-base md:text-lg text-ink mb-4">All downloads ({items.length})</h2>
        <AdminTable
          getRowKey={(d) => d.id}
          rows={items}
          emptyMessage="No downloads yet. Use the form above to publish the first one."
          columns={[
            {
              key: 'updated',
              label: 'Updated',
              render: (d) => (
                <span className="font-display text-amber-600">{fmtDate(d.updatedAt)}</span>
              ),
              cellClassName: 'font-display text-amber-600 w-28',
              mobileHide: true,
            },
            {
              key: 'title',
              label: 'Title',
              render: (d) => (
                <div>
                  <div className="text-ink font-medium">{d.title}</div>
                  {d.titleHi && <div className="hindi-body text-xs text-slate-500 italic">{d.titleHi}</div>}
                </div>
              ),
            },
            {
              key: 'category',
              label: 'Category',
              render: (d) => (
                <span className="pill text-[10px]">
                  {CATEGORIES.find((c) => c.id === d.category)?.label || d.category}
                </span>
              ),
              mobileHide: true,
            },
            {
              key: 'source',
              label: 'Source',
              render: (d) => {
                const isR2 = !!d.r2Key || (d.fileUrl || '').startsWith('/api/files/');
                return (
                  <span className={'pill text-[10px] ' + (isR2 ? 'pill-forest' : '')}>
                    {isR2 ? 'R2' : 'URL'}
                    {d.fileSize ? ` · ${fmtSize(d.fileSize)}` : ''}
                  </span>
                );
              },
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
                    Open ↗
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