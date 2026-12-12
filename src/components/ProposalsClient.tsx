'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Eye, Pencil } from 'lucide-react';
import { PROPOSAL_STATUSES } from '@/lib/constants';
import { PrototypeSketchPreview } from './PrototypeSketchPreview';
import { SimulatedBadge, StatusBadge } from './SimulatedBadge';
import { VoteButton } from './VoteButton';

export interface SpaceProposalItem {
  id: number;
  title: string;
  description: string;
  spaceArea: string;
  currentCondition: string;
  proposedCondition: string;
  reason: string;
  sketchChoice: string | null;
  sketchAlt: string | null;
  isAnonymous: boolean;
  nickname: string | null;
  status: string;
  isPublished: boolean;
  reviewComments: string | null;
  isSimulated: boolean;
  createdAt: string;
  voteCount: number;
  hasVoted: boolean;
}

export function ProposalsClient({
  initialProposals,
  canReview,
  isStaff,
}: {
  initialProposals: SpaceProposalItem[];
  canReview: boolean;
  isStaff: boolean;
}) {
  const router = useRouter();
  const [list, setList] = useState(initialProposals);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [status, setStatus] = useState('under_review');
  const [reviewComments, setReviewComments] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startReview(p: SpaceProposalItem) {
    setEditingId(p.id);
    setStatus(p.status);
    setReviewComments(p.reviewComments ?? '');
    setIsPublished(p.isPublished);
    setError(null);
  }

  async function saveReview(id: number) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/proposals/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          reviewComments,
          ...(isStaff ? { isPublished } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save proposal review.');
        return;
      }
      setList((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: data.proposal.status,
                reviewComments: data.proposal.reviewComments,
                isPublished: data.proposal.isPublished,
              }
            : item,
        ),
      );
      setEditingId(null);
      router.refresh();
    } catch {
      setError('Network error while saving review.');
    } finally {
      setSaving(false);
    }
  }

  const allowedStatuses = isStaff
    ? PROPOSAL_STATUSES
    : PROPOSAL_STATUSES.filter((s) =>
        ['submitted', 'under_review'].includes(s.value),
      );

  return (
    <div className="space-y-6">
      {list.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No published space-change proposals yet. Submit one from the Youth Voice Channel!
        </div>
      ) : (
        list.map((prop) => {
          const isEditing = editingId === prop.id;
          return (
            <article
              key={prop.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={prop.status} />
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                      {prop.spaceArea}
                    </span>
                    {canReview && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          prop.isPublished
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        <Eye className="h-3 w-3" />
                        {prop.isPublished ? 'Published' : 'Unpublished (Staff approval needed)'}
                      </span>
                    )}
                    <SimulatedBadge isSimulated={prop.isSimulated} />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {prop.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Submitted{' '}
                    {new Date(prop.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}{' '}
                    · By{' '}
                    {prop.isAnonymous || !prop.nickname
                      ? 'Anonymous'
                      : prop.nickname}
                  </p>
                </div>

                {canReview && !isEditing && (
                  <button
                    type="button"
                    onClick={() => startReview(prop)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Review Proposal
                  </button>
                )}
              </div>

              <p className="text-sm text-slate-700">{prop.description}</p>

              {/* Before-and-After Comparison Interface (side-by-side desktop, stacked mobile) */}
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-rose-800">
                    Before · Current Space Condition
                  </p>
                  <p className="mt-1.5 text-sm text-slate-800">
                    {prop.currentCondition}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                  <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
                    <ArrowRight className="h-3.5 w-3.5" />
                    After · Proposed Space Condition
                  </p>
                  <p className="mt-1.5 text-sm text-slate-800">
                    {prop.proposedCondition}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 items-start">
                <div className="space-y-2 text-xs sm:text-sm">
                  <p className="text-slate-700">
                    <strong>Why this change helps:</strong> {prop.reason}
                  </p>
                  {prop.reviewComments && (
                    <div className="rounded-xl border border-brand-100 bg-brand-50/50 p-3 text-xs text-brand-900">
                      <p className="font-bold flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Review Comments
                      </p>
                      <p className="mt-1">{prop.reviewComments}</p>
                    </div>
                  )}
                </div>
                <PrototypeSketchPreview
                  sketchChoice={prop.sketchChoice}
                  alt={prop.sketchAlt}
                />
              </div>

              {prop.isPublished && prop.status !== 'rejected' && (
                <div className="border-t border-slate-100 pt-3">
                  <VoteButton
                    targetType="space_proposal"
                    targetId={prop.id}
                    initialCount={prop.voteCount}
                    initialHasVoted={prop.hasVoted}
                  />
                </div>
              )}

              {isEditing && (
                <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-4 space-y-3">
                  <p className="text-sm font-bold text-slate-900">
                    Review Space-Change Proposal
                  </p>
                  {error && (
                    <p className="text-xs font-medium text-rose-700">{error}</p>
                  )}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Status
                      </label>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {allowedStatuses.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    {isStaff && (
                      <div className="flex items-end pb-2">
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isPublished}
                            onChange={(e) => setIsPublished(e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-brand-600"
                          />
                          Publish to Public Proposals &amp; Noticeboard
                        </label>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Review Comments
                    </label>
                    <textarea
                      rows={2}
                      value={reviewComments}
                      onChange={(e) => setReviewComments(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveReview(prop.id)}
                      className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                    >
                      {saving ? 'Saving...' : 'Save Review'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })
      )}
    </div>
  );
}
