import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull().default('youth_leader'), // 'youth_leader' | 'staff_admin'
  status: text('status').notNull().default('pending'), // 'active' | 'pending' | 'suspended'
  isSimulated: boolean('is_simulated').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  lastLoginAt: timestamp('last_login_at'),
});

export const sessions = pgTable('sessions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const invitations = pgTable('invitations', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  role: text('role').notNull(), // 'youth_leader' | 'staff_admin'
  note: text('note'),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  usedByUserId: integer('used_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  expiresAt: timestamp('expires_at').notNull(),
  usedAt: timestamp('used_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const passwordResetTokens = pgTable('password_reset_tokens', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  usedAt: timestamp('used_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const centreSettings = pgTable('centre_settings', {
  id: serial('id').primaryKey(),
  centreName: text('centre_name').notNull(),
  organizationName: text('organization_name').notNull(),
  welcomeHeadline: text('welcome_headline').notNull(),
  welcomeMessage: text('welcome_message').notNull(),
  ownershipPurpose: text('ownership_purpose').notNull(),
  centreHours: text('centre_hours').notNull(),
  nextMonthlyMeeting: text('next_monthly_meeting').notNull(),
  privacyNotice: text('privacy_notice').notNull(),
  updatedByUserId: integer('updated_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const submissions = pgTable('submissions', {
  id: serial('id').primaryKey(),
  submissionType: text('submission_type').notNull(), // 'idea' | 'activity_suggestion' | 'feedback'
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  isAnonymous: boolean('is_anonymous').notNull().default(true),
  nickname: text('nickname'),
  moderationStatus: text('moderation_status').notNull().default('pending'), // 'pending' | 'approved' | 'rejected'
  moderationNote: text('moderation_note'),
  moderatedByUserId: integer('moderated_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  moderatedAt: timestamp('moderated_at'),
  trackerStage: text('tracker_stage').notNull().default('suggested'), // 'suggested' | 'under_discussion' | 'approved' | 'in_progress' | 'done'
  responsibleLabel: text('responsible_label').notNull().default('Pending assignment'),
  latestProgressComment: text('latest_progress_comment'),
  votingEnabled: boolean('voting_enabled').notNull().default(false),
  isSimulated: boolean('is_simulated').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const ideaComments = pgTable('idea_comments', {
  id: serial('id').primaryKey(),
  submissionId: integer('submission_id')
    .notNull()
    .references(() => submissions.id, { onDelete: 'cascade' }),
  authorUserId: integer('author_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  authorLabel: text('author_label').notNull(),
  authorRole: text('author_role').notNull(),
  stageAtTime: text('stage_at_time').notNull(),
  comment: text('comment').notNull(),
  isPublic: boolean('is_public').notNull().default(true),
  isSimulated: boolean('is_simulated').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const votes = pgTable(
  'votes',
  {
    id: serial('id').primaryKey(),
    targetType: text('target_type').notNull(), // 'submission' | 'space_proposal'
    targetId: integer('target_id').notNull(),
    voterHash: text('voter_hash').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('votes_target_voter_unique').on(
      table.targetType,
      table.targetId,
      table.voterHash,
    ),
  ],
);

export const activities = pgTable('activities', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  activityDate: text('activity_date').notNull(),
  timeSlot: text('time_slot').notNull(),
  frequency: text('frequency').notNull(),
  description: text('description').notNull(),
  spaceName: text('space_name').notNull(),
  status: text('status').notNull().default('scheduled'), // 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  isPublished: boolean('is_published').notNull().default(true),
  isSimulated: boolean('is_simulated').notNull().default(false),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  eventDate: text('event_date').notNull(),
  startTime: text('start_time').notNull(),
  endTime: text('end_time').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  status: text('status').notNull().default('upcoming'), // 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
  isPublished: boolean('is_published').notNull().default(true),
  isSimulated: boolean('is_simulated').notNull().default(false),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const clubs = pgTable('clubs', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(), // 'Art' | 'Reading' | 'Games' | 'Music' | 'Conversations' | 'Peer learning'
  scheduleSummary: text('schedule_summary').notNull(),
  description: text('description').notNull(),
  facilitatorRole: text('facilitator_role').notNull(),
  spaceName: text('space_name').notNull(),
  status: text('status').notNull().default('active'), // 'active' | 'paused' | 'forming'
  isSimulated: boolean('is_simulated').notNull().default(false),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const responsibilities = pgTable('responsibilities', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  scheduleOrFrequency: text('schedule_or_frequency').notNull(),
  responsibleGroup: text('responsible_group').notNull(),
  status: text('status').notNull().default('scheduled'), // 'scheduled' | 'in_progress' | 'completed' | 'needs_cover'
  instructions: text('instructions').notNull(),
  isSimulated: boolean('is_simulated').notNull().default(false),
  updatedByUserId: integer('updated_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const spaceProposals = pgTable('space_proposals', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  spaceArea: text('space_area').notNull(),
  currentCondition: text('current_condition').notNull(),
  proposedCondition: text('proposed_condition').notNull(),
  reason: text('reason').notNull(),
  sketchChoice: text('sketch_choice'),
  sketchAlt: text('sketch_alt'),
  isAnonymous: boolean('is_anonymous').notNull().default(true),
  nickname: text('nickname'),
  status: text('status').notNull().default('submitted'), // 'submitted' | 'under_review' | 'approved' | 'rejected' | 'in_progress' | 'completed'
  isPublished: boolean('is_published').notNull().default(false),
  reviewComments: text('review_comments'),
  reviewedByUserId: integer('reviewed_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  reviewedAt: timestamp('reviewed_at'),
  isSimulated: boolean('is_simulated').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const meetings = pgTable('meetings', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  meetingDate: text('meeting_date').notNull(),
  agenda: text('agenda').notNull(),
  discussionPoints: text('discussion_points').notNull(),
  decisions: text('decisions').notNull(),
  followUpActions: text('follow_up_actions').notNull(),
  responsibleRole: text('responsible_role').notNull(),
  actionStatus: text('action_status').notNull().default('open'), // 'open' | 'in_progress' | 'completed'
  nextReviewDate: text('next_review_date').notNull(),
  isPublicSummary: boolean('is_public_summary').notNull().default(false),
  isSimulated: boolean('is_simulated').notNull().default(false),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const charterSections = pgTable('charter_sections', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedByUserId: integer('updated_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  updatedByLabel: text('updated_by_label').notNull().default('Youth Charter Circle'),
  isSimulated: boolean('is_simulated').notNull().default(false),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const charterRevisions = pgTable('charter_revisions', {
  id: serial('id').primaryKey(),
  sectionId: integer('section_id')
    .notNull()
    .references(() => charterSections.id, { onDelete: 'cascade' }),
  sectionTitle: text('section_title').notNull(),
  previousContent: text('previous_content').notNull(),
  newContent: text('new_content').notNull(),
  changeNote: text('change_note').notNull(),
  editedByUserId: integer('edited_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  editedByLabel: text('edited_by_label').notNull(),
  editedByRole: text('edited_by_role').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const announcements = pgTable('announcements', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  category: text('category').notNull(),
  isApproved: boolean('is_approved').notNull().default(false),
  isPinned: boolean('is_pinned').notNull().default(false),
  publishedAt: timestamp('published_at'),
  expiresAt: text('expires_at'),
  isSimulated: boolean('is_simulated').notNull().default(false),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  approvedByUserId: integer('approved_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const participationCohorts = pgTable('participation_cohorts', {
  id: serial('id').primaryKey(),
  ageGroup: text('age_group').notNull().unique(),
  participantCount: integer('participant_count').notNull().default(0),
  reportingPeriod: text('reporting_period').notNull(),
  notes: text('notes'),
  isSimulated: boolean('is_simulated').notNull().default(true),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
