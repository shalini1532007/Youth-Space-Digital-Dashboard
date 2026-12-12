import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { participationCohorts } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  requireAuth,
} from '@/lib/api-helpers';
import { getParticipationStats } from '@/lib/data';

export async function GET() {
  const stats = await getParticipationStats();
  return jsonOk({ stats });
}

const cohortUpdateSchema = z.object({
  id: z.number().int().positive(),
  participantCount: z.number().int().min(0).max(5000),
  reportingPeriod: z.string().trim().min(3).max(80),
  notes: z.string().trim().max(250).optional().or(z.literal('')),
});

export async function PATCH(request: Request) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = cohortUpdateSchema.parse(body);
    const db = await getDb();

    const [updated] = await db
      .update(participationCohorts)
      .set({
        participantCount: parsed.participantCount,
        reportingPeriod: parsed.reportingPeriod,
        notes: parsed.notes || null,
        isSimulated: false,
        updatedAt: new Date(),
      })
      .where(eq(participationCohorts.id, parsed.id))
      .returning();

    if (!updated) return jsonError('Cohort row not found.', 404);
    return jsonOk({ cohort: updated });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update cohort summary.', 500);
  }
}
