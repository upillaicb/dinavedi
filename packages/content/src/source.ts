import type { SiteTextKey } from './site-text';
import type { Article, Author, BreakingAlert, HomeFront, Lang, Section, SiteTextEntry } from './types';

export interface ListOptions {
  section?: string;
  language?: Lang;
  exclude?: number[];
  limit?: number;
}

/** Where the reader site gets its content: the editorial app or sample files. */
export interface ContentSource {
  siteText(): Promise<Record<SiteTextKey, SiteTextEntry>>;
  sections(): Promise<Section[]>;
  authors(): Promise<Author[]>;
  article(id: number): Promise<Article | null>;
  articles(ids: number[]): Promise<Article[]>;
  list(opts: ListOptions): Promise<Article[]>;
  homeFront(): Promise<HomeFront>;
  /** Alerts currently set to live, newest first. */
  liveAlerts(): Promise<BreakingAlert[]>;
}
