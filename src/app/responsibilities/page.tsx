import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { getCurrentUser, isLeaderOrStaff } from '@/lib/auth';
import { getResponsibilitiesList } from '@/lib/data';
import { RotaClient } from '@/components/RotaClient';

export const dynamic = 'force-dynamic';

export default async function ResponsibilitiesPage() {
  const [user, list] = await Promise.all([
    getCurrentUser(),
    getResponsibilitiesList(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          Component 3 · Shared Care Rota
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Shared Responsibilities Rota
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Caring for our centre together using shared team roles—never individual scoring or public ranking.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs sm:text-sm text-emerald-950">
        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" />
        <p>
          <strong>Fairness Rule:</strong> This rota uses fictional or group role labels (such as <em>Morning Welcome Crew</em> or <em>Closing Care Team</em>). Young people are never publicly scored, ranked, or tracked individually.
        </p>
      </div>

      <RotaClient
        initialItems={list}
        canEditStatus={isLeaderOrStaff(user)}
      />
    </div>
  );
}
