import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { centreSettings } from '@/db/schema';
import {
  handleZodError,
  jsonError,
  jsonOk,
  requireAuth,
} from '@/lib/api-helpers';
import { getCentreSettings } from '@/lib/data';
import { centreSettingsSchema } from '@/lib/validation';

export async function GET() {
  const settings = await getCentreSettings();
  return jsonOk({ settings });
}

export async function PATCH(request: Request) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = centreSettingsSchema.parse(body);
    const db = await getDb();

    const current = await getCentreSettings(db);
    if (!current) {
      const [created] = await db
        .insert(centreSettings)
        .values({ ...parsed, updatedByUserId: auth.user.id })
        .returning();
      return jsonOk({ settings: created });
    }

    const [updated] = await db
      .update(centreSettings)
      .set({
        ...parsed,
        updatedByUserId: auth.user.id,
        updatedAt: new Date(),
      })
      .where(eq(centreSettings.id, current.id))
      .returning();

    return jsonOk({ settings: updated });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update centre settings.', 500);
  }
}
