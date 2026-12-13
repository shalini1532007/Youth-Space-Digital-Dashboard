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
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Component 1 · Youth Idea &amp; Voice QR Entry Channel
          </span>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
            No Login · Stores Zero Real Young People&apos;s Data
          </span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Share Your Voice — No Account Required
        </h1>
        <p className="text-sm text-slate-600">
          Mobile-first QR entry page accepting all four participation types (Share an Idea, Suggest an Activity, Give Feedback, and Vote on a Proposed Change), including anonymous submissions.
        </p>
      </div>

      <QrCodeCard path="/submit" />

      <SubmissionChannelClient
        initialMode={initialMode}
        privacyNotice={
          settings?.privacyNotice ??
          'Do not include phone numbers, addresses, full names, or private personal information.'
        }
        votableIdeas={votableIdeas}
        votableProposals={votableProposals}
      />
    </div>
  );
}
