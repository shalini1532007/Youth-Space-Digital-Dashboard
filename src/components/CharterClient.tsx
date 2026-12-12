'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpenCheck, History, Pencil } from 'lucide-react';
import { SimulatedBadge } from './SimulatedBadge';

export interface CharterSectionItem {
  id: number;
  slug: string;
  title: string;
  content: string;
  sortOrder: number;
  updatedByLabel: string;
  isSimulated: boolean;
  updatedAt: string;
}

export interface CharterRevisionItem {
  id: number;
  sectionId: number;
  sectionTitle: string;
  previousContent: string;
  newContent: string;
  changeNote: string;
  editedByLabel: string;
  editedByRole: string;
  createdAt: string;
}

export function CharterClient({
  initialSections,
  initialRevisions,
  canEdit,
  isStaff,
}: {
  initialSections: CharterSectionItem[];
  initialRevisions: CharterRevisionItem[];
  canEdit: boolean;
  isStaff: boolean;
}) {
  const router = useRouter();
  const [sections, setSections] = useState(initialSections);
  const [revisions, setRevisions] = useState(initialRevisions);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [changeNote, setChangeNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  function startEdit(sec: CharterSectionItem) {
    setEditingId(sec.id);
    setTitle(sec.title);
    setContent(sec.content);
    setChangeNote('');
    setError(null);
    setSavedNotice(null);
  }

  async function saveSection(id: number) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/charter/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isStaff ? { title } : {}),
          content,
          changeNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not update charter section.');
        return;
      }
      setSections((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...data.section,
                updatedAt: new Date(data.section.updatedAt).toISOString(),
              }
            : s,
        ),
      );
      setRevisions((prev) => [
        {
          ...data.revision,
          createdAt: new Date(data.revision.createdAt).toISOString(),
        },
        ...prev,
      ]);
      setEditingId(null);
      setSavedNotice('Charter section updated and revision logged.');
      router.refresh();
    } catch {
      setError('Network error while saving charter.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {savedNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
          {savedNotice}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {sections.map((sec) => {
          const isEditing = editingId === sec.id;
          return (
            <article
              key={sec.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpenCheck className="h-4 w-4 text-brand-600 shrink-0" />
                    <h2 className="text-base font-bold text-slate-900">
                      {sec.title}
                    </h2>
                  </div>
                  <SimulatedBadge isSimulated={sec.isSimulated} />
                </div>

                {!isEditing ? (
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                    {sec.content}
                  </p>
                ) : (
                  <div className="mt-3 space-y-3 rounded-xl border border-brand-200 bg-brand-50/40 p-3.5">
                    {error && (
                      <p className="text-xs font-medium text-rose-700">{error}</p>
                    )}
                    {isStaff && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Section Heading
                        </label>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Charter Text *
                      </label>
                      <textarea
                        rows={4}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Revision Reason / Change Note *
                      </label>
                      <input
                        type="text"
                        value={changeNote}
                        onChange={(e) => setChangeNote(e.target.value)}
                        placeholder="e.g., Updated during December youth council review"
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => saveSection(sec.id)}
                        className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                      >
                        {saving ? 'Saving...' : 'Save Revision'}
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
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  Last updated by <strong>{sec.updatedByLabel}</strong>
                </span>
                {canEdit && !isEditing && (
                  <button
                    type="button"
                    onClick={() => startEdit(sec)}
                    className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit Section
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Revision History */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <History className="h-5 w-5 text-brand-600" />
          Charter Revision History
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Every change made by Youth Leaders or Staff Administrators is recorded automatically.
        </p>
        <div className="mt-4 space-y-3">
          {revisions.length === 0 ? (
            <p className="text-sm text-slate-500">No revisions logged yet.</p>
          ) : (
            revisions.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-slate-900">
                    {rev.sectionTitle} —{' '}
                    <span className="font-normal text-brand-700">
                      {rev.changeNote}
                    </span>
                  </p>
                  <span className="text-slate-500">
                    {new Date(rev.createdAt).toLocaleString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="mt-1 text-slate-600">
                  Edited by <strong>{rev.editedByLabel}</strong> ({rev.editedByRole.replace('_', ' ')})
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
