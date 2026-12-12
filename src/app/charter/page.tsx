import React from 'react';
import { getCurrentUser, isLeaderOrStaff, isStaff } from '@/lib/auth';
import { getCharterData } from '@/lib/data';
import { CharterClient } from '@/components/CharterClient';

export const dynamic = 'force-dynamic';

export default async function CharterPage() {
  const [user, data] = await Promise.all([
    getCurrentUser(),
    getCharterData(),
  ]);

  const sections = data.sections.map((s) => ({
    ...s,
    updatedAt: s.updatedAt.toISOString(),
  }));
  const revisions = data.revisions.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          Component 4 · Shared Community Agreement
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Youth Space Charter
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Our living agreement for how we share space, make decisions together, and care for everyone at the centre.
        </p>
      </div>

      <CharterClient
        initialSections={sections}
        initialRevisions={revisions}
        canEdit={isLeaderOrStaff(user)}
        isStaff={isStaff(user)}
      />
    </div>
  );
}
