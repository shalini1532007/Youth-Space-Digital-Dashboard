import { desc } from 'drizzle-orm';
import { getDb } from '@/db';
import { spaceProposals } from '@/db/schema';
import {
  computeVoterHash,
  getCurrentUser,
  getOrCreateVoterCookieToken,
  isLeaderOrStaff,
} from '@/lib/auth';
import {
  handleZodError,
  jsonError,
  jsonOk,
} from '@/lib/api-helpers';
import { getPublicSpaceProposals } from '@/lib/data';
import { spaceProposalCreateSchema } from '@/lib/validation';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const scope = url.searchParams.get('scope');
  const user = await getCurrentUser();

  if (scope === 'review') {
    if (!isLeaderOrStaff(user)) {
      return jsonError(
        'Youth Leader or Staff Administrator access required to review unpublished proposals.',
        403,
      );
    }
    const db = await getDb();
    const rows = await db
      .select()
      .from(spaceProposals)
      .orderBy(desc(spaceProposals.createdAt), desc(spaceProposals.id));
    return jsonOk({
      proposals: rows.map((r) => ({
        ...r,
        nickname: r.isAnonymous ? null : r.nickname,
      })),
    });
  }

  const { rawToken, isNew } = await getOrCreateVoterCookieToken();
  const voterHash = isNew ? null : computeVoterHash(rawToken);
  const proposals = await getPublicSpaceProposals(voterHash);
  return jsonOk({ proposals });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = spaceProposalCreateSchema.parse(body);

    const db = await getDb();
    const [created] = await db
      .insert(spaceProposals)
      .values({
        ...parsed,
        status: 'submitted',
        isPublished: false,
        isSimulated: false,
      })
      .returning({
        id: spaceProposals.id,
        title: spaceProposals.title,
        status: spaceProposals.status,
        isPublished: spaceProposals.isPublished,
        createdAt: spaceProposals.createdAt,
      });

    return jsonOk(
      {
        proposal: created,
        message:
          'Space-change proposal submitted! It will be reviewed by Youth Leaders and Staff before being published to the public noticeboard.',
      },
      201,
    );
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    return jsonError('Could not submit space-change proposal.', 500);
  }
}
