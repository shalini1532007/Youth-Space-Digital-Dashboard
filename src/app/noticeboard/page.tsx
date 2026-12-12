import React from 'react';
import Link from 'next/link';
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Lightbulb,
  Megaphone,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  getApprovedAnnouncements,
  getCentreSettings,
  getParticipationStats,
  getPublicApprovedSubmissions,
  getPublicMeetingsNextSummary,
  getPublicSpaceProposals,
  getPublishedActivities,
  getPublishedEvents,
} from '@/lib/data';
import { SimulatedBadge, StageBadge, StatusBadge } from '@/components/SimulatedBadge';

export const dynamic = 'force-dynamic';

export default async function NoticeboardPage() {
  const [
    settings,
    announcements,
    approvedSubs,
    activities,
    events,
    publicMeetings,
    publicProposals,
    stats,
  ] = await Promise.all([
    getCentreSettings(),
    getApprovedAnnouncements(),
    getPublicApprovedSubmissions(null),
    getPublishedActivities(),
    getPublishedEvents(),
    getPublicMeetingsNextSummary(),
    getPublicSpaceProposals(null),
    getParticipationStats(),
  ]);

  const upcomingActivities = activities.filter(
    (a) => a.status === 'scheduled' || a.status === 'in_progress',
  );
  const completedActivities = activities.filter((a) => a.status === 'completed');
  const upcomingEvents = events.filter(
    (e) => e.status === 'upcoming' || e.status === 'ongoing',
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-2xl border border-brand-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Component 5 · Read-Only Public Digital Noticeboard
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Centre Digital Noticeboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Displaying staff-approved announcements, events, activities, suggestions, and verified participation counts only.
            </p>
          </div>
          <Link
            href="/submit"
            className="rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700"
          >
            Submit Idea or Feedback
          </Link>
        </div>

        {/* Next Monthly Meeting Callout */}
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-bold flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-700" />
            Next Monthly Youth Meeting
          </p>
          <p className="mt-1">{settings?.nextMonthlyMeeting}</p>
        </div>
      </div>

      {/* Live Summary Statistics */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <BarChart3 className="h-5 w-5 text-brand-600" />
            Centre Summary Counts (Live Database)
          </h2>
          <Link href="/stats" className="text-xs font-semibold text-brand-700 hover:underline">
            Detailed Stats →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-brand-50 p-4">
            <p className="text-2xl font-extrabold text-brand-800">
              {stats.totalIdeasReceived}
            </p>
            <p className="text-xs font-semibold text-brand-700">
              Total Ideas Received
            </p>
            <p className="mt-0.5 text-[11px] text-brand-700/80">
              {stats.approvedIdeasCount} approved publicly
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-amber-50 p-4">
            <p className="text-2xl font-extrabold text-amber-800">
              {stats.totalVotes}
            </p>
            <p className="text-xs font-semibold text-amber-700">Total Votes</p>
            <p className="mt-0.5 text-[11px] text-amber-700/80">
              Anonymous community votes
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-emerald-50 p-4">
            <p className="text-2xl font-extrabold text-emerald-800">
              {stats.activityCompletionRate !== null
                ? `${stats.activityCompletionRate}%`
                : 'Insufficient data'}
            </p>
            <p className="text-xs font-semibold text-emerald-700">
              Activity Completion Rate
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-700/80">
              {stats.completedActivitiesCount} of {stats.totalActivitiesCount} active sessions
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-100 p-4">
            <p className="text-2xl font-extrabold text-slate-800">
              {stats.activeClubsCount}
            </p>
            <p className="text-xs font-semibold text-slate-700">Active Clubs</p>
            <p className="mt-0.5 text-[11px] text-slate-600">
              {stats.publishedProposalsCount} published space updates
            </p>
          </div>
        </div>

        {/* Participation by Age Group */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Participation by Age Group (Non-Identifying Aggregate Counts)
            </p>
            <SimulatedBadge isSimulated={stats.cohorts.some((c) => c.isSimulated)} />
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {stats.ageBreakdownMethodNote}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {stats.cohorts.map((cohort) => (
              <div
                key={cohort.id}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <p className="text-xs font-semibold text-slate-600">
                  {cohort.ageGroup}
                </p>
                <p className="mt-0.5 text-xl font-extrabold text-slate-900">
                  {cohort.participantCount}
                </p>
                <p className="text-[10px] text-slate-400">
                  {cohort.reportingPeriod}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Approved Announcements */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Megaphone className="h-5 w-5 text-brand-600" />
          Important Centre Announcements &amp; Approved Updates ({announcements.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {announcements.map((ann) => (
            <article
              key={ann.id}
              className={`rounded-2xl border p-5 shadow-sm ${
                ann.isPinned
                  ? 'border-brand-300 bg-brand-50/40'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-800">
                    {ann.category}
                  </span>
                  {ann.isPinned && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                      Pinned
                    </span>
                  )}
                </div>
                <SimulatedBadge isSimulated={ann.isSimulated} />
              </div>
              <h3 className="mt-2.5 text-base font-bold text-slate-900">
                {ann.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-700">{ann.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Approved Suggestions & Published Space Updates */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            Approved Youth Suggestions ({approvedSubs.length})
          </h2>
          {approvedSubs.map((sub) => (
            <div
              key={sub.id}
              className="rounded-xl border border-slate-100 bg-slate-50 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StageBadge stage={sub.trackerStage} />
                <SimulatedBadge isSimulated={sub.isSimulated} />
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-900">{sub.title}</p>
              {sub.latestProgressComment && (
                <p className="mt-1 text-xs text-slate-600">
                  {sub.latestProgressComment}
                </p>
              )}
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-brand-600" />
            Approved Space Updates &amp; Meeting Summaries
          </h2>
          {publicProposals.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-brand-100 bg-brand-50/30 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={p.status} />
                <SimulatedBadge isSimulated={p.isSimulated} />
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-900">{p.title}</p>
              <p className="mt-1 text-xs text-slate-600">
                {p.spaceArea} — {p.proposedCondition}
              </p>
            </div>
          ))}
          {publicMeetings.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-slate-100 bg-slate-50 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-indigo-700">
                  Meeting Summary · {m.meetingDate}
                </span>
                <SimulatedBadge isSimulated={m.isSimulated} />
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900">{m.title}</p>
              <p className="mt-1 text-xs text-slate-600">
                <strong>Decisions:</strong> {m.decisions}
              </p>
            </div>
          ))}
        </section>
      </div>

      {/* Upcoming Events, Upcoming Activities, Completed Activities */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarDays className="h-4 w-4 text-indigo-600" />
            Upcoming Events ({upcomingEvents.length})
          </h2>
          {upcomingEvents.map((ev) => (
            <div key={ev.id} className="rounded-xl bg-slate-50 p-3 text-xs">
              <p className="font-bold text-slate-900">{ev.name}</p>
              <p className="text-indigo-700 font-medium">
                {ev.eventDate} · {ev.startTime} – {ev.endTime}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-brand-600" />
            Upcoming Activities ({upcomingActivities.length})
          </h2>
          {upcomingActivities.map((act) => (
            <div key={act.id} className="rounded-xl bg-slate-50 p-3 text-xs">
              <p className="font-bold text-slate-900">{act.title}</p>
              <p className="text-slate-600">
                {act.activityDate} · {act.timeSlot} · {act.spaceName}
              </p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Completed Activities ({completedActivities.length})
          </h2>
          {completedActivities.length === 0 ? (
            <p className="text-xs text-slate-500">No completed activities recorded yet.</p>
          ) : (
            completedActivities.map((act) => (
              <div key={act.id} className="rounded-xl bg-emerald-50/50 p-3 text-xs">
                <p className="font-bold text-slate-900">{act.title}</p>
                <p className="text-slate-600">
                  Completed on {act.activityDate} · {act.spaceName}
                </p>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
