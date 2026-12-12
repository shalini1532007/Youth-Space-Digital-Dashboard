import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { users } from '@/db/schema';
import {
  createSessionForUser,
  getRequestUserAgent,
  setSessionCookie,
  verifyPassword,
} from '@/lib/auth';
import { handleZodError, jsonError, jsonOk } from '@/lib/api-helpers';
import { loginSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.parse(body);

    const db = await getDb();
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, parsed.email))
      .limit(1);

    const user = rows[0];
    if (!user || !verifyPassword(parsed.password, user.passwordHash)) {
      return jsonError('Invalid email or password.', 401);
    }

    if (user.status === 'pending') {
      return jsonError(
        'Your account is awaiting Staff Administrator approval before you can sign in.',
        403,
      );
    }

    if (user.status === 'suspended') {
      return jsonError(
        'This account is currently suspended. Please contact a Staff Administrator.',
        403,
      );
    }

    const userAgent = await getRequestUserAgent();
    const { rawToken, expiresAt } = await createSessionForUser(
      user.id,
      userAgent,
      db,
    );
    await setSessionCookie(rawToken, expiresAt);

    return jsonOk({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        status: user.status,
        isSimulated: user.isSimulated,
      },
    });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    console.error('Login error:', error);
    return jsonError('Unable to sign in right now. Please try again.', 500);
  }
}
