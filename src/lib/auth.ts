import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { getDb, type AppDatabase } from '@/db';
import { sessions, users } from '@/db/schema';

export type UserRole = 'youth_leader' | 'staff_admin';
export type EffectiveRole = 'public' | UserRole;

export interface SessionUser {
  id: number;
  email: string;
  displayName: string;
  role: UserRole;
  status: string;
  isSimulated: boolean;
}

export const SESSION_COOKIE_NAME = 'ysd_session';
export const VOTER_COOKIE_NAME = 'ysd_voter';
const SESSION_TTL_DAYS = 7;

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    'dev-only-youth-space-session-secret-change-in-production'
  );
}

function getVoteSalt(): string {
  return (
    process.env.VOTE_SALT ||
    'dev-only-youth-space-vote-salt-change-in-production'
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, original);
}

export function hashToken(rawToken: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(rawToken)
    .digest('hex');
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export async function createSessionForUser(
  userId: number,
  userAgent?: string | null,
  dbOverride?: AppDatabase,
): Promise<{ rawToken: string; expiresAt: Date }> {
  const db = dbOverride ?? (await getDb());
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );

  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt,
    userAgent: userAgent ? userAgent.slice(0, 200) : null,
  });

  await db
    .update(users)
    .set({ lastLoginAt: new Date(), updatedAt: new Date() })
    .where(eq(users.id, userId));

  return { rawToken, expiresAt };
}

export function shouldUseSecureCookies(): boolean {
  return (
    process.env.COOKIE_SECURE === 'true' ||
    (process.env.NEXT_PUBLIC_APP_URL?.startsWith('https://') ?? false)
  );
}

export async function setSessionCookie(rawToken: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: shouldUseSecureCookies(),
    path: '/',
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUserFromToken(
  rawToken: string | undefined,
  dbOverride?: AppDatabase,
): Promise<SessionUser | null> {
  if (!rawToken) return null;
  const db = dbOverride ?? (await getDb());
  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const rows = await db
    .select({
      sessionId: sessions.id,
      userId: users.id,
      email: users.email,
      displayName: users.displayName,
      role: users.role,
      status: users.status,
      isSimulated: users.isSimulated,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
    .limit(1);

  if (rows.length === 0) return null;
  const row = rows[0];
  if (row.status !== 'active') return null;

  return {
    id: row.userId,
    email: row.email,
    displayName: row.displayName,
    role: row.role as UserRole,
    status: row.status,
    isSimulated: row.isSimulated,
  };
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    return await getSessionUserFromToken(rawToken);
  } catch {
    return null;
  }
}

export async function revokeCurrentSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (rawToken) {
      const db = await getDb();
      await db
        .delete(sessions)
        .where(eq(sessions.tokenHash, hashToken(rawToken)));
    }
    await clearSessionCookie();
  } catch {
    // ignore cleanup errors
  }
}

export async function getRequestUserAgent(): Promise<string | null> {
  try {
    const h = await headers();
    return h.get('user-agent');
  } catch {
    return null;
  }
}

export function computeVoterHash(voterToken: string): string {
  return crypto
    .createHmac('sha256', getVoteSalt())
    .update(voterToken)
    .digest('hex');
}

export async function getOrCreateVoterCookieToken(): Promise<{
  rawToken: string;
  isNew: boolean;
}> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(VOTER_COOKIE_NAME)?.value;
  if (existing && /^[a-f0-9]{32,64}$/i.test(existing)) {
    return { rawToken: existing, isNew: false };
  }
  return { rawToken: generateOpaqueToken(24), isNew: true };
}

export function hasRole(
  user: SessionUser | null,
  allowed: UserRole[],
): boolean {
  if (!user || user.status !== 'active') return false;
  return allowed.includes(user.role);
}

export function isStaff(user: SessionUser | null): boolean {
  return hasRole(user, ['staff_admin']);
}

export function isLeaderOrStaff(user: SessionUser | null): boolean {
  return hasRole(user, ['youth_leader', 'staff_admin']);
}

export function formatRoleLabel(role: string): string {
  if (role === 'staff_admin') return 'Staff Administrator';
  if (role === 'youth_leader') return 'Youth Leader';
  return 'Young Person (Public)';
}

export async function verifyInviteCode(
  code: string,
  dbOverride?: AppDatabase,
) {
  const db = dbOverride ?? (await getDb());
  const now = new Date();
  const rows = await db
    .select()
    .from(users)
    .limit(0);
  void rows;
  const { invitations } = await import('@/db/schema');
  const found = await db
    .select()
    .from(invitations)
    .where(
      and(
        eq(invitations.code, code.trim()),
        isNull(invitations.usedAt),
        gt(invitations.expiresAt, now),
      ),
    )
    .limit(1);
  return found[0] ?? null;
}
