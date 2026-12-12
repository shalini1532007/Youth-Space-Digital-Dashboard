import { desc } from 'drizzle-orm';
import { getDb } from '@/db';
import { meetings } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  requireAuth,
} from '@/lib/api-helpers';
import { meetingSchema } from '@/lib/validation';

export async function GET() {
  const auth = await requireAuth(['youth_leader', 'staff_admin']);
  if (!auth.ok) return auth.response;

  const db = await getDb();
  const rows = await db
    .select()
    .from(meetings)
    .orderBy(desc(meetings.meetingDate), desc(meetings.id));
  return jsonOk({ meetings: rows });
}

export async function POST(request: Request) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = meetingSchema.parse(body);
    const db = await getDb();

    const [created] = await db
      .insert(meetings)
      .values({
        ...parsed,
        isSimulated: false,
        createdByUserId: auth.user.id,
      })
      .returning();

    return jsonOk({ meeting: created }, 201);
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not save meeting record.', 500);
  }
}
