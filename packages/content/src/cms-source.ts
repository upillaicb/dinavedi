import { siteText as defaultSiteText, siteTextFieldName, type SiteTextKey } from './site-text';
import type { ContentSource, ListOptions } from './source';
import type {
  Article,
  Author,
  BreakingAlert,
  Display,
  FrontSlot,
  HeadlineDisplay,
  HomeFront,
  Image,
  Lang,
  RichText,
  Section,
  SiteTextEntry,
} from './types';

// Shapes of the editorial app's REST responses (only the fields we use).
type Ref<T> = number | T | null | undefined;

interface CmsSection {
  id: number;
  slug: string;
  nameEn: string;
  nameMl: string;
  display: Display;
}

interface CmsAuthor {
  id: number;
  slug: string;
  name: string;
  language: Lang;
  role?: string | null;
}

interface CmsMedia {
  id: number;
  url?: string | null;
  alt: string;
  caption?: string | null;
  credit: string;
  width?: number | null;
  height?: number | null;
  focalX?: number | null;
  focalY?: number | null;
  sizes?: Record<string, { url?: string | null; width?: number | null } | undefined>;
}

export interface CmsArticle {
  id: number;
  language: Lang;
  slug?: string | null;
  kicker?: string | null;
  headline: string;
  altHeadline?: string | null;
  dek: string;
  body: RichText;
  section: Ref<CmsSection>;
  author: Ref<CmsAuthor>;
  image?: Ref<CmsMedia>;
  translationOf?: Ref<{ id: number }>;
  tags?: string[] | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CmsSlot {
  article: Ref<{ id: number }>;
  headlineDisplay?: HeadlineDisplay | null;
}

interface CmsHomeFront {
  lead?: CmsSlot | null;
  topStories?: CmsSlot[] | null;
  opinion?: CmsSlot[] | null;
  blocks?: Array<{ section: Ref<{ id: number }>; slots?: CmsSlot[] | null }> | null;
}

interface CmsAlert {
  id: number;
  headlineEn?: string | null;
  headlineMl?: string | null;
  display: Display;
  article?: Ref<{ id: number }>;
  issuedAt?: string | null;
  expiresAt?: string | null;
  createdAt: string;
}

interface CmsList<T> {
  docs: T[];
}

/** Cache tags; the editorial app sends these to /api/revalidate on publish. */
export const TAGS = {
  articles: 'articles',
  sections: 'sections',
  authors: 'authors',
  homeFront: 'home-front',
  siteText: 'site-text',
  alerts: 'alerts',
} as const;

// Fallback refresh if a revalidation call is ever missed (e.g. unpublishing).
const REVALIDATE_SECONDS = 60;

const idOf = (ref: Ref<{ id: number }>) => (ref == null ? undefined : typeof ref === 'number' ? ref : ref.id);

/** Payload-style bracket query string: where[section][in][0]=3 */
function appendParams(params: URLSearchParams, value: unknown, prefix: string) {
  if (value === undefined) return;
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) appendParams(params, v, prefix ? `${prefix}[${k}]` : k);
  } else {
    params.append(prefix, String(value));
  }
}

