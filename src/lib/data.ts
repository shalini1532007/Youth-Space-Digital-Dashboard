import { asc, count, desc, eq, inArray } from 'drizzle-orm';
import { getDb, type AppDatabase } from '@/db';
import {
  activities,
  announcements,
  centreSettings,
  charterRevisions,
  charterSections,
  clubs,
  events,
  ideaComments,
  meetings,
  participationCohorts,
  responsibilities,
  spaceProposals,
  submissions,
  votes,
} from '@/db/schema';

export async function getCentreSettings(dbOverride?: AppDatabase) {
  const db = dbOverride ?? (await getDb());
  const rows = await db.select().from(centreSettings).limit(1);
  return rows[0] ?? null;
}

export async function getVoteCountsByTarget(
  targetType: 'submission' | 'space_proposal',
  targetIds: number[],
  dbOverride?: AppDatabase,
): Promise<Map<number, number>> {
  const map = new Map<number, number>();
  if (targetIds.length === 0) return map;
  const db = dbOverride ?? (await getDb());
  const rows = await db
    .select({
      targetId: votes.targetId,
      total: count(),
    })
    .from(votes)
    .where(eq(votes.targetType, targetType))
    .groupBy(votes.targetId);

  for (const r of rows) {
    if (targetIds.includes(r.targetId)) {
      map.set(r.targetId, Number(r.total));
    }
  }
  return map;
}

export async function getVotedTargetIdsForVoter(
  targetType: 'submission' | 'space_proposal',
  voterHash: string | null,
  dbOverride?: AppDatabase,
): Promise<Set<number>> {
  const set = new Set<number>();
  if (!voterHash) return set;
  const db = dbOverride ?? (await getDb());
  const rows = await db
    .select({ targetId: votes.targetId })
    .from(votes)
    .where(eq(votes.targetType, targetType));

  // Filter via direct query with both conditions for precision
  void rows;
  const { and } = await import('drizzle-orm');
  const exactRows = await db
    .select({ targetId: votes.targetId })
    .from(votes)
    .where(
      and(eq(votes.targetType, targetType), eq(votes.voterHash, voterHash)),
    );
  for (const r of exactRows) {
    set.add(r.targetId);
  }
  return set;
}

export async function getPublicApprovedSubmissions(
  voterHash: string | null = null,
  dbOverride?: AppDatabase,
) {
  const db = dbOverride ?? (await getDb());
  const rows = await db
    .select({
      id: submissions.id,
      submissionType: submissions.submissionType,
      title: submissions.title,
      description: submissions.description,
      category: submissions.category,
      isAnonymous: submissions.isAnonymous,
      nickname: submissions.nickname,
      trackerStage: submissions.trackerStage,
      responsibleLabel: submissions.responsibleLabel,
      latestProgressComment: submissions.latestProgressComment,
      votingEnabled: submissions.votingEnabled,
      isSimulated: submissions.isSimulated,
      createdAt: submissions.createdAt,
      updatedAt: submissions.updatedAt,
    })
    .from(submissions)
    .where(eq(submissions.moderationStatus, 'approved'))
    .orderBy(desc(submissions.updatedAt), desc(submissions.id));

  const ids = rows.map((r) => r.id);
  const [voteCounts, votedSet, comments] = await Promise.all([
    getVoteCountsByTarget('submission', ids, db),
    getVotedTargetIdsForVoter('submission', voterHash, db),
    ids.length > 0
      ? db
          .select({
            id: ideaComments.id,
            submissionId: ideaComments.submissionId,
            authorLabel: ideaComments.authorLabel,
            authorRole: ideaComments.authorRole,
            stageAtTime: ideaComments.stageAtTime,
            comment: ideaComments.comment,
            createdAt: ideaComments.createdAt,
          })
          .from(ideaComments)
          .where(inArray(ideaComments.submissionId, ids))
          .orderBy(desc(ideaComments.createdAt))
      : Promise.resolve([]),
  ]);

  const commentsBySub = new Map<number, typeof comments>();
  for (const c of comments) {
    const arr = commentsBySub.get(c.submissionId) ?? [];
    arr.push(c);
    commentsBySub.set(c.submissionId, arr);
  }

  return rows.map((r) => ({
    ...r,
    // Extra safety: never leak nickname if anonymous
    nickname: r.isAnonymous ? null : r.nickname,
    voteCount: voteCounts.get(r.id) ?? 0,
    hasVoted: votedSet.has(r.id),
    comments: commentsBySub.get(r.id) ?? [],
  }));
}

export async function getPublicSpaceProposals(
  voterHash: string | null = null,
  dbOverride?: AppDatabase,
) {
  const db = dbOverride ?? (await getDb());
  const rows = await db
    .select({
      id: spaceProposals.id,
      title: spaceProposals.title,
      description: spaceProposals.description,
      spaceArea: spaceProposals.spaceArea,
      currentCondition: spaceProposals.currentCondition,
      proposedCondition: spaceProposals.proposedCondition,
      reason: spaceProposals.reason,
      sketchChoice: spaceProposals.sketchChoice,
      sketchAlt: spaceProposals.sketchAlt,
      isAnonymous: spaceProposals.isAnonymous,
      nickname: spaceProposals.nickname,
      status: spaceProposals.status,
      isPublished: spaceProposals.isPublished,
      reviewComments: spaceProposals.reviewComments,
      isSimulated: spaceProposals.isSimulated,
      createdAt: spaceProposals.createdAt,
      updatedAt: spaceProposals.updatedAt,
    })
    .from(spaceProposals)
    .where(eq(spaceProposals.isPublished, true))
    .orderBy(desc(spaceProposals.updatedAt), desc(spaceProposals.id));

  const ids = rows.map((r) => r.id);
  const [voteCounts, votedSet] = await Promise.all([
    getVoteCountsByTarget('space_proposal', ids, db),
    getVotedTargetIdsForVoter('space_proposal', voterHash, db),
  ]);

  return rows.map((r) => ({
    ...r,
    nickname: r.isAnonymous ? null : r.nickname,
    voteCount: voteCounts.get(r.id) ?? 0,
    hasVoted: votedSet.has(r.id),
  }));
}

