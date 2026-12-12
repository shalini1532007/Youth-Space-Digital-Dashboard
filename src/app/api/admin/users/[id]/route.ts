import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { sessions, users } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  parsePositiveIntId,
  requireAuth,
} from '@/lib/api-helpers';
import { updateUserAdminSchema } from '@/lib/validation';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const userId = parsePositiveIntId(id);
  if (!userId) return jsonError('Invalid user ID.', 400);

  try {
    const body = await request.json();
    const parsed = updateUserAdminSchema.parse(body);

    if (
      userId === auth.user.id &&
      (parsed.status === 'suspended' || parsed.role === 'youth_leader')
    ) {
      return jsonError(
        'You cannot suspend your own account or remove your own Staff Administrator role.',
        400,
      );
    }

    const db = await getDb();
    const [updated] = await db
      .update(users)
      .set({
        ...(parsed.role ? { role: parsed.role } : {}),
        ...(parsed.status ? { status: parsed.status } : {}),
        ...(parsed.displayName ? { displayName: parsed.displayName } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
        status: users.status,
        isSimulated: users.isSimulated,
      });

    if (!updated) return jsonError('User not found.', 404);

    if (parsed.status === 'suspended') {
      await db.delete(sessions).where(eq(sessions.userId, userId));
    }

    return jsonOk({ user: updated });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update user.', 500);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const userId = parsePositiveIntId(id);
  if (!userId) return jsonError('Invalid user ID.', 400);

  if (userId === auth.user.id) {
    return jsonError('You cannot delete your own active account.', 400);
  }

  const db = await getDb();
  const [deleted] = await db
    .delete(users)
    .where(eq(users.id, userId))
    .returning({ id: users.id });

  if (!deleted) return jsonError('User not found.', 404);
  return jsonOk({ success: true });
}
