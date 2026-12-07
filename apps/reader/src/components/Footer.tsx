import Link from 'next/link';
import { getSections, getSiteText, type SiteTextKey } from '@dina/content';
import { SiteText } from './SiteText';

const LINKS: Array<{ key: SiteTextKey; href: string }> = [
  { key: 'footer.about', href: '/about' },
  { key: 'footer.contact', href: '/contact' },
  { key: 'footer.corrections', href: '/corrections' },
  { key: 'footer.newsletter', href: '/newsletter' },
];

export async function Footer() {
  const sections = await getSections();
  const name = await getSiteText('site.name');

  return (
    <footer className="mt-16 border-t-2 border-ink">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <p lang="en" className="font-masthead text-3xl">
            {name.en}
          </p>
          <SiteText k="site.tagline" className="meta mt-2 block" />
        </div>

        <nav aria-label="Sections" lang="en">
          <ul className="grid grid-cols-2 gap-2 font-sans text-sm">
            {sections.map((s) => (
              <li key={s.slug}>
                <Link href={`/${s.slug}`} className="hover:underline">
                  {s.name.en}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="grid gap-2 font-sans text-sm">
          {LINKS.map((l) => (
            <li key={l.key}>
              <Link href={l.href} className="hover:underline">
                <SiteText k={l.key} />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-rule">
        <div className="meta mx-auto flex max-w-[1200px] flex-wrap justify-between gap-2 px-4 py-4">
          <p>
            © {new Date().getFullYear()} {name.en}. <SiteText k="footer.copyright" />
          </p>
          <SiteText k="footer.sample" />
        </div>
      </div>
    </footer>
  );
}
