import React from 'react';
import Link from 'next/link';
import { MessageSquareHeart } from 'lucide-react';
import { getPublicApprovedSubmissions } from '@/lib/data';
import { SimulatedBadge, StageBadge } from '@/components/SimulatedBadge';

export const dynamic = 'force-dynamic';

export default async function FeedbackPage() {
  const approved = await getPublicApprovedSubmissions(null);
  const feedbackItems = approved.filter(
    (item) => item.submissionType === 'feedback',
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Component 1 · Youth Feedback Channel
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Feedback &amp; Centre Care Responses
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Feedback can be submitted anonymously anytime. Only staff-approved items with shared responses appear here.
          </p>
        </div>
        <Link
          href="/submit?type=feedback"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <MessageSquareHeart className="h-4 w-4" />
          Give Feedback
        </Link>
      </div>

      {feedbackItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No approved public feedback items yet.
        </div>
      ) : (
        <div className="space-y-4">
          {feedbackItems.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StageBadge stage={item.trackerStage} />
                  <span className="text-xs font-medium text-slate-500">
                    {item.category} ·{' '}
                    {item.isAnonymous || !item.nickname ? 'Anonymous' : item.nickname}
                  </span>
                </div>
                <SimulatedBadge isSimulated={item.isSimulated} />
              </div>
              <h2 className="mt-2 text-lg font-bold text-slate-900">{item.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{item.description}</p>
              {item.latestProgressComment && (
                <div className="mt-3 rounded-xl border border-brand-100 bg-brand-50/50 p-3 text-sm text-brand-900">
                  <span className="font-semibold">Centre Follow-Up: </span>
                  {item.latestProgressComment}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
