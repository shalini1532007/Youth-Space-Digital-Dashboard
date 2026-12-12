'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MEETING_ACTION_STATUSES } from '@/lib/constants';
import { SimulatedBadge, StatusBadge } from '../SimulatedBadge';
import { PermissionsMapTable } from '../PermissionsMapTable';

export function AdminMeetingsPanel({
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
    meetingDate: '2026-12-26',
    agenda: '',
    discussionPoints: '',
    decisions: '',
    followUpActions: '',
    responsibleRole: 'Youth Council Stewards',
    actionStatus: 'open',
    nextReviewDate: '2027-01-25',
    isPublicSummary: false,
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const url = editingId ? `/api/meetings/${editingId}` : '/api/meetings';
    const res = await fetch(url, {
      method: editingId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || 'Could not save meeting.');
      return;
    }
    if (editingId) {
      setItems((prev) => prev.map((x) => (x.id === editingId ? data.meeting : x)));
      setMsg('Meeting updated.');
    } else {
      setItems((prev) => [data.meeting, ...prev]);
      setMsg('Meeting record added.');
    }
    setEditingId(null);
    setForm({ ...form, title: '', agenda: '', discussionPoints: '', decisions: '', followUpActions: '' });
    router.refresh();
  }

  async function remove(id: number) {
    const res = await fetch(`/api/meetings/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      setConfirmDeleteId(null);
      setMsg('Meeting deleted.');
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900">
          {editingId ? 'Edit Meeting Record' : 'Create Meeting Record'}
        </h3>
        {err && <p className="text-xs text-rose-700">{err}</p>}
        {msg && <p className="text-xs text-emerald-700">{msg}</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          <input required placeholder="Meeting title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input type="date" required value={form.meetingDate} onChange={(e) => setForm({ ...form, meetingDate: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input required placeholder="Responsible role" value={form.responsibleRole} onChange={(e) => setForm({ ...form, responsibleRole: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select value={form.actionStatus} onChange={(e) => setForm({ ...form, actionStatus: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            {MEETING_ACTION_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
          <input type="date" required value={form.nextReviewDate} onChange={(e) => setForm({ ...form, nextReviewDate: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={form.isPublicSummary} onChange={(e) => setForm({ ...form, isPublicSummary: e.target.checked })} />
            Share decision summary on Noticeboard
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <textarea required rows={2} placeholder="Agenda..." value={form.agenda} onChange={(e) => setForm({ ...form, agenda: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <textarea required rows={2} placeholder="Discussion points..." value={form.discussionPoints} onChange={(e) => setForm({ ...form, discussionPoints: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <textarea required rows={2} placeholder="Decisions..." value={form.decisions} onChange={(e) => setForm({ ...form, decisions: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <textarea required rows={2} placeholder="Follow-up actions..." value={form.followUpActions} onChange={(e) => setForm({ ...form, followUpActions: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
            {editingId ? 'Save Meeting' : 'Add Meeting Record'}
          </button>
          {editingId && <button type="button" onClick={() => setEditingId(null)} className="rounded-xl border px-4 py-2 text-xs">Cancel</button>}
        </div>
      </form>

      <div className="space-y-2.5">
        {items.map((m) => (
          <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge status={m.actionStatus} />
                <span className="text-xs text-slate-500">{m.meetingDate} · Next review: {m.nextReviewDate}</span>
                <SimulatedBadge isSimulated={m.isSimulated} />
              </div>
              <p className="mt-1 font-bold text-slate-900 text-sm">{m.title}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setEditingId(m.id); setForm({ title: m.title, meetingDate: m.meetingDate, agenda: m.agenda, discussionPoints: m.discussionPoints, decisions: m.decisions, followUpActions: m.followUpActions, responsibleRole: m.responsibleRole, actionStatus: m.actionStatus, nextReviewDate: m.nextReviewDate, isPublicSummary: m.isPublicSummary }); }} className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold">Edit</button>
              {confirmDeleteId === m.id ? (
                <>
                  <button type="button" onClick={() => remove(m.id)} className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white">Confirm Delete</button>
                  <button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded-lg border px-2 py-1.5 text-xs">Cancel</button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirmDeleteId(m.id)} className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700">Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminAnnouncementsPanel({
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
    body: '',
    category: 'Announcement',
    isApproved: true,
    isPinned: false,
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const url = editingId ? `/api/announcements/${editingId}` : '/api/announcements';
    const res = await fetch(url, {
      method: editingId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || 'Could not save announcement.');
      return;
    }
    if (editingId) {
      setItems((prev) => prev.map((x) => (x.id === editingId ? data.announcement : x)));
      setMsg('Announcement updated.');
    } else {
      setItems((prev) => [data.announcement, ...prev]);
      setMsg('Announcement created.');
    }
    setEditingId(null);
    setForm({ title: '', body: '', category: 'Announcement', isApproved: true, isPinned: false });
    router.refresh();
  }

  async function remove(id: number) {
    const res = await fetch(`/api/announcements/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      setConfirmDeleteId(null);
      setMsg('Announcement deleted.');
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={save} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900">
          {editingId ? 'Edit Noticeboard Announcement' : 'Create Noticeboard Announcement'}
        </h3>
        {err && <p className="text-xs text-rose-700">{err}</p>}
        {msg && <p className="text-xs text-emerald-700">{msg}</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          <input required placeholder="Announcement title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            {['Announcement', 'Centre Update', 'Achievement', 'Reminder'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <textarea required rows={2} placeholder="Announcement text..." value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <div className="flex flex-wrap gap-4 text-xs font-semibold">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.isApproved} onChange={(e) => setForm({ ...form, isApproved: e.target.checked })} />
            Approved for public Digital Noticeboard
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} />
            Pin to top
          </label>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
            {editingId ? 'Save Announcement' : 'Publish / Save Draft'}
          </button>
          {editingId && <button type="button" onClick={() => setEditingId(null)} className="rounded-xl border px-4 py-2 text-xs">Cancel</button>}
        </div>
      </form>

      <div className="space-y-2.5">
        {items.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${a.isApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                  {a.isApproved ? 'Approved (Public)' : 'Draft / Unapproved'}
                </span>
                <span className="text-xs text-slate-500">{a.category}</span>
                <SimulatedBadge isSimulated={a.isSimulated} />
              </div>
              <p className="mt-1 font-bold text-slate-900 text-sm">{a.title}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setEditingId(a.id); setForm({ title: a.title, body: a.body, category: a.category, isApproved: a.isApproved, isPinned: a.isPinned }); }} className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold">Edit</button>
              {confirmDeleteId === a.id ? (
                <>
                  <button type="button" onClick={() => remove(a.id)} className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white">Confirm Delete</button>
                  <button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded-lg border px-2 py-1.5 text-xs">Cancel</button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirmDeleteId(a.id)} className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700">Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminUsersPanel({
  usersList,
  setUsersList,
  invites,
  setInvites,
  currentUserId,
}: {
  usersList: any[];
  setUsersList: React.Dispatch<React.SetStateAction<any[]>>;
  invites: any[];
  setInvites: React.Dispatch<React.SetStateAction<any[]>>;
  currentUserId: number;
}) {
  const [role, setRole] = useState<'youth_leader' | 'staff_admin'>('youth_leader');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  async function createInvite(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, note, expiresInDays: 7 }),
    });
    const data = await res.json();
    if (res.ok) {
      setInvites((prev) => [data.invitation, ...prev]);
      setNote('');
      setMsg(`Invite created: ${data.invitation.code}`);
    }
  }

  async function updateUser(id: number, patch: { role?: string; status?: string }) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok) {
      setUsersList((prev) => prev.map((u) => (u.id === id ? { ...u, ...data.user } : u)));
      setMsg('User updated.');
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={createInvite} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900">
          Generate Role Invitation Code
        </h3>
        <p className="text-xs text-slate-600">
          Share this one-time code with a verified Youth Leader or Staff member to register at <code>/register</code>.
        </p>
        {msg && <p className="text-xs font-semibold text-emerald-700">{msg}</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          <select value={role} onChange={(e) => setRole(e.target.value as any)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            <option value="youth_leader">Youth Leader</option>
            <option value="staff_admin">Staff Administrator</option>
          </select>
          <input placeholder="Optional note (e.g. Q1 Youth Rep)" value={note} onChange={(e) => setNote(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
            Create Invite Code
          </button>
        </div>

        <div className="space-y-1.5 pt-2">
          {invites.slice(0, 6).map((inv) => (
            <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
              <span>
                <code className="font-mono font-bold text-brand-800">{inv.code}</code>{' '}
                ({inv.role}) {inv.note ? `· ${inv.note}` : ''}
              </span>
              <span className={inv.usedAt ? 'text-slate-400' : 'text-emerald-700 font-semibold'}>
                {inv.usedAt ? 'Used' : `Active · /register?invite=${inv.code}`}
              </span>
            </div>
          ))}
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900">
          Manage Accounts &amp; Pending Requests
        </h3>
        <div className="space-y-2.5">
          {usersList.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
              <div>
                <p className="font-bold text-slate-900 text-sm">
                  {u.displayName} {u.isSimulated && <SimulatedBadge isSimulated label="SIMULATED TEST ACCOUNT" />}
                </p>
                <p className="text-slate-600">
                  {u.email} · Status: <strong>{u.status}</strong> · Role: <strong>{u.role}</strong>
                </p>
              </div>
              {u.id !== currentUserId && (
                <div className="flex flex-wrap gap-2">
                  <select
                    value={u.role}
                    onChange={(e) => updateUser(u.id, { role: e.target.value })}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                  >
                    <option value="youth_leader">Youth Leader</option>
                    <option value="staff_admin">Staff Admin</option>
                  </select>
                  {u.status !== 'active' && (
                    <button type="button" onClick={() => updateUser(u.id, { status: 'active' })} className="rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white">
                      Approve / Activate
                    </button>
                  )}
                  {u.status === 'active' && (
                    <button type="button" onClick={() => updateUser(u.id, { status: 'suspended' })} className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 font-semibold text-rose-700">
                      Suspend
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminCentreSettingsPanel({
  initialSettings,
  initialCohorts,
}: {
  initialSettings: any;
  initialCohorts: any[];
}) {
  const router = useRouter();
  const [settings, setSettings] = useState(initialSettings);
  const [cohorts, setCohorts] = useState(initialCohorts);
  const [msg, setMsg] = useState<string | null>(null);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setMsg('Centre information updated across the platform.');
      router.refresh();
    }
  }

  async function saveCohort(c: any) {
    const res = await fetch('/api/stats', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: c.id,
        participantCount: Number(c.participantCount),
        reportingPeriod: c.reportingPeriod,
        notes: c.notes || '',
      }),
    });
    if (res.ok) {
      setMsg(`Updated ${c.ageGroup} aggregate cohort count.`);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      {msg && <p className="rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">{msg}</p>}

      <form onSubmit={saveSettings} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900">Centre Information &amp; Public Banner Text</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={settings.centreName} onChange={(e) => setSettings({ ...settings, centreName: e.target.value })} placeholder="Centre Name" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input value={settings.organizationName} onChange={(e) => setSettings({ ...settings, organizationName: e.target.value })} placeholder="Organization Name" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input value={settings.centreHours} onChange={(e) => setSettings({ ...settings, centreHours: e.target.value })} placeholder="Centre Hours" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <input value={settings.nextMonthlyMeeting} onChange={(e) => setSettings({ ...settings, nextMonthlyMeeting: e.target.value })} placeholder="Next Monthly Meeting" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <input value={settings.welcomeHeadline} onChange={(e) => setSettings({ ...settings, welcomeHeadline: e.target.value })} placeholder="Welcome Headline" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <textarea rows={2} value={settings.welcomeMessage} onChange={(e) => setSettings({ ...settings, welcomeMessage: e.target.value })} placeholder="Welcome Message" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <textarea rows={2} value={settings.ownershipPurpose} onChange={(e) => setSettings({ ...settings, ownershipPurpose: e.target.value })} placeholder="Purpose of Youth Ownership" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <textarea rows={2} value={settings.privacyNotice} onChange={(e) => setSettings({ ...settings, privacyNotice: e.target.value })} placeholder="Privacy Notice" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
          Save Centre Info
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-base font-bold text-slate-900">Aggregate Age-Group Cohort Counts (No Individual Tracking)</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {cohorts.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 p-3 space-y-2 text-xs">
              <p className="font-bold text-slate-900">{c.ageGroup}</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={0}
                  value={c.participantCount}
                  onChange={(e) =>
                    setCohorts((prev) =>
                      prev.map((x) => (x.id === c.id ? { ...x, participantCount: e.target.value } : x)),
                    )
                  }
                  className="w-24 rounded-lg border border-slate-300 px-2 py-1"
                />
                <input
                  value={c.reportingPeriod}
                  onChange={(e) =>
                    setCohorts((prev) =>
                      prev.map((x) => (x.id === c.id ? { ...x, reportingPeriod: e.target.value } : x)),
                    )
                  }
                  className="flex-1 rounded-lg border border-slate-300 px-2 py-1"
                />
                <button type="button" onClick={() => saveCohort(c)} className="rounded-lg bg-brand-600 px-3 py-1 font-bold text-white">
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-base font-bold text-slate-900">Platform Permissions Map</h3>
        <PermissionsMapTable />
      </div>
    </div>
  );
}
