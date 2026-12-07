import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  articlePath,
  getArticle,
  getAuthor,
  getSection,
  idFromSlug,
  listArticles,
  type Article,
} from '@dina/content';
import { BilingualText } from '@/components/BilingualText';
import { Headline } from '@/components/Headline';
import { Photo } from '@/components/Photo';
import { RichText } from '@/components/RichText';
import { SectionHeading } from '@/components/SectionHeading';
import { SiteText } from '@/components/SiteText';
import { StoryCard } from '@/components/StoryCard';
import { formatTimestamp } from '@/lib/format';

type Params = { section: string; year: string; month: string; day: string; slug: string };

const READ_IN: Record<Article['language'], string> = {
  en: 'Read this story in English',
  ml: 'ഈ വാർത്ത മലയാളത്തിൽ വായിക്കാം',
};

export async function generateStaticParams(): Promise<Params[]> {
  const articles = await listArticles();
  return articles.map((a) => {
    const [, section, year, month, day, slug] = articlePath(a).split('/');
    return { section: section!, year: year!, month: month!, day: day!, slug: slug! };
  });
}

async function load(params: Promise<Params>) {
  const p = await params;
  const id = idFromSlug(p.slug);
  const article = id ? await getArticle(id) : null;
  if (!article) notFound();

  // Old or mistyped URLs (wrong date, section or slug) go to the canonical one.
  const canonical = articlePath(article);
  if (`/${p.section}/${p.year}/${p.month}/${p.day}/${p.slug}` !== canonical) permanentRedirect(canonical);

  const translation = article.translationOf ? await getArticle(article.translationOf) : null;
  return { article, canonical, translation };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { article, canonical, translation } = await load(params);
  return {
    title: article.headline,
    description: article.dek,
    alternates: {
      canonical,
      languages: translation
        ? { [article.language]: canonical, [translation.language]: articlePath(translation) }
        : undefined,
    },
    openGraph: {
      type: 'article',
      title: article.headline,
      description: article.dek,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      locale: article.language === 'ml' ? 'ml_IN' : 'en_IN',
    },
  };
}

// Only show "Updated" for real edits, not saves right after publishing.
const UPDATE_THRESHOLD_MS = 10 * 60 * 1000;

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const { article, translation } = await load(params);
  const updated =
    article.updatedAt && Date.parse(article.updatedAt) - Date.parse(article.publishedAt) > UPDATE_THRESHOLD_MS
      ? article.updatedAt
      : undefined;
  const [author, section] = await Promise.all([getAuthor(article.author), getSection(article.section)]);
  const more = await listArticles({ section: article.section, exclude: [article.id, article.translationOf ?? 0], limit: 3 });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.headline,
    description: article.dek,
    inLanguage: article.language,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    author: author ? [{ '@type': 'Person', name: author.name }] : undefined,
    articleSection: section?.name.en,
  };

  return (
    <article lang={article.language} className="py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="mx-auto max-w-[760px]">
        <p className="kicker mb-3">
          {section && (
            <Link href={`/${section.slug}`} className="hover:underline">
              <BilingualText value={section.name} display={section.display} />
            </Link>
          )}
          {article.kicker && <span className="text-muted"> · {article.kicker}</span>}
        </p>
        <Headline article={article} display="both" size="xxl" as="h1" />
        <p className="dek mt-4 text-xl">{article.dek}</p>

        <div className="meta mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 border-y border-rule py-3">
          {author && (
            <p>
              {article.language === 'en' && 'By '}
              <span className="font-semibold text-ink">{author.name}</span>
              {author.role && <span> · {author.role}</span>}
            </p>
          )}
          <p>
            <time dateTime={article.publishedAt}>{formatTimestamp(article.publishedAt, article.language)}</time>
            {updated && (
              <>
                {' · '}
                <SiteText k="label.updated" />{' '}
                <time dateTime={updated}>{formatTimestamp(updated, article.language)}</time>
              </>
            )}
          </p>
        </div>

        {translation && (
          <p className="mt-4">
            <Link
              href={articlePath(translation)}
              lang={translation.language}
              className="inline-block border border-ink px-3 py-1.5 font-sans text-sm font-semibold hover:bg-ink hover:text-paper"
            >
              {READ_IN[translation.language]} →
            </Link>
          </p>
        )}
      </header>

      {article.image && (
        <Photo image={article.image} ratio="16 / 9" sizes="(min-width: 960px) 960px, 100vw" showCaption priority className="mx-auto mt-8 max-w-[960px]" />
      )}

      <RichText value={article.body} className="article-body mx-auto mt-8 max-w-[680px]" />

      {more.length > 0 && section && (
        <aside lang="en" className="mx-auto mt-14 max-w-[960px]">
          <SectionHeading href={`/${section.slug}`}>
            <SiteText k="label.more" /> <BilingualText value={section.name} display={section.display} />
          </SectionHeading>
          <ul className="grid gap-6 md:grid-cols-3">
            {more.map((a) => (
              <li key={a.id}>
                <StoryCard article={a} />
              </li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  );
}
