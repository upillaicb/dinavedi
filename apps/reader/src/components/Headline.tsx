import type { Article, HeadlineDisplay } from '@dina/content';
import { otherLang } from '@/lib/format';

export type HeadlineSize = 'xxl' | 'xl' | 'lg' | 'md' | 'sm';

const ALT_SIZE: Record<HeadlineSize, string> = {
  xxl: 'text-2xl',
  xl: 'text-xl',
  lg: 'text-lg',
  md: 'text-base',
  sm: 'text-sm',
};

/**
 * Headline in the article's language, the optional headline in the other
 * language, or both (main headline with the other as a smaller line).
 */
export function Headline({
  article,
  display = 'primary',
  size,
  as: Tag = 'h3',
}: {
  article: Pick<Article, 'language' | 'headline' | 'altHeadline'>;
  display?: HeadlineDisplay;
  size: HeadlineSize;
  as?: 'h1' | 'h2' | 'h3';
}) {
  const alt = article.altHeadline;
  const altLang = otherLang(article.language);

  if (display === 'alt' && alt) {
    return (
      <Tag lang={altLang} className={`hl hl-${size}`}>
        {alt}
      </Tag>
    );
  }

  return (
    <>
      <Tag lang={article.language} className={`hl hl-${size}`}>
        {article.headline}
      </Tag>
      {display === 'both' && alt && (
        <p lang={altLang} className={`hl-alt ${ALT_SIZE[size]}`}>
          {alt}
        </p>
      )}
    </>
  );
}
