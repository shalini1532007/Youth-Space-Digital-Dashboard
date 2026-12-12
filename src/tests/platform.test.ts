import { describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createInMemoryTestDb } from '@/db';
import { seedInitialData } from '@/db/seed-data';
import {
  activities,
  announcements,
  charterRevisions,
  charterSections,
  ideaComments,
  spaceProposals,
  submissions,
  users,
  votes,
} from '@/db/schema';
import {
  computeVoterHash,
  createSessionForUser,
  getSessionUserFromToken,
  hashPassword,
  verifyPassword,
} from '@/lib/auth';
import {
  getApprovedAnnouncements,
  getParticipationStats,
  getPublicApprovedSubmissions,
  getPublicSpaceProposals,
} from '@/lib/data';
import {
  publicSubmissionSchema,
  spaceProposalCreateSchema,
} from '@/lib/validation';

describe('Youth Space Digital Dashboard — Core Integration Suite', () => {
  it('hashes and verifies passwords safely with scrypt', () => {
    const hash = hashPassword('MySecurePass#99');
    expect(hash.startsWith('scrypt:')).toBe(true);
    expect(verifyPassword('MySecurePass#99', hash)).toBe(true);
    expect(verifyPassword('wrong-password', hash)).toBe(false);
  });

  it('seeds simulated sample records and enforces session + role lifecycle', async () => {
    const { db, client } = await createInMemoryTestDb();
    try {
      await seedInitialData(db);

      const staffRows = await db
        .select()
        .from(users)
        .where(eq(users.role, 'staff_admin'));
      expect(staffRows.length).toBe(1);
      expect(staffRows[0].isSimulated).toBe(true);

      const session = await createSessionForUser(staffRows[0].id, 'Vitest', db);
      const authed = await getSessionUserFromToken(session.rawToken, db);
      expect(authed?.email).toBe('staff.tester@dream-center.example');
      expect(authed?.role).toBe('staff_admin');

      // Suspending a user immediately blocks session validation
      await db
        .update(users)
        .set({ status: 'suspended' })
        .where(eq(users.id, staffRows[0].id));
      const blocked = await getSessionUserFromToken(session.rawToken, db);
      expect(blocked).toBeNull();
    } finally {
      await client.close();
    }
  });

  it('never exposes pending or rejected submissions publicly and preserves anonymity', async () => {
    const { db, client } = await createInMemoryTestDb();
    try {
      await seedInitialData(db);

      // Parse an anonymous submission that mistakenly included a nickname
      const parsedAnon = publicSubmissionSchema.parse({
        submissionType: 'idea',
        title: 'Solar Fairy Lights in Courtyard',
        description: 'Warm string lights for evening open mic sessions.',
        category: 'Space & Comfort',
        isAnonymous: true,
        nickname: 'ShouldBeStripped',
      });
      expect(parsedAnon.nickname).toBeNull();

      const [pendingRow] = await db
        .insert(submissions)
        .values({
          ...parsedAnon,
          moderationStatus: 'pending',
          votingEnabled: false,
        })
        .returning();

      const [rejectedRow] = await db
        .insert(submissions)
        .values({
          submissionType: 'feedback',
          title: 'Rejected Internal Test Entry',
          description: 'This entry was rejected during staff moderation.',
          category: 'General',
          isAnonymous: true,
          nickname: null,
          moderationStatus: 'rejected',
          votingEnabled: false,
        })
        .returning();

      const publicList = await getPublicApprovedSubmissions(null, db);
      const publicIds = publicList.map((s) => s.id);
      expect(publicIds).not.toContain(pendingRow.id);
      expect(publicIds).not.toContain(rejectedRow.id);

      // Approve pending row and verify it becomes visible
      await db
        .update(submissions)
        .set({ moderationStatus: 'approved', votingEnabled: true })
        .where(eq(submissions.id, pendingRow.id));

      const afterApproval = await getPublicApprovedSubmissions(null, db);
      expect(afterApproval.some((s) => s.id === pendingRow.id)).toBe(true);
    } finally {
      await client.close();
    }
  });

  it('prevents duplicate votes using hashed anonymous tokens and unique index', async () => {
    const { db, client } = await createInMemoryTestDb();
    try {
      await seedInitialData(db);
      const approved = await getPublicApprovedSubmissions(null, db);
      const target = approved.find((s) => s.votingEnabled)!;
      const voterHash = computeVoterHash('anonymous-browser-token-12345');

      await db.insert(votes).values({
        targetType: 'submission',
        targetId: target.id,
        voterHash,
      });

      // Second vote with same voterHash must fail unique constraint
      await expect(
        db.insert(votes).values({
          targetType: 'submission',
          targetId: target.id,
          voterHash,
        }),
      ).rejects.toThrow();

      const refreshed = await getPublicApprovedSubmissions(voterHash, db);
      const updatedTarget = refreshed.find((s) => s.id === target.id)!;
      expect(updatedTarget.voteCount).toBe(1);
      expect(updatedTarget.hasVoted).toBe(true);
    } finally {
      await client.close();
    }
  });

  it('tracks idea-to-action stages, charter revisions, space proposal publishing, and live stats', async () => {
    const { db, client } = await createInMemoryTestDb();
    try {
      await seedInitialData(db);

      // 1. Idea-to-Action progress update
      const approved = await getPublicApprovedSubmissions(null, db);
      const item = approved[0];
      await db
        .update(submissions)
        .set({
          trackerStage: 'done',
          latestProgressComment: 'Completed and ready for use!',
        })
        .where(eq(submissions.id, item.id));
      await db.insert(ideaComments).values({
        submissionId: item.id,
        authorLabel: 'Youth Council Rep',
        authorRole: 'youth_leader',
        stageAtTime: 'done',
        comment: 'Completed and ready for use!',
      });

      const afterTracker = await getPublicApprovedSubmissions(null, db);
      const updatedItem = afterTracker.find((s) => s.id === item.id)!;
      expect(updatedItem.trackerStage).toBe('done');
      expect(updatedItem.comments.length).toBeGreaterThan(0);

      // 2. Charter edit creates revision log
      const sections = await db.select().from(charterSections);
      await db.insert(charterRevisions).values({
        sectionId: sections[0].id,
        sectionTitle: sections[0].title,
        previousContent: sections[0].content,
        newContent: 'Updated shared vision text for youth council.',
        changeNote: 'Youth Leader co-design revision',
        editedByLabel: 'Youth Council Rep',
        editedByRole: 'youth_leader',
      });
      const revisions = await db.select().from(charterRevisions);
      expect(revisions.length).toBe(2);

      // 3. Space-change proposal stays hidden until isPublished = true
      const propInput = spaceProposalCreateSchema.parse({
        title: 'Add Recycled Book Swap Shelf',
        description: 'A dedicated shelf for youth-donated novels and comics.',
        spaceArea: 'Quiet Reading & Study Corner',
        currentCondition: 'Books are stored in boxes under the desk.',
        proposedCondition: 'Labeled 3-tier open shelf next to floor cushions.',
        reason: 'Encourages peer reading swaps.',
        isAnonymous: true,
      });
      const [newProp] = await db
        .insert(spaceProposals)
        .values({ ...propInput, status: 'submitted', isPublished: false })
        .returning();

      const pubPropsBefore = await getPublicSpaceProposals(null, db);
      expect(pubPropsBefore.some((p) => p.id === newProp.id)).toBe(false);

      // 4. Noticeboard excludes unapproved announcements
      const pubAnnouncements = await getApprovedAnnouncements(db);
      expect(pubAnnouncements.every((a) => a.isApproved)).toBe(true);

      // 5. Live statistics calculation + insufficient data check when 0 activities
      const statsBefore = await getParticipationStats(db);
      expect(statsBefore.totalIdeasReceived).toBe(5);
      expect(statsBefore.activityCompletionRate).toBe(33); // 1 of 3 seeded activities completed

      await db.delete(activities);
      const statsNoActivities = await getParticipationStats(db);
      expect(statsNoActivities.activityCompletionRate).toBeNull();
    } finally {
      await client.close();
    }
  });
});
