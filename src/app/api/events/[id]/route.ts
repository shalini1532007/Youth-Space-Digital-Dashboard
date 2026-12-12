import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { events } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  parsePositiveIntId,
  requireAuth,
} from '@/lib/api-helpers';
import { eventSchema } from '@/lib/validation';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const eventId = parsePositiveIntId(id);
  if (!eventId) return jsonError('Invalid event ID.', 400);

  try {
    const body = await request.json();
    const parsed = eventSchema.partial().parse(body);
    const db = await getDb();

    const [updated] = await db
      .update(events)
      .set({ ...parsed, updatedAt: new Date() })
      .where(eq(events.id, eventId))
      .returning();

    if (!updated) return jsonError('Event not found.', 404);
    return jsonOk({ event: updated });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update event.', 500);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const eventId = parsePositiveIntId(id);
  if (!eventId) return jsonError('Invalid event ID.', 400);

  const db = await getDb();
  const [deleted] = await db
    .delete(events)
    .where(eq(events.id, eventId))
    .returning({ id: events.id });

  if (!deleted) return jsonError('Event not found.', 404);
  return jsonOk({ success: true });
}
