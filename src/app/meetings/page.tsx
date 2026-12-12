import React from 'react';
import Link from 'next/link';
import { desc } from 'drizzle-orm';
import { Lock } from 'lucide-react';
import { getDb } from '@/db';
import { meetings } from '@/db/schema';
import { getCurrentUser, isLeaderOrStaff, isStaff } from '@/lib/auth';
import { MeetingsClient } from '@/components/MeetingsClient';

export const dynamic = 'force-dynamic';

export default async function MeetingsPage() {
  const user = await getCurrentUser();

  if (!isLeaderOrStaff(user)) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm space-y-4">
        <Lock className="mx-auto h-10 w-10 text-amber-600" />
        <h1 className="text-xl font-bold text-slate-900">
          Youth Leader or Staff Sign-In Required
        </h1>
        <p className="mx-auto max-w-md text-sm text-slate-600">
          Internal meeting agendas, discussion points, and action logs are restricted to Youth Leaders and Staff Administrators. Public approved summaries appear on the Digital Noticeboard.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/leader-login"
            className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Youth Leader Sign-In
          </Link>
          <Link
            href="/staff-login"
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Staff Admin Sign-In
          </Link>
        </div>
      </div>
    );
  }

  const db = await getDb();
  const rows = await db
    .select()
    .from(meetings)
    .orderBy(desc(meetings.meetingDate), desc(meetings.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Component 4 · Governance Records
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Meetings and Decisions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review agendas, decisions, follow-up actions, and update action progress.
          </p>
        </div>
        {isStaff(user) && (
          <Link
            href="/admin?tab=meetings"
            className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Manage Meetings in Admin
          </Link>
        )}
      </div>

      <MeetingsClient initialMeetings={rows} isStaff={isStaff(user)} />
    </div>
  );
}
