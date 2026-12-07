import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getSiteText } from '@dina/content';
import { BreakingBanner } from '@/components/BreakingBanner';
import { Footer } from '@/components/Footer';
import { Masthead } from '@/components/Masthead';
import { currentAlertState } from '@/lib/alerts';
import { fontVariables } from '@/lib/fonts';
import './globals.css';

// Regenerate pages every minute so the masthead date and fronts stay current.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const [name, tagline] = await Promise.all([getSiteText('site.name'), getSiteText('site.tagline')]);
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
    title: { default: name.en, template: `%s | ${name.en}` },
    description: tagline.en,
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [alert, breakingLabel] = await Promise.all([currentAlertState(), getSiteText('label.breaking')]);

  return (
    <html lang="en" className={fontVariables}>
      <body className="bg-paper text-ink antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-2">
          Skip to content
        </a>
        <Masthead />
        <BreakingBanner initial={alert} label={breakingLabel} />
        <main id="main" className="mx-auto max-w-[1200px] px-4">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
