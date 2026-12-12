'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  ACTIVITY_STATUSES,
  CLUB_CATEGORIES,
  EVENT_CATEGORIES,
  ROTA_STATUSES,
  SPACE_AREAS,
} from '@/lib/constants';
import { SimulatedBadge, StatusBadge } from '../SimulatedBadge';

export function AdminActivitiesPanel({
  items,
  setItems,
}: {
  items: any[];
  setItems: React.Dispatch<React.SetStateAction<any[]>>;
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: '',
    activityDate: '2026-12-22',
    timeSlot: '4:00 PM – 5:30 PM',
    frequency: 'Weekly',
    description: '',
    spaceName: SPACE_AREAS[0] as string,
    status: 'scheduled',
    isPublished: true,
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setForm({
      title: '',
      activityDate: '2026-12-22',
      timeSlot: '4:00 PM – 5:30 PM',
      frequency: 'Weekly',
      description: '',
      spaceName: SPACE_AREAS[0],
      status: 'scheduled',
      isPublished: true,
    });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      const url = editingId ? `/api/activities/${editingId}` : '/api/activities';
      const res = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || 'Failed to save activity.');
        return;
      }
      if (editingId) {
        setItems((prev) => prev.map((a) => (a.id === editingId ? data.activity : a)));
        setMsg('Activity updated.');
      } else {
        setItems((prev) => [...prev, data.activity]);
        setMsg('Activity created.');
      }
      resetForm();
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number) {
    const res = await fetch(`/api/activities/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setItems((prev) => prev.filter((a) => a.id !== id));
      setConfirmDeleteId(null);
      setMsg('Activity deleted.');
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Plus className="h-4 w-4 text-brand-600" />
          {editingId ? 'Edit Activity' : 'Create Centre Activity'}
        </h3>
        {err && <p className="text-xs font-medium text-rose-700">{err}</p>}
        {msg && <p className="text-xs font-medium text-emerald-700">{msg}</p>}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input
            required
            placeholder="Activity title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="date"
            required
            value={form.activityDate}
            onChange={(e) => setForm({ ...form, activityDate: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Time slot (e.g. 4:00 PM – 5:30 PM)"
            value={form.timeSlot}
            onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={form.frequency}
            onChange={(e) => setForm({ ...form, frequency: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            {['One-off', 'Weekly', 'Bi-weekly', 'Monthly'].map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          <select
            value={form.spaceName}
            onChange={(e) => setForm({ ...form, spaceName: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            {SPACE_AREAS.map((sp) => (
              <option key={sp} value={sp}>{sp}</option>
            ))}
          </select>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            {ACTIVITY_STATUSES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
        <textarea
          required
          rows={2}
          placeholder="Description..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
          />
          Published on public schedule &amp; noticeboard
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
          >
            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Activity'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="space-y-2.5">
        {items.map((act) => (
          <div key={act.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={act.status} />
                <span className="text-xs text-slate-500">
                  {act.activityDate} · {act.timeSlot} · {act.spaceName}
                </span>
                <SimulatedBadge isSimulated={act.isSimulated} />
              </div>
              <p className="mt-1 font-bold text-slate-900 text-sm">{act.title}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingId(act.id);
                  setForm({
                    title: act.title,
                    activityDate: act.activityDate,
                    timeSlot: act.timeSlot,
                    frequency: act.frequency,
                    description: act.description,
                    spaceName: act.spaceName,
                    status: act.status,
                    isPublished: act.isPublished,
                  });
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              {confirmDeleteId === act.id ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => remove(act.id)}
                    className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="rounded-lg border px-2 py-1.5 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(act.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminEventsPanel({
  items,
  setItems,
}: {
  items: any[];
  setItems: React.Dispatch<React.SetStateAction<any[]>>;
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: '',
    eventDate: '2026-12-28',
    startTime: '4:00 PM',
    endTime: '5:30 PM',
    description: '',
    category: EVENT_CATEGORIES[0] as string,
    status: 'upcoming',
    isPublished: true,
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const url = editingId ? `/api/events/${editingId}` : '/api/events';
    const res = await fetch(url, {
      method: editingId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || 'Could not save event.');
      return;
    }
    if (editingId) {
      setItems((prev) => prev.map((x) => (x.id === editingId ? data.event : x)));
      setMsg('Event updated.');
    } else {
      setItems((prev) => [...prev, data.event]);
      setMsg('Event created.');
    }
    setEditingId(null);
    setForm({ ...form, name: '', description: '' });
    router.refresh();
  }

  async function remove(id: number) {
    const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      setConfirmDeleteId(null);
      setMsg('Event deleted.');
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900">
          {editingId ? 'Edit Event' : 'Create Centre Event'}
        </h3>
        {err && <p className="text-xs text-rose-700">{err}</p>}
        {msg && <p className="text-xs text-emerald-700">{msg}</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          <input required placeholder="Event name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input type="date" required value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input required placeholder="Start time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input required placeholder="End time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            {['upcoming', 'ongoing', 'completed', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <textarea required rows={2} placeholder="Event description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <label className="flex items-center gap-2 text-xs font-semibold">
          <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
          Publish to public calendar &amp; noticeboard
        </label>
        <div className="flex gap-2">
          <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
            {editingId ? 'Save Event' : 'Add Event'}
          </button>
          {editingId && (
            <button type="button" onClick={() => setEditingId(null)} className="rounded-xl border px-4 py-2 text-xs">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-2.5">
        {items.map((ev) => (
          <div key={ev.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge status={ev.status} />
                <span className="text-xs text-slate-500">{ev.eventDate} · {ev.startTime} – {ev.endTime}</span>
                <SimulatedBadge isSimulated={ev.isSimulated} />
              </div>
              <p className="mt-1 font-bold text-slate-900 text-sm">{ev.name}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setEditingId(ev.id); setForm({ name: ev.name, eventDate: ev.eventDate, startTime: ev.startTime, endTime: ev.endTime, description: ev.description, category: ev.category, status: ev.status, isPublished: ev.isPublished }); }} className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold">Edit</button>
              {confirmDeleteId === ev.id ? (
                <>
                  <button type="button" onClick={() => remove(ev.id)} className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white">Confirm Delete</button>
                  <button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded-lg border px-2 py-1.5 text-xs">Cancel</button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirmDeleteId(ev.id)} className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700">Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminClubsPanel({
  items,
  setItems,
}: {
  items: any[];
  setItems: React.Dispatch<React.SetStateAction<any[]>>;
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: '',
    category: CLUB_CATEGORIES[0] as string,
    scheduleSummary: '',
    description: '',
    facilitatorRole: '',
    spaceName: SPACE_AREAS[0] as string,
    status: 'active',
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const url = editingId ? `/api/clubs/${editingId}` : '/api/clubs';
    const res = await fetch(url, {
      method: editingId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || 'Could not save club.');
      return;
    }
    if (editingId) {
      setItems((prev) => prev.map((x) => (x.id === editingId ? data.club : x)));
      setMsg('Club updated.');
    } else {
      setItems((prev) => [...prev, data.club]);
      setMsg('Club created.');
    }
    setEditingId(null);
    setForm({ ...form, name: '', scheduleSummary: '', description: '', facilitatorRole: '' });
    router.refresh();
  }

  async function remove(id: number) {
    const res = await fetch(`/api/clubs/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      setConfirmDeleteId(null);
      setMsg('Club deleted.');
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900">
          {editingId ? 'Edit Club' : 'Create Club or Peer-Learning Session'}
        </h3>
        {err && <p className="text-xs text-rose-700">{err}</p>}
        {msg && <p className="text-xs text-emerald-700">{msg}</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          <input required placeholder="Club name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            {CLUB_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input required placeholder="Schedule (e.g. Fridays · 4:00 PM)" value={form.scheduleSummary} onChange={(e) => setForm({ ...form, scheduleSummary: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input required placeholder="Facilitator role label" value={form.facilitatorRole} onChange={(e) => setForm({ ...form, facilitatorRole: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select value={form.spaceName} onChange={(e) => setForm({ ...form, spaceName: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            {SPACE_AREAS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            {['active', 'forming', 'paused'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <textarea required rows={2} placeholder="Club description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <div className="flex gap-2">
          <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
            {editingId ? 'Save Club' : 'Add Club'}
          </button>
          {editingId && <button type="button" onClick={() => setEditingId(null)} className="rounded-xl border px-4 py-2 text-xs">Cancel</button>}
        </div>
      </form>

      <div className="space-y-2.5">
        {items.map((club) => (
          <div key={club.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge status={club.status} />
                <span className="text-xs text-slate-500">{club.category} · {club.scheduleSummary}</span>
                <SimulatedBadge isSimulated={club.isSimulated} />
              </div>
              <p className="mt-1 font-bold text-slate-900 text-sm">{club.name}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setEditingId(club.id); setForm({ name: club.name, category: club.category, scheduleSummary: club.scheduleSummary, description: club.description, facilitatorRole: club.facilitatorRole, spaceName: club.spaceName, status: club.status }); }} className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold">Edit</button>
              {confirmDeleteId === club.id ? (
                <>
                  <button type="button" onClick={() => remove(club.id)} className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white">Confirm Delete</button>
                  <button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded-lg border px-2 py-1.5 text-xs">Cancel</button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirmDeleteId(club.id)} className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700">Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminRotaPanel({
  items,
  setItems,
}: {
  items: any[];
  setItems: React.Dispatch<React.SetStateAction<any[]>>;
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    scheduleOrFrequency: '',
    responsibleGroup: '',
    status: 'scheduled',
    instructions: '',
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const url = editingId ? `/api/responsibilities/${editingId}` : '/api/responsibilities';
    const res = await fetch(url, {
      method: editingId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || 'Could not save rota item.');
      return;
    }
    if (editingId) {
      setItems((prev) => prev.map((x) => (x.id === editingId ? data.responsibility : x)));
      setMsg('Shared responsibility updated.');
    } else {
      setItems((prev) => [...prev, data.responsibility]);
      setMsg('Shared responsibility added.');
    }
    setEditingId(null);
    setForm({ title: '', description: '', scheduleOrFrequency: '', responsibleGroup: '', status: 'scheduled', instructions: '' });
    router.refresh();
  }

  async function remove(id: number) {
    const res = await fetch(`/api/responsibilities/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      setConfirmDeleteId(null);
      setMsg('Rota item deleted.');
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900">
          {editingId ? 'Edit Shared Responsibility' : 'Add Shared-Responsibility Rota Duty'}
        </h3>
        {err && <p className="text-xs text-rose-700">{err}</p>}
        {msg && <p className="text-xs text-emerald-700">{msg}</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          <input required placeholder="Duty title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input required placeholder="Frequency (e.g. Daily · 5:30 PM)" value={form.scheduleOrFrequency} onChange={(e) => setForm({ ...form, scheduleOrFrequency: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input required placeholder="Group / Role Label (no personal names)" value={form.responsibleGroup} onChange={(e) => setForm({ ...form, responsibleGroup: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            {ROTA_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
        <textarea required rows={2} placeholder="Duty description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <input required placeholder="Care instructions..." value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <div className="flex gap-2">
          <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
            {editingId ? 'Save Duty' : 'Add Duty'}
          </button>
          {editingId && <button type="button" onClick={() => setEditingId(null)} className="rounded-xl border px-4 py-2 text-xs">Cancel</button>}
        </div>
      </form>

      <div className="space-y-2.5">
        {items.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge status={r.status} />
                <span className="text-xs text-slate-500">{r.scheduleOrFrequency} · {r.responsibleGroup}</span>
                <SimulatedBadge isSimulated={r.isSimulated} />
              </div>
              <p className="mt-1 font-bold text-slate-900 text-sm">{r.title}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setEditingId(r.id); setForm({ title: r.title, description: r.description, scheduleOrFrequency: r.scheduleOrFrequency, responsibleGroup: r.responsibleGroup, status: r.status, instructions: r.instructions }); }} className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold">Edit</button>
              {confirmDeleteId === r.id ? (
                <>
                  <button type="button" onClick={() => remove(r.id)} className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white">Confirm Delete</button>
                  <button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded-lg border px-2 py-1.5 text-xs">Cancel</button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirmDeleteId(r.id)} className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700">Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
