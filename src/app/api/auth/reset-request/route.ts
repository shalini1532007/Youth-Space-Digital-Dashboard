import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { passwordResetTokens, users } from '@/db/schema';
import { generateOpaqueToken, hashToken } from '@/lib/auth';
import { handleZodError, jsonError, jsonOk } from '@/lib/api-helpers';
import { resetRequestSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetRequestSchema.parse(body);

    const db = await getDb();
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, parsed.email))
      .limit(1);

    const user = rows[0];
    let devTokenPreview: string | undefined;

    if (user && user.status !== 'suspended') {
      const rawToken = generateOpaqueToken(24);
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await db.insert(passwordResetTokens).values({
        userId: user.id,
        tokenHash,
        expiresAt,
      });

      // In local/non-production environments without an email provider, expose preview for testing.
      if (process.env.NODE_ENV !== 'production') {
        devTokenPreview = rawToken;
      }
    }

    return jsonOk({
      success: true,
      message:
        'If an active account matches that email, a password reset token has been generated. Contact a Staff Administrator if email delivery is not configured.',
      ...(devTokenPreview ? { devTokenPreview } : {}),
    });
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Failed to process password reset request.', 500);
  }
}
