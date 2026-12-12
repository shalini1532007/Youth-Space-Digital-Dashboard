import React from 'react';
import Link from 'next/link';
import { desc } from 'drizzle-orm';
import { Wrench } from 'lucide-react';
import { getDb } from '@/db';
import { spaceProposals } from '@/db/schema';
import {
  computeVoterHash,
  getCurrentUser,
  getOrCreateVoterCookieToken,
  isLeaderOrStaff,
  isStaff,
} from '@/lib/auth';
import {
  getPublicSpaceProposals,
  getVoteCountsByTarget,
  getVotedTargetIdsForVoter,
} from '@/lib/data';
import { ProposalsClient } from '@/components/ProposalsClient';

export const dynamic = 'force-dynamic';

export default async function ProposalsPage() {
  const { rawToken, isNew } = await getOrCreateVoterCookieToken();
  const voterHash = isNew ? null : computeVoterHash(rawToken);
  const user = await getCurrentUser();
  const canReview = isLeaderOrStaff(user);

  let proposals;
  if (canReview) {
    const db = await getDb();
    const rows = await db
      .select()
      .from(spaceProposals)
      .orderBy(desc(spaceProposals.createdAt), desc(spaceProposals.id));
    const ids = rows.map((r) => r.id);
    const [voteCounts, votedSet] = await Promise.all([
      getVoteCountsByTarget('space_proposal', ids, db),
      getVotedTargetIdsForVoter('space_proposal', voterHash, db),
    ]);
    proposals = rows.map((r) => ({
      ...r,
      nickname: r.isAnonymous ? null : r.nickname,
      createdAt: r.createdAt.toISOString(),
      voteCount: voteCounts.get(r.id) ?? 0,
      hasVoted: votedSet.has(r.id),
    }));
  } else {
    const pub = await getPublicSpaceProposals(voterHash);
    proposals = pub.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Components 3 &amp; 4 · Space-Change Proposals
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Before &amp; After Space-Change Proposals
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare current room conditions with youth-proposed upgrades. Staff approval is required before proposals appear publicly.
          </p>
        </div>
        <Link
          href="/submit?type=space_proposal"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Wrench className="h-4 w-4" />
          Submit Space Proposal
        </Link>
      </div>

      <ProposalsClient
        initialProposals={proposals}
        canReview={canReview}
        isStaff={isStaff(user)}
      />
    </div>
  );
}
