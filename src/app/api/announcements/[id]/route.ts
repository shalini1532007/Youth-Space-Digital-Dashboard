import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { announcements } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  parsePositiveIntId,
  requireAuth,
} from '@/lib/api-helpers';
import { announcementSchema } from '@/lib/validation';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const annId = parsePositiveIntId(id);
  if (!annId) return jsonError('Invalid announcement ID.', 400);

  try {
    const body = await request.json();
    const parsed = announcementSchema.partial().parse(body);
    const db = await getDb();

    const existingRows = await db
      .select()
      .from(announcements)
      .where(eq(announcements.id, annId))
      .limit(1);
    const existing = existingRows[0];
    if (!existing) return jsonError('Announcement not found.', 404);

    const nextApproved = parsed.isApproved ?? existing.isApproved;
    const [updated] = await db
      .update(announcements)
      .set({
        ...parsed,
        expiresAt:
          parsed.expiresAt !== undefined
            ? parsed.expiresAt || null
            : existing.expiresAt,
        publishedAt: nextApproved
          ? existing.publishedAt ?? new Date()
          : null,
        approvedByUserId: nextApproved ? auth.user.id : null,
        updatedAt: new Date(),
      })
      .where(eq(announcements.id, annId))
      .returning();

    return jsonOk({ announcement: updated });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update announcement.', 500);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const annId = parsePositiveIntId(id);
  if (!annId) return jsonError('Invalid announcement ID.', 400);

  const db = await getDb();
  const [deleted] = await db
    .delete(announcements)
    .where(eq(announcements.id, annId))
    .returning({ id: announcements.id });

  if (!deleted) return jsonError('Announcement not found.', 404);
  return jsonOk({ success: true });
}
