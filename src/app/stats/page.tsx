import React from 'react';
import { BarChart3, ShieldCheck } from 'lucide-react';
import { getParticipationStats, getPublicApprovedSubmissions } from '@/lib/data';
import { TRACKER_STAGES } from '@/lib/constants';
import { SimulatedBadge } from '@/components/SimulatedBadge';

export const dynamic = 'force-dynamic';

export default async function StatsPage() {
  const [stats, approvedSubs] = await Promise.all([
    getParticipationStats(),
    getPublicApprovedSubmissions(null),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          Component 5 · Aggregate Analytics
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Participation Statistics
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Real-time centre totals calculated from database records without tracking or scoring individuals.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs sm:text-sm text-emerald-950">
        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" />
        <p>
          <strong>Zero Individual Profiling:</strong> Counts below are strictly aggregate totals. When a metric cannot be computed reliably from anonymous forms (such as individual submitter age), the dashboard explicitly states why instead of inventing numbers.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Total Ideas Received</p>
          <p className="mt-2 text-3xl font-extrabold text-brand-700">
            {stats.totalIdeasReceived}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.approvedIdeasCount} approved publicly
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Total Votes Cast</p>
          <p className="mt-2 text-3xl font-extrabold text-amber-600">
            {stats.totalVotes}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across ideas &amp; space proposals
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">
            Activity Completion Rate
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">
            {stats.activityCompletionRate !== null
              ? `${stats.activityCompletionRate}%`
              : 'Unavailable'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.totalActivitiesCount > 0
              ? `${stats.completedActivitiesCount} completed of ${stats.totalActivitiesCount} active`
              : 'Insufficient activity records'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">
            Upcoming Events &amp; Clubs
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {stats.upcomingEventsCount} / {stats.activeClubsCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Events scheduled / active clubs
          </p>
        </div>
      </div>

      {/* Idea-to-Action Stage Breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <BarChart3 className="h-4 w-4 text-brand-600" />
          Approved Idea-to-Action Stage Distribution
        </h2>
        <div className="mt-4 space-y-3">
          {TRACKER_STAGES.map((st) => {
            const count = approvedSubs.filter(
              (s) => s.trackerStage === st.value,
            ).length;
            const pct =
              approvedSubs.length > 0
                ? Math.round((count / approvedSubs.length) * 100)
                : 0;
            return (
              <div key={st.value}>
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{st.label}</span>
                  <span>
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="mt-1 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand-600"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Age-Group Cohort Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Participation by Age Group
          </h2>
          <SimulatedBadge isSimulated={stats.cohorts.some((c) => c.isSimulated)} />
        </div>
        <p className="text-xs text-slate-600">{stats.ageBreakdownMethodNote}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.cohorts.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <p className="text-xs font-bold text-slate-700">{c.ageGroup}</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {c.participantCount}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">{c.reportingPeriod}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
