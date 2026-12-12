import { and, eq, gt, isNull } from 'drizzle-orm';
import { getDb } from '@/db';
import { passwordResetTokens, sessions, users } from '@/db/schema';
import { hashPassword, hashToken } from '@/lib/auth';
import { handleZodError, jsonError, jsonOk } from '@/lib/api-helpers';
import { resetConfirmSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetConfirmSchema.parse(body);

    const db = await getDb();
    const tokenHash = hashToken(parsed.token);
    const now = new Date();

    const rows = await db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, now),
        ),
      )
      .limit(1);

    const resetRow = rows[0];
    if (!resetRow) {
      return jsonError('Reset token is invalid or has expired.', 400);
    }

    await db
      .update(users)
      .set({
        passwordHash: hashPassword(parsed.newPassword),
        updatedAt: new Date(),
      })
      .where(eq(users.id, resetRow.userId));

    await db
      .update(passwordResetTokens)
      .set({ usedAt: new Date() })
      .where(eq(passwordResetTokens.id, resetRow.id));

    // Invalidate existing sessions for security
    await db.delete(sessions).where(eq(sessions.userId, resetRow.userId));

    return jsonOk({
      success: true,
      message: 'Password has been reset. You can now sign in with your new password.',
    });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Failed to reset password.', 500);
  }
}
