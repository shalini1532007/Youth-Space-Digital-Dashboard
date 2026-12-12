'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, ShieldCheck, Users } from 'lucide-react';

export function LoginForm({
  portalRole,
}: {
  portalRole: 'youth_leader' | 'staff_admin' | 'general';
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Sign-in failed.');
        return;
      }

      const role = data.user?.role;
      if (role === 'staff_admin') {
        router.push('/admin');
      } else {
        router.push('/leadership');
      }
      router.refresh();
    } catch {
      setError('Network error while signing in.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          {portalRole === 'staff_admin' ? (
            <ShieldCheck className="h-6 w-6" />
          ) : portalRole === 'youth_leader' ? (
            <Users className="h-6 w-6" />
          ) : (
            <Lock className="h-6 w-6" />
          )}
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {portalRole === 'staff_admin'
              ? 'Staff Administrator Sign-In'
              : portalRole === 'youth_leader'
                ? 'Youth Leader Sign-In'
                : 'Authorized Account Sign-In'}
          </h1>
          <p className="text-xs text-slate-500">
            Young people do not need an account to submit ideas or vote.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-semibold text-slate-800"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.org"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-semibold text-slate-800"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="min-h-[46px] w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
        <div className="flex flex-wrap justify-between gap-2">
          <Link href="/register" className="font-semibold text-brand-700 hover:underline">
            Register with Invite / Request Access
          </Link>
          <Link href="/reset-password" className="font-semibold text-slate-700 hover:underline">
            Forgot password?
          </Link>
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link href="/leader-login" className="hover:underline">
            Youth Leader Portal
          </Link>
          <span>·</span>
          <Link href="/staff-login" className="hover:underline">
            Staff Admin Portal
          </Link>
          <span>·</span>
          <Link href="/submit" className="text-brand-700 font-medium hover:underline">
            Public Idea Submission (No Login)
          </Link>
        </div>
      </div>
    </div>
  );
}
