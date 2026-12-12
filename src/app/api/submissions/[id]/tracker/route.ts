import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { ideaComments, submissions } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  parsePositiveIntId,
  requireAuth,
} from '@/lib/api-helpers';
import { trackerUpdateSchema } from '@/lib/validation';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['youth_leader', 'staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const submissionId = parsePositiveIntId(id);
  if (!submissionId) return jsonError('Invalid submission ID.', 400);

  try {
    const body = await request.json();
    const parsed = trackerUpdateSchema.parse(body);

    const db = await getDb();
    const rows = await db
      .select()
      .from(submissions)
      .where(eq(submissions.id, submissionId))
      .limit(1);

    const existing = rows[0];
    if (!existing) return jsonError('Idea not found.', 404);
    if (existing.moderationStatus !== 'approved') {
      return jsonError(
        'Only staff-approved ideas can be updated on the Idea-to-Action Tracker.',
        400,
      );
    }

    const [updated] = await db
      .update(submissions)
      .set({
        trackerStage: parsed.trackerStage,
        ...(parsed.responsibleLabel
          ? { responsibleLabel: parsed.responsibleLabel }
          : {}),
        latestProgressComment: parsed.comment,
        updatedAt: new Date(),
      })
      .where(eq(submissions.id, submissionId))
      .returning();

    const [commentRecord] = await db
      .insert(ideaComments)
      .values({
        submissionId,
        authorUserId: auth.user.id,
        authorLabel: auth.user.displayName,
        authorRole: auth.user.role,
        stageAtTime: parsed.trackerStage,
        comment: parsed.comment,
        isPublic: true,
        isSimulated: false,
      })
      .returning();

    return jsonOk({ submission: updated, comment: commentRecord });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    console.error('Tracker update error:', error);
    return jsonError('Could not update tracker record.', 500);
  }
}
