import { z } from 'zod';
import {
  ACTIVITY_STATUSES,
  CLUB_CATEGORIES,
  EVENT_CATEGORIES,
  MEETING_ACTION_STATUSES,
  MODERATION_STATUSES,
  PROPOSAL_STATUSES,
  ROTA_STATUSES,
  SPACE_AREAS,
  SUBMISSION_CATEGORIES,
  TRACKER_STAGES,
} from './constants';

const trackerStageValues = TRACKER_STAGES.map((s) => s.value) as [
  string,
  ...string[],
];
const proposalStatusValues = PROPOSAL_STATUSES.map((s) => s.value) as [
  string,
  ...string[],
];

export const publicSubmissionSchema = z
  .object({
    submissionType: z.enum(['idea', 'activity_suggestion', 'feedback'], {
      message: 'Please choose a submission type.',
    }),
    title: z
      .string()
      .trim()
      .min(4, 'Title must be at least 4 characters.')
      .max(120, 'Title must be 120 characters or fewer.'),
    description: z
      .string()
      .trim()
      .min(10, 'Please share a bit more detail (at least 10 characters).')
      .max(1500, 'Description must be 1500 characters or fewer.'),
    category: z.enum(SUBMISSION_CATEGORIES, {
      message: 'Please choose a relevant category.',
    }),
    isAnonymous: z.boolean().default(true),
    nickname: z
      .string()
      .trim()
      .max(40, 'Nickname must be 40 characters or fewer.')
      .optional()
      .or(z.literal('')),
  })
  .transform((data) => ({
    ...data,
    // Enforce anonymity: never persist nickname if anonymous is selected
    nickname: data.isAnonymous ? null : data.nickname?.trim() || null,
  }));

export const moderateSubmissionSchema = z.object({
  moderationStatus: z.enum(MODERATION_STATUSES),
  moderationNote: z.string().trim().max(500).optional().or(z.literal('')),
  votingEnabled: z.boolean().optional(),
  responsibleLabel: z.string().trim().max(80).optional(),
  trackerStage: z.enum(trackerStageValues).optional(),
});

export const trackerUpdateSchema = z.object({
  trackerStage: z.enum(trackerStageValues),
  responsibleLabel: z.string().trim().min(2).max(80).optional(),
  comment: z
    .string()
    .trim()
    .min(3, 'Please write a short progress update (at least 3 characters).')
    .max(600, 'Progress comment must be 600 characters or fewer.'),
});

export const voteSchema = z.object({
  targetType: z.enum(['submission', 'space_proposal']),
  targetId: z.number().int().positive(),
  clientToken: z.string().trim().max(128).optional(),
});

export const spaceProposalCreateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(4, 'Proposal title must be at least 4 characters.')
      .max(120, 'Proposal title must be 120 characters or fewer.'),
    description: z
      .string()
      .trim()
      .min(10, 'Please describe the proposal (at least 10 characters).')
      .max(1200, 'Description must be 1200 characters or fewer.'),
    spaceArea: z.enum(SPACE_AREAS, {
      message: 'Please select a centre space area.',
    }),
    currentCondition: z
      .string()
      .trim()
      .min(8, 'Describe the current space condition (at least 8 characters).')
      .max(600, 'Current condition must be 600 characters or fewer.'),
    proposedCondition: z
      .string()
      .trim()
      .min(8, 'Describe the proposed space condition (at least 8 characters).')
      .max(600, 'Proposed condition must be 600 characters or fewer.'),
    reason: z
      .string()
      .trim()
      .min(8, 'Explain why this change helps young people (at least 8 characters).')
      .max(600, 'Reason must be 600 characters or fewer.'),
    sketchChoice: z.string().trim().max(200).optional().or(z.literal('')),
    sketchAlt: z.string().trim().max(200).optional().or(z.literal('')),
    isAnonymous: z.boolean().default(true),
    nickname: z
      .string()
      .trim()
      .max(40, 'Nickname must be 40 characters or fewer.')
      .optional()
      .or(z.literal('')),
  })
  .transform((data) => ({
    ...data,
    nickname: data.isAnonymous ? null : data.nickname?.trim() || null,
    sketchChoice: data.sketchChoice?.trim() || null,
    sketchAlt: data.sketchAlt?.trim() || null,
  }));

export const spaceProposalReviewSchema = z.object({
  status: z.enum(proposalStatusValues),
  reviewComments: z.string().trim().max(600).optional().or(z.literal('')),
  isPublished: z.boolean().optional(),
});

