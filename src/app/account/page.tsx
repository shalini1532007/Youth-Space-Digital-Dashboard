import React from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { AccountClient } from '@/components/AccountClient';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-4">
        <Lock className="mx-auto h-10 w-10 text-slate-400" />
        <h1 className="text-xl font-bold text-slate-900">
          Not Currently Signed In
        </h1>
        <p className="text-sm text-slate-600">
          Sign in to manage your Youth Leader or Staff Administrator account settings.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          Account &amp; Security
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          User Account and Settings
        </h1>
      </div>
      <AccountClient user={user} />
    </div>
  );
}
