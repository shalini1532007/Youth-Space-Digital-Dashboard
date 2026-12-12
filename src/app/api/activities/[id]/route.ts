import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { activities } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  parsePositiveIntId,
  requireAuth,
} from '@/lib/api-helpers';
import { activitySchema } from '@/lib/validation';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const activityId = parsePositiveIntId(id);
  if (!activityId) return jsonError('Invalid activity ID.', 400);

  try {
    const body = await request.json();
    const parsed = activitySchema.partial().parse(body);
    const db = await getDb();

    const [updated] = await db
      .update(activities)
      .set({ ...parsed, updatedAt: new Date() })
      .where(eq(activities.id, activityId))
      .returning();

    if (!updated) return jsonError('Activity not found.', 404);
    return jsonOk({ activity: updated });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update activity.', 500);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const activityId = parsePositiveIntId(id);
  if (!activityId) return jsonError('Invalid activity ID.', 400);

  const db = await getDb();
  const [deleted] = await db
    .delete(activities)
    .where(eq(activities.id, activityId))
    .returning({ id: activities.id });

  if (!deleted) return jsonError('Activity not found.', 404);
  return jsonOk({ success: true });
}
