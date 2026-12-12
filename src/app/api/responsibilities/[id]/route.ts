import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { responsibilities } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  parsePositiveIntId,
  requireAuth,
} from '@/lib/api-helpers';
import { responsibilitySchema } from '@/lib/validation';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['youth_leader', 'staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const respId = parsePositiveIntId(id);
  if (!respId) return jsonError('Invalid responsibility ID.', 400);

  try {
    const body = await request.json();
    const parsed = responsibilitySchema.partial().parse(body);

    // Youth Leaders can update status & instructions on permitted duties;
    // only Staff Admins can reassign group labels or edit core rota titles/descriptions.
    const updatePayload =
      auth.user.role === 'staff_admin'
        ? parsed
        : {
            ...(parsed.status ? { status: parsed.status } : {}),
            ...(parsed.instructions ? { instructions: parsed.instructions } : {}),
          };

    if (Object.keys(updatePayload).length === 0) {
      return jsonError(
        'Youth Leaders can update duty status or instructions only.',
        403,
      );
    }

    const db = await getDb();
    const [updated] = await db
      .update(responsibilities)
      .set({
        ...updatePayload,
        updatedByUserId: auth.user.id,
        updatedAt: new Date(),
      })
      .where(eq(responsibilities.id, respId))
      .returning();

    if (!updated) return jsonError('Shared responsibility not found.', 404);
    return jsonOk({ responsibility: updated });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update shared responsibility.', 500);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const respId = parsePositiveIntId(id);
  if (!respId) return jsonError('Invalid responsibility ID.', 400);

  const db = await getDb();
  const [deleted] = await db
    .delete(responsibilities)
    .where(eq(responsibilities.id, respId))
    .returning({ id: responsibilities.id });

  if (!deleted) return jsonError('Shared responsibility not found.', 404);
  return jsonOk({ success: true });
}
