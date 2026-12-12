import { desc } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getDb } from '@/db';
import { submissions } from '@/db/schema';
import {
  computeVoterHash,
  getCurrentUser,
  getOrCreateVoterCookieToken,
  isStaff,
} from '@/lib/auth';
import { handleZodError, jsonError, jsonOk } from '@/lib/api-helpers';
import { getPublicApprovedSubmissions } from '@/lib/data';
import { publicSubmissionSchema } from '@/lib/validation';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const scope = url.searchParams.get('scope');
    const user = await getCurrentUser();

    // Only authenticated Staff Administrators can ever fetch unmoderated submissions
    if (scope === 'moderation') {
      if (!isStaff(user)) {
        return jsonError(
          'Only Staff Administrators can access the moderation queue.',
          403,
        );
      }
      const db = await getDb();
      const rows = await db
        .select()
        .from(submissions)
        .orderBy(desc(submissions.createdAt), desc(submissions.id));
      return jsonOk({ submissions: rows });
    }

    const { rawToken, isNew } = await getOrCreateVoterCookieToken();
    const voterHash = isNew ? null : computeVoterHash(rawToken);
    const approved = await getPublicApprovedSubmissions(voterHash);
    return jsonOk({ submissions: approved });
  } catch (error) {
    console.error('GET /api/submissions error:', error);
    return jsonError('Failed to load submissions.', 500);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = publicSubmissionSchema.parse(body);

    const db = await getDb();
    const [created] = await db
      .insert(submissions)
      .values({
        submissionType: parsed.submissionType,
        title: parsed.title,
        description: parsed.description,
        category: parsed.category,
        isAnonymous: parsed.isAnonymous,
        nickname: parsed.isAnonymous ? null : parsed.nickname,
        moderationStatus: 'pending',
        trackerStage: 'suggested',
        responsibleLabel: 'Pending Staff Review',
        votingEnabled: false,
        isSimulated: false,
      })
      .returning({
        id: submissions.id,
        submissionType: submissions.submissionType,
        title: submissions.title,
        moderationStatus: submissions.moderationStatus,
        createdAt: submissions.createdAt,
      });

    return NextResponse.json(
      {
        submission: created,
        message:
          'Thank you! Your submission was saved safely and sent to the Staff Moderation Queue for review before appearing publicly.',
      },
      { status: 201 },
    );
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    console.error('POST /api/submissions error:', error);
    return jsonError('Could not save your submission. Please try again.', 500);
  }
}
