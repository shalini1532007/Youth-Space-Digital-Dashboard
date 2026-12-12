'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClipboardList, Users } from 'lucide-react';
import { ROTA_STATUSES } from '@/lib/constants';
import { SimulatedBadge, StatusBadge } from './SimulatedBadge';

export interface RotaItem {
  id: number;
  title: string;
  description: string;
  scheduleOrFrequency: string;
  responsibleGroup: string;
  status: string;
  instructions: string;
  isSimulated: boolean;
}

export function RotaClient({
  initialItems,
  canEditStatus,
}: {
  initialItems: RotaItem[];
  canEditStatus: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [status, setStatus] = useState<string>('scheduled');
  const [instructions, setInstructions] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startEdit(item: RotaItem) {
    setEditingId(item.id);
    setStatus(item.status);
    setInstructions(item.instructions);
    setError(null);
  }

  async function saveEdit(id: number) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/responsibilities/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, instructions }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not update rota.');
        return;
      }
      setItems((prev) =>
        prev.map((it) => (it.id === id ? data.responsibility : it)),
      );
      setEditingId(null);
      router.refresh();
    } catch {
      setError('Network error updating rota.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const isEditing = editingId === item.id;
        return (
          <article
            key={item.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={item.status} />
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                  {item.scheduleOrFrequency}
                </span>
                <SimulatedBadge isSimulated={item.isSimulated} />
              </div>

              {canEditStatus && !isEditing && (
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-100"
                >
                  Update Status / Notes
                </button>
              )}
            </div>

            <h2 className="mt-3 text-lg font-bold text-slate-900">{item.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{item.description}</p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 border border-slate-100">
              <p className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-brand-600 shrink-0" />
                <span>
                  <strong>Responsible Group / Role:</strong>{' '}
                  {item.responsibleGroup}
                </span>
              </p>
              <p className="flex items-center gap-1.5">
                <ClipboardList className="h-4 w-4 text-brand-600 shrink-0" />
                <span>
                  <strong>Care Instructions:</strong> {item.instructions}
                </span>
              </p>
            </div>

            {isEditing && (
              <div className="mt-4 space-y-3 rounded-xl border border-brand-200 bg-brand-50/40 p-4">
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
                      {ROTA_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Care Instructions
                    </label>
                    <input
                      type="text"
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveEdit(item.id)}
                    className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save'}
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
