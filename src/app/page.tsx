import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CalendarDays,
  CheckSquare,
  Compass,
  Lightbulb,
  Megaphone,
  MessageSquareHeart,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
  Vote,
} from 'lucide-react';
import {
  getApprovedAnnouncements,
  getCentreSettings,
  getParticipationStats,
  getPublicApprovedSubmissions,
  getPublishedEvents,
} from '@/lib/data';
import { getCurrentUser } from '@/lib/auth';
import { SimulatedBadge, StageBadge } from '@/components/SimulatedBadge';
import { QrCodeCard } from '@/components/QrCodeCard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [user, settings, announcements, events, stats, approvedIdeas] =
    await Promise.all([
      getCurrentUser(),
      getCentreSettings(),
      getApprovedAnnouncements(),
      getPublishedEvents(),
      getParticipationStats(),
      getPublicApprovedSubmissions(null),
    ]);

  const upcomingEvents = events.filter((e) => e.status !== 'cancelled').slice(0, 3);
  const topAnnouncements = announcements.slice(0, 3);
  const recentIdeas = approvedIdeas.slice(0, 3);

  const fiveComponents = [
    {
      num: '1',
      title: 'Idea and Voice',
      desc: 'Share ideas, suggest activities, give honest feedback, and vote on approved proposals—no login required.',
      href: '/submit',
      cta: 'Open QR Channel',
      icon: Lightbulb,
    },
    {
      num: '2',
      title: 'Idea-to-Action Tracker',
      desc: 'Follow every approved idea across 5 transparent stages from Suggested to Done with progress updates.',
      href: '/tracker',
      cta: 'View Live Tracker',
      icon: CheckSquare,
    },
    {
      num: '3',
      title: 'Space Management',
      desc: 'Explore the weekly schedule, events, clubs, space-change proposals, and shared care rota.',
      href: '/spaces',
      cta: 'Explore Spaces',
      icon: Compass,
    },
    {
      num: '4',
      title: 'Youth Leadership & Governance',
      desc: 'Read our co-created Youth Space Charter and see how youth leaders and staff steward decisions.',
      href: user ? '/leadership' : '/charter',
      cta: user ? 'Open Leadership Hub' : 'Read Space Charter',
      icon: BookOpenCheck,
    },
    {
      num: '5',
      title: 'Digital Noticeboard',
      desc: 'One trusted noticeboard displaying staff-approved announcements, upcoming events, and centre stats.',
      href: '/noticeboard',
      cta: 'View Noticeboard',
      icon: Megaphone,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero / Project Introduction */}
      <section className="rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-700 via-brand-600 to-teal-700 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            {settings?.organizationName ?? 'Dream a Dream Planning Center'} · Youth Ownership of the Center
          </span>
          <span className="rounded-full bg-emerald-900/40 px-3 py-1 text-xs font-medium text-emerald-100">
            Moderation Notice: New ideas are reviewed by staff before appearing publicly
          </span>
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
          {settings?.welcomeHeadline ?? 'Your Space. Your Voice. Your Leadership.'}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-teal-50 sm:text-base">
          {settings?.welcomeMessage}
        </p>

        {/* Primary Action Buttons */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/submit?type=idea"
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-900 shadow hover:bg-amber-300 transition"
          >
            <Lightbulb className="h-4 w-4" />
            Submit an Idea
          </Link>
          <Link
            href="/submit?type=feedback"
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-brand-800 shadow hover:bg-brand-50 transition"
          >
            <MessageSquareHeart className="h-4 w-4" />
            Give Feedback
          </Link>
          <Link
            href="/submit?type=activity_suggestion"
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/25 transition"
          >
            <Sparkles className="h-4 w-4" />
            Suggest an Activity
          </Link>
          <Link
            href="/vote"
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/25 transition"
          >
            <Vote className="h-4 w-4" />
            Vote on Approved Ideas
          </Link>
        </div>

        {/* Role Entry Points */}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/15 pt-4 text-xs">
          <span className="text-teal-100 font-medium">Entry points:</span>
          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 font-medium hover:bg-white/20"
          >
            <QrCode className="h-3.5 w-3.5" />
            Public No-Login Submission
          </Link>
          <Link
            href="/leader-login"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 font-medium hover:bg-white/20"
          >
            <Users className="h-3.5 w-3.5" />
            Youth Leader Sign-In
          </Link>
          <Link
            href="/staff-login"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 font-medium hover:bg-white/20"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Staff Admin Sign-In
          </Link>
        </div>
      </section>

      {/* Purpose of Youth Ownership + Participation Highlights */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Why Youth Ownership Matters
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Shared Governance, Transparency &amp; Care
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {settings?.ownershipPurpose}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs text-slate-600">
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
              <p className="font-semibold text-slate-800">Centre Hours</p>
              <p className="mt-0.5">{settings?.centreHours}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
              <p className="font-semibold text-slate-800">Next Monthly Youth Meeting</p>
              <p className="mt-0.5">{settings?.nextMonthlyMeeting}</p>
            </div>
          </div>
        </div>

        {/* Live Participation Highlights */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                Youth Participation Highlights
              </p>
              <BarChart3 className="h-4 w-4 text-brand-600" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-brand-50 p-3">
                <p className="text-2xl font-extrabold text-brand-800">
                  {stats.totalIdeasReceived}
                </p>
                <p className="text-xs text-brand-700">Total Ideas Received</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3">
                <p className="text-2xl font-extrabold text-amber-800">
                  {stats.totalVotes}
                </p>
                <p className="text-xs text-amber-700">Community Votes</p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3">
                <p className="text-2xl font-extrabold text-emerald-800">
                  {stats.completedIdeasCount}
                </p>
                <p className="text-xs text-emerald-700">Ideas Completed</p>
              </div>
              <div className="rounded-xl bg-slate-100 p-3">
                <p className="text-2xl font-extrabold text-slate-800">
                  {stats.activityCompletionRate !== null
                    ? `${stats.activityCompletionRate}%`
                    : 'N/A'}
                </p>
                <p className="text-xs text-slate-600">Activity Completion</p>
              </div>
            </div>
          </div>
          <Link
            href="/stats"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
          >
            View full participation statistics <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Five Connected Dashboard Components */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Five Connected Centre Components
            </h2>
            <p className="text-sm text-slate-600">
              All five pillars run on one central PostgreSQL database and live dashboard.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fiveComponents.map((comp) => {
            const Icon = comp.icon;
            return (
              <Link
                key={comp.num}
                href={comp.href}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">
                      {comp.num}
                    </span>
                    <Icon className="h-5 w-5 text-brand-600" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-brand-700">
                    {comp.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{comp.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
                  {comp.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
          <QrCodeCard path="/submit" />
        </div>
      </section>

      {/* Approved Announcements, Upcoming Events & Tracked Ideas */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* Approved Announcements */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-brand-600" />
              Approved Announcements
            </h2>
            <Link href="/noticeboard" className="text-xs font-semibold text-brand-700 hover:underline">
              Noticeboard
            </Link>
          </div>
          <div className="space-y-3">
            {topAnnouncements.length === 0 ? (
              <p className="text-sm text-slate-500">No approved announcements yet.</p>
            ) : (
              topAnnouncements.map((a) => (
                <div key={a.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold text-brand-700">{a.category}</span>
                    <SimulatedBadge isSimulated={a.isSimulated} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{a.title}</p>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">{a.body}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-brand-600" />
              Upcoming Events
            </h2>
            <Link href="/events" className="text-xs font-semibold text-brand-700 hover:underline">
              Full Calendar
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-slate-500">No upcoming events scheduled.</p>
            ) : (
              upcomingEvents.map((ev) => (
                <div key={ev.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-indigo-700">
                      {ev.eventDate} · {ev.startTime}
                    </span>
                    <SimulatedBadge isSimulated={ev.isSimulated} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{ev.name}</p>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">{ev.description}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Approved Ideas */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-brand-600" />
              Ideas in Motion
            </h2>
            <Link href="/tracker" className="text-xs font-semibold text-brand-700 hover:underline">
              Full Tracker
            </Link>
          </div>
          <div className="space-y-3">
            {recentIdeas.length === 0 ? (
              <p className="text-sm text-slate-500">No approved ideas published yet.</p>
            ) : (
              recentIdeas.map((idea) => (
                <div key={idea.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <StageBadge stage={idea.trackerStage} />
                    <SimulatedBadge isSimulated={idea.isSimulated} />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">{idea.title}</p>
                  {idea.latestProgressComment && (
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                      Update: {idea.latestProgressComment}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
