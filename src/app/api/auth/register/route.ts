import { and, eq, gt, isNull } from 'drizzle-orm';
import { getDb } from '@/db';
import { invitations, users } from '@/db/schema';
import {
  createSessionForUser,
  getRequestUserAgent,
  hashPassword,
  setSessionCookie,
} from '@/lib/auth';
import { handleZodError, jsonError, jsonOk } from '@/lib/api-helpers';
import { registerSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.parse(body);

    const db = await getDb();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, parsed.email))
      .limit(1);

    if (existing.length > 0) {
      return jsonError('An account with this email already exists.', 409);
    }

    const inviteCode = parsed.inviteCode?.trim();
    if (inviteCode) {
      const now = new Date();
      const inviteRows = await db
        .select()
        .from(invitations)
        .where(
          and(
            eq(invitations.code, inviteCode),
            isNull(invitations.usedAt),
            gt(invitations.expiresAt, now),
          ),
        )
        .limit(1);

      const invite = inviteRows[0];
      if (!invite) {
        return jsonError(
          'This invitation code is invalid, already used, or expired.',
          400,
        );
      }

      const [newUser] = await db
        .insert(users)
        .values({
          email: parsed.email,
          displayName: parsed.displayName,
          passwordHash: hashPassword(parsed.password),
          role: invite.role,
          status: 'active',
          isSimulated: false,
        })
        .returning();

      await db
        .update(invitations)
        .set({ usedAt: new Date(), usedByUserId: newUser.id })
        .where(eq(invitations.id, invite.id));

      const ua = await getRequestUserAgent();
      const { rawToken, expiresAt } = await createSessionForUser(
        newUser.id,
        ua,
        db,
      );
      await setSessionCookie(rawToken, expiresAt);

      return jsonOk(
        {
          activated: true,
          message: 'Account created with invitation and signed in.',
          user: {
            id: newUser.id,
            email: newUser.email,
            displayName: newUser.displayName,
            role: newUser.role,
            status: newUser.status,
          },
        },
        201,
      );
    }

    // Without an invitation code, accounts are ALWAYS created as 'pending'
    // and never receive active privileged access until approved by Staff Admin.
    const [pendingUser] = await db
      .insert(users)
      .values({
        email: parsed.email,
        displayName: parsed.displayName,
        passwordHash: hashPassword(parsed.password),
        role: parsed.requestedRole,
        status: 'pending',
        isSimulated: false,
      })
      .returning();

    return jsonOk(
      {
        activated: false,
        message:
          'Account request submitted. A Staff Administrator must review and activate your account before you can sign in.',
        userId: pendingUser.id,
      },
      201,
    );
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    console.error('Register error:', error);
    return jsonError('Registration failed. Please try again.', 500);
  }
}
