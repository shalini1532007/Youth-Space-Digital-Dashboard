import { asc } from 'drizzle-orm';
import { getDb } from '@/db';
import { clubs } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  requireAuth,
} from '@/lib/api-helpers';
import { clubSchema } from '@/lib/validation';

export async function GET() {
  const db = await getDb();
  const rows = await db
    .select()
    .from(clubs)
    .orderBy(asc(clubs.category), asc(clubs.name));
  return jsonOk({ clubs: rows });
}

export async function POST(request: Request) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = clubSchema.parse(body);
    const db = await getDb();

    const [created] = await db
      .insert(clubs)
      .values({
        ...parsed,
        isSimulated: false,
        createdByUserId: auth.user.id,
      })
      .returning();

    return jsonOk({ club: created }, 201);
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not create club.', 500);
  }
}
