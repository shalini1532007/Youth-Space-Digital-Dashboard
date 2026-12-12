import React from 'react';
import Link from 'next/link';
import { desc } from 'drizzle-orm';
import {
  BookOpenCheck,
  CheckSquare,
  ClipboardList,
  FileText,
  Lock,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { getDb } from '@/db';
import { meetings, spaceProposals } from '@/db/schema';
import { getCurrentUser, isLeaderOrStaff, isStaff } from '@/lib/auth';
import {
  getParticipationStats,
  getPublicApprovedSubmissions,
  getResponsibilitiesList,
} from '@/lib/data';
import { PermissionsMapTable } from '@/components/PermissionsMapTable';
import { StageBadge, StatusBadge } from '@/components/SimulatedBadge';

export const dynamic = 'force-dynamic';

export default async function LeadershipPage() {
  const user = await getCurrentUser();

  if (!isLeaderOrStaff(user)) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm space-y-4">
        <Lock className="mx-auto h-10 w-10 text-amber-600" />
        <h1 className="text-xl font-bold text-slate-900">
          Youth Leadership Portal Protected
        </h1>
        <p className="mx-auto max-w-md text-sm text-slate-600">
          Please sign in with an approved Youth Leader or Staff Administrator account to view the governance dashboard.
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
  const [approvedIdeas, allProposals, meetingRows, rota, stats] =
    await Promise.all([
      getPublicApprovedSubmissions(null),
      db.select().from(spaceProposals).orderBy(desc(spaceProposals.createdAt)),
      db.select().from(meetings).orderBy(desc(meetings.meetingDate)),
      getResponsibilitiesList(),
      getParticipationStats(),
    ]);

  const pendingProposals = allProposals.filter(
    (p) => p.status === 'submitted' || p.status === 'under_review',
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-700 to-teal-700 p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-100">
              Component 4 · Youth Leadership Dashboard
            </p>
            <h1 className="mt-1 text-2xl font-extrabold">
              Welcome, {user!.displayName}
            </h1>
            <p className="mt-1 text-sm text-teal-50">
              Role: {user!.role === 'staff_admin' ? 'Staff Administrator' : 'Youth Leader'} · Co-stewarding ideas, meetings, shared rota, space proposals, and the Youth Space Charter.
            </p>
          </div>
          {isStaff(user) && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-brand-800 shadow hover:bg-brand-50"
            >
              <ShieldCheck className="h-4 w-4" />
              Open Staff Admin Console
            </Link>
          )}
        </div>
      </div>

      {/* Role Summary & Quick Links */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/tracker"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-brand-300"
        >
          <CheckSquare className="h-5 w-5 text-brand-600" />
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {approvedIdeas.length}
          </p>
          <p className="text-xs font-semibold text-slate-600">
            Update Idea Stages &amp; Comments →
          </p>
        </Link>
        <Link
          href="/proposals"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-brand-300"
        >
          <Wrench className="h-5 w-5 text-amber-600" />
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {pendingProposals.length}
          </p>
          <p className="text-xs font-semibold text-slate-600">
            Proposals Needing Review →
          </p>
        </Link>
        <Link
          href="/meetings"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-brand-300"
        >
          <FileText className="h-5 w-5 text-indigo-600" />
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {meetingRows.length}
          </p>
          <p className="text-xs font-semibold text-slate-600">
            Meetings &amp; Action Logs →
          </p>
        </Link>
        <Link
          href="/charter"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-brand-300"
        >
          <BookOpenCheck className="h-5 w-5 text-emerald-600" />
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {stats.totalVotes}
          </p>
          <p className="text-xs font-semibold text-slate-600">
            Edit Charter · {stats.totalVotes} total votes →
          </p>
        </Link>
      </div>

      {/* Active Governance Panels */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              Permitted Ideas on Tracker
            </h2>
            <Link href="/tracker" className="text-xs font-semibold text-brand-700 hover:underline">
              Manage Tracker
            </Link>
          </div>
          {approvedIdeas.slice(0, 4).map((idea) => (
            <div key={idea.id} className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <StageBadge stage={idea.trackerStage} />
                <span className="text-slate-500">{idea.responsibleLabel}</span>
              </div>
              <p className="font-bold text-slate-900 text-sm">{idea.title}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-brand-600" />
              Space Proposals &amp; Shared Rota Status
            </h2>
            <Link href="/proposals" className="text-xs font-semibold text-brand-700 hover:underline">
              Review Proposals
            </Link>
          </div>
          {allProposals.slice(0, 3).map((p) => (
            <div key={p.id} className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={p.status} />
                <span className="text-slate-500">{p.spaceArea}</span>
              </div>
              <p className="font-bold text-slate-900 text-sm">{p.title}</p>
            </div>
          ))}
          <div className="pt-2 border-t border-slate-100">
            <Link
              href="/responsibilities"
              className="text-xs font-semibold text-brand-700 hover:underline"
            >
              Update {rota.length} Shared Responsibility Rota Duties →
            </Link>
          </div>
        </section>
      </div>

      {/* Permissions & Data Map (5.3) */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Data Architecture &amp; Role Permissions Map
          </h2>
          <p className="text-sm text-slate-600">
            Clear breakdown of public vs private records, moderation gates, and what Youth Leaders vs Staff Administrators can view, create, edit, and publish.
          </p>
        </div>
        <PermissionsMapTable />
      </section>
    </div>
  );
}
