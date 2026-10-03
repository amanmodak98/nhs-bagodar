'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Faculty, FacultyDesignation } from '@/lib/types';
import { FileUploader } from '@/components/admin/FileUploader';
import { AdminInput, AdminSelect, AdminCheckbox } from '@/components/admin/AdminField';
import { AdminTable } from '@/components/admin/AdminTable';

const DESIGNATIONS: FacultyDesignation[] = ['Principal', 'Vice Principal', 'Senior Teacher', 'PRT', 'TGT', 'PGT', 'Computer Instructor', 'Hostel Warden', 'Administrative Officer'];

export function FacultyManager({ initial }: { initial: Faculty[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState({
    name: '', designation: 'TGT' as FacultyDesignation, qualification: '',
    subject: '', joinedYear: new Date().getFullYear(), orderIndex: 99, imageUrl: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = !!draft.name.trim() && !!draft.qualification.trim() && !saving;

  async function add() {
    setError(null);
    if (!draft.name.trim() || !draft.qualification.trim()) {
      setError('Name and qualification are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/faculty', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: draft.name.trim(),
          designation: draft.designation,
          qualification: draft.qualification.trim(),
          subject: draft.subject.trim(),
          joinedYear: Number(draft.joinedYear) || new Date().getFullYear(),
          orderIndex: Number(draft.orderIndex) || 99,
          imageUrl: draft.imageUrl || undefined,
        }),
      });
      const data = await res.json().catch(() => ({} as any));
      if (!res.ok) {
        throw new Error(data.error || `Add failed (${res.status})`);
      }
      if (!data.id) throw new Error('Server did not return an id');
      const created: Faculty = {
        id: data.id,
        name: draft.name.trim(),
        designation: draft.designation,
        qualification: draft.qualification.trim(),
        subject: draft.subject.trim(),
        joinedYear: Number(draft.joinedYear) || new Date().getFullYear(),
        orderIndex: Number(draft.orderIndex) || 99,
        imageUrl: draft.imageUrl || undefined,
      };
      setItems((p) => [...p, created]);
      setDraft((d) => ({ ...d, name: '', qualification: '', subject: '', imageUrl: '' }));
      router.refresh();
    } catch (e: any) {
      setError(e?.message || 'Failed to add faculty.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number) {
    if (!confirm('Remove this faculty entry?')) return;
    const snapshot = items;
    setItems((p) => p.filter((x) => x.id !== id));
    try {
      const r = await fetch('/api/admin/faculty', {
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

  const sorted = [...items].sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div className="space-y-10">
      <section className="card-hair p-4 md:p-6">
        <h2 className="font-display text-base md:text-lg text-ink mb-4">Add faculty</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminInput
            id="fac-name"
            label={
              <>
                Name <span className="text-amber-700" aria-hidden>*</span>
              </>
            }
            required
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            placeholder="e.g. Sri Rajesh Kumar Mahto"
          />
          <AdminSelect
            id="fac-designation"
            label="Designation"
            value={draft.designation}
            onChange={(e) => setDraft({ ...draft, designation: e.target.value as FacultyDesignation })}
          >
            {DESIGNATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
          </AdminSelect>
          <AdminInput
            id="fac-qualification"
            label={
              <>
                Qualification <span className="text-amber-700" aria-hidden>*</span>
              </>
            }
            required
            value={draft.qualification}
            onChange={(e) => setDraft({ ...draft, qualification: e.target.value })}
            placeholder="e.g. M.A. (English), B.Ed."
          />
          <AdminInput
            id="fac-subject"
            label="Subject"
            value={draft.subject}
            onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
            placeholder="e.g. Mathematics"
          />
          <AdminInput
            id="fac-joined"
            type="number"
            label="Joined"
            min={2010}
            max={2030}
            value={draft.joinedYear}
            onChange={(e) => setDraft({ ...draft, joinedYear: Number(e.target.value) })}
            className="font-mono"
          />
          <AdminInput
            id="fac-order"
            type="number"
            label="Display order"
            min={1}
            max={999}
            value={draft.orderIndex}
            onChange={(e) => setDraft({ ...draft, orderIndex: Number(e.target.value) })}
            className="font-mono"
          />
          <div className="md:col-span-2">
            <label className="block text-xs uppercase tracking-institutional text-amber-600 font-semibold">
              Photograph
            </label>
            <div className="mt-1 flex items-center gap-3 flex-wrap">
              <FileUploader
                folder="faculty"
                accept="image/jpeg,image/png,image/webp"
                label="Upload photo"
                onUploaded={(info) => setDraft((d) => ({ ...d, imageUrl: info.url }))}
              />
              {draft.imageUrl && (
                <div className="flex items-center gap-2 text-xs text-slate-600 min-w-0">
                  <span className="font-mono truncate max-w-[200px] xs:max-w-[280px]" title={draft.imageUrl}>
                    {draft.imageUrl}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, imageUrl: '' }))}
                    className="inline-flex items-center min-h-[44px] md:min-h-0 px-2 text-amber-700 hover:underline"
                  >
                    clear
                  </button>
                </div>
              )}
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              Recommended 800×800 px, JPG/PNG/WEBP. Image is shown on the public /faculty page.
            </p>
          </div>
        </div>
        {error && (
          <div role="alert" className="mt-3 text-sm text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2">
            {error}
          </div>
        )}
        <div className="mt-4 flex items-center gap-3">
          <button onClick={add} disabled={!canSubmit} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
            {saving ? 'Adding…' : 'Add faculty'}
          </button>
          <span className="text-xs text-slate-500">
            Updates <code className="font-mono">/api/admin/faculty</code> on D1.
          </span>
        </div>
      </section>

      <section>
        <h2 className="font-display text-base md:text-lg text-ink mb-4">All faculty ({items.length})</h2>
        <AdminTable
          getRowKey={(f) => f.id}
          rows={sorted}
          emptyMessage="No faculty records published yet."
          showRowIndex
          columns={[
            {
              key: 'name',
              label: 'Name',
              render: (f) => (
                <div>
                  <div className="text-ink font-medium">{f.name}</div>
                  <div className="text-xs text-slate-500">{f.qualification}</div>
                </div>
              ),
            },
            {
              key: 'designation',
              label: 'Designation',
              render: (f) => <span className="text-slate-700">{f.designation}</span>,
              mobileHide: true,
            },
            {
              key: 'subject',
              label: 'Subject',
              render: (f) => <span className="text-slate-700">{f.subject || '—'}</span>,
              mobileHide: true,
            },
            {
              key: 'photo',
              label: 'Photo',
              render: (f) =>
                f.imageUrl ? (
                  <span className="pill text-[10px] pill-forest">uploaded</span>
                ) : (
                  <span className="text-xs text-slate-400">—</span>
                ),
              mobileHide: true,
            },
            {
              key: 'action',
              label: 'Action',
              headerClassName: 'text-right',
              cellClassName: 'text-right',
              render: (f) => (
                <button
                  onClick={() => remove(f.id)}
                  className="inline-flex items-center min-h-[44px] md:min-h-0 px-3 text-xs text-amber-700 hover:underline"
                >
                  Remove
                </button>
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}