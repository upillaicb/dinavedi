import type { Bilingual, Display } from '@dina/content';

/** Renders text in English, Malayalam or both, each with its own `lang`. */
export function BilingualText({
  value,
  display,
  stacked = false,
  className,
  secondaryClassName,
}: {
  value: Partial<Bilingual>;
  display: Display;
  stacked?: boolean;
  className?: string;
  secondaryClassName?: string;
}) {
  const showEn = display !== 'ml' && value.en;
  const showMl = display !== 'en' && value.ml;

  if (showEn && showMl) {
    return stacked ? (
      <span className={className}>
        <span lang="en" className="block">
          {value.en}
        </span>
        <span lang="ml" className={`block ${secondaryClassName ?? ''}`}>
          {value.ml}
        </span>
      </span>
    ) : (
      <span className={className}>
        <span lang="en">{value.en}</span>
        <span aria-hidden className="mx-1.5 opacity-60">
          ·
        </span>
        <span lang="ml" className={secondaryClassName}>
          {value.ml}
        </span>
      </span>
    );
  }

  const lang = showMl ? 'ml' : 'en';
  return (
    <span lang={lang} className={className}>
      {showMl ? value.ml : (value.en ?? value.ml)}
    </span>
  );
}
