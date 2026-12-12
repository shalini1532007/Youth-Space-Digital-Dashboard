'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AdminModerationPanel, type AdminSubmissionRow } from './admin/AdminModerationPanel';
import {
  AdminActivitiesPanel,
  AdminClubsPanel,
  AdminEventsPanel,
  AdminRotaPanel,
} from './admin/AdminOperationsPanel';
import {
  AdminAnnouncementsPanel,
  AdminCentreSettingsPanel,
  AdminMeetingsPanel,
  AdminUsersPanel,
} from './admin/AdminGovernanceUsersPanel';
import { ProposalsClient, type SpaceProposalItem } from './ProposalsClient';

type AdminTab =
  | 'moderation'
  | 'activities'
  | 'events'
  | 'clubs'
  | 'rota'
  | 'proposals'
  | 'meetings'
  | 'noticeboard'
  | 'users'
  | 'settings';

export function AdminConsoleClient({
  initialTab,
  currentUserId,
  initialSubmissions,
  initialActivities,
  initialEvents,
  initialClubs,
  initialRota,
  initialProposals,
  initialMeetings,
  initialAnnouncements,
  initialUsers,
  initialInvites,
  initialSettings,
  initialCohorts,
}: {
  initialTab: string;
  currentUserId: number;
  initialSubmissions: AdminSubmissionRow[];
  initialActivities: any[];
  initialEvents: any[];
  initialClubs: any[];
  initialRota: any[];
  initialProposals: SpaceProposalItem[];
  initialMeetings: any[];
  initialAnnouncements: any[];
  initialUsers: any[];
  initialInvites: any[];
  initialSettings: any;
  initialCohorts: any[];
}) {
  const validTabs: AdminTab[] = [
    'moderation',
    'activities',
    'events',
    'clubs',
    'rota',
    'proposals',
    'meetings',
    'noticeboard',
    'users',
    'settings',
  ];
  const [tab, setTab] = useState<AdminTab>(
    validTabs.includes(initialTab as AdminTab)
      ? (initialTab as AdminTab)
      : 'moderation',
  );

  const [subs, setSubs] = useState(initialSubmissions);
  const [acts, setActs] = useState(initialActivities);
  const [evts, setEvts] = useState(initialEvents);
  const [clubs, setClubs] = useState(initialClubs);
  const [rota, setRota] = useState(initialRota);
  const [mtgs, setMtgs] = useState(initialMeetings);
  const [anns, setAnns] = useState(initialAnnouncements);
  const [usersList, setUsersList] = useState(initialUsers);
  const [invites, setInvites] = useState(initialInvites);

  const pendingModCount = subs.filter((s) => s.moderationStatus === 'pending').length;
  const pendingUserCount = usersList.filter((u) => u.status === 'pending').length;

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'moderation', label: `Moderation (${pendingModCount})` },
    { id: 'activities', label: `Activities (${acts.length})` },
    { id: 'events', label: `Events (${evts.length})` },
    { id: 'clubs', label: `Clubs (${clubs.length})` },
    { id: 'rota', label: `Shared Rota (${rota.length})` },
    { id: 'proposals', label: `Space Proposals (${initialProposals.length})` },
    { id: 'meetings', label: `Meetings (${mtgs.length})` },
    { id: 'noticeboard', label: `Noticeboard (${anns.length})` },
    { id: 'users', label: `Users & Invites (${pendingUserCount} pending)` },
    { id: 'settings', label: 'Centre Info & Permissions' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
              tab === t.id
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
        <Link
          href="/charter"
          className="rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-800 hover:bg-brand-100"
        >
          Edit Youth Charter →
        </Link>
      </div>

      {tab === 'moderation' && (
        <AdminModerationPanel items={subs} setItems={setSubs} />
      )}
      {tab === 'activities' && (
        <AdminActivitiesPanel items={acts} setItems={setActs} />
      )}
      {tab === 'events' && (
        <AdminEventsPanel items={evts} setItems={setEvts} />
      )}
      {tab === 'clubs' && (
        <AdminClubsPanel items={clubs} setItems={setClubs} />
      )}
      {tab === 'rota' && (
        <AdminRotaPanel items={rota} setItems={setRota} />
      )}
      {tab === 'proposals' && (
        <ProposalsClient
          initialProposals={initialProposals}
          canReview={true}
          isStaff={true}
        />
      )}
      {tab === 'meetings' && (
        <AdminMeetingsPanel items={mtgs} setItems={setMtgs} />
      )}
      {tab === 'noticeboard' && (
        <AdminAnnouncementsPanel items={anns} setItems={setAnns} />
      )}
      {tab === 'users' && (
        <AdminUsersPanel
          usersList={usersList}
          setUsersList={setUsersList}
          invites={invites}
          setInvites={setInvites}
          currentUserId={currentUserId}
        />
      )}
      {tab === 'settings' && (
        <AdminCentreSettingsPanel
          initialSettings={initialSettings}
          initialCohorts={initialCohorts}
        />
      )}
    </div>
  );
}
