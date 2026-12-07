import { getArticle, getArticles, getHomeFront, getSection, listArticles, type FrontSlot } from '@dina/content';
import { BilingualText } from '@/components/BilingualText';
import { SectionHeading } from '@/components/SectionHeading';
import { SiteText } from '@/components/SiteText';
import { StoryCard } from '@/components/StoryCard';

async function slotArticles(slots: FrontSlot[]) {
  const articles = await getArticles(slots.map((s) => s.articleId));
  return articles.map((article) => ({ article, display: slots.find((s) => s.articleId === article.id)?.headlineDisplay }));
}

export default async function HomePage() {
  const front = await getHomeFront();
  const lead = await getArticle(front.lead.articleId);
  const topStories = await slotArticles(front.topStories);
  const opinion = await slotArticles(front.opinion);
  const blocks = await Promise.all(
    front.blocks.map(async (b) => ({ section: await getSection(b.section), stories: await slotArticles(b.slots) })),
  );

  const onFront = [front.lead, ...front.topStories, ...front.opinion, ...front.blocks.flatMap((b) => b.slots)].map(
    (s) => s.articleId,
  );
  const latest = await listArticles({ exclude: onFront, limit: 5 });

  return (
    <>
      <section className="grid border-b border-rule py-6 lg:grid-cols-12">
        <div className="lg:col-span-6 lg:order-2 lg:px-6">
          {lead && <StoryCard article={lead} variant="lead" headlineDisplay={front.lead.headlineDisplay} />}
        </div>

        <div className="mt-8 border-t border-rule pt-6 lg:order-1 lg:col-span-3 lg:mt-0 lg:border-t-0 lg:border-r lg:pt-0 lg:pr-6">
          <SectionHeading>
            <SiteText k="label.topStories" />
          </SectionHeading>
          <ul className="divide-y divide-rule">
            {topStories.map(({ article, display }, i) => (
              <li key={article.id} className="py-4 first:pt-0">
                <StoryCard article={article} headlineDisplay={display} showImage={i === 0} />
              </li>
            ))}
          </ul>
        </div>

        <aside className="mt-8 border-t border-rule pt-6 lg:order-3 lg:col-span-3 lg:mt-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <SectionHeading href="/opinion">
            <SiteText k="label.opinion" />
          </SectionHeading>
          <ul className="divide-y divide-rule">
            {opinion.map(({ article, display }) => (
              <li key={article.id} className="py-4 first:pt-0">
                <StoryCard article={article} headlineDisplay={display} showImage={false} />
              </li>
            ))}
          </ul>

          <div className="mt-6">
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
          </div>
        </aside>
      </section>

      <div className="grid gap-x-6 gap-y-10 py-8 md:grid-cols-2 lg:grid-cols-4">
        {blocks.map(
          ({ section, stories }) =>
            section && (
              <section key={section.slug}>
                <SectionHeading href={`/${section.slug}`}>
                  <BilingualText value={section.name} display={section.display} />
                </SectionHeading>
                <ul className="divide-y divide-rule">
                  {stories.map(({ article, display }, i) => (
                    <li key={article.id} className="py-4 first:pt-0">
                      <StoryCard
                        article={article}
                        headlineDisplay={display}
                        variant={i === 0 ? 'standard' : 'compact'}
                        showImage={i === 0}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ),
        )}
      </div>
    </>
  );
}
