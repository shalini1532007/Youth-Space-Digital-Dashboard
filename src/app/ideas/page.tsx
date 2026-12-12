import React from 'react';
import Link from 'next/link';
import { Lightbulb, PlusCircle } from 'lucide-react';
import { getPublicApprovedSubmissions } from '@/lib/data';
import { computeVoterHash, getOrCreateVoterCookieToken } from '@/lib/auth';
import { SimulatedBadge, StageBadge } from '@/components/SimulatedBadge';
import { VoteButton } from '@/components/VoteButton';

export const dynamic = 'force-dynamic';

export default async function IdeasPage() {
  const { rawToken, isNew } = await getOrCreateVoterCookieToken();
  const voterHash = isNew ? null : computeVoterHash(rawToken);
  const approved = await getPublicApprovedSubmissions(voterHash);
  const ideasAndActivities = approved.filter(
    (item) => item.submissionType !== 'feedback',
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Component 1 · Approved Public Ideas
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Ideas and Suggestions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing staff-approved ideas and activity suggestions only. Pending or rejected submissions stay private.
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

      {ideasAndActivities.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No approved ideas published yet. Submit the first idea!
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {ideasAndActivities.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      <Lightbulb className="h-3 w-3 text-amber-500" />
                      {item.submissionType === 'activity_suggestion'
                        ? 'Activity Suggestion'
                        : 'Idea'}
                    </span>
                    <StageBadge stage={item.trackerStage} />
                  </div>
                  <SimulatedBadge isSimulated={item.isSimulated} />
                </div>

                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-brand-700">
                  Category: {item.category} · Shared by:{' '}
                  {item.isAnonymous || !item.nickname ? 'Anonymous' : item.nickname}
                </p>
                <p className="mt-2 text-sm text-slate-600">{item.description}</p>

                {item.latestProgressComment && (
                  <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-700">
                    <span className="font-semibold">Latest approved update: </span>
                    {item.latestProgressComment}
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                {item.votingEnabled ? (
                  <VoteButton
                    targetType="submission"
                    targetId={item.id}
                    initialCount={item.voteCount}
                    initialHasVoted={item.hasVoted}
                  />
                ) : (
                  <span className="text-xs text-slate-500">Voting closed</span>
                )}
                <Link
                  href="/tracker"
                  className="text-xs font-semibold text-brand-700 hover:underline"
                >
                  Follow in Tracker →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
