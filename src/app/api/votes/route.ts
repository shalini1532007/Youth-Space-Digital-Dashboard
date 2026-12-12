import { and, count, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getDb } from '@/db';
import { spaceProposals, submissions, votes } from '@/db/schema';
import {
  computeVoterHash,
  getOrCreateVoterCookieToken,
  shouldUseSecureCookies,
  VOTER_COOKIE_NAME,
} from '@/lib/auth';
import { handleZodError, jsonError } from '@/lib/api-helpers';
import { voteSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = voteSchema.parse(body);

    const db = await getDb();

    if (parsed.targetType === 'submission') {
      const targetRows = await db
        .select()
        .from(submissions)
        .where(eq(submissions.id, parsed.targetId))
        .limit(1);
      const target = targetRows[0];
      if (!target || target.moderationStatus !== 'approved') {
        return jsonError(
          'Only approved items are open for voting.',
          403,
        );
      }
      if (!target.votingEnabled) {
        return jsonError('Voting is not enabled for this item.', 400);
      }
    } else {
      const targetRows = await db
        .select()
        .from(spaceProposals)
        .where(eq(spaceProposals.id, parsed.targetId))
        .limit(1);
      const target = targetRows[0];
      if (!target || !target.isPublished || target.status === 'rejected') {
        return jsonError(
          'Only approved and published space proposals can receive votes.',
          403,
        );
      }
    }

    const { rawToken, isNew } = await getOrCreateVoterCookieToken();
    const voterHash = computeVoterHash(rawToken);

    const existingVote = await db
      .select({ id: votes.id })
      .from(votes)
      .where(
        and(
          eq(votes.targetType, parsed.targetType),
          eq(votes.targetId, parsed.targetId),
          eq(votes.voterHash, voterHash),
        ),
      )
      .limit(1);

    if (existingVote.length > 0) {
      return jsonError(
        'Your anonymous vote for this proposal has already been recorded.',
        409,
      );
    }

    try {
      await db.insert(votes).values({
        targetType: parsed.targetType,
        targetId: parsed.targetId,
        voterHash,
      });
    } catch {
      return jsonError(
        'Your anonymous vote for this proposal has already been recorded.',
        409,
      );
    }

    const totalRows = await db
      .select({ total: count() })
      .from(votes)
      .where(
        and(
          eq(votes.targetType, parsed.targetType),
          eq(votes.targetId, parsed.targetId),
        ),
      );

    const response = NextResponse.json(
      {
        success: true,
        voteCount: Number(totalRows[0]?.total ?? 1),
        message: 'Vote recorded anonymously. Thank you for participating!',
      },
      { status: 201 },
    );

    if (isNew) {
      response.cookies.set(VOTER_COOKIE_NAME, rawToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: shouldUseSecureCookies(),
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    return response;
  } catch (error) {
    const zodResp = handleZodError(error);
    if (zodResp) return zodResp;
    console.error('Vote error:', error);
    return jsonError('Could not record vote.', 500);
  }
}
