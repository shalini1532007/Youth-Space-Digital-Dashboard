import { jsonOk } from '@/lib/api-helpers';
import { getCharterData } from '@/lib/data';

export async function GET() {
  const data = await getCharterData();
  return jsonOk(data);
}
