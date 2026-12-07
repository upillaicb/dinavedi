import type { Image } from '@dina/content';

// Placeholder artwork for images without an uploaded photo.
const TONES: Record<NonNullable<Image['tone']>, [string, string]> = {
  river: ['#3f5f6b', '#a9c6c3'],
  forest: ['#2c4436', '#8fa680'],
  dusk: ['#3f3350', '#d4925f'],
  stone: ['#4f5357', '#bdb7ac'],
  clay: ['#6e4330', '#d9b68d'],
};

export function Photo({
  image,
  ratio = '3 / 2',
  sizes = '(min-width: 1024px) 50vw, 100vw',
  showCaption = false,
  priority = false,
  className = '',
}: {
  image: Image;
  ratio?: string;
  sizes?: string;
  showCaption?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const [from, to] = TONES[image.tone ?? 'stone'];
  return (
    <figure className={className}>
      {image.url ? (
        // Plain <img> with Payload's resized versions; the editorial app has
        // already made the 400/800/1600px sizes, so no extra optimizer is needed.
        <img
          src={image.url}
          srcSet={image.srcSet}
          sizes={sizes}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          style={{ aspectRatio: ratio, objectPosition: `${image.focalX ?? 50}% ${image.focalY ?? 50}%` }}
          className="w-full bg-rule object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={image.alt}
          style={{ aspectRatio: ratio, backgroundImage: `linear-gradient(160deg, ${from}, ${to})` }}
          className="relative w-full overflow-hidden"
        >
          <svg viewBox="0 0 300 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-25" aria-hidden>
            <path d="M0 150 Q 60 100 120 135 T 240 120 T 300 130 V200 H0Z" fill="#000" />
            <path d="M0 170 Q 80 140 160 165 T 300 160 V200 H0Z" fill="#000" />
          </svg>
        </div>
      )}
      {showCaption && (
        <figcaption className="meta mt-2 leading-snug">
          {image.caption && <span className="text-ink/80">{image.caption} </span>}
          <span className="text-[0.68rem] tracking-wide uppercase">{image.credit}</span>
        </figcaption>
      )}
    </figure>
  );
}
