'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** Section navigation. Always English. */
export function NavLinks({ sections }: { sections: Array<{ slug: string; label: string }> }) {
  const pathname = usePathname();
  const current = pathname.split('/')[1] ?? '';

  return (
    <nav aria-label="Sections" lang="en" className="border-b border-rule">
      <ul className="flex gap-5 overflow-x-auto py-2.5 font-sans text-[0.8rem] font-semibold whitespace-nowrap sm:justify-center">
        <li>
          <Link href="/" aria-current={current === '' ? 'page' : undefined} className="nav-link">
            Home
          </Link>
        </li>
        {sections.map((s) => (
          <li key={s.slug}>
            <Link href={`/${s.slug}`} aria-current={current === s.slug ? 'page' : undefined} className="nav-link">
              {s.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
