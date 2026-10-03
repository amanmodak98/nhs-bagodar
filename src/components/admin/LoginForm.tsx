'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';

export function LoginForm() {
  const router = useRouter();
  const ids = {
    username: useId(),
    password: useId(),
    error: useId(),
  };
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Invalid credentials');
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Could not reach the server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
      <div>
        <label
          htmlFor={ids.username}
          className="block text-xs uppercase tracking-institutional text-amber-600 font-semibold"
        >
          Username
        </label>
        <input
          id={ids.username}
          required
          aria-required="true"
          autoComplete="username"
          inputMode="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="input-rule min-h-[44px] w-full text-base py-3 mt-1"
        />
      </div>
      <div>
        <label
          htmlFor={ids.password}
          className="block text-xs uppercase tracking-institutional text-amber-600 font-semibold"
        >
          Password
        </label>
        <input
          id={ids.password}
          required
          aria-required="true"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-rule min-h-[44px] w-full text-base py-3 mt-1"
        />
      </div>
      {error && (
        <div
          id={ids.error}
          role="alert"
          aria-live="polite"
          className="text-sm text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-sm"
        >
          {error}
        </div>
      )}
      <button
        type="submit"
        className="btn-primary w-full justify-center min-h-[44px] disabled:opacity-60 disabled:cursor-not-allowed"
        disabled={loading}
      >
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}