'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, UserPlus } from 'lucide-react';

function RegisterFormInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const [inviteCode, setInviteCode] = useState(sp.get('invite') ?? '');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [requestedRole, setRequestedRole] = useState<'youth_leader' | 'staff_admin'>('youth_leader');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingMsg, setPendingMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPendingMsg(null);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          displayName,
          password,
          inviteCode,
          requestedRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        return;
      }

      if (data.activated) {
        router.push(data.user?.role === 'staff_admin' ? '/admin' : '/leadership');
        router.refresh();
      } else {
        setPendingMsg(data.message);
        setPassword('');
      }
    } catch {
      setError('Network error during registration.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <UserPlus className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Authorized Account Registration
          </h1>
          <p className="text-xs text-slate-500">
            Requires a Staff invitation code or Staff Administrator approval.
          </p>
        </div>
      </div>

      {pendingMsg ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 space-y-2">
          <p className="font-bold flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Request Submitted
          </p>
          <p>{pendingMsg}</p>
          <Link href="/" className="inline-block text-xs font-bold text-emerald-800 underline">
            Return to Home
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-800">
              Invitation Code (if provided by Staff)
            </label>
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="e.g., YSD-AB12CD34EF56 (optional)"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Leave blank to request approval from a Staff Administrator.
            </p>
          </div>

          {!inviteCode.trim() && (
            <div>
              <label className="block text-sm font-semibold text-slate-800">
                Requested Role (Subject to Staff Approval)
              </label>
              <select
                value={requestedRole}
                onChange={(e) =>
                  setRequestedRole(e.target.value as 'youth_leader' | 'staff_admin')
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              >
                <option value="youth_leader">Youth Leader</option>
                <option value="staff_admin">Staff Administrator</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-800">
              Display Name *
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., Youth Council Rep"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800">
              Password (min 8 characters) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="min-h-[46px] w-full rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {loading
              ? 'Processing...'
              : inviteCode.trim()
                ? 'Activate Account with Invite'
                : 'Request Account Approval'}
          </button>
        </form>
      )}

      <p className="text-center text-xs text-slate-600">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-6 text-center text-sm">Loading...</div>}>
      <RegisterFormInner />
    </Suspense>
  );
}
