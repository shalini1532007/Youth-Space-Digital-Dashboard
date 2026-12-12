'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, MessageSquare, Pencil, UserCheck } from 'lucide-react';
import { TRACKER_STAGES } from '@/lib/constants';
import { SimulatedBadge, StageBadge } from './SimulatedBadge';

export interface TrackerItem {
  id: number;
  submissionType: string;
  title: string;
  description: string;
  category: string;
  trackerStage: string;
  responsibleLabel: string;
  latestProgressComment: string | null;
  voteCount: number;
  isSimulated: boolean;
  updatedAt: string | Date;
  comments: Array<{
    id: number;
    authorLabel: string;
    authorRole: string;
    stageAtTime: string;
    comment: string;
    createdAt: string | Date;
  }>;
}

export function TrackerBoardClient({
  initialItems,
  canEdit,
  isStaff,
}: {
  initialItems: TrackerItem[];
  canEdit: boolean;
  isStaff: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState<TrackerItem[]>(initialItems);
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nextStage, setNextStage] = useState<string>('suggested');
  const [nextResp, setNextResp] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<number | null>(null);

  const visibleItems =
    stageFilter === 'all'
      ? items
      : items.filter((i) => i.trackerStage === stageFilter);

  function startEdit(item: TrackerItem) {
    setEditingId(item.id);
    setNextStage(item.trackerStage);
    setNextResp(item.responsibleLabel);
    setComment('');
    setError(null);
    setSuccessId(null);
  }

  async function handleSave(itemId: number) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/submissions/${itemId}/tracker`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackerStage: nextStage,
          responsibleLabel: nextResp,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save tracker update.');
        return;
      }

      setItems((prev) =>
        prev.map((it) =>
          it.id === itemId
            ? {
                ...it,
                trackerStage: data.submission.trackerStage,
                responsibleLabel: data.submission.responsibleLabel,
                latestProgressComment: data.submission.latestProgressComment,
                updatedAt: data.submission.updatedAt,
                comments: [data.comment, ...it.comments],
              }
            : it,
        ),
      );
      setEditingId(null);
      setSuccessId(itemId);
      router.refresh();
    } catch {
      setError('Network error while saving update.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* 5-Stage Progress Summary */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <button
          type="button"
          onClick={() => setStageFilter('all')}
          className={`rounded-2xl border p-3 text-left transition ${
            stageFilter === 'all'
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
          }`}
        >
          <p className="text-xl font-extrabold">{items.length}</p>
          <p className="text-xs font-semibold">All Approved</p>
        </button>
        {TRACKER_STAGES.map((st) => {
          const count = items.filter((i) => i.trackerStage === st.value).length;
          const active = stageFilter === st.value;
          return (
            <button
              key={st.value}
              type="button"
              onClick={() => setStageFilter(st.value)}
              className={`rounded-2xl border p-3 text-left transition ${
                active
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <p className="text-xl font-extrabold">{count}</p>
              <p className="text-xs font-semibold">{st.label}</p>
            </button>
          );
        })}
      </div>

      {/* Tracker Cards */}
      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No approved ideas currently in this stage.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleItems.map((item) => {
            const currentIdx = TRACKER_STAGES.findIndex(
              (s) => s.value === item.trackerStage,
            );
            const isEditing = editingId === item.id;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StageBadge stage={item.trackerStage} />
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {item.category}
                      </span>
                      <SimulatedBadge isSimulated={item.isSimulated} />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {item.title}
                    </h2>
                  </div>

                  {canEdit && !isEditing && (
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-800 hover:bg-brand-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Update Stage / Comment
                    </button>
                  )}
                </div>

                <p className="mt-2 text-sm text-slate-600">{item.description}</p>

                {/* Visual 5-Stage Progress Bar */}
                <div className="mt-4 grid grid-cols-5 gap-1.5">
                  {TRACKER_STAGES.map((st, idx) => {
                    const reached = idx <= currentIdx;
                    return (
                      <div key={st.value} className="space-y-1">
                        <div
                          className={`h-2 rounded-full ${
                            reached ? 'bg-brand-600' : 'bg-slate-200'
                          }`}
                        />
                        <p
                          className={`text-[10px] sm:text-xs font-medium truncate ${
                            reached ? 'text-brand-800' : 'text-slate-400'
                          }`}
                        >
                          {st.label}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Metadata & Latest Progress Comment */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs">
                  <div className="flex items-center gap-2 text-slate-700">
                    <UserCheck className="h-4 w-4 text-brand-600 shrink-0" />
                    <span>
                      <strong>Responsible:</strong> {item.responsibleLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>
                      <strong>Last updated:</strong>{' '}
                      {new Date(item.updatedAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                      {' · '}
                      {item.voteCount} votes
                    </span>
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-brand-100 bg-brand-50/40 p-3.5 text-sm">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand-800">
                    <MessageSquare className="h-3.5 w-3.5" />
                    Latest Progress Comment
                  </p>
                  <p className="mt-1 text-slate-800">
                    {item.latestProgressComment ||
                      'Approved and awaiting first progress update.'}
                  </p>
                </div>

                {successId === item.id && (
                  <p className="mt-2 text-xs font-semibold text-emerald-700">
                    Progress saved to PostgreSQL database.
                  </p>
                )}

                {/* Edit Drawer for Authorized Leaders & Staff */}
                {isEditing && (
                  <div className="mt-4 space-y-3 rounded-xl border border-brand-200 bg-brand-50/50 p-4">
                    <p className="text-sm font-bold text-slate-900">
                      Update Tracker Progress
                    </p>
                    {error && (
                      <p className="rounded-lg bg-rose-50 p-2 text-xs font-medium text-rose-700">
                        {error}
                      </p>
                    )}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Stage
                        </label>
                        <select
                          value={nextStage}
                          onChange={(e) => setNextStage(e.target.value)}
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
                          Responsible Role / Group Label
                        </label>
                        <input
                          type="text"
                          value={nextResp}
                          onChange={(e) => setNextResp(e.target.value)}
                          disabled={!isStaff && false}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        New Progress Comment *
                      </label>
                      <textarea
                        rows={2}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Describe what moved forward or next step..."
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleSave(item.id)}
                        disabled={saving}
                        className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                      >
                        {saving ? 'Saving...' : 'Save Update'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {item.comments.length > 0 && (
                  <details className="mt-3 text-xs text-slate-600">
                    <summary className="cursor-pointer font-semibold text-slate-700 hover:text-brand-700">
                      View update history ({item.comments.length})
                    </summary>
                    <ul className="mt-2 space-y-2 border-l-2 border-slate-200 pl-3">
                      {item.comments.map((c) => (
                        <li key={c.id}>
                          <span className="font-semibold text-slate-800">
                            {c.authorLabel}
                          </span>{' '}
                          <span className="text-slate-400">
                            ({c.stageAtTime.replace(/_/g, ' ')})
                          </span>
                          : {c.comment}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
