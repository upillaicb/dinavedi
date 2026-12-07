export type Lang = 'en' | 'ml';

/** Which language(s) an editor-controlled piece of text shows in. */
export type Display = Lang | 'both';

export interface Bilingual {
  en: string;
  ml: string;
}

export interface SiteTextEntry extends Bilingual {
  display: Display;
}

export interface Section {
  slug: string;
  /** Navigation always uses `name.en`; headings on fronts follow `display`. */
  name: Bilingual;
  display: Display;
}

export interface Author {
  slug: string;
  name: string;
  language: Lang;
  role?: string;
}

export interface Image {
  url?: string;
  /** Responsive sources, e.g. "a.jpg 400w, b.jpg 800w". */
  srcSet?: string;
  width?: number;
  height?: number;
  /** Focal point in percent, used to crop around the subject. */
  focalX?: number;
  focalY?: number;
  /** Placeholder tone when there is no photo (sample content). */
  tone?: 'river' | 'forest' | 'dusk' | 'stone' | 'clay';
  alt: string;
  caption?: string;
  credit: string;
}

/** A node in a Lexical rich-text document (the editorial app's editor format). */
export interface LexicalNode {
  type: string;
  version?: number;
  children?: LexicalNode[];
  [key: string]: unknown;
}

export interface RichText {
  root: LexicalNode;
}

/** Simple body format used to write the sample stories. */
export type BodyBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'subhead'; text: string }
  | { type: 'quote'; text: string; cite?: string };

export interface Article {
  id: number;
  language: Lang;
  slug: string;
  section: string;
  kicker?: string;
  headline: string;
  /** Optional headline in the other language. */
  altHeadline?: string;
  dek: string;
  body: RichText;
  author: string;
  image?: Image;
  publishedAt: string;
  updatedAt?: string;
  tags: string[];
  /** The same story published in the other language. */
  translationOf?: number;
}

/** Sample stories are written with simple blocks and converted to rich text. */
export type SampleArticle = Omit<Article, 'body'> & { body: BodyBlock[] };

export type HeadlineDisplay = 'primary' | 'alt' | 'both';

export interface FrontSlot {
  articleId: number;
  headlineDisplay?: HeadlineDisplay;
}

export interface HomeFront {
  lead: FrontSlot;
  topStories: FrontSlot[];
  opinion: FrontSlot[];
  blocks: Array<{ section: string; slots: FrontSlot[] }>;
}

export interface BreakingAlert {
  id: string;
  headline: Partial<Bilingual>;
  display: Display;
  articleId?: number;
  issuedAt: string;
  expiresAt?: string;
}
