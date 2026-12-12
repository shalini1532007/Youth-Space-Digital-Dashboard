import { count } from 'drizzle-orm';
import type { AppDatabase } from './index';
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
  users,
} from './schema';
import { hashPassword } from '@/lib/auth';

export async function seedInitialData(db: AppDatabase) {
  const existingSettings = await db.select({ value: count() }).from(centreSettings);
  if (Number(existingSettings[0]?.value ?? 0) > 0) {
    return;
  }

  const staffPassword =
    process.env.SEED_STAFF_PASSWORD || 'StaffTest#2026!';
  const leaderPassword =
    process.env.SEED_LEADER_PASSWORD || 'LeaderTest#2026!';

  const [staffUser] = await db
    .insert(users)
    .values({
      email: 'staff.tester@dream-center.example',
      displayName: 'Centre Coordinator (Simulated Test Account)',
      passwordHash: hashPassword(staffPassword),
      role: 'staff_admin',
      status: 'active',
      isSimulated: true,
    })
    .returning();

  const [leaderUser] = await db
    .insert(users)
    .values({
      email: 'leader.tester@dream-center.example',
      displayName: 'Youth Council Rep (Simulated Test Account)',
      passwordHash: hashPassword(leaderPassword),
      role: 'youth_leader',
      status: 'active',
      isSimulated: true,
    })
    .returning();

  await db.insert(centreSettings).values({
    centreName: 'Dream a Dream Youth Planning Center',
    organizationName: 'Dream a Dream Planning Center',
    welcomeHeadline: 'Your Space. Your Voice. Your Leadership.',
    welcomeMessage:
      'Welcome to the Youth Space Digital Dashboard — a shared space where young people shape centre activities, vote on improvements, care for shared rooms, and co-lead centre decisions.',
    ownershipPurpose:
      'True youth ownership means ideas do not disappear into a suggestion box. Every approved idea can be tracked from suggestion to action, discussed in youth council meetings, and turned into real change together.',
    centreHours: 'Monday – Saturday, 10:00 AM – 6:30 PM',
    nextMonthlyMeeting: 'Saturday, 26 December 2026 · 3:00 PM – 4:15 PM (Main Commons)',
    privacyNotice:
      'Do not share phone numbers, home addresses, full names, or private personal information. Anonymous submissions stay completely anonymous.',
    updatedByUserId: staffUser.id,
  });

  // Submissions across pending, approved (tracked stages), and rejected
  const insertedSubs = await db
    .insert(submissions)
    .values([
      {
        submissionType: 'idea',
        title: '[Sample] Quiet Cushion Corner for Afternoon Reading',
        description:
          'SIMULATED SAMPLE DATA: Add 6 washable floor cushions and a warm reading lamp in the back corner so young people have a calm place to read or journal.',
        category: 'Space & Comfort',
        isAnonymous: true,
        nickname: null,
        moderationStatus: 'approved',
        moderationNote: 'Approved for community voting and tracker visibility.',
        moderatedByUserId: staffUser.id,
        moderatedAt: new Date(),
        trackerStage: 'in_progress',
        responsibleLabel: 'Space Care Circle & Staff Facilitator',
        latestProgressComment:
          'Cushion covers selected by the Youth Council; fabric delivery expected next Tuesday.',
        votingEnabled: true,
        isSimulated: true,
      },
      {
        submissionType: 'activity_suggestion',
        title: '[Sample] Peer Photography & Storytelling Walk',
        description:
          'SIMULATED SAMPLE DATA: A Saturday morning neighborhood walk using shared centre cameras to document local parks and create a wall exhibition.',
        category: 'Activities & Clubs',
        isAnonymous: false,
        nickname: 'LensExplorer',
        moderationStatus: 'approved',
        moderationNote: 'Great peer-learning fit.',
        moderatedByUserId: staffUser.id,
        moderatedAt: new Date(),
        trackerStage: 'approved',
        responsibleLabel: 'Creative Clubs Facilitator',
        latestProgressComment:
          'Approved during December youth check-in. Scheduling first session for early January.',
        votingEnabled: true,
        isSimulated: true,
      },
      {
        submissionType: 'idea',
        title: '[Sample] Water Refill Station Near Outdoor Courtyard',
        description:
          'SIMULATED SAMPLE DATA: Place a labeled drinking water dispenser and steel cups near the courtyard entrance after sports games.',
        category: 'Safety & Respect',
        isAnonymous: true,
        nickname: null,
        moderationStatus: 'approved',
        moderationNote: 'Completed and installed.',
        moderatedByUserId: staffUser.id,
        moderatedAt: new Date(),
        trackerStage: 'done',
        responsibleLabel: 'Centre Operations & Youth Rota Team',
        latestProgressComment:
          'Refill station installed and added to the daily morning setup rota.',
        votingEnabled: true,
        isSimulated: true,
      },
      {
        submissionType: 'feedback',
        title: '[Sample] Clearer Sign-up Board for Music Practice Slots',
        description:
          'SIMULATED SAMPLE DATA: Sometimes two groups arrive for the acoustic guitars at the same time. A 30-minute slot whiteboard would help.',
        category: 'General',
        isAnonymous: true,
        nickname: null,
        moderationStatus: 'approved',
        moderationNote: 'Moving into discussion at next youth leadership meeting.',
        moderatedByUserId: staffUser.id,
        moderatedAt: new Date(),
        trackerStage: 'under_discussion',
        responsibleLabel: 'Music & Media Circle',
        latestProgressComment:
          'Added to the upcoming Youth Leadership Meeting agenda to agree on fair 30-minute rotation rules.',
        votingEnabled: true,
        isSimulated: true,
      },
      {
        submissionType: 'idea',
        title: '[Sample Pending] Friday Evening Board Game Tournament',
        description:
          'SIMULATED SAMPLE DATA: A pending suggestion awaiting staff review before appearing publicly. Hosts chess, carrom, and cooperative strategy games.',
        category: 'Events',
        isAnonymous: false,
        nickname: 'BoardGameBuddy',
        moderationStatus: 'pending',
        moderationNote: null,
        trackerStage: 'suggested',
        responsibleLabel: 'Pending Staff Review',
        latestProgressComment: null,
        votingEnabled: false,
        isSimulated: true,
      },
    ])
    .returning();

  await db.insert(ideaComments).values([
    {
      submissionId: insertedSubs[0].id,
      authorUserId: leaderUser.id,
      authorLabel: 'Youth Council Rep',
      authorRole: 'youth_leader',
      stageAtTime: 'under_discussion',
      comment: 'Youth group surveyed preferred seating heights and washable cotton covers.',
      isPublic: true,
      isSimulated: true,
    },
    {
      submissionId: insertedSubs[0].id,
      authorUserId: staffUser.id,
      authorLabel: 'Centre Coordinator',
      authorRole: 'staff_admin',
      stageAtTime: 'in_progress',
      comment: 'Cushion covers selected by the Youth Council; fabric delivery expected next Tuesday.',
      isPublic: true,
      isSimulated: true,
    },
    {
      submissionId: insertedSubs[2].id,
      authorUserId: staffUser.id,
      authorLabel: 'Centre Coordinator',
      authorRole: 'staff_admin',
      stageAtTime: 'done',
      comment: 'Refill station installed and added to the daily morning setup rota.',
      isPublic: true,
      isSimulated: true,
    },
  ]);

  await db.insert(activities).values([
    {
      title: '[Sample] Open Sketchbook & Mural Hour',
      activityDate: '2026-12-16',
      timeSlot: '4:00 PM – 5:30 PM',
      frequency: 'Weekly',
      description:
        'SIMULATED SAMPLE DATA: Collaborative drawing session in the Creative Art Studio. All supplies provided.',
      spaceName: 'Creative Art & Maker Studio',
      status: 'scheduled',
      isPublished: true,
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
    {
      title: '[Sample] Peer Homework & Tech Help Desk',
      activityDate: '2026-12-18',
      timeSlot: '3:30 PM – 5:00 PM',
      frequency: 'Weekly',
      description:
        'SIMULATED SAMPLE DATA: Youth peer mentors supporting each other with school assignments and digital skills.',
      spaceName: 'Quiet Reading & Study Corner',
      status: 'scheduled',
      isPublished: true,
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
    {
      title: '[Sample] Centre Resource Inventory & Shelf Labelling',
      activityDate: '2026-12-10',
      timeSlot: '2:00 PM – 3:30 PM',
      frequency: 'Monthly',
      description:
        'SIMULATED SAMPLE DATA: Completed community reorganization of board games and art kits.',
      spaceName: 'Resource & Game Shelf',
      status: 'completed',
      isPublished: true,
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
  ]);

  await db.insert(events).values([
    {
      name: '[Sample] Youth Voices Open Mic & Acoustic Evening',
      eventDate: '2026-12-20',
      startTime: '4:30 PM',
      endTime: '6:15 PM',
      description:
        'SIMULATED SAMPLE DATA: Poetry, spoken word, acoustic music, and group storytelling hosted by youth emcees.',
      category: 'Arts & Culture',
      status: 'upcoming',
      isPublished: true,
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
    {
      name: '[Sample] Monthly Youth Governance & Charter Check-in',
      eventDate: '2026-12-26',
      startTime: '3:00 PM',
      endTime: '4:15 PM',
      description:
        'SIMULATED SAMPLE DATA: Open forum reviewing the Idea-to-Action board, upcoming clubs, and space-change proposals.',
      category: 'Youth Governance',
      status: 'upcoming',
      isPublished: true,
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
    {
      name: '[Sample] Community Courtyard Games Festival',
      eventDate: '2026-12-05',
      startTime: '11:00 AM',
      endTime: '2:00 PM',
      description:
        'SIMULATED SAMPLE DATA: Completed cooperative team games and community lunch.',
      category: 'Sports & Games',
      status: 'completed',
      isPublished: true,
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
  ]);

  await db.insert(clubs).values([
    {
      name: '[Sample] Colour & Clay Art Collective',
      category: 'Art',
      scheduleSummary: 'Tuesdays · 4:00 PM – 5:30 PM',
      description: 'SIMULATED SAMPLE DATA: Zines, recycled crafts, painting, and centre wall posters.',
      facilitatorRole: 'Art Circle Peer Lead',
      spaceName: 'Creative Art & Maker Studio',
      status: 'active',
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
    {
      name: '[Sample] Shared Pages Book & Story Club',
      category: 'Reading',
      scheduleSummary: 'Wednesdays · 4:15 PM – 5:15 PM',
      description: 'SIMULATED SAMPLE DATA: Graphic novels, short stories, and group reading circles.',
      facilitatorRole: 'Reading Corner Steward',
      spaceName: 'Quiet Reading & Study Corner',
      status: 'active',
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
    {
      name: '[Sample] Strategy & Cooperative Games Hub',
      category: 'Games',
      scheduleSummary: 'Fridays · 3:30 PM – 5:30 PM',
      description: 'SIMULATED SAMPLE DATA: Chess, carrom, and team puzzle challenges.',
      facilitatorRole: 'Games & Courtyard Crew',
      spaceName: 'Main Commons & Lounge',
      status: 'active',
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
    {
      name: '[Sample] Rhythm & Acoustic Circle',
      category: 'Music',
      scheduleSummary: 'Thursdays · 4:30 PM – 6:00 PM',
      description: 'SIMULATED SAMPLE DATA: Group singing, percussion, and beginner guitar practice.',
      facilitatorRole: 'Music Nook Coordinator',
      spaceName: 'Music & Media Nook',
      status: 'active',
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
    {
      name: '[Sample] Youth Perspective Café',
      category: 'Conversations',
      scheduleSummary: 'Saturdays · 1:30 PM – 2:45 PM',
      description: 'SIMULATED SAMPLE DATA: Respectful group dialogues on life goals, wellness, and community.',
      facilitatorRole: 'Dialogue Circle Anchor',
      spaceName: 'Youth Council Meeting Table',
      status: 'active',
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
    {
      name: '[Sample] Digital Builders Peer Learning',
      category: 'Peer learning',
      scheduleSummary: 'Mondays · 4:00 PM – 5:30 PM',
      description: 'SIMULATED SAMPLE DATA: Peer-led coding, poster design, and digital literacy sessions.',
      facilitatorRole: 'Tech Peer Mentor Team',
      spaceName: 'Quiet Reading & Study Corner',
      status: 'forming',
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
  ]);

  await db.insert(responsibilities).values([
    {
      title: '[Sample] Morning Centre Opening & Welcome Setup',
      description: 'SIMULATED SAMPLE DATA: Open windows for fresh air, arrange lounge chairs, and check water refill station.',
      scheduleOrFrequency: 'Mon–Sat · 9:45 AM',
      responsibleGroup: 'Morning Welcome Crew',
      status: 'scheduled',
      instructions: 'Follow the 5-point opening checklist posted inside the resource cupboard.',
      isSimulated: true,
      updatedByUserId: staffUser.id,
    },
    {
      title: '[Sample] Art & Game Shelf Tidy-Up',
      description: 'SIMULATED SAMPLE DATA: Return markers, brushes, and board games to labeled bins at closing time.',
      scheduleOrFrequency: 'Daily · 5:45 PM',
      responsibleGroup: 'Closing Care Team',
      status: 'in_progress',
      instructions: 'Ensure marker caps are tight and notify staff if any kit needs restocking.',
      isSimulated: true,
      updatedByUserId: leaderUser.id,
    },
    {
      title: '[Sample] Youth Council Table & Whiteboard Prep',
      description: 'SIMULATED SAMPLE DATA: Arrange seating circle, markers, and printed agenda before governance meetings.',
      scheduleOrFrequency: 'Bi-weekly · Saturdays',
      responsibleGroup: 'Youth Council Stewards',
      status: 'scheduled',
      instructions: 'Wipe whiteboard clean and place charter summary cards on the table.',
      isSimulated: true,
      updatedByUserId: leaderUser.id,
    },
  ]);

  await db.insert(spaceProposals).values([
    {
      title: '[Sample] Transform Back Alcove into a Soft Reading Pod',
      description:
        'SIMULATED SAMPLE DATA: Reorganize the unused storage alcove behind the bookshelf into a cozy, low-noise reading pod.',
      spaceArea: 'Quiet Reading & Study Corner',
      currentCondition:
        'Stacked folding chairs and cardboard boxes make the back alcove cluttered and rarely used.',
      proposedCondition:
        'Move spare chairs to the hall cupboard, lay down a woven mat, add floor cushions, and place two low book crates.',
      reason:
        'Young people asked for a calm spot away from group games where 4–6 people can read comfortably.',
      sketchChoice: 'sketch-reading-pod',
      sketchAlt: 'Prototype layout showing low floor cushions, soft lamp, and two low bookshelves',
      isAnonymous: true,
      nickname: null,
      status: 'approved',
      isPublished: true,
      reviewComments:
        'Approved by Youth Council and Staff. Storage boxes relocated; cushions arriving soon.',
      reviewedByUserId: staffUser.id,
      reviewedAt: new Date(),
      isSimulated: true,
    },
    {
      title: '[Sample Pending] Courtyard Shade Canopy & Herb Planters',
      description:
        'SIMULATED SAMPLE DATA: Add a removable cloth shade canopy and recycled-pot herb garden along the courtyard wall.',
      spaceArea: 'Outdoor Courtyard',
      currentCondition:
        'Direct afternoon sun makes the stone benches too warm between 1:00 PM and 4:00 PM.',
      proposedCondition:
        'Install UV shade sail hooks with staff help and arrange 6 painted planters cared for by the eco-rota.',
      reason:
        'Extends usable outdoor space for afternoon conversations and art sketching.',
      sketchChoice: 'sketch-courtyard-bench',
      sketchAlt: 'Prototype layout showing curved wooden benches under a shade canopy',
      isAnonymous: false,
      nickname: 'GreenSprout',
      status: 'under_review',
      isPublished: false,
      reviewComments: 'Reviewing wall anchor safety with centre maintenance.',
      reviewedByUserId: leaderUser.id,
      reviewedAt: new Date(),
      isSimulated: true,
    },
  ]);

  await db.insert(meetings).values([
    {
      title: '[Sample] December Youth Council Planning & Charter Review',
      meetingDate: '2026-12-08',
      agenda:
        '1. Review new anonymous ideas from QR board\n2. Plan Reading Pod setup\n3. Update closing rota instructions\n4. Prepare Open Mic logistics',
      discussionPoints:
        'Youth leaders reviewed 4 recent submissions. Strong enthusiasm for a quiet reading pod and clearer music room sign-up rules.',
      decisions:
        'Approved Reading Pod proposal for December rollout; agreed to draft a 30-minute guitar sign-up whiteboard.',
      followUpActions:
        'Confirm cushion fabric delivery date and post updated guitar rotation chart near Music Nook.',
      responsibleRole: 'Youth Council Stewards & Centre Coordinator',
      actionStatus: 'in_progress',
      nextReviewDate: '2026-12-26',
      isPublicSummary: true,
      isSimulated: true,
      createdByUserId: staffUser.id,
    },
  ]);

  const charterSeed = [
    {
      slug: 'shared-vision',
      title: 'Our Shared Vision',
      content:
        'SIMULATED SAMPLE CHARTER: We imagine a welcoming youth centre where every young person feels safe, heard, respected, and genuinely able to shape how the space looks, feels, and grows.',
      sortOrder: 1,
    },
    {
      slug: 'our-values',
      title: 'Our Values',
      content:
        'SIMULATED SAMPLE CHARTER: Kindness, curiosity, fairness, transparency, shared responsibility, and courage to speak up without fear of judgment.',
      sortOrder: 2,
    },
    {
      slug: 'respect-and-inclusion',
      title: 'Respect and Inclusion',
      content:
        'SIMULATED SAMPLE CHARTER: Everyone belongs here regardless of background, language, ability, gender, or experience. We listen without interrupting and challenge ideas respectfully without attacking people.',
      sortOrder: 3,
    },
    {
      slug: 'youth-participation',
      title: 'Youth Participation',
      content:
        'SIMULATED SAMPLE CHARTER: Young people can share ideas anonymously or by nickname at any time. Every approved idea receives a clear stage update so participation leads to visible action.',
      sortOrder: 4,
    },
    {
      slug: 'shared-decision-making',
      title: 'Shared Decision-Making',
      content:
        'SIMULATED SAMPLE CHARTER: Major space changes and new clubs are discussed openly in Youth Council check-ins, combining youth votes with practical safety and budget checks.',
      sortOrder: 5,
    },
    {
      slug: 'shared-responsibilities',
      title: 'Shared Responsibilities',
      content:
        'SIMULATED SAMPLE CHARTER: Caring for our centre is teamwork, not punishment or competition. Our rota uses shared group roles—never individual rankings or public scores.',
      sortOrder: 6,
    },
    {
      slug: 'caring-for-our-centre',
      title: 'How We Care for Our Centre',
      content:
        'SIMULATED SAMPLE CHARTER: We return shared tools to their homes, keep quiet corners peaceful for reading, conserve water and electricity, and report broken equipment promptly.',
      sortOrder: 7,
    },
    {
      slug: 'resolving-disagreements',
      title: 'How We Resolve Disagreements',
      content:
        'SIMULATED SAMPLE CHARTER: When conflicts happen, we pause, speak calmly with a Youth Leader or Staff Facilitator present, focus on needs rather than blame, and agree on a fair next step.',
      sortOrder: 8,
    },
    {
      slug: 'reviewing-decisions',
      title: 'How We Review Our Decisions',
      content:
        'SIMULATED SAMPLE CHARTER: Every space change, club rule, or rota update is reviewed after 30 days in our monthly check-in to see what worked and what should evolve.',
      sortOrder: 9,
    },
  ];

  const insertedCharter = await db
    .insert(charterSections)
    .values(
      charterSeed.map((c) => ({
        ...c,
        updatedByUserId: leaderUser.id,
        updatedByLabel: 'Youth Charter Circle (Sample)',
        isSimulated: true,
      })),
    )
    .returning();

  await db.insert(charterRevisions).values({
    sectionId: insertedCharter[0].id,
    sectionTitle: insertedCharter[0].title,
    previousContent: 'Initial draft vision statement.',
    newContent: insertedCharter[0].content,
    changeNote: 'Initial simulated charter adoption for platform baseline.',
    editedByUserId: leaderUser.id,
    editedByLabel: 'Youth Council Rep',
    editedByRole: 'youth_leader',
  });

  await db.insert(announcements).values([
    {
      title: '[Sample] Welcome to the New Youth Space Digital Dashboard!',
      body: 'SIMULATED SAMPLE DATA: Scan the QR poster at the entrance anytime to share an idea, suggest a club, give feedback, or vote on approved centre improvements—no login needed.',
      category: 'Announcement',
      isApproved: true,
      isPinned: true,
      publishedAt: new Date(),
      isSimulated: true,
      createdByUserId: staffUser.id,
      approvedByUserId: staffUser.id,
    },
    {
      title: '[Sample] Reading Corner Cushions Ordered!',
      body: 'SIMULATED SAMPLE DATA: Thanks to everyone who voted on the Quiet Cushion Corner idea. Delivery arrives next week—watch the Idea-to-Action Tracker for installation day.',
      category: 'Centre Update',
      isApproved: true,
      isPinned: false,
      publishedAt: new Date(),
      isSimulated: true,
      createdByUserId: staffUser.id,
      approvedByUserId: staffUser.id,
    },
    {
      title: '[Sample Draft] Upcoming Winter Break Hours (Unapproved)',
      body: 'SIMULATED SAMPLE DATA: Draft announcement awaiting staff approval; should never appear on the public noticeboard.',
      category: 'Reminder',
      isApproved: false,
      isPinned: false,
      publishedAt: null,
      isSimulated: true,
      createdByUserId: staffUser.id,
      approvedByUserId: null,
    },
  ]);

  await db.insert(participationCohorts).values([
    {
      ageGroup: '10–12 years',
      participantCount: 14,
      reportingPeriod: 'December 2026 (Simulated Aggregate Cohort)',
      notes: 'Aggregate headcount from club sign-in sheets (no individual tracking).',
      isSimulated: true,
    },
    {
      ageGroup: '13–15 years',
      participantCount: 24,
      reportingPeriod: 'December 2026 (Simulated Aggregate Cohort)',
      notes: 'Aggregate headcount from club sign-in sheets (no individual tracking).',
      isSimulated: true,
    },
    {
      ageGroup: '16–18 years',
      participantCount: 19,
      reportingPeriod: 'December 2026 (Simulated Aggregate Cohort)',
      notes: 'Aggregate headcount from club sign-in sheets (no individual tracking).',
      isSimulated: true,
    },
    {
      ageGroup: '19–24 years',
      participantCount: 11,
      reportingPeriod: 'December 2026 (Simulated Aggregate Cohort)',
      notes: 'Aggregate headcount from peer mentor sessions (no individual tracking).',
      isSimulated: true,
    },
  ]);
}
