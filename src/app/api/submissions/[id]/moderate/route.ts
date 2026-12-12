import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { submissions } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  parsePositiveIntId,
  requireAuth,
} from '@/lib/api-helpers';
import { moderateSubmissionSchema } from '@/lib/validation';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const submissionId = parsePositiveIntId(id);
  if (!submissionId) return jsonError('Invalid submission ID.', 400);

  try {
    const body = await request.json();
    const parsed = moderateSubmissionSchema.parse(body);

    const db = await getDb();
    const existingRows = await db
      .select()
      .from(submissions)
      .where(eq(submissions.id, submissionId))
      .limit(1);

    const existing = existingRows[0];
    if (!existing) return jsonError('Submission not found.', 404);

    const nextVoting =
      parsed.votingEnabled !== undefined
        ? parsed.moderationStatus === 'approved' && parsed.votingEnabled
        : parsed.moderationStatus === 'approved'
          ? existing.submissionType !== 'feedback'
          : false;

    const [updated] = await db
      .update(submissions)
      .set({
        moderationStatus: parsed.moderationStatus,
        moderationNote: parsed.moderationNote || null,
        moderatedByUserId: auth.user.id,
        moderatedAt: new Date(),
        votingEnabled: nextVoting,
        ...(parsed.responsibleLabel
          ? { responsibleLabel: parsed.responsibleLabel }
          : existing.responsibleLabel === 'Pending Staff Review' &&
              parsed.moderationStatus === 'approved'
            ? { responsibleLabel: 'Youth Council & Staff Review' }
            : {}),
        ...(parsed.trackerStage ? { trackerStage: parsed.trackerStage } : {}),
        updatedAt: new Date(),
      })
      .where(eq(submissions.id, submissionId))
      .returning();

    return jsonOk({ submission: updated });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    console.error('Moderation error:', error);
    return jsonError('Could not update moderation decision.', 500);
  }
}
