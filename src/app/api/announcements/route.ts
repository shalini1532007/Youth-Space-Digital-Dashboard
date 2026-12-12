import { desc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { announcements } from '@/db/schema';
import { getCurrentUser, isStaff } from '@/lib/auth';
import {
  handleZodError,
  jsonError,
  jsonOk,
  requireAuth,
} from '@/lib/api-helpers';
import { announcementSchema } from '@/lib/validation';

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
      .from(announcements)
      .orderBy(desc(announcements.createdAt), desc(announcements.id));
    return jsonOk({ announcements: rows });
  }

  const rows = await db
    .select()
    .from(announcements)
    .where(eq(announcements.isApproved, true))
    .orderBy(
      desc(announcements.isPinned),
      desc(announcements.publishedAt),
      desc(announcements.id),
    );
  return jsonOk({ announcements: rows });
}

export async function POST(request: Request) {
  const auth = await requireAuth(['staff_admin']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = announcementSchema.parse(body);
    const db = await getDb();

    const [created] = await db
      .insert(announcements)
      .values({
        title: parsed.title,
        body: parsed.body,
        category: parsed.category,
        isApproved: parsed.isApproved,
        isPinned: parsed.isPinned,
        publishedAt: parsed.isApproved ? new Date() : null,
        expiresAt: parsed.expiresAt || null,
        isSimulated: false,
        createdByUserId: auth.user.id,
        approvedByUserId: parsed.isApproved ? auth.user.id : null,
      })
      .returning();

    return jsonOk({ announcement: created }, 201);
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not create announcement.', 500);
  }
}
