'use client';

import { useState } from 'react';
import type { Inquiry, InquiryStatus } from '@/lib/types';
import { AdminTable } from '@/components/admin/AdminTable';

const STATUSES: InquiryStatus[] = ['new', 'contacted', 'enrolled', 'closed'];

export function InquiryTracker({ initial }: { initial: Inquiry[] }) {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<InquiryStatus | 'all'>('all');

  async function changeStatus(id: number, status: InquiryStatus) {
    setItems((p) => p.map((i) => (i.id === id ? { ...i, status } : i)));
    await fetch('/api/admin/inquiries', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
  }

  function exportCSV() {
    const rows = [
      ['Date', 'Student', 'Guardian', 'Phone', 'Email', 'Class', 'Message', 'Created'],
      ...items.map((i) => [
        i.createdAt,
        i.studentName,
        i.guardianName,
        i.phone,
        i.email || '',
        i.classApplied,
        (i.message || '').replace(/\n/g, ' '),
        i.status,
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const visible = filter === 'all' ? items : items.filter((i) => i.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
          <span className="text-slate-500 shrink-0">Filter:</span>
          {(['all', ...STATUSES] as const).map((s) => {
            const active = filter === s;
            const count = s === 'all' ? items.length : items.filter((i) => i.status === s).length;
            return (
              <button
                key={s}
                onClick={() => setFilter(s)}
                aria-pressed={active}
                className={
                  'shrink-0 inline-flex items-center justify-center min-h-[44px] md:min-h-0 px-3 py-1 border text-xs uppercase tracking-institutional ' +
                  (active
                    ? 'bg-forest-800 text-sand-100 border-forest-800'
                    : 'border-rule text-ink hover:bg-sand-50')
                }
              >
                {s}{' '}
                <span className={'text-[10px] ml-1 ' + (active ? 'opacity-80' : 'text-slate-400')}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
        <button
          onClick={exportCSV}
          className="inline-flex items-center justify-center min-h-[44px] md:min-h-0 px-4 text-sm border border-ink text-ink hover:bg-ink hover:text-paper rounded-sm transition-colors shrink-0"
        >
          Export CSV ↓
        </button>
      </div>

      <AdminTable
        getRowKey={(i) => i.id}
        rows={visible}
        emptyMessage={`No inquiries with status "${filter}".`}
        columns={[
          {
            key: 'date',
            label: 'Date',
            render: (i) => (
              <span className="font-display text-amber-600">
                {new Date(i.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            ),
            cellClassName: 'font-display text-amber-600 w-28',
            mobileHide: true,
          },
          {
            key: 'student',
            label: 'Student',
            render: (i) => <span className="text-ink font-medium">{i.studentName}</span>,
          },
          {
            key: 'guardian',
            label: 'Guardian',
            render: (i) => <span className="text-slate-700">{i.guardianName}</span>,
            mobileHide: true,
          },
          {
            key: 'phone',
            label: 'Phone',
            render: (i) => (
              <a
                href={`tel:${i.phone}`}
                className="font-mono text-xs text-slate-700 hover:text-forest-800 break-all"
              >
                {i.phone}
              </a>
            ),
          },
          {
            key: 'class',
            label: 'Class',
            render: (i) => <span className="text-slate-700">{i.classApplied}</span>,
            mobileHide: true,
          },
          {
            key: 'status',
            label: 'Status',
            render: (i) => (
              <span
                className={
                  'pill text-[10px] ' +
                  (i.status === 'new' ? 'pill-amber' : i.status === 'enrolled' ? 'pill-forest' : '')
                }
              >
                {i.status}
              </span>
            ),
          },
          {
            key: 'set',
            label: 'Set',
            headerClassName: 'text-right',
            cellClassName: 'text-right',
            render: (i) => (
              <select
                value={i.status}
                onChange={(e) => changeStatus(i.id, e.target.value as InquiryStatus)}
                className="min-h-[44px] md:min-h-0 text-xs border border-rule px-2 py-1 bg-paper rounded-sm"
                aria-label={`Change status of inquiry ${i.studentName}`}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            ),
          },
        ]}
      />
    </div>
  );
}