export const activitySchema = z.object({
  title: z.string().trim().min(3).max(120),
  activityDate: z.string().trim().min(8).max(20),
  timeSlot: z.string().trim().min(3).max(50),
  frequency: z.enum(['One-off', 'Weekly', 'Bi-weekly', 'Monthly']),
  description: z.string().trim().min(5).max(800),
  spaceName: z.string().trim().min(2).max(100),
  status: z.enum(ACTIVITY_STATUSES).default('scheduled'),
  isPublished: z.boolean().default(true),
});

export const eventSchema = z.object({
  name: z.string().trim().min(3).max(120),
  eventDate: z.string().trim().min(8).max(20),
  startTime: z.string().trim().min(3).max(20),
  endTime: z.string().trim().min(3).max(20),
  description: z.string().trim().min(5).max(800),
  category: z.enum(EVENT_CATEGORIES),
  status: z.enum(['upcoming', 'ongoing', 'completed', 'cancelled']).default('upcoming'),
  isPublished: z.boolean().default(true),
});

export const clubSchema = z.object({
  name: z.string().trim().min(3).max(100),
  category: z.enum(CLUB_CATEGORIES),
  scheduleSummary: z.string().trim().min(3).max(100),
  description: z.string().trim().min(5).max(800),
  facilitatorRole: z.string().trim().min(2).max(80),
  spaceName: z.string().trim().min(2).max(80),
  status: z.enum(['active', 'paused', 'forming']).default('active'),
});

export const responsibilitySchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(5).max(600),
  scheduleOrFrequency: z.string().trim().min(2).max(80),
  responsibleGroup: z.string().trim().min(2).max(80),
  status: z.enum(ROTA_STATUSES).default('scheduled'),
  instructions: z.string().trim().min(3).max(600),
});

export const meetingSchema = z.object({
  title: z.string().trim().min(3).max(140),
  meetingDate: z.string().trim().min(8).max(20),
  agenda: z.string().trim().min(5).max(1200),
  discussionPoints: z.string().trim().min(5).max(1800),
  decisions: z.string().trim().min(3).max(1200),
  followUpActions: z.string().trim().min(3).max(1200),
  responsibleRole: z.string().trim().min(2).max(100),
  actionStatus: z.enum(MEETING_ACTION_STATUSES).default('open'),
  nextReviewDate: z.string().trim().min(4).max(30),
  isPublicSummary: z.boolean().default(false),
});

export const charterUpdateSchema = z.object({
  title: z.string().trim().min(3).max(120).optional(),
  content: z.string().trim().min(15, 'Charter section content must be at least 15 characters.').max(3000),
  changeNote: z.string().trim().min(4, 'Please provide a brief note explaining this revision.').max(250),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(8).max(1200),
  category: z.enum(['Announcement', 'Centre Update', 'Achievement', 'Reminder']),
  isApproved: z.boolean().default(false),
  isPinned: z.boolean().default(false),
  expiresAt: z.string().trim().max(30).optional().or(z.literal('')),
});

export const centreSettingsSchema = z.object({
  centreName: z.string().trim().min(3).max(120),
  organizationName: z.string().trim().min(3).max(120),
  welcomeHeadline: z.string().trim().min(5).max(160),
  welcomeMessage: z.string().trim().min(10).max(800),
  ownershipPurpose: z.string().trim().min(10).max(800),
  centreHours: z.string().trim().min(3).max(160),
  nextMonthlyMeeting: z.string().trim().min(3).max(160),
  privacyNotice: z.string().trim().min(10).max(600),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const registerSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  displayName: z.string().trim().min(2, 'Display name must be at least 2 characters.').max(80),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(100),
  inviteCode: z.string().trim().max(80).optional().or(z.literal('')),
  requestedRole: z.enum(['youth_leader', 'staff_admin']).default('youth_leader'),
});

export const createInviteSchema = z.object({
  role: z.enum(['youth_leader', 'staff_admin']),
  note: z.string().trim().max(150).optional().or(z.literal('')),
  expiresInDays: z.number().int().min(1).max(30).default(7),
});

export const updateUserAdminSchema = z.object({
  role: z.enum(['youth_leader', 'staff_admin']).optional(),
  status: z.enum(['active', 'pending', 'suspended']).optional(),
  displayName: z.string().trim().min(2).max(80).optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(100),
});

export const resetRequestSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
});

export const resetConfirmSchema = z.object({
  token: z.string().trim().min(10, 'Invalid reset token.'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(100),
});
