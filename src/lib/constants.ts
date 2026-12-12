export const SIMULATED_BANNER_TEXT =
  'SIMULATED SAMPLE DATA – NOT REAL CENTRE RECORDS';

export const SUBMISSION_TYPES = [
  {
    value: 'idea',
    label: 'Share an Idea',
    shortLabel: 'Idea',
    description: 'Suggest a creative improvement, resource, or new way to use our centre.',
  },
  {
    value: 'activity_suggestion',
    label: 'Suggest an Activity',
    shortLabel: 'Activity',
    description: 'Propose a club, workshop, sports session, or peer-learning hangout.',
  },
  {
    value: 'feedback',
    label: 'Give Feedback',
    shortLabel: 'Feedback',
    description: 'Tell us what is working well or what feels uncomfortable or difficult.',
  },
] as const;

export type SubmissionType = (typeof SUBMISSION_TYPES)[number]['value'];

export const SUBMISSION_CATEGORIES = [
  'Space & Comfort',
  'Activities & Clubs',
  'Learning & Skills',
  'Events',
  'Safety & Respect',
  'General',
] as const;

export const MODERATION_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type ModerationStatus = (typeof MODERATION_STATUSES)[number];

export const TRACKER_STAGES = [
  { value: 'suggested', label: 'Suggested', description: 'Approved idea logged on the board' },
  { value: 'under_discussion', label: 'Under Discussion', description: 'Being explored with youth leaders & staff' },
  { value: 'approved', label: 'Approved', description: 'Confirmed for centre implementation' },
  { value: 'in_progress', label: 'In Progress', description: 'Currently being built or organized' },
  { value: 'done', label: 'Done', description: 'Completed and live in the centre' },
] as const;

export type TrackerStage = (typeof TRACKER_STAGES)[number]['value'];

export const CLUB_CATEGORIES = [
  'Art',
  'Reading',
  'Games',
  'Music',
  'Conversations',
  'Peer learning',
] as const;

export const EVENT_CATEGORIES = [
  'Workshop',
  'Community',
  'Arts & Culture',
  'Sports & Games',
  'Youth Governance',
  'Celebration',
] as const;

export const SPACE_AREAS = [
  'Main Commons & Lounge',
  'Quiet Reading & Study Corner',
  'Creative Art & Maker Studio',
  'Music & Media Nook',
  'Outdoor Courtyard',
  'Youth Council Meeting Table',
  'Resource & Game Shelf',
] as const;

export const PROPOSAL_STATUSES = [
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
] as const;

export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number]['value'];

export const ACTIVITY_STATUSES = [
  'scheduled',
  'in_progress',
  'completed',
  'cancelled',
] as const;

export const ROTA_STATUSES = [
  'scheduled',
  'in_progress',
  'completed',
  'needs_cover',
] as const;

export const MEETING_ACTION_STATUSES = ['open', 'in_progress', 'completed'] as const;

export const PROTOTYPE_SKETCHES = [
  {
    id: 'sketch-reading-pod',
    label: 'Reading Corner Floor Cushion Sketch',
    alt: 'Prototype layout showing low floor cushions, soft lamp, and two low bookshelves',
  },
  {
    id: 'sketch-art-wall',
    label: 'Community Art & Pegboard Wall Sketch',
    alt: 'Prototype layout showing a shared pegboard wall with labeled art supply bins',
  },
  {
    id: 'sketch-courtyard-bench',
    label: 'Courtyard Shade & Bench Circle Sketch',
    alt: 'Prototype layout showing curved wooden benches under a shade canopy',
  },
  {
    id: 'sketch-study-tables',
    label: 'Flexible Peer-Learning Table Layout',
    alt: 'Prototype layout showing modular tables grouped in fours with whiteboard easel',
  },
] as const;

export interface PermissionMatrixRow {
  component: string;
  recordType: string;
  visibility: 'Public (Approved Only)' | 'Youth Leaders & Staff' | 'Staff Only';
  youngPeople: string;
  youthLeaders: string;
  staffAdmins: string;
  approvalRule: string;
}

