import { describe, expect, it } from 'vitest';
import { detectLanguage, formatKollavarsham, normalizeMalayalam, toKollavarsham } from './index';

// Noon IST on a civil date.
const ist = (iso: string) => new Date(`${iso}T12:00:00+05:30`);

describe('toKollavarsham', () => {
  it.each([
    // Chingam 1 (Malayalam New Year)
    ['2024-08-17', { year: 1200, month: 0, day: 1 }],
    ['2025-08-17', { year: 1201, month: 0, day: 1 }],
    // Makaram 1 (Makara Sankranti)
    ['2025-01-14', { year: 1200, month: 5, day: 1 }],
    // Medam 1 (Vishu)
    ['2025-04-14', { year: 1200, month: 8, day: 1 }],
  ])('%s', (iso, expected) => {
    expect(toKollavarsham(ist(iso))).toEqual(expected);
  });

  it('keeps the previous month on the day before a month starts', () => {
    expect(toKollavarsham(ist('2024-08-16'))).toMatchObject({ year: 1199, month: 11 });
  });

  it('formats in both languages', () => {
    expect(formatKollavarsham(ist('2025-08-17'), 'ml')).toBe('1201 ചിങ്ങം 1');
    expect(formatKollavarsham(ist('2025-08-17'), 'en')).toBe('Chingam 1, 1201 ME');
  });
});

describe('normalizeMalayalam', () => {
  it('converts legacy chillu sequences to atomic chillus', () => {
    const legacy = '\u0D05\u0D35\u0D28\u0D4D\u200D \u0D05\u0D35\u0D33\u0D4D\u200D'; // അവന്‍ അവള്‍ (old encoding)
    expect(normalizeMalayalam(legacy)).toBe('അവൻ അവൾ');
  });
});

describe('detectLanguage', () => {
  it('treats Malayalam with English names as Malayalam', () => {
    expect(detectLanguage('കൊച്ചിയിൽ Water Metro പുതിയ റൂട്ടുകൾ തുടങ്ങി')).toBe('ml');
  });
  it('detects English', () => {
    expect(detectLanguage('Orange alert in Idukki')).toBe('en');
  });
});
