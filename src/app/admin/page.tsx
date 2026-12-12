import React from 'react';
import Link from 'next/link';
import { asc, desc } from 'drizzle-orm';
import { ShieldAlert } from 'lucide-react';
import { getDb } from '@/db';
import {
  activities,
  announcements,
  clubs,
  events,
  invitations,
  meetings,
  participationCohorts,
  responsibilities,
  spaceProposals,
  submissions,
  users,
} from '@/db/schema';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getCentreSettings, getVoteCountsByTarget } from '@/lib/data';
import { AdminConsoleClient } from '@/components/AdminConsoleClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sp = await searchParams;
  const user = await getCurrentUser();

  if (!isStaff(user)) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm space-y-4">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
        <h1 className="text-xl font-bold text-slate-900">
          Staff Administrator Access Required
        </h1>
        <p className="mx-auto max-w-md text-sm text-slate-600">
          Moderation queues, user role management, and centre-wide CRUD controls are restricted to Staff Administrators.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/staff-login"
            className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Staff Admin Sign-In
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const db = await getDb();
  const [
    subRows,
    actRows,
    evtRows,
    clubRows,
    rotaRows,
    propRows,
    mtgRows,
    annRows,
    userRows,
    inviteRows,
    settings,
    cohortRows,
  ] = await Promise.all([
    db.select().from(submissions).orderBy(desc(submissions.createdAt), desc(submissions.id)),
    db.select().from(activities).orderBy(asc(activities.activityDate)),
    db.select().from(events).orderBy(asc(events.eventDate)),
    db.select().from(clubs).orderBy(asc(clubs.category), asc(clubs.name)),
    db.select().from(responsibilities).orderBy(asc(responsibilities.id)),
    db.select().from(spaceProposals).orderBy(desc(spaceProposals.createdAt)),
    db.select().from(meetings).orderBy(desc(meetings.meetingDate)),
    db.select().from(announcements).orderBy(desc(announcements.createdAt)),
    db
      .select({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
        status: users.status,
        isSimulated: users.isSimulated,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt)),
    db.select().from(invitations).orderBy(desc(invitations.createdAt)),
    getCentreSettings(db),
    db.select().from(participationCohorts).orderBy(asc(participationCohorts.id)),
  ]);

  const propVotes = await getVoteCountsByTarget(
    'space_proposal',
    propRows.map((p) => p.id),
    db,
  );

  const serializedSubs = subRows.map((s) => ({
    ...s,
    createdAt: s.createdAt.toISOString(),
    moderatedAt: s.moderatedAt ? s.moderatedAt.toISOString() : null,
  }));

  const serializedProps = propRows.map((p) => ({
    ...p,
    nickname: p.isAnonymous ? null : p.nickname,
    createdAt: p.createdAt.toISOString(),
    voteCount: propVotes.get(p.id) ?? 0,
    hasVoted: false,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          Staff Administration Console
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Centre Management &amp; Moderation Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review public submissions, manage schedules, clubs, shared rota, meetings, noticeboard announcements, space proposals, and user accounts.
        </p>
      </div>

      <AdminConsoleClient
        initialTab={sp.tab || 'moderation'}
        currentUserId={user!.id}
        initialSubmissions={serializedSubs}
        initialActivities={actRows}
        initialEvents={evtsSerialize(evtRows)}
        initialClubs={clubRows}
        initialRota={rotaRows}
        initialProposals={serializedProps}
        initialMeetings={mtgRows}
        initialAnnouncements={annRows}
        initialUsers={userRows}
        initialInvites={inviteRows}
        initialSettings={settings}
        initialCohorts={cohortRows}
      />
    </div>
  );
}

function evtsSerialize<T>(rows: T[]): T[] {
  return rows;
}
