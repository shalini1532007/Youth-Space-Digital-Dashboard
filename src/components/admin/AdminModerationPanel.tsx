'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Eye, X } from 'lucide-react';
import { TRACKER_STAGES } from '@/lib/constants';
import { SimulatedBadge, StageBadge, StatusBadge } from '../SimulatedBadge';

export interface AdminSubmissionRow {
  id: number;
  submissionType: string;
  title: string;
  description: string;
  category: string;
  isAnonymous: boolean;
  nickname: string | null;
  moderationStatus: string;
  moderationNote: string | null;
  moderatedAt: string | null;
  trackerStage: string;
  responsibleLabel: string;
  votingEnabled: boolean;
  isSimulated: boolean;
  createdAt: string;
}

export function AdminModerationPanel({
  items,
  setItems,
}: {
  items: AdminSubmissionRow[];
  setItems: React.Dispatch<React.SetStateAction<AdminSubmissionRow[]>>;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [activeId, setActiveId] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [votingEnabled, setVotingEnabled] = useState(true);
  const [responsibleLabel, setResponsibleLabel] = useState('Youth Council & Staff Review');
  const [trackerStage, setTrackerStage] = useState('suggested');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const visible =
    filter === 'all'
      ? items
      : items.filter((i) => i.moderationStatus === filter);

  const pendingCount = items.filter((i) => i.moderationStatus === 'pending').length;

  function openDetails(row: AdminSubmissionRow) {
    setActiveId(row.id === activeId ? null : row.id);
    setNote(row.moderationNote ?? '');
    setVotingEnabled(row.submissionType !== 'feedback' ? true : row.votingEnabled);
    setResponsibleLabel(
      row.responsibleLabel === 'Pending Staff Review'
        ? 'Youth Council & Staff Review'
        : row.responsibleLabel,
    );
    setTrackerStage(row.trackerStage);
    setFeedback(null);
  }

  async function moderate(
    id: number,
    moderationStatus: 'approved' | 'rejected' | 'pending',
  ) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/submissions/${id}/moderate`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moderationStatus,
          moderationNote: note,
          votingEnabled: moderationStatus === 'approved' ? votingEnabled : false,
          responsibleLabel,
          trackerStage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || 'Moderation failed.');
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...data.submission,
                createdAt: new Date(data.submission.createdAt).toISOString(),
                moderatedAt: data.submission.moderatedAt
                  ? new Date(data.submission.moderatedAt).toISOString()
                  : null,
              }
            : item,
        ),
      );
      setActiveId(null);
      setFeedback(`Submission #${id} marked as ${moderationStatus}.`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Private Staff Moderation Queue ({pendingCount} pending)
          </h2>
          <p className="text-xs text-slate-600">
            Pending and rejected items never appear on public youth views.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                filter === tab
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
          {feedback}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No submissions in this moderation filter.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((row) => (
            <div
              key={row.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={row.moderationStatus} />
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {row.submissionType.replace(/_/g, ' ')}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {row.isAnonymous ? 'Anonymous' : `Nickname: ${row.nickname || 'None'}`}
                    </span>
                    <StageBadge stage={row.trackerStage} />
                    <SimulatedBadge isSimulated={row.isSimulated} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {row.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Category: {row.category} · Submitted{' '}
                    {new Date(row.createdAt).toLocaleString('en-GB')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openDetails(row)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {activeId === row.id ? 'Close' : 'Review & Moderate'}
                </button>
              </div>

              <p className="text-sm text-slate-700">{row.description}</p>

              {row.moderationNote && (
                <p className="rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                  <strong>Moderation note:</strong> {row.moderationNote}
                </p>
              )}

              {activeId === row.id && (
                <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-4 space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Tracker Stage (if approved)
                      </label>
                      <select
                        value={trackerStage}
                        onChange={(e) => setTrackerStage(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {TRACKER_STAGES.map((st) => (
                          <option key={st.value} value={st.value}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Responsible Group / Role Label
                      </label>
                      <input
                        type="text"
                        value={responsibleLabel}
                        onChange={(e) => setResponsibleLabel(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Moderation Note (internal record)
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Optional note explaining approval or rejection..."
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={votingEnabled}
                      onChange={(e) => setVotingEnabled(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-brand-600"
                    />
                    Enable public voting when approved
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => moderate(row.id, 'approved')}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve &amp; Publish
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => moderate(row.id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject (Keep Private)
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