export async function getPublishedActivities(dbOverride?: AppDatabase) {
  const db = dbOverride ?? (await getDb());
  return db
    .select()
    .from(activities)
    .where(eq(activities.isPublished, true))
    .orderBy(asc(activities.activityDate), asc(activities.id));
}

export async function getPublishedEvents(dbOverride?: AppDatabase) {
  const db = dbOverride ?? (await getDb());
  return db
    .select()
    .from(events)
    .where(eq(events.isPublished, true))
    .orderBy(asc(events.eventDate), asc(events.startTime));
}

export async function getClubsList(dbOverride?: AppDatabase) {
  const db = dbOverride ?? (await getDb());
  return db.select().from(clubs).orderBy(asc(clubs.category), asc(clubs.name));
}

export async function getResponsibilitiesList(dbOverride?: AppDatabase) {
  const db = dbOverride ?? (await getDb());
  return db
    .select()
    .from(responsibilities)
    .orderBy(asc(responsibilities.id));
}

export async function getCharterData(dbOverride?: AppDatabase) {
  const db = dbOverride ?? (await getDb());
  const [sections, revisions] = await Promise.all([
    db
      .select()
      .from(charterSections)
      .orderBy(asc(charterSections.sortOrder), asc(charterSections.id)),
    db
      .select()
      .from(charterRevisions)
      .orderBy(desc(charterRevisions.createdAt), desc(charterRevisions.id))
      .limit(40),
  ]);
  return { sections, revisions };
}

export async function getApprovedAnnouncements(dbOverride?: AppDatabase) {
  const db = dbOverride ?? (await getDb());
  return db
    .select()
    .from(announcements)
    .where(eq(announcements.isApproved, true))
    .orderBy(
      desc(announcements.isPinned),
      desc(announcements.publishedAt),
      desc(announcements.id),
    );
}

export async function getParticipationStats(dbOverride?: AppDatabase) {
  const db = dbOverride ?? (await getDb());
  const [
    allSubCounts,
    approvedSubRows,
    voteCountRows,
    allActivities,
    allEvents,
    allClubs,
    allPublishedProposals,
    cohorts,
  ] = await Promise.all([
    db.select({ total: count() }).from(submissions),
    db
      .select({
        trackerStage: submissions.trackerStage,
        submissionType: submissions.submissionType,
      })
      .from(submissions)
      .where(eq(submissions.moderationStatus, 'approved')),
    db.select({ total: count() }).from(votes),
    db
      .select({ status: activities.status, isPublished: activities.isPublished })
      .from(activities),
    db.select({ status: events.status, isPublished: events.isPublished }).from(events),
    db.select({ status: clubs.status }).from(clubs),
    db
      .select({ status: spaceProposals.status })
      .from(spaceProposals)
      .where(eq(spaceProposals.isPublished, true)),
    db.select().from(participationCohorts).orderBy(asc(participationCohorts.id)),
  ]);

  const totalIdeasReceived = Number(allSubCounts[0]?.total ?? 0);
  const approvedIdeasCount = approvedSubRows.length;
  const completedIdeasCount = approvedSubRows.filter(
    (s) => s.trackerStage === 'done',
  ).length;
  const inProgressIdeasCount = approvedSubRows.filter(
    (s) => s.trackerStage === 'in_progress',
  ).length;
  const totalVotes = Number(voteCountRows[0]?.total ?? 0);

  const activeActivities = allActivities.filter((a) => a.status !== 'cancelled');
  const completedActivitiesCount = activeActivities.filter(
    (a) => a.status === 'completed',
  ).length;
  const activityCompletionRate =
    activeActivities.length > 0
      ? Math.round((completedActivitiesCount / activeActivities.length) * 100)
      : null;

  const upcomingEventsCount = allEvents.filter(
    (e) => e.isPublished && e.status === 'upcoming',
  ).length;
  const activeClubsCount = allClubs.filter((c) => c.status === 'active').length;

  return {
    totalIdeasReceived,
    approvedIdeasCount,
    completedIdeasCount,
    inProgressIdeasCount,
    totalVotes,
    totalActivitiesCount: activeActivities.length,
    completedActivitiesCount,
    activityCompletionRate,
    upcomingEventsCount,
    activeClubsCount,
    publishedProposalsCount: allPublishedProposals.length,
    cohorts,
    ageBreakdownMethodNote:
      'Anonymous submissions do not collect age or personal details, so live submission age breakdown is intentionally unavailable. Cohort counts below represent aggregated non-identifying attendance tallies.',
  };
}

export async function getPublicMeetingsNextSummary(dbOverride?: AppDatabase) {
  const db = dbOverride ?? (await getDb());
  return db
    .select({
      id: meetings.id,
      title: meetings.title,
      meetingDate: meetings.meetingDate,
      decisions: meetings.decisions,
      nextReviewDate: meetings.nextReviewDate,
      isSimulated: meetings.isSimulated,
    })
    .from(meetings)
    .where(eq(meetings.isPublicSummary, true))
    .orderBy(desc(meetings.meetingDate));
}