export const PERMISSIONS_MATRIX: PermissionMatrixRow[] = [
  {
    component: '1. Idea & Voice',
    recordType: 'Idea, Activity & Feedback Submissions',
    visibility: 'Public (Approved Only)',
    youngPeople: 'Create (no login, optional nickname or anonymous); view approved items only',
    youthLeaders: 'View approved items; add tracker progress comments & update stages on approved ideas',
    staffAdmins: 'View all (including pending/rejected); approve, reject, add moderation notes',
    approvalRule: 'Staff moderation required before any submission appears publicly',
  },
  {
    component: '1. Idea & Voice',
    recordType: 'Anonymous Votes',
    visibility: 'Public (Approved Only)',
    youngPeople: 'Cast 1 vote per approved idea/proposal via privacy-preserving token hash',
    youthLeaders: 'View aggregate vote counts & cast votes on public items',
    staffAdmins: 'View aggregate vote counts; enable/disable voting per item',
    approvalRule: 'Only approved items are eligible for voting; no voter identity stored',
  },
  {
    component: '2. Idea-to-Action Tracker',
    recordType: 'Tracker Stages & Progress Comments',
    visibility: 'Public (Approved Only)',
    youngPeople: 'View stage progression, responsible role label, and latest public comment',
    youthLeaders: 'Update authorized stages (Suggested -> In Progress/Done) and post progress updates',
    staffAdmins: 'Full edit of stages, responsible labels, and public comments',
    approvalRule: 'Only moderated & approved ideas enter the public tracker',
  },
  {
    component: '3. Space Management',
    recordType: 'Activities, Events & Clubs',
    visibility: 'Public (Approved Only)',
    youngPeople: 'View published schedule, events calendar, and active clubs',
    youthLeaders: 'View all schedules and propose or coordinate sessions',
    staffAdmins: 'Full Create, Edit, Publish, and Delete access',
    approvalRule: 'Published flag controls public visibility',
  },
  {
    component: '3. Space Management',
    recordType: 'Shared-Responsibility Rota',
    visibility: 'Public (Approved Only)',
    youngPeople: 'View group/role rota duties (never individual scores or personal names)',
    youthLeaders: 'Update duty status and instructions for permitted rota items',
    staffAdmins: 'Full Create, Edit, Assign group labels, and Delete access',
    approvalRule: 'Uses fictional/group role labels only; individual scoring is prohibited',
  },
  {
    component: '3. & 4. Space & Governance',
    recordType: 'Space-Change Proposals (Before & After)',
    visibility: 'Public (Approved Only)',
    youngPeople: 'Submit proposal anonymously or with nickname; view staff-approved proposals & vote',
    youthLeaders: 'Review submitted proposals, update permitted review statuses, add review comments',
    staffAdmins: 'Full review, status management, and publish approval to public views/noticeboard',
    approvalRule: 'Requires explicit Staff approval before appearing on public noticeboard',
  },
  {
    component: '4. Youth Leadership',
    recordType: 'Meetings, Decisions & Follow-ups',
    visibility: 'Youth Leaders & Staff',
    youngPeople: 'No access to internal meeting notes (sees only Next Monthly Meeting date on Noticeboard)',
    youthLeaders: 'View agendas, decisions, follow-ups; participate and update action statuses',
    staffAdmins: 'Full Create, Edit, Delete, and optional public summary toggle',
    approvalRule: 'Internal governance records remain restricted to Leaders & Staff',
  },
  {
    component: '4. Youth Leadership',
    recordType: 'Youth Space Charter & Revisions',
    visibility: 'Public (Approved Only)',
    youngPeople: 'Read the published Youth Space Charter',
    youthLeaders: 'Edit Charter sections with mandatory change note; full revision history logged',
    staffAdmins: 'Edit/manage Charter sections and review complete revision history',
    approvalRule: 'Every edit appends an immutable revision record',
  },
  {
    component: '5. Digital Noticeboard',
    recordType: 'Announcements & Summary Statistics',
    visibility: 'Public (Approved Only)',
    youngPeople: 'Read-only view of approved announcements, upcoming events, and aggregate stats',
    youthLeaders: 'View noticeboard and participation statistics',
    staffAdmins: 'Create, Approve, Pin, Edit, and Delete noticeboard announcements',
    approvalRule: 'Only staff-approved announcements appear on the Digital Noticeboard',
  },
  {
    component: 'Platform Security',
    recordType: 'Staff Invites, User Roles & Audit',
    visibility: 'Staff Only',
    youngPeople: 'No access',
    youthLeaders: 'View own account & settings only; cannot manage other users or invites',
    staffAdmins: 'Create role invites, approve/suspend accounts, assign roles, edit centre info',
    approvalRule: 'Strict server-side RBAC on every API route and page',
  },
];
