'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Notice, NoticeCategory } from '@/lib/types';
import { AdminInput, AdminTextarea, AdminSelect, AdminCheckbox } from '@/components/admin/AdminField';
import { AdminTable } from '@/components/admin/AdminTable';

const CATEGORIES: NoticeCategory[] = ['admissions', 'academic', 'holiday', 'event', 'circular', 'exam', 'general'];

export function NoticeManager({ initialNotices }: { initialNotices: Notice[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialNotices);
  const [draft, setDraft] = useState({
    title: '',
    category: 'general' as NoticeCategory,
    body: '',
    fileUrl: '',
    isActive: true,
    publishDate: new Date().toISOString().slice(0, 10),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setError(null);
    setSaving(true);
    try {
      const res = await fetch('/api/admin/notices', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(draft),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setItems((prev) => [{ ...draft, id: data.id, createdAt: new Date().toISOString() }, ...prev]);
      setDraft({ ...draft, title: '', body: '', fileUrl: '' });
      router.refresh();
    } catch (err) {
      setError('Could not create notice.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(n: Notice) {
    const updated = { ...n, isActive: !n.isActive };
    setItems((prev) => prev.map((x) => (x.id === n.id ? updated : x)));
    await fetch('/api/admin/notices', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(updated),
    });
  }

  async function remove(id: number) {
    if (!confirm('Delete this notice? This cannot be undone.')) return;
    setItems((prev) => prev.filter((x) => x.id !== id));
    await fetch('/api/admin/notices', {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id }),
    });
  }

  return (
    <div className="space-y-10">
      {/* New notice form */}
      <section className="card-hair p-4 md:p-6">
        <h2 className="font-display text-base md:text-lg text-ink mb-4">New notice</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminInput
            id="notice-title"
            label="Title"
            span={2}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <AdminSelect
            id="notice-category"
            label="Category"
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value as NoticeCategory })}
          >
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </AdminSelect>
          <AdminInput
            id="notice-date"
            type="date"
            label="Publish date"
            value={draft.publishDate}
            onChange={(e) => setDraft({ ...draft, publishDate: e.target.value })}
          />
          <AdminTextarea
            id="notice-body"
            label="Body"
            span={2}
            rows={4}
            value={draft.body}
            onChange={(e) => setDraft({ ...draft, body: e.target.value })}
          />
          <AdminInput
            id="notice-file"
            label={
              <>
                Attachment URL{' '}
                <span className="text-slate-400 normal-case tracking-normal">(PDF in R2, optional)</span>
              </>
            }
            span={2}
            value={draft.fileUrl}
            onChange={(e) => setDraft({ ...draft, fileUrl: e.target.value })}
            placeholder="/files/circular.pdf or https://..."
            className="font-mono"
            hint="Upload PDF to Cloudflare R2 bucket (production) — file URL goes here. In development you can paste any path."
          />
          <div className="md:col-span-2">
            <AdminCheckbox
              id="notice-active"
              label="Publish as active notice"
              checked={draft.isActive}
              onChange={(v) => setDraft({ ...draft, isActive: v })}
            />
          </div>
        </div>
        {error && (
          <div role="alert" className="mt-3 text-sm text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2">
            {error}
          </div>
        )}
        <div className="mt-4">
          <button
            onClick={create}
            disabled={saving || !draft.title || !draft.body}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Publishing…' : 'Publish notice'}
          </button>
        </div>
      </section>

      {/* Existing notices */}
      <section>
        <h2 className="font-display text-base md:text-lg text-ink mb-4">All notices ({items.length})</h2>
        <AdminTable
          getRowKey={(n) => n.id}
          rows={items}
          showRowIndex
          emptyMessage="No notices published yet."
          columns={[
            {
              key: 'date',
              label: 'Date',
              render: (n) => (
                <span className="font-display text-amber-600">
                  {new Date(n.publishDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              ),
              cellClassName: 'font-display text-amber-600 w-32',
              mobileHide: true,
            },
            {
              key: 'title',
              label: 'Title',
              render: (n) => <span className="text-ink font-medium">{n.title}</span>,
            },
            {
              key: 'category',
              label: 'Category',
              render: (n) => <span className="pill text-[10px]">{n.category}</span>,
              mobileHide: true,
            },
            {
              key: 'status',
              label: 'Status',
              render: (n) => (
                <span className={'pill text-[10px] ' + (n.isActive ? 'pill-forest' : '')}>
                  {n.isActive ? 'Active' : 'Archived'}
                </span>
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              headerClassName: 'text-right',
              cellClassName: 'text-right',
              render: (n) => (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    onClick={() => toggleActive(n)}
                    className="inline-flex items-center min-h-[44px] md:min-h-0 px-3 text-xs text-forest-800 hover:underline"
                  >
                    {n.isActive ? 'Archive' : 'Publish'}
                  </button>
                  <button
                    onClick={() => remove(n.id)}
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