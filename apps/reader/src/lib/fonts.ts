import localFont from 'next/font/local';

// Self-hosted from Fontsource packages, so builds never depend on Google Fonts.
// next/font needs literal paths, hence the repetition. Each font's CSS
// family name comes from its export name.

export const unifraktur = localFont({
  src: '../../node_modules/@fontsource/unifrakturmaguntia/files/unifrakturmaguntia-latin-400-normal.woff2',
  weight: '400',
  variable: '--font-unifraktur',
});

export const sourceSerif = localFont({
  src: [
    { path: '../../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-normal.woff2', style: 'normal' },
    { path: '../../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-italic.woff2', style: 'italic' },
  ],
  weight: '200 900',
  variable: '--font-source-serif',
  adjustFontFallback: 'Times New Roman',
});

export const libreFranklin = localFont({
  src: '../../node_modules/@fontsource-variable/libre-franklin/files/libre-franklin-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-franklin',
});

// Malayalam fonts use only their Malayalam subset, so English words inside
// Malayalam text fall through to Source Serif / Libre Franklin. The metric
// fallback is turned off because it would otherwise catch those Latin glyphs.
export const notoSerifMalayalam = localFont({
  src: '../../node_modules/@fontsource-variable/noto-serif-malayalam/files/noto-serif-malayalam-malayalam-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-noto-ml',
  adjustFontFallback: false,
  fallback: [],
});

export const manjari = localFont({
  src: [
    { path: '../../node_modules/@fontsource/manjari/files/manjari-malayalam-400-normal.woff2', weight: '400' },
    { path: '../../node_modules/@fontsource/manjari/files/manjari-malayalam-700-normal.woff2', weight: '700' },
  ],
  variable: '--font-manjari',
  adjustFontFallback: false,
  fallback: [],
});

export const fontVariables = [unifraktur, sourceSerif, libreFranklin, notoSerifMalayalam, manjari].map((f) => f.variable).join(' ');
