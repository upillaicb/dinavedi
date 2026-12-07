// Loads the sample content from @dina/content into the database.
// Run with `pnpm --filter @dina/cms seed`. Safe to run again: it only adds
// what's missing (including photos for sample stories) and never overwrites
// anything that has been edited.
import config from '@payload-config';
import { getPayload } from 'payload';
import sharp from 'sharp';
import { siteText, siteTextFieldName, toLexical, type Image, type SiteTextKey } from '@dina/content';
import { alerts, articles, authors, homeFront, sections } from '@dina/content/sample';

const payload = await getPayload({ config });
// The reader refreshes once at the end instead of after every document.
const context = { skipRevalidate: true };
const created: Record<string, number> = {};
const count = (what: string) => (created[what] = (created[what] ?? 0) + 1);

const TONES: Record<NonNullable<Image['tone']>, [string, string]> = {
  river: ['#3f5f6b', '#a9c6c3'],
  forest: ['#2c4436', '#8fa680'],
  dusk: ['#3f3350', '#d4925f'],
  stone: ['#4f5357', '#bdb7ac'],
  clay: ['#6e4330', '#d9b68d'],
};

/** A placeholder "photo" (gradient and hills) matching the reader's placeholder art. */
async function placeholderPhoto(tone: NonNullable<Image['tone']>) {
  const [from, to] = TONES[tone];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 300 200" preserveAspectRatio="none">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
    <rect width="300" height="200" fill="url(#g)"/>
    <path d="M0 150 Q 60 100 120 135 T 240 120 T 300 130 V200 H0Z" fill="#000" opacity="0.25"/>
    <path d="M0 170 Q 80 140 160 165 T 300 160 V200 H0Z" fill="#000" opacity="0.25"/>
  </svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toBuffer();
}

async function findOne(collection: 'sections' | 'authors', slug: string) {
  const { docs } = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, depth: 0 });
  return docs[0];
}

const sectionIds = new Map<string, number>();
for (const [order, s] of sections.entries()) {
  let doc = await findOne('sections', s.slug);
  if (!doc) {
    doc = await payload.create({
      collection: 'sections',
      data: { slug: s.slug, nameEn: s.name.en, nameMl: s.name.ml, display: s.display, order },
      context,
    });
    count('sections');
  }
  sectionIds.set(s.slug, doc.id);
}

const authorIds = new Map<string, number>();
for (const a of authors) {
  let doc = await findOne('authors', a.slug);
  if (!doc) {
    doc = await payload.create({ collection: 'authors', data: { slug: a.slug, name: a.name, role: a.role, language: a.language }, context });
    count('authors');
  }
  authorIds.set(a.slug, doc.id);
}

// Sample IDs (101, 102…) → database IDs.
const articleIds = new Map<number, number>();
for (const a of articles) {
  const { docs } = await payload.find({
    collection: 'articles',
    where: { and: [{ slug: { equals: a.slug } }, { language: { equals: a.language } }] },
    limit: 1,
    depth: 0,
  });
  let doc = docs[0];

  let imageId: number | undefined;
  if (a.image?.tone && !doc?.image) {
    const data = await placeholderPhoto(a.image.tone);
    const media = await payload.create({
      collection: 'media',
      data: { alt: a.image.alt, caption: a.image.caption, credit: a.image.credit },
      file: { data, mimetype: 'image/jpeg', name: `${a.slug}-${a.language}.jpg`, size: data.length },
      context,
    });
    imageId = media.id;
    count('photos');
  }

  if (!doc) {
    doc = await payload.create({
      collection: 'articles',
      data: {
        _status: 'published',
        workflow: 'approved',
        language: a.language,
        kicker: a.kicker,
        headline: a.headline,
        altHeadline: a.altHeadline,
        dek: a.dek,
        body: toLexical(a.body),
        slug: a.slug,
        tags: a.tags,
        image: imageId,
        section: sectionIds.get(a.section)!,
        author: authorIds.get(a.author)!,
        publishedAt: a.publishedAt,
      },
      context,
    });
    count('articles');
  } else if (imageId) {
    // Story already exists (e.g. from an earlier seed without photos): add the photo only.
    await payload.update({ collection: 'articles', id: doc.id, data: { image: imageId }, context });
  }
  articleIds.set(a.id, doc.id);
}

// Link translations once every article has an ID.
for (const a of articles.filter((a) => a.translationOf)) {
  const id = articleIds.get(a.id)!;
  const doc = await payload.findByID({ collection: 'articles', id, depth: 0 });
  if (!doc.translationOf) {
    await payload.update({ collection: 'articles', id, data: { translationOf: articleIds.get(a.translationOf!)! }, context });
  }
}

const front = await payload.findGlobal({ slug: 'home-front', depth: 0 });
if (!front.lead?.article) {
  const slot = (s: { articleId: number; headlineDisplay?: string }) => ({
    article: articleIds.get(s.articleId)!,
    headlineDisplay: (s.headlineDisplay ?? 'primary') as 'primary' | 'alt' | 'both',
  });
  await payload.updateGlobal({
    slug: 'home-front',
    data: {
      _status: 'published',
      lead: slot(homeFront.lead),
      topStories: homeFront.topStories.map(slot),
      opinion: homeFront.opinion.map(slot),
      blocks: homeFront.blocks.map((b) => ({ section: sectionIds.get(b.section)!, slots: b.slots.map(slot) })),
    },
    context,
  });
  count('home page');
}

const text = await payload.findGlobal({ slug: 'site-text', depth: 0 });
if (!text.updatedAt) {
  await payload.updateGlobal({
    slug: 'site-text',
    data: Object.fromEntries((Object.keys(siteText) as SiteTextKey[]).map((k) => [siteTextFieldName(k), siteText[k]])),
    context,
  });
  count('site text');
}

if ((await payload.count({ collection: 'alerts' })).totalDocs === 0) {
  for (const alert of alerts) {
    await payload.create({
      collection: 'alerts',
      data: {
        headlineEn: alert.headline.en,
        headlineMl: alert.headline.ml,
        display: alert.display,
        article: alert.articleId ? articleIds.get(alert.articleId) : undefined,
        status: 'live',
      },
      context,
    });
    count('alerts');
  }
}

const summary = Object.entries(created).map(([what, n]) => `${n} ${what}`);
payload.logger.info(summary.length ? `Added: ${summary.join(', ')}.` : 'Nothing to add; all sample content is already there.');
process.exit(0);
