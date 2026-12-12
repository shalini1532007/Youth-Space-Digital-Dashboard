import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { getCurrentUser, hasRole, type SessionUser, type UserRole } from './auth';

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(
  message: string,
  status = 400,
  fieldErrors?: Record<string, string[]>,
) {
  return NextResponse.json(
    { error: message, ...(fieldErrors ? { fieldErrors } : {}) },
    { status },
  );
}

export function handleZodError(error: unknown) {
  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of error.issues) {
      const key = issue.path.join('.') || '_form';
      if (!fieldErrors[key]) fieldErrors[key] = [];
      fieldErrors[key].push(issue.message);
    }
    const firstMsg = error.issues[0]?.message || 'Please check the entered fields.';
    return jsonError(firstMsg, 400, fieldErrors);
  }
  return null;
}

export async function requireAuth(allowedRoles?: UserRole[]): Promise<
  | { ok: true; user: SessionUser }
  | { ok: false; response: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      response: jsonError('Authentication required. Please sign in.', 401),
    };
  }
  if (allowedRoles && !hasRole(user, allowedRoles)) {
    return {
      ok: false,
      response: jsonError(
        'You do not have permission to perform this action.',
        403,
      ),
    };
  }
  return { ok: true, user };
}

export function parsePositiveIntId(raw: string): number | null {
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) return null;
  return parsed;
}