export function createCmsSource(baseUrl: string): ContentSource {
  const absolute = (url: string) => (url.startsWith('/') ? new URL(url, baseUrl).toString() : url);

  async function get<T>(path: string, query: Record<string, unknown>, tags: string[]): Promise<T> {
    const url = new URL(`/api/${path}`, baseUrl);
    appendParams(url.searchParams, query, '');
    // `next` is the Next.js fetch extension for cache tags.
    const res = await fetch(url, { next: { tags, revalidate: REVALIDATE_SECONDS } } as RequestInit).catch((cause: unknown) => {
      // Stays a TypeError so the development fallback still recognises it.
      throw new TypeError(`Can't reach the editorial app at ${baseUrl}. Is it running? (Set CONTENT_SOURCE=sample to build without it.)`, { cause });
    });
    if (!res.ok) throw new Error(`Editorial app returned ${res.status} for ${url.pathname}${url.search}`);
    return (await res.json()) as T;
  }

  const rawSections = () =>
    get<CmsList<CmsSection>>('sections', { sort: 'order', pagination: false, depth: 0 }, [TAGS.sections]).then((r) => r.docs);

  const toImage = (media: Ref<CmsMedia>): Image | undefined => {
    if (!media || typeof media === 'number' || !media.url) return undefined;
    const sources = Object.values(media.sizes ?? {})
      .filter((s): s is { url: string; width: number } => Boolean(s?.url && s.width))
      .sort((a, b) => a.width - b.width)
      .map((s) => `${absolute(s.url)} ${s.width}w`);
    if (media.width) sources.push(`${absolute(media.url)} ${media.width}w`);
    return {
      url: absolute(media.url),
      srcSet: sources.join(', ') || undefined,
      width: media.width ?? undefined,
      height: media.height ?? undefined,
      focalX: media.focalX ?? undefined,
      focalY: media.focalY ?? undefined,
      alt: media.alt,
      caption: media.caption ?? undefined,
      credit: media.credit,
    };
  };

  const toArticle = (doc: CmsArticle): Article => ({
    id: doc.id,
    language: doc.language,
    slug: doc.slug || 'story',
    section: typeof doc.section === 'object' && doc.section ? doc.section.slug : '',
    kicker: doc.kicker ?? undefined,
    headline: doc.headline,
    altHeadline: doc.altHeadline ?? undefined,
    dek: doc.dek,
    body: doc.body,
    author: typeof doc.author === 'object' && doc.author ? doc.author.slug : '',
    image: toImage(doc.image),
    publishedAt: doc.publishedAt ?? doc.createdAt,
    updatedAt: doc.updatedAt,
    tags: doc.tags ?? [],
    translationOf: idOf(doc.translationOf),
  });

  const queryArticles = async (where: Record<string, unknown>, opts: { limit?: number } = {}) => {
    const res = await get<CmsList<CmsArticle>>(
      'articles',
      {
        where,
        sort: '-publishedAt',
        depth: 1,
        ...(opts.limit ? { limit: opts.limit } : { pagination: false }),
      },
      [TAGS.articles],
    );
    return res.docs.map(toArticle);
  };

  const toSlot = (slot: CmsSlot | null | undefined): FrontSlot | null => {
    const articleId = idOf(slot?.article);
    return articleId ? { articleId, headlineDisplay: slot?.headlineDisplay ?? undefined } : null;
  };
  const toSlots = (slots: CmsSlot[] | null | undefined) =>
    (slots ?? []).map(toSlot).filter((s): s is FrontSlot => s !== null);

  return {
    async siteText() {
      const doc = await get<Record<string, Partial<SiteTextEntry> | undefined>>('globals/site-text', { depth: 0 }, [TAGS.siteText]);
      const keys = Object.keys(defaultSiteText) as SiteTextKey[];
      return Object.fromEntries(
        keys.map((key) => {
          const saved = doc[siteTextFieldName(key)];
          const fallback = defaultSiteText[key];
          return [key, { en: saved?.en || fallback.en, ml: saved?.ml || fallback.ml, display: saved?.display ?? fallback.display }];
        }),
      ) as Record<SiteTextKey, SiteTextEntry>;
    },

    async sections(): Promise<Section[]> {
      return (await rawSections()).map((s) => ({ slug: s.slug, name: { en: s.nameEn, ml: s.nameMl }, display: s.display }));
    },

    async authors(): Promise<Author[]> {
      const res = await get<CmsList<CmsAuthor>>('authors', { pagination: false, depth: 0 }, [TAGS.authors]);
      return res.docs.map((a) => ({ slug: a.slug, name: a.name, language: a.language, role: a.role ?? undefined }));
    },

    async article(id) {
      const [doc] = await queryArticles({ id: { equals: id } }, { limit: 1 });
      return doc ?? null;
    },

    async articles(ids) {
      if (ids.length === 0) return [];
      const docs = await queryArticles({ id: { in: ids } });
      return ids.map((id) => docs.find((d) => d.id === id)).filter((a): a is Article => a !== undefined);
    },

    async list(opts: ListOptions) {
      const where: Record<string, unknown> = {};
      if (opts.section) {
        const section = (await rawSections()).find((s) => s.slug === opts.section);
        if (!section) return [];
        where.section = { equals: section.id };
      }
      if (opts.language) where.language = { equals: opts.language };
      if (opts.exclude?.length) where.id = { not_in: opts.exclude };
      return queryArticles(where, { limit: opts.limit });
    },

    async homeFront(): Promise<HomeFront> {
      const [doc, sections] = await Promise.all([
        get<CmsHomeFront>('globals/home-front', { depth: 0 }, [TAGS.homeFront]),
        rawSections(),
      ]);
      const slug = (ref: Ref<{ id: number }>) => sections.find((s) => s.id === idOf(ref))?.slug;
      return {
        lead: toSlot(doc.lead) ?? { articleId: 0 },
        topStories: toSlots(doc.topStories),
        opinion: toSlots(doc.opinion),
        blocks: (doc.blocks ?? [])
          .map((b) => ({ section: slug(b.section) ?? '', slots: toSlots(b.slots) }))
          .filter((b) => b.section),
      };
    },

    async liveAlerts(): Promise<BreakingAlert[]> {
      const res = await get<CmsList<CmsAlert>>(
        'alerts',
        { where: { status: { equals: 'live' } }, sort: '-issuedAt', limit: 10, depth: 0 },
        [TAGS.alerts],
      );
      return res.docs.map((a) => ({
        id: String(a.id),
        headline: { en: a.headlineEn ?? undefined, ml: a.headlineMl ?? undefined },
        display: a.display,
        articleId: idOf(a.article),
        issuedAt: a.issuedAt ?? a.createdAt,
        expiresAt: a.expiresAt ?? undefined,
      }));
    },
  };
}
