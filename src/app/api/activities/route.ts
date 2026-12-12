import { asc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { activities } from '@/db/schema';
import { getCurrentUser, isStaff } from '@/lib/auth';
import {
  handleZodError,
  jsonError,
  jsonOk,
  requireAuth,
} from '@/lib/api-helpers';
import { activitySchema } from '@/lib/validation';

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
      .from(activities)
      .orderBy(asc(activities.activityDate), asc(activities.id));
    return jsonOk({ activities: rows });
  }

  const rows = await db
    .select()
    .from(activities)
    .where(eq(activities.isPublished, true))
    .orderBy(asc(activities.activityDate), asc(activities.id));
  return jsonOk({ activities: rows });
}

export async function POST(request: Request) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = activitySchema.parse(body);
    const db = await getDb();

    const [created] = await db
      .insert(activities)
      .values({
        ...parsed,
        isSimulated: false,
        createdByUserId: auth.user.id,
      })
      .returning();

    return jsonOk({ activity: created }, 201);
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not create activity.', 500);
  }
}
