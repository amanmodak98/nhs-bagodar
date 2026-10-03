'use client';

import { useState } from 'react';
import { AdminInput, AdminSelect } from '@/components/admin/AdminField';
import { AdminTable } from '@/components/admin/AdminTable';

interface User {
  id: number;
  username: string;
  displayName?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string | null;
}

const ROLES = ['admin', 'editor', 'viewer'];

function fmtRel(iso?: string | null) {
  if (!iso) return 'never';
  try {
    const d = new Date(iso).getTime();
    const diff = Date.now() - d;
    const min = Math.round(diff / 60000);
    if (min < 1) return 'just now';
    if (min < 60) return `${min}m ago`;
    const hr = Math.round(min / 60);
    if (hr < 24) return `${hr}h ago`;
    const day = Math.round(hr / 24);
    return `${day}d ago`;
  } catch {
    return '—';
  }
}

export function UserManager({ initial }: { initial: User[] }) {
  const [users, setUsers] = useState(initial);
  const [draft, setDraft] = useState({ username: '', password: '', displayName: '', role: 'editor' });
  const [err, setErr] = useState<string | null>(null);

  async function add() {
    setErr(null);
    if (!draft.username || !draft.password) {
      setErr('Username and password are required');
      return;
    }
    try {
      const r = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(draft),
      });
      if (!r.ok) {
        const data = await r.json().catch(() => ({}));
        throw new Error(data.error || 'Failed');
      }
      const data = await r.json();
      setUsers((p) => [
        ...p,
        { ...draft, id: data.id, isActive: true, createdAt: new Date().toISOString(), lastLoginAt: null },
      ]);
      setDraft({ username: '', password: '', displayName: '', role: 'editor' });
    } catch (e: any) {
      setErr(e.message);
    }
  }

  async function toggleActive(u: User) {
    const next = { ...u, isActive: !u.isActive };
    setUsers((p) => p.map((x) => (x.id === u.id ? next : x)));
    await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ id: u.id, isActive: next.isActive }),
    });
  }

  async function remove(id: number) {
    if (!confirm('Delete this user?')) return;
    setUsers((p) => p.filter((x) => x.id !== id));
    await fetch('/api/admin/users', {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ id }),
    });
  }

  async function resetPassword(u: User) {
    const pwd = prompt(`Reset password for ${u.username}? Enter new password:`);
    if (!pwd) return;
    await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ id: u.id, password: pwd }),
    });
  }

  return (
    <div className="space-y-10">
      <section className="card-hair p-4 md:p-6">
        <h2 className="font-display text-base md:text-lg text-ink mb-4">Add user</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminInput
            id="user-username"
            label="Username"
            required
            value={draft.username}
            onChange={(e) => setDraft({ ...draft, username: e.target.value })}
            placeholder="e.g. principal"
          />
          <AdminInput
            id="user-password"
            label="Password"
            required
            type="password"
            value={draft.password}
            onChange={(e) => setDraft({ ...draft, password: e.target.value })}
          />
          <AdminInput
            id="user-display"
            label="Display name"
            value={draft.displayName}
            onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
            placeholder="e.g. Sri Rajesh Kumar Mahto"
          />
          <AdminSelect
            id="user-role"
            label="Role"
            value={draft.role}
            onChange={(e) => setDraft({ ...draft, role: e.target.value })}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </AdminSelect>
        </div>
        {err && (
          <div role="alert" className="mt-3 text-sm text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2">
            {err}
          </div>
        )}
        <div className="mt-4">
          <button onClick={add} className="btn-primary">
            Add user
          </button>
        </div>
      </section>

      <section>
        <h2 className="font-display text-base md:text-lg text-ink mb-4">All users ({users.length})</h2>
        <AdminTable
          getRowKey={(u) => u.id}
          rows={users}
          emptyMessage="No other users yet. Add one above."
          columns={[
            {
              key: 'username',
              label: 'Username',
              render: (u) => <span className="font-mono text-ink">{u.username}</span>,
            },
            {
              key: 'display',
              label: 'Display name',
              render: (u) => <span className="text-slate-700">{u.displayName || '—'}</span>,
              mobileHide: true,
            },
            {
              key: 'role',
              label: 'Role',
              render: (u) => (
                <span className={'pill text-[10px] ' + (u.role === 'admin' ? 'pill-forest' : '')}>{u.role}</span>
              ),
            },
            {
              key: 'last',
              label: 'Last login',
              render: (u) => <span className="text-slate-500 text-xs">{fmtRel(u.lastLoginAt)}</span>,
              mobileHide: true,
            },
            {
              key: 'status',
              label: 'Status',
              render: (u) => (
                <span className={'pill text-[10px] ' + (u.isActive ? 'pill-forest' : '')}>
                  {u.isActive ? 'active' : 'disabled'}
                </span>
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              headerClassName: 'text-right',
              cellClassName: 'text-right',
              render: (u) => (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    onClick={() => resetPassword(u)}
                    className="inline-flex items-center min-h-[44px] md:min-h-0 px-3 text-xs text-forest-800 hover:underline"
                  >
                    Reset PW
                  </button>
                  <button
                    onClick={() => toggleActive(u)}
                    className="inline-flex items-center min-h-[44px] md:min-h-0 px-3 text-xs text-forest-800 hover:underline"
                  >
                    {u.isActive ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    onClick={() => remove(u.id)}
                    disabled={u.username === 'admin'}
                    className="inline-flex items-center min-h-[44px] md:min-h-0 px-3 text-xs text-amber-700 hover:underline disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Delete
                  </button>
                </div>
              ),
            },
          ]}
        />
        <p className="text-xs text-slate-500 mt-3">
          The <code className="font-mono">admin</code> user cannot be deleted. Roles:{' '}
          <code className="font-mono">admin</code> (full access),{' '}
          <code className="font-mono">editor</code> (manage notices/faculty),{' '}
          <code className="font-mono">viewer</code> (read-only).
        </p>
      </section>
    </div>
  );
}