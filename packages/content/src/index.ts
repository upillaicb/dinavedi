// Content access for the reader app.
//
// Content comes from the editorial app (Payload CMS) at CMS_URL. Set
// CONTENT_SOURCE=sample to use the sample files instead. In development, if
// the editorial app isn't running, the sample files are used with a warning;
// production never falls back, so sample stories can't be published by accident.
import { createCmsSource } from './cms-source';
import { sampleSource } from './sample-source';
import type { SiteTextKey } from './site-text';
import type { ContentSource, ListOptions } from './source';
import type { Article } from './types';

export * from './types';
export { siteText, siteTextFieldName, type SiteTextKey } from './site-text';
export { toLexical } from './lexical';
export { TAGS } from './cms-source';
export type { ListOptions } from './source';

const isProduction = process.env.NODE_ENV === 'production';

function isConnectionError(error: unknown) {
  // Node's fetch reports a refused connection as "TypeError: fetch failed".
  return error instanceof TypeError;
}

let warned = false;

/** Wraps the CMS source so development falls back to sample content when it's down. */
function withDevFallback(primary: ContentSource): ContentSource {
  if (isProduction) return primary;
  return Object.fromEntries(
    Object.entries(primary).map(([name, fn]) => [
      name,
      async (...args: unknown[]) => {
        try {
          return await (fn as (...a: unknown[]) => Promise<unknown>)(...args);
        } catch (error) {
          if (!isConnectionError(error)) throw error;
          if (!warned) {
            console.warn(`[content] Editorial app not reachable at ${process.env.CMS_URL ?? 'http://localhost:3001'}; showing sample content.`);
            warned = true;
          }
          return (sampleSource[name as keyof ContentSource] as (...a: unknown[]) => Promise<unknown>)(...args);
        }
      },
    ]),
  ) as unknown as ContentSource;
}

function pickSource(): ContentSource {
  if (process.env.CONTENT_SOURCE === 'sample') return sampleSource;
  const url = process.env.CMS_URL ?? (isProduction ? undefined : 'http://localhost:3001');
  if (!url) throw new Error('CMS_URL must be set in production (or CONTENT_SOURCE=sample for design work).');
  return withDevFallback(createCmsSource(url));
}

// Chosen on first use, so importing types or defaults (as the editorial app
// does) never requires CMS settings.
let chosen: ContentSource | undefined;
const source = () => (chosen ??= pickSource());

export async function getSiteText(key: SiteTextKey) {
  return (await source().siteText())[key];
}

export const getSections = () => source().sections();

export async function getSection(slug: string) {
  return (await source().sections()).find((s) => s.slug === slug) ?? null;
}

export async function getAuthor(slug: string) {
  return (await source().authors()).find((a) => a.slug === slug) ?? null;
}

export const getArticle = (id: number) => source().article(id);
export const getArticles = (ids: number[]) => source().articles(ids);
export const listArticles = (opts: ListOptions = {}) => source().list(opts);
export const getHomeFront = () => source().homeFront();

export async function getCurrentAlert(now = new Date()) {
  const alerts = await source().liveAlerts();
  return (
    alerts.find((a) => Date.parse(a.issuedAt) <= now.getTime() && (!a.expiresAt || Date.parse(a.expiresAt) > now.getTime())) ??
    null
  );
}

/** Date parts of an ISO timestamp in IST, used in article URLs. */
function istDateParts(iso: string) {
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(iso)).split('-');
  return { year: year!, month: month!, day: day! };
}

export function articlePath(article: Pick<Article, 'id' | 'slug' | 'section' | 'publishedAt'>) {
  const { year, month, day } = istDateParts(article.publishedAt);
  return `/${article.section}/${year}/${month}/${day}/${article.slug}-${article.id}`;
}

/** Article ID from the last URL segment, e.g. `orange-alert-idukki-wayanad-101`. */
export function idFromSlug(slugWithId: string) {
  const match = /-(\d+)$/.exec(slugWithId);
  return match ? Number(match[1]) : null;
}
