import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Vote } from 'lucide-react';
import {
  getPublicApprovedSubmissions,
  getPublicSpaceProposals,
} from '@/lib/data';
import { computeVoterHash, getOrCreateVoterCookieToken } from '@/lib/auth';
import { SimulatedBadge, StageBadge, StatusBadge } from '@/components/SimulatedBadge';
import { VoteButton } from '@/components/VoteButton';

export const dynamic = 'force-dynamic';

export default async function VotePage() {
  const { rawToken, isNew } = await getOrCreateVoterCookieToken();
  const voterHash = isNew ? null : computeVoterHash(rawToken);

  const [approvedSubs, publicProposals] = await Promise.all([
    getPublicApprovedSubmissions(voterHash),
    getPublicSpaceProposals(voterHash),
  ]);

  const votableSubs = approvedSubs.filter((s) => s.votingEnabled);
  const votableProposals = publicProposals.filter((p) => p.status !== 'rejected');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Component 1 · Youth Voting
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Vote on Approved Ideas &amp; Space Proposals
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Every approved proposal is open for youth voting—no personal login required.
          </p>
        </div>
        <Link
          href="/submit?type=idea"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Vote className="h-4 w-4 text-brand-600" />
          Suggest a New Idea
        </Link>
      </div>

      {/* Privacy-preserving duplicate vote prevention explanation (6.4) */}
      <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs sm:text-sm text-sky-950">
        <ShieldCheck className="h-5 w-5 shrink-0 text-sky-700 mt-0.5" />
        <div>
          <p className="font-bold">How Privacy-Preserving Duplicate-Vote Prevention Works</p>
          <p className="mt-0.5">
            To protect your privacy, we never ask for your name, email, or phone number to vote. Your browser receives a random anonymous token cookie, and only a one-way cryptographic hash is stored to prevent repeat votes on the same proposal. Clearing browser cookies or switching devices allows a new vote—an intentional privacy trade-off on shared centre phones.
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          Approved Ideas &amp; Activities ({votableSubs.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {votableSubs.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StageBadge stage={item.trackerStage} />
                  <SimulatedBadge isSimulated={item.isSimulated} />
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-brand-700">
                  {item.category}
                </p>
                <p className="mt-2 text-sm text-slate-600">{item.description}</p>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3">
                <VoteButton
                  targetType="submission"
                  targetId={item.id}
                  initialCount={item.voteCount}
                  initialHasVoted={item.hasVoted}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          Published Space-Change Proposals ({votableProposals.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {votableProposals.map((prop) => (
            <div
              key={prop.id}
              className="flex flex-col justify-between rounded-2xl border border-brand-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge status={prop.status} />
                  <SimulatedBadge isSimulated={prop.isSimulated} />
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900">
                  {prop.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-brand-700">
                  Area: {prop.spaceArea}
                </p>
                <p className="mt-2 text-sm text-slate-600">{prop.proposedCondition}</p>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <VoteButton
                  targetType="space_proposal"
                  targetId={prop.id}
                  initialCount={prop.voteCount}
                  initialHasVoted={prop.hasVoted}
                />
                <Link
                  href="/proposals"
                  className="text-xs font-semibold text-brand-700 hover:underline"
                >
                  View Before &amp; After →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
