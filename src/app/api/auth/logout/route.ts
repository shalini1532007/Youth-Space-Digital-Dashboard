import { revokeCurrentSession } from '@/lib/auth';
import { jsonOk } from '@/lib/api-helpers';

export async function POST() {
  await revokeCurrentSession();
  return jsonOk({ success: true });
}
