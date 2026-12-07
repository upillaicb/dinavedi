import type { Lang } from '@dina/content';

const TIME_ZONE = 'Asia/Kolkata';
const LOCALE: Record<Lang, string> = { en: 'en-IN', ml: 'ml-IN' };

/** "6 Dec 2026, 10:45 am IST" / "2026 ഡിസം 6, 10:45 AM IST" */
export function formatTimestamp(iso: string, lang: Lang) {
  const text = new Intl.DateTimeFormat(LOCALE[lang], {
    timeZone: TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
  return `${text} IST`;
}

/** Masthead date line, e.g. "Monday, December 7, 2026". */
export function formatDateline(date: Date) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'ml' : 'en';
}
