import { currentAlertState } from '@/lib/alerts';

// Cached at the edge and refreshed every 20 seconds. Publishing or recalling
// an alert will also revalidate this route immediately.
export const dynamic = 'force-static';
export const revalidate = 20;

export async function GET() {
  return Response.json(await currentAlertState());
}
