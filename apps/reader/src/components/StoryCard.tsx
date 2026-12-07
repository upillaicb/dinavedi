import Link from 'next/link';
import { articlePath, getAuthor, type Article, type HeadlineDisplay } from '@dina/content';
import { formatTimestamp } from '@/lib/format';
import { Headline, type HeadlineSize } from './Headline';
import { Photo } from './Photo';

type Variant = 'lead' | 'standard' | 'compact' | 'row';

const HEADLINE_SIZE: Record<Variant, HeadlineSize> = {
  lead: 'xl',
  standard: 'md',
  compact: 'sm',
  row: 'lg',
};

export async function StoryCard({
  article,
  variant = 'standard',
  headlineDisplay,
  showImage = true,
  showDek = variant !== 'compact',
}: {
  article: Article;
  variant?: Variant;
  headlineDisplay?: HeadlineDisplay;
  showImage?: boolean;
  showDek?: boolean;
}) {
  const author = await getAuthor(article.author);
  const href = articlePath(article);
  const image = showImage && variant !== 'compact' ? article.image : undefined;

  const text = (
    <div className="min-w-0">
      {article.kicker && variant !== 'compact' && <p className="kicker mb-1.5">{article.kicker}</p>}
      <Link href={href} className="hover:underline decoration-1">
        <Headline article={article} display={headlineDisplay} size={HEADLINE_SIZE[variant]} />
      </Link>
      {showDek && (
        <p className={`dek mt-2 ${variant === 'lead' ? 'text-lg' : 'text-[0.95rem] line-clamp-3'}`}>{article.dek}</p>
      )}
      <p className="meta mt-2">
        {author && <span className="font-semibold text-ink/80">{author.name}</span>}
        {author && ' · '}
        <time dateTime={article.publishedAt}>{formatTimestamp(article.publishedAt, article.language)}</time>
      </p>
    </div>
  );

  if (variant === 'row') {
    return (
      <article lang={article.language} className="grid gap-4 sm:grid-cols-[1fr_200px]">
        {text}
        {image && (
          <Link href={href} className="order-first sm:order-last" tabIndex={-1} aria-hidden>
            <Photo image={image} sizes="200px" />
          </Link>
        )}
      </article>
    );
  }

  return (
    <article lang={article.language}>
      {image && (
        <Link href={href} tabIndex={-1} aria-hidden className="mb-3 block">
          <Photo
            image={image}
            ratio={variant === 'lead' ? '16 / 10' : '3 / 2'}
            sizes={variant === 'lead' ? '(min-width: 1024px) 600px, 100vw' : '(min-width: 1024px) 300px, 100vw'}
            showCaption={variant === 'lead'}
            priority={variant === 'lead'}
          />
        </Link>
      )}
      {text}
    </article>
  );
}
