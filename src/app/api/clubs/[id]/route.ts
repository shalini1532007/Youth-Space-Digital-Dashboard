import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { clubs } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  parsePositiveIntId,
  requireAuth,
} from '@/lib/api-helpers';
import { clubSchema } from '@/lib/validation';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const clubId = parsePositiveIntId(id);
  if (!clubId) return jsonError('Invalid club ID.', 400);

  try {
    const body = await request.json();
    const parsed = clubSchema.partial().parse(body);
    const db = await getDb();

    const [updated] = await db
      .update(clubs)
      .set({ ...parsed, updatedAt: new Date() })
      .where(eq(clubs.id, clubId))
      .returning();

    if (!updated) return jsonError('Club not found.', 404);
    return jsonOk({ club: updated });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update club.', 500);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const clubId = parsePositiveIntId(id);
  if (!clubId) return jsonError('Invalid club ID.', 400);

  const db = await getDb();
  const [deleted] = await db
    .delete(clubs)
    .where(eq(clubs.id, clubId))
    .returning({ id: clubs.id });

  if (!deleted) return jsonError('Club not found.', 404);
  return jsonOk({ success: true });
}
