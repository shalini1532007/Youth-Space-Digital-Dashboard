import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { spaceProposals } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  parsePositiveIntId,
  requireAuth,
} from '@/lib/api-helpers';
import { spaceProposalReviewSchema } from '@/lib/validation';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['youth_leader', 'staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const proposalId = parsePositiveIntId(id);
  if (!proposalId) return jsonError('Invalid proposal ID.', 400);

  try {
    const body = await request.json();
    const parsed = spaceProposalReviewSchema.parse(body);

    // Youth Leaders can review and set permitted preliminary statuses ('submitted' | 'under_review'),
    // whereas ONLY Staff Admins can approve/reject/complete or publish to public views!
    if (auth.user.role === 'youth_leader') {
      if (!['submitted', 'under_review'].includes(parsed.status)) {
        return jsonError(
          'Only Staff Administrators can finalize approval, rejection, or completion of space proposals.',
          403,
        );
      }
      if (parsed.isPublished === true) {
        return jsonError(
          'Staff Administrator approval is required before publishing a space proposal publicly.',
          403,
        );
      }
    }

    const db = await getDb();
    const existingRows = await db
      .select()
      .from(spaceProposals)
      .where(eq(spaceProposals.id, proposalId))
      .limit(1);

    if (existingRows.length === 0) {
      return jsonError('Space proposal not found.', 404);
    }

    const nextPublished =
      auth.user.role === 'staff_admin'
        ? parsed.status === 'rejected'
          ? false
          : parsed.isPublished ?? existingRows[0].isPublished
        : existingRows[0].isPublished;

    const [updated] = await db
      .update(spaceProposals)
      .set({
        status: parsed.status,
        reviewComments: parsed.reviewComments || null,
        isPublished: nextPublished,
        reviewedByUserId: auth.user.id,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(spaceProposals.id, proposalId))
      .returning();

    return jsonOk({ proposal: updated });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update proposal review.', 500);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const proposalId = parsePositiveIntId(id);
  if (!proposalId) return jsonError('Invalid proposal ID.', 400);

  const db = await getDb();
  const [deleted] = await db
    .delete(spaceProposals)
    .where(eq(spaceProposals.id, proposalId))
    .returning({ id: spaceProposals.id });

  if (!deleted) return jsonError('Proposal not found.', 404);
  return jsonOk({ success: true });
}
