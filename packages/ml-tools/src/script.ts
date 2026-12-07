const MALAYALAM = /[\u0D00-\u0D7F]/u;
const LATIN = /[A-Za-z\u00C0-\u024F]/u;

/** Share of letters (Malayalam + Latin) that are Malayalam, from 0 to 1. */
export function malayalamRatio(text: string): number {
  let ml = 0;
  let latin = 0;
  for (const ch of text) {
    if (MALAYALAM.test(ch)) ml++;
    else if (LATIN.test(ch)) latin++;
  }
  const total = ml + latin;
  return total === 0 ? 0 : ml / total;
}

/**
 * Best guess of a text's language. Malayalam copy routinely contains English
 * names and terms, so anything at least 50% Malayalam counts as Malayalam.
 */
export function detectLanguage(text: string): 'en' | 'ml' | null {
  const ratio = malayalamRatio(text);
  if (ratio === 0 && !LATIN.test(text)) return null;
  return ratio >= 0.5 ? 'ml' : 'en';
}
