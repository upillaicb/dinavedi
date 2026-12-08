'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** Section navigation. Always English. */
export function NavLinks({ sections }: { sections: Array<{ slug: string; label: string }> }) {
  const pathname = usePathname();
  const current = pathname.split('/')[1] ?? '';

  return (
    <nav aria-label="Sections" lang="en" className="overflow-x-auto border-b border-rule">
      <ul className="flex w-max min-w-full justify-center gap-5 font-sans text-[0.8rem] font-semibold whitespace-nowrap">
        <li>
          <Link href="/" aria-current={current === '' ? 'page' : undefined} className="nav-link flex min-h-11 items-center">
            Home
          </Link>
        </li>
        {sections.map((s) => (
          <li key={s.slug}>
            <Link href={`/${s.slug}`} aria-current={current === s.slug ? 'page' : undefined} className="nav-link flex min-h-11 items-center">
              {s.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
