import type { Author, Section } from '../types';

export const sections: Section[] = [
  { slug: 'kerala', name: { en: 'Kerala', ml: 'കേരളം' }, display: 'both' },
  { slug: 'india', name: { en: 'India', ml: 'ഇന്ത്യ' }, display: 'en' },
  { slug: 'world', name: { en: 'World', ml: 'ലോകം' }, display: 'en' },
  { slug: 'business', name: { en: 'Business', ml: 'ബിസിനസ്' }, display: 'en' },
  { slug: 'sports', name: { en: 'Sports', ml: 'കായികം' }, display: 'both' },
  { slug: 'entertainment', name: { en: 'Entertainment', ml: 'വിനോദം' }, display: 'ml' },
  { slug: 'opinion', name: { en: 'Opinion', ml: 'അഭിപ്രായം' }, display: 'en' },
  { slug: 'tech', name: { en: 'Tech', ml: 'സാങ്കേതികം' }, display: 'en' },
];

export const authors: Author[] = [
  { slug: 'anjali-menon', name: 'Anjali Menon', language: 'en', role: 'Kerala correspondent' },
  { slug: 'rahul-varghese', name: 'Rahul Varghese', language: 'en', role: 'National affairs' },
  { slug: 'meera-nair', name: 'Meera Nair', language: 'en', role: 'Foreign desk' },
  { slug: 'thomas-kurian', name: 'Thomas Kurian', language: 'en', role: 'Technology and transport' },
  { slug: 'anita-joseph', name: 'Anita Joseph', language: 'en', role: 'Contributing columnist' },
  { slug: 'sreejith-k', name: 'ശ്രീജിത്ത് കെ.', language: 'ml', role: 'സ്റ്റാഫ് ലേഖകൻ' },
  { slug: 'lakshmi-priya', name: 'ലക്ഷ്മി പ്രിയ', language: 'ml', role: 'ബിസിനസ് ലേഖിക' },
  { slug: 'fathima-rahman', name: 'ഫാത്തിമ റഹ്മാൻ', language: 'ml', role: 'സ്പോർട്സ് ലേഖിക' },
  { slug: 'k-r-madhavan', name: 'കെ. ആർ. മാധവൻ', language: 'ml', role: 'കോളമിസ്റ്റ്' },
];
