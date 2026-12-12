import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { meetings } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  parsePositiveIntId,
  requireAuth,
} from '@/lib/api-helpers';
import { meetingSchema } from '@/lib/validation';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['youth_leader', 'staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const meetingId = parsePositiveIntId(id);
  if (!meetingId) return jsonError('Invalid meeting ID.', 400);

  try {
    const body = await request.json();
    const parsed = meetingSchema.partial().parse(body);

    const updatePayload =
      auth.user.role === 'staff_admin'
        ? parsed
        : {
            ...(parsed.actionStatus ? { actionStatus: parsed.actionStatus } : {}),
            ...(parsed.followUpActions
              ? { followUpActions: parsed.followUpActions }
              : {}),
            ...(parsed.discussionPoints
              ? { discussionPoints: parsed.discussionPoints }
              : {}),
          };

    if (Object.keys(updatePayload).length === 0) {
      return jsonError(
        'Youth Leaders can update discussion points, follow-up actions, and action status.',
        403,
      );
    }

    const db = await getDb();
    const [updated] = await db
      .update(meetings)
      .set({ ...updatePayload, updatedAt: new Date() })
      .where(eq(meetings.id, meetingId))
      .returning();

    if (!updated) return jsonError('Meeting record not found.', 404);
    return jsonOk({ meeting: updated });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update meeting record.', 500);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const meetingId = parsePositiveIntId(id);
  if (!meetingId) return jsonError('Invalid meeting ID.', 400);

  const db = await getDb();
  const [deleted] = await db
    .delete(meetings)
    .where(eq(meetings.id, meetingId))
    .returning({ id: meetings.id });

  if (!deleted) return jsonError('Meeting record not found.', 404);
  return jsonOk({ success: true });
}
