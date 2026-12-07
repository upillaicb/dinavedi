import Link from 'next/link';
import type { ReactNode } from 'react';

/** Heading above a group of stories: heavy top rule, small-caps label. */
export function SectionHeading({ href, children }: { href?: string; children: ReactNode }) {
  const label = <span className="section-label">{children}</span>;
  return (
    <h2 className="mb-4 border-t-2 border-ink pt-2">
      {href ? (
        <Link href={href} className="hover:underline">
          {label}
          <span aria-hidden className="ml-1 font-sans">
            ›
          </span>
        </Link>
      ) : (
        label
      )}
    </h2>
  );
}
