import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { TAGS } from '@dina/content';

// The editorial app calls this after publishing, so pages update within
// seconds instead of waiting for the 60-second refresh.

const secret =
  process.env.REVALIDATE_SECRET ?? (process.env.NODE_ENV === 'production' ? undefined : 'local-revalidate-secret');

const KNOWN_TAGS = new Set<string>(Object.values(TAGS));

function authorized(header: string | null) {
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!authorized(request.headers.get('x-revalidate-secret'))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { tags?: unknown } | null;
  const tags = Array.isArray(body?.tags) ? body.tags.filter((t): t is string => typeof t === 'string' && KNOWN_TAGS.has(t)) : [];
  if (tags.length === 0) return Response.json({ error: `Expected "tags", one or more of: ${[...KNOWN_TAGS].join(', ')}` }, { status: 400 });

  // expire: 0 drops the cached data now; the next visitor gets fresh pages.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: tags });
}
