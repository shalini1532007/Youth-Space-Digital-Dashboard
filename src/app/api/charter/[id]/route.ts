import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { charterRevisions, charterSections } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  parsePositiveIntId,
  requireAuth,
} from '@/lib/api-helpers';
import { charterUpdateSchema } from '@/lib/validation';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['youth_leader', 'staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const sectionId = parsePositiveIntId(id);
  if (!sectionId) return jsonError('Invalid charter section ID.', 400);

  try {
    const body = await request.json();
    const parsed = charterUpdateSchema.parse(body);

    const db = await getDb();
    const rows = await db
      .select()
      .from(charterSections)
      .where(eq(charterSections.id, sectionId))
      .limit(1);

    const existing = rows[0];
    if (!existing) return jsonError('Charter section not found.', 404);

    const nextTitle =
      auth.user.role === 'staff_admin' && parsed.title
        ? parsed.title
        : existing.title;

    const [updated] = await db
      .update(charterSections)
      .set({
        title: nextTitle,
        content: parsed.content,
        updatedByUserId: auth.user.id,
        updatedByLabel: auth.user.displayName,
        isSimulated: false,
        updatedAt: new Date(),
      })
      .where(eq(charterSections.id, sectionId))
      .returning();

    const [revision] = await db
      .insert(charterRevisions)
      .values({
        sectionId,
        sectionTitle: nextTitle,
        previousContent: existing.content,
        newContent: parsed.content,
        changeNote: parsed.changeNote,
        editedByUserId: auth.user.id,
        editedByLabel: auth.user.displayName,
        editedByRole: auth.user.role,
      })
      .returning();

    return jsonOk({ section: updated, revision });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update charter section.', 500);
  }
}
