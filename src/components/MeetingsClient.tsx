'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarDays, CheckCircle2, FileText, Pencil } from 'lucide-react';
import { MEETING_ACTION_STATUSES } from '@/lib/constants';
import { SimulatedBadge, StatusBadge } from './SimulatedBadge';

export interface MeetingRecord {
  id: number;
  title: string;
  meetingDate: string;
  agenda: string;
  discussionPoints: string;
  decisions: string;
  followUpActions: string;
  responsibleRole: string;
  actionStatus: string;
  nextReviewDate: string;
  isPublicSummary: boolean;
  isSimulated: boolean;
}

export function MeetingsClient({
  initialMeetings,
  isStaff,
}: {
  initialMeetings: MeetingRecord[];
  isStaff: boolean;
}) {
  const router = useRouter();
  const [list, setList] = useState(initialMeetings);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [actionStatus, setActionStatus] = useState('open');
  const [followUpActions, setFollowUpActions] = useState('');
  const [discussionPoints, setDiscussionPoints] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startEdit(m: MeetingRecord) {
    setEditingId(m.id);
    setActionStatus(m.actionStatus);
    setFollowUpActions(m.followUpActions);
    setDiscussionPoints(m.discussionPoints);
    setError(null);
  }

  async function saveParticipationUpdate(id: number) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/meetings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionStatus,
          followUpActions,
          discussionPoints,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not update meeting.');
        return;
      }
      setList((prev) => prev.map((m) => (m.id === id ? data.meeting : m)));
      setEditingId(null);
      router.refresh();
    } catch {
      setError('Network error saving meeting update.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {list.map((m) => {
        const isEditing = editingId === m.id;
        return (
          <article
            key={m.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={m.actionStatus} />
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                    <CalendarDays className="h-3.5 w-3.5 text-brand-600" />
                    {m.meetingDate}
                  </span>
                  {m.isPublicSummary && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      Summary on Noticeboard
                    </span>
                  )}
                  <SimulatedBadge isSimulated={m.isSimulated} />
                </div>
                <h2 className="mt-2 text-lg font-bold text-slate-900">
                  {m.title}
                </h2>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => startEdit(m)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-100"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Update Follow-Up / Notes
                </button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2 text-sm">
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-brand-600" />
                  Agenda
                </p>
                <p className="mt-1.5 whitespace-pre-line text-slate-700 text-xs sm:text-sm">
                  {m.agenda}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Discussion Points
                </p>
                <p className="mt-1.5 whitespace-pre-line text-slate-700 text-xs sm:text-sm">
                  {m.discussionPoints}
                </p>
              </div>
              <div className="rounded-xl bg-brand-50/40 p-3.5 border border-brand-100">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-800 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Decisions Agreed
                </p>
                <p className="mt-1.5 whitespace-pre-line text-slate-800 text-xs sm:text-sm">
                  {m.decisions}
                </p>
              </div>
              <div className="rounded-xl bg-amber-50/50 p-3.5 border border-amber-100">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                  Follow-Up Actions
                </p>
                <p className="mt-1.5 whitespace-pre-line text-slate-800 text-xs sm:text-sm">
                  {m.followUpActions}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-600 border-t border-slate-100 pt-3">
              <span>
                <strong>Responsible Role:</strong> {m.responsibleRole}
              </span>
              <span>
                <strong>Next Review Date:</strong> {m.nextReviewDate}
              </span>
              {isStaff && (
                <span className="text-brand-700 font-medium">
                  Full meeting CRUD available in Staff Administration →
                </span>
              )}
            </div>

            {isEditing && (
              <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-4 space-y-3">
                {error && (
                  <p className="text-xs font-medium text-rose-700">{error}</p>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Action Status
                  </label>
                  <select
                    value={actionStatus}
                    onChange={(e) => setActionStatus(e.target.value)}
                    className="mt-1 w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {MEETING_ACTION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Discussion Points
                  </label>
                  <textarea
                    rows={2}
                    value={discussionPoints}
                    onChange={(e) => setDiscussionPoints(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Follow-Up Actions
                  </label>
                  <textarea
                    rows={2}
                    value={followUpActions}
                    onChange={(e) => setFollowUpActions(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveParticipationUpdate(m.id)}
                    className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save Updates'}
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
      })}
    </div>
  );
}
