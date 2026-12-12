import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ClipboardList,
  Compass,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import { SPACE_AREAS } from '@/lib/constants';
import {
  getClubsList,
  getPublicSpaceProposals,
  getPublishedActivities,
  getResponsibilitiesList,
} from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function SpacesPage() {
  const [activities, clubs, proposals, rota] = await Promise.all([
    getPublishedActivities(),
    getClubsList(),
    getPublicSpaceProposals(null),
    getResponsibilitiesList(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Component 3 · Space Management Hub
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Centre Spaces &amp; Shared Resources
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            See how each shared room is used, who cares for it, and propose improvements.
          </p>
        </div>
        <Link
          href="/submit?type=space_proposal"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Wrench className="h-4 w-4" />
          Propose a Space Change
        </Link>
      </div>

      {/* Connected Quick Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/activities"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-brand-300"
        >
          <Sparkles className="h-5 w-5 text-brand-600" />
          <p className="mt-2 text-xl font-extrabold text-slate-900">
            {activities.length}
          </p>
          <p className="text-xs font-semibold text-slate-600">
            Scheduled Activities →
          </p>
        </Link>
        <Link
          href="/clubs"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-brand-300"
        >
          <Users className="h-5 w-5 text-brand-600" />
          <p className="mt-2 text-xl font-extrabold text-slate-900">
            {clubs.length}
          </p>
          <p className="text-xs font-semibold text-slate-600">
            Active &amp; Forming Clubs →
          </p>
        </Link>
        <Link
          href="/responsibilities"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-brand-300"
        >
          <ClipboardList className="h-5 w-5 text-brand-600" />
          <p className="mt-2 text-xl font-extrabold text-slate-900">
            {rota.length}
          </p>
          <p className="text-xs font-semibold text-slate-600">
            Shared Care Rota Duties →
          </p>
        </Link>
        <Link
          href="/proposals"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-brand-300"
        >
          <Wrench className="h-5 w-5 text-brand-600" />
          <p className="mt-2 text-xl font-extrabold text-slate-900">
            {proposals.length}
          </p>
          <p className="text-xs font-semibold text-slate-600">
            Published Space Proposals →
          </p>
        </Link>
      </div>

      {/* Space-by-Space Breakdown */}
      <div className="grid gap-4 md:grid-cols-2">
        {SPACE_AREAS.map((area) => {
          const areaClubs = clubs.filter((c) => c.spaceName === area);
          const areaActs = activities.filter((a) => a.spaceName === area);
          const areaProps = proposals.filter((p) => p.spaceArea === area);

          return (
            <div
              key={area}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Compass className="h-4 w-4 text-brand-600" />
                  {area}
                </h2>
                <Link
                  href="/submit?type=space_proposal"
                  className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1"
                >
                  Suggest change <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="mt-3 space-y-2 text-xs text-slate-600">
                <p>
                  <strong>Clubs here:</strong>{' '}
                  {areaClubs.length > 0
                    ? areaClubs.map((c) => c.name).join(', ')
                    : 'Open flexible use'}
                </p>
                <p>
                  <strong>Scheduled activities:</strong>{' '}
                  {areaActs.length > 0
                    ? areaActs.map((a) => a.title).join(', ')
                    : 'Available for booking / youth sessions'}
                </p>
                <p>
                  <strong>Published improvement proposals:</strong>{' '}
                  {areaProps.length}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
