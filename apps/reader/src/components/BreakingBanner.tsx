'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { BreakingAlert, SiteTextEntry } from '@dina/content';
import { BilingualText } from './BilingualText';

export interface AlertState {
  alert: BreakingAlert | null;
  href: string | null;
}

const POLL_MS = 20_000;

/**
 * Site-wide breaking news strip. Polls a small edge-cached endpoint so new
 * or recalled alerts show up without a page reload.
 */
export function BreakingBanner({ initial, label }: { initial: AlertState; label: SiteTextEntry }) {
  const [{ alert, href }, setState] = useState(initial);

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch('/api/alerts/current');
        if (res.ok) setState(await res.json());
      } catch {
        // Keep showing the last known alert if the network drops.
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, []);

  if (!alert) return null;

  const headline = <BilingualText value={alert.headline} display={alert.display} secondaryClassName="font-normal opacity-90" />;

  return (
    <div role="status" className="bg-accent text-white">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-1 px-4 py-2.5 sm:flex-row sm:items-baseline sm:gap-3">
        <span className="shrink-0 font-sans text-[0.72rem] font-bold tracking-wider uppercase">
          <BilingualText value={label} display={label.display} />
        </span>
        <p className="min-w-0 font-serif text-[0.95rem] font-semibold [overflow-wrap:anywhere]">
          {href ? (
            <Link href={href} className="hover:underline">
              {headline}
            </Link>
          ) : (
            headline
          )}
        </p>
      </div>
    </div>
  );
}
