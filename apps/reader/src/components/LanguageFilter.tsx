'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';

type Filter = 'all' | 'en' | 'ml';

/**
 * "All / English / മലയാളം" filter. Filtering happens in the browser by hiding
 * cards, so the page itself stays statically cached; the choice is kept in
 * `?lang=` so filtered links can be shared.
 */
export function LanguageFilter({ allLabel, children }: { allLabel: ReactNode; children: ReactNode }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const raw = params.get('lang');
  const filter: Filter = raw === 'en' || raw === 'ml' ? raw : 'all';

  const select = (next: Filter) => {
    const query = next === 'all' ? '' : `?lang=${next}`;
    router.replace(`${pathname}${query}`, { scroll: false });
  };

  const options: Array<{ value: Filter; label: ReactNode; lang?: string }> = [
    { value: 'all', label: allLabel },
    { value: 'en', label: 'English', lang: 'en' },
    { value: 'ml', label: 'മലയാളം', lang: 'ml' },
  ];

  return (
    <div data-lang-filter={filter}>
      <div role="group" aria-label="Filter stories by language" className="mb-6 flex flex-wrap gap-1 font-sans text-sm">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            lang={o.lang}
            aria-pressed={filter === o.value}
            onClick={() => select(o.value)}
            className="min-h-11 border border-rule px-3 py-1 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
          >
            {o.label}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
