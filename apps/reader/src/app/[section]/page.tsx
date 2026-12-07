import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getSection, getSections, listArticles } from '@dina/content';
import { BilingualText } from '@/components/BilingualText';
import { LanguageFilter } from '@/components/LanguageFilter';
import { SectionHeading } from '@/components/SectionHeading';
import { SiteText } from '@/components/SiteText';
import { StoryCard } from '@/components/StoryCard';

type Params = { section: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getSections()).map((s) => ({ section: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const section = await getSection((await params).section);
  return section ? { title: section.name.en, alternates: { canonical: `/${section.slug}` } } : {};
}

export default async function SectionPage({ params }: { params: Promise<Params> }) {
  const section = await getSection((await params).section);
  if (!section) notFound();

  const stories = await listArticles({ section: section.slug });
  const latest = await listArticles({ exclude: stories.map((a) => a.id), limit: 6 });

  const list = (
    <ul className="divide-y divide-rule">
      {stories.map((article) => (
        <li key={article.id} data-lang={article.language} className="py-6 first:pt-0">
          <StoryCard article={article} variant="row" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="py-8">
      <h1 className="hl hl-xxl mb-6 border-b border-rule pb-4">
        <BilingualText value={section.name} display={section.display} secondaryClassName="text-muted font-normal" />
      </h1>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* useSearchParams needs a Suspense boundary to keep the page static. */}
          <Suspense fallback={list}>
            <LanguageFilter allLabel={<SiteText k="filter.all" />}>{list}</LanguageFilter>
          </Suspense>
          {stories.length === 0 && <p className="meta">No stories yet.</p>}
        </div>

        <aside className="lg:col-span-4 lg:border-l lg:border-rule lg:pl-6">
          <SectionHeading>
            <SiteText k="label.latest" />
          </SectionHeading>
          <ul className="divide-y divide-rule">
            {latest.map((article) => (
              <li key={article.id} className="py-3 first:pt-0">
                <StoryCard article={article} variant="compact" />
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
