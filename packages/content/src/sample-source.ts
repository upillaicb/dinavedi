import { toLexical } from './lexical';
import { alerts, articles as sampleArticles, authors, homeFront, sections } from './sample';
import { siteText } from './site-text';
import type { ContentSource } from './source';
import type { Article } from './types';

const articles: Article[] = sampleArticles.map((a) => ({ ...a, body: toLexical(a.body) }));

/** Content from the sample files, for design work without the editorial app. */
export const sampleSource: ContentSource = {
  siteText: async () => siteText,
  sections: async () => sections,
  authors: async () => authors,
  article: async (id) => articles.find((a) => a.id === id) ?? null,
  articles: async (ids) => ids.map((id) => articles.find((a) => a.id === id)).filter((a): a is Article => a !== undefined),
  list: async (opts) =>
    articles
      .filter((a) => !opts.section || a.section === opts.section)
      .filter((a) => !opts.language || a.language === opts.language)
      .filter((a) => !opts.exclude?.includes(a.id))
      .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
      .slice(0, opts.limit),
  homeFront: async () => homeFront,
  liveAlerts: async () => alerts,
};
