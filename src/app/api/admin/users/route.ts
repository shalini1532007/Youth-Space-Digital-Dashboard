import { desc } from 'drizzle-orm';
import { getDb } from '@/db';
import { invitations, users } from '@/db/schema';
import { generateOpaqueToken } from '@/lib/auth';
import {
  handleZodError,
  jsonError,
  jsonOk,
  requireAuth,
} from '@/lib/api-helpers';
import { createInviteSchema } from '@/lib/validation';

export async function GET() {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  const db = await getDb();
  const [userRows, inviteRows] = await Promise.all([
    db
      .select({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
        status: users.status,
        isSimulated: users.isSimulated,
        createdAt: users.createdAt,
        lastLoginAt: users.lastLoginAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt)),
    db.select().from(invitations).orderBy(desc(invitations.createdAt)).limit(30),
  ]);

  return jsonOk({ users: userRows, invitations: inviteRows });
}

export async function POST(request: Request) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createInviteSchema.parse(body);

    const db = await getDb();
    const code = `YSD-${generateOpaqueToken(6).toUpperCase()}`;
    const expiresAt = new Date(
      Date.now() + parsed.expiresInDays * 24 * 60 * 60 * 1000,
    );

    const [created] = await db
      .insert(invitations)
      .values({
        code,
        role: parsed.role,
        note: parsed.note || null,
        createdByUserId: auth.user.id,
        expiresAt,
      })
      .returning();

    return jsonOk({ invitation: created }, 201);
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not create invitation.', 500);
  }
}
