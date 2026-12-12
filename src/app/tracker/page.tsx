import React from 'react';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { getCurrentUser, isLeaderOrStaff, isStaff } from '@/lib/auth';
import { getPublicApprovedSubmissions } from '@/lib/data';
import { TrackerBoardClient } from '@/components/TrackerBoardClient';

export const dynamic = 'force-dynamic';

export default async function TrackerPage() {
  const [user, approved] = await Promise.all([
    getCurrentUser(),
    getPublicApprovedSubmissions(null),
  ]);

  const canEdit = isLeaderOrStaff(user);
  const staff = isStaff(user);

  const serialized = approved.map((item) => ({
    ...item,
    updatedAt: item.updatedAt.toISOString(),
    comments: item.comments.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    })),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Component 2 · Idea-to-Action Tracker
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Transparent Idea-to-Action Board
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Follow approved ideas through five clear stages: Suggested → Under Discussion → Approved → In Progress → Done.
          </p>
        </div>
        <Link
          href="/submit?type=idea"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <PlusCircle className="h-4 w-4" />
          Submit an Idea
        </Link>
      </div>

      {!canEdit && (
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
          Viewing in public read-only mode. Youth Leaders and Staff Administrators can sign in to update stages and post progress comments.
        </div>
      )}

      <TrackerBoardClient
        initialItems={serialized}
        canEdit={canEdit}
        isStaff={staff}
      />
    </div>
  );
}
