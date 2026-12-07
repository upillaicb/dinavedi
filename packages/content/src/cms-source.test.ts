import { afterEach, describe, expect, it, vi } from 'vitest';
import { createCmsSource, type CmsArticle } from './cms-source';
import { toLexical } from './lexical';

const BASE = 'http://cms.test';

const kerala = { id: 3, slug: 'kerala', nameEn: 'Kerala', nameMl: 'കേരളം', display: 'both', order: 0 };
const author = { id: 7, slug: 'sreejith-k', name: 'ശ്രീജിത്ത് കെ.', language: 'ml', role: 'സ്റ്റാഫ് ലേഖകൻ' };

const article: CmsArticle = {
  id: 12,
  language: 'ml',
  slug: 'orange-alert',
  kicker: null,
  headline: 'ഓറഞ്ച് അലർട്ട്',
  altHeadline: 'Orange alert',
  dek: 'ജാഗ്രതാ നിർദേശം',
  body: toLexical([{ type: 'paragraph', text: 'മഴ' }]),
  section: kerala as CmsArticle['section'],
  author: author as CmsArticle['author'],
  image: {
    id: 1,
    url: '/api/media/file/rain.jpg',
    alt: 'Hills',
    caption: null,
    credit: 'Photo: The Dina Times',
    width: 1600,
    height: 1000,
    focalX: 50,
    focalY: 40,
    sizes: {
      card: { url: '/api/media/file/rain-800.jpg', width: 800 },
      thumbnail: { url: '/api/media/file/rain-400.jpg', width: 400 },
      feature: { url: null, width: null },
    },
  },
  translationOf: { id: 13 },
  tags: null,
  publishedAt: '2026-12-06T01:40:00.000Z',
  createdAt: '2026-12-06T01:00:00.000Z',
  updatedAt: '2026-12-06T05:15:00.000Z',
};

function mockCms(routes: Record<string, unknown>) {
  const calls: URL[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: URL) => {
      calls.push(input);
      const body = routes[input.pathname];
      return body === undefined ? new Response('not found', { status: 404 }) : Response.json(body);
    }),
  );
  return calls;
}

afterEach(() => vi.unstubAllGlobals());

describe('createCmsSource', () => {
  it('maps an article, with absolute image URLs and a responsive srcset', async () => {
    mockCms({ '/api/articles': { docs: [article] } });
    const result = await createCmsSource(BASE).article(12);

    expect(result).toMatchObject({
      id: 12,
      language: 'ml',
      section: 'kerala',
      author: 'sreejith-k',
      kicker: undefined,
      altHeadline: 'Orange alert',
      translationOf: 13,
      tags: [],
      publishedAt: '2026-12-06T01:40:00.000Z',
    });
    expect(result?.image).toMatchObject({
      url: 'http://cms.test/api/media/file/rain.jpg',
      srcSet:
        'http://cms.test/api/media/file/rain-400.jpg 400w, http://cms.test/api/media/file/rain-800.jpg 800w, http://cms.test/api/media/file/rain.jpg 1600w',
      focalY: 40,
    });
  });

  it('filters lists by section ID, language and exclusions', async () => {
    const calls = mockCms({ '/api/sections': { docs: [kerala] }, '/api/articles': { docs: [article] } });
    await createCmsSource(BASE).list({ section: 'kerala', language: 'ml', exclude: [1, 2], limit: 5 });

    const query = calls.find((c) => c.pathname === '/api/articles')!.searchParams;
    expect(query.get('where[section][equals]')).toBe('3');
    expect(query.get('where[language][equals]')).toBe('ml');
    expect(query.get('where[id][not_in][0]')).toBe('1');
    expect(query.get('where[id][not_in][1]')).toBe('2');
    expect(query.get('limit')).toBe('5');
    expect(query.get('sort')).toBe('-publishedAt');
  });

  it('returns no articles for an unknown section without querying articles', async () => {
    const calls = mockCms({ '/api/sections': { docs: [kerala] } });
    expect(await createCmsSource(BASE).list({ section: 'nowhere' })).toEqual([]);
    expect(calls.some((c) => c.pathname === '/api/articles')).toBe(false);
  });

  it('keeps the requested order when fetching several articles', async () => {
    mockCms({ '/api/articles': { docs: [article, { ...article, id: 5 }] } });
    const result = await createCmsSource(BASE).articles([5, 12, 99]);
    expect(result.map((a) => a.id)).toEqual([5, 12]);
  });

  it('maps the home page, resolving section IDs to slugs and skipping empty slots', async () => {
    mockCms({
      '/api/sections': { docs: [kerala] },
      '/api/globals/home-front': {
        lead: { article: 12, headlineDisplay: 'both' },
        topStories: [{ article: 5, headlineDisplay: null }, { article: null }],
        opinion: [],
        blocks: [
          { section: 3, slots: [{ article: 12 }] },
          { section: 999, slots: [] },
        ],
      },
    });
    expect(await createCmsSource(BASE).homeFront()).toEqual({
      lead: { articleId: 12, headlineDisplay: 'both' },
      topStories: [{ articleId: 5, headlineDisplay: undefined }],
      opinion: [],
      blocks: [{ section: 'kerala', slots: [{ articleId: 12, headlineDisplay: undefined }] }],
    });
  });

  it('fills site text the editors left empty from the defaults', async () => {
    mockCms({ '/api/globals/site-text': { label_topStories: { en: 'Top Stories', ml: 'പ്രധാന വാർത്തകൾ', display: 'both' } } });
    const text = await createCmsSource(BASE).siteText();
    expect(text['label.topStories'].display).toBe('both');
    expect(text['site.name'].en).toBe('The Dina Times');
  });

  it('asks only for live alerts and maps them', async () => {
    const calls = mockCms({
      '/api/alerts': {
        docs: [{ id: 4, headlineEn: 'Rain alert', headlineMl: null, display: 'en', article: 12, issuedAt: null, createdAt: '2026-12-06T02:00:00.000Z' }],
      },
    });
    const [alert] = await createCmsSource(BASE).liveAlerts();
    expect(calls[0]!.searchParams.get('where[status][equals]')).toBe('live');
    expect(alert).toEqual({
      id: '4',
      headline: { en: 'Rain alert', ml: undefined },
      display: 'en',
      articleId: 12,
      issuedAt: '2026-12-06T02:00:00.000Z',
      expiresAt: undefined,
    });
  });

  it('throws on API errors', async () => {
    mockCms({});
    await expect(createCmsSource(BASE).sections()).rejects.toThrow('Editorial app returned 404');
  });
});
