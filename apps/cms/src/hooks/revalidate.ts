import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook, PayloadRequest } from 'payload';

// Tells the reader site to refresh cached pages after content changes.
// Tag names must match TAGS in @dina/content.

const isProduction = process.env.NODE_ENV === 'production';
const readerUrl = process.env.READER_URL ?? 'http://localhost:3000';
const secret = process.env.REVALIDATE_SECRET ?? (isProduction ? undefined : 'local-revalidate-secret');

async function revalidate(tags: string[], req: PayloadRequest) {
  if (!secret) {
    req.payload.logger.warn('REVALIDATE_SECRET is not set; the reader site will refresh within 60 seconds instead.');
    return;
  }
  try {
    const res = await fetch(new URL('/api/revalidate', readerUrl), {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-revalidate-secret': secret },
      body: JSON.stringify({ tags }),
    });
    if (!res.ok) req.payload.logger.warn(`Reader revalidation returned ${res.status} for ${tags.join(', ')}`);
  } catch {
    // Reader not running (common in local development). Pages still refresh within 60 seconds.
    req.payload.logger.info(`Reader site not reachable at ${readerUrl}; skipped refresh of ${tags.join(', ')}.`);
  }
}

/**
 * For collections with drafts, only publishing or unpublishing affects the
 * site. Draft saves (including autosave every few seconds) are skipped.
 */
export const revalidateAfterChange =
  (...tags: string[]): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, req, collection }) => {
    if (req.context.skipRevalidate) return doc;
    if (!collection.versions?.drafts || doc._status === 'published') {
      await revalidate(tags, req);
    } else if (previousDoc?._status === 'published') {
      // A draft save on a published story leaves the published version live;
      // unpublishing removes it. Only the second needs a refresh.
      const live = await req.payload
        .findByID({ collection: collection.slug as 'articles', id: doc.id, draft: false, depth: 0, req })
        .catch(() => null);
      if (live?._status !== 'published') await revalidate(tags, req);
    }
    return doc;
  };

export const revalidateAfterDelete =
  (...tags: string[]): CollectionAfterDeleteHook =>
  async ({ doc, req }) => {
    if (!req.context.skipRevalidate) await revalidate(tags, req);
    return doc;
  };

export const revalidateGlobal =
  (...tags: string[]): GlobalAfterChangeHook =>
  async ({ doc, req }) => {
    if (doc._status !== 'draft' && !req.context.skipRevalidate) await revalidate(tags, req);
    return doc;
  };
