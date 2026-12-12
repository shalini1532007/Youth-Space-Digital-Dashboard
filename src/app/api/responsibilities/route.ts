import { asc } from 'drizzle-orm';
import { getDb } from '@/db';
import { responsibilities } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  requireAuth,
} from '@/lib/api-helpers';
import { responsibilitySchema } from '@/lib/validation';

export async function GET() {
  const db = await getDb();
  const rows = await db
    .select()
    .from(responsibilities)
    .orderBy(asc(responsibilities.id));
  return jsonOk({ responsibilities: rows });
}

export async function POST(request: Request) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = responsibilitySchema.parse(body);
    const db = await getDb();

    const [created] = await db
      .insert(responsibilities)
      .values({
        ...parsed,
        isSimulated: false,
        updatedByUserId: auth.user.id,
      })
      .returning();

    return jsonOk({ responsibility: created }, 201);
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not create shared responsibility.', 500);
  }
}
