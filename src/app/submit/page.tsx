import React from 'react';
import {
  getCentreSettings,
  getPublicApprovedSubmissions,
  getPublicSpaceProposals,
} from '@/lib/data';
import { computeVoterHash, getOrCreateVoterCookieToken } from '@/lib/auth';
import { SubmissionChannelClient } from '@/components/SubmissionChannelClient';
import { QrCodeCard } from '@/components/QrCodeCard';

export const dynamic = 'force-dynamic';

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const sp = await searchParams;
  const { rawToken, isNew } = await getOrCreateVoterCookieToken();
  const voterHash = isNew ? null : computeVoterHash(rawToken);

  const [settings, approvedSubs, publicProposals] = await Promise.all([
    getCentreSettings(),
    getPublicApprovedSubmissions(voterHash),
    getPublicSpaceProposals(voterHash),
  ]);

  const validModes = [
    'idea',
    'activity_suggestion',
    'feedback',
    'vote',
    'space_proposal',
  ] as const;
  const initialMode = validModes.includes(
    sp.type as (typeof validModes)[number],
  )
    ? (sp.type as (typeof validModes)[number])
    : 'idea';

  const votableIdeas = approvedSubs.filter((s) => s.votingEnabled);
  const votableProposals = publicProposals.filter((p) => p.status !== 'rejected');

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          Component 1 · Youth Idea &amp; Voice Channel
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Share Your Voice — No Account Required
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Welcome! Every idea, activity suggestion, feedback note, or space proposal helps shape our centre.
        </p>
      </div>

      <SubmissionChannelClient
        initialMode={initialMode}
        privacyNotice={
          settings?.privacyNotice ??
          'Do not include phone numbers, addresses, full names, or private personal information.'
        }
        votableIdeas={votableIdeas}
        votableProposals={votableProposals}
      />

      <QrCodeCard path="/submit" />
    </div>
  );
}
