import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { users } from '@/db/schema';
import { hashPassword, verifyPassword } from '@/lib/auth';
import {
  handleZodError,
  jsonError,
  jsonOk,
  requireAuth,
} from '@/lib/api-helpers';
import { passwordChangeSchema } from '@/lib/validation';

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = passwordChangeSchema.parse(body);

    const db = await getDb();
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.id, auth.user.id))
      .limit(1);

    const user = rows[0];
    if (!user || !verifyPassword(parsed.currentPassword, user.passwordHash)) {
      return jsonError('Current password is incorrect.', 400);
    }

    await db
      .update(users)
      .set({
        passwordHash: hashPassword(parsed.newPassword),
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    return jsonOk({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not update password.', 500);
  }
}
