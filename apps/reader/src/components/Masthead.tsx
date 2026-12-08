import Link from 'next/link';
import { getSections, getSiteText } from '@dina/content';
import { formatKollavarsham } from '@dina/ml-tools';
import { formatDateline } from '@/lib/format';
import { SiteText } from './SiteText';
import { NavLinks } from './NavLinks';

export async function Masthead() {
  const now = new Date();
  const sections = await getSections();
  const name = await getSiteText('site.name');

  return (
    <header className="mx-auto max-w-[1200px] px-4">
      <div className="meta flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-rule py-2">
        <p>
          <span className="font-semibold text-ink">{formatDateline(now)}</span>
          <span aria-hidden className="mx-2">
            |
          </span>
          <span lang="ml">{formatKollavarsham(now, 'ml')}</span>
        </p>
        <SiteText k="site.tagline" className="hidden sm:inline" />
      </div>

      <div className="rule-double py-4 text-center sm:py-6">
        <Link href="/" className="inline-block">
          {name.display !== 'ml' && (
            <span lang="en" className="block font-masthead text-[clamp(1.75rem,9vw,2.6rem)] leading-none [overflow-wrap:anywhere] sm:text-[4.2rem]">
              {name.en}
            </span>
          )}
          {name.display !== 'en' && (
            <span
              lang="ml"
              className={`block font-serif font-bold leading-tight [overflow-wrap:anywhere] ${name.display === 'ml' ? 'text-[2.4rem] sm:text-[3.6rem]' : 'mt-1 text-xl sm:text-2xl'}`}
            >
              {name.ml}
            </span>
          )}
        </Link>
      </div>

      <NavLinks sections={sections.map((s) => ({ slug: s.slug, label: s.name.en }))} />
    </header>
  );
}
