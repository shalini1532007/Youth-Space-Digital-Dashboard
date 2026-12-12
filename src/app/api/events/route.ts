import { asc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { events } from '@/db/schema';
import { getCurrentUser, isStaff } from '@/lib/auth';
import {
  handleZodError,
  jsonError,
  jsonOk,
  requireAuth,
} from '@/lib/api-helpers';
import { eventSchema } from '@/lib/validation';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const includeAll = url.searchParams.get('all') === '1';
  const db = await getDb();

  if (includeAll) {
    const user = await getCurrentUser();
    if (!isStaff(user)) {
      return jsonError('Staff Administrator access required.', 403);
    }
    const rows = await db
      .select()
      .from(events)
      .orderBy(asc(events.eventDate), asc(events.startTime));
    return jsonOk({ events: rows });
  }

  const rows = await db
    .select()
    .from(events)
    .where(eq(events.isPublished, true))
    .orderBy(asc(events.eventDate), asc(events.startTime));
  return jsonOk({ events: rows });
}

export async function POST(request: Request) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = eventSchema.parse(body);
    const db = await getDb();

    const [created] = await db
      .insert(events)
      .values({
        ...parsed,
        isSimulated: false,
        createdByUserId: auth.user.id,
      })
      .returning();

    return jsonOk({ event: created }, 201);
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not create event.', 500);
  }
}
