import type { SiteTextEntry } from './types';

// Default labels, header and footer text. Each entry's `display` chooses
// English, Malayalam or both. These become editable in the CMS
// (Site Text & Labels) so editors can change them without a deploy.
export const siteText = {
  'site.name': { en: 'The Dina Times', ml: 'ദിന ടൈംസ്', display: 'en' },
  'site.tagline': { en: 'News from Kerala and the world', ml: 'കേരളത്തിന്റെയും ലോകത്തിന്റെയും വാർത്തകൾ', display: 'ml' },
  'label.breaking': { en: 'Breaking', ml: 'ബ്രേക്കിങ്', display: 'both' },
  'label.topStories': { en: 'Top Stories', ml: 'പ്രധാന വാർത്തകൾ', display: 'ml' },
  'label.opinion': { en: 'Opinion', ml: 'അഭിപ്രായം', display: 'en' },
  'label.latest': { en: 'Latest', ml: 'പുതിയ വാർത്തകൾ', display: 'en' },
  'label.more': { en: 'More', ml: 'കൂടുതൽ', display: 'en' },
  'label.updated': { en: 'Updated', ml: 'പുതുക്കിയത്', display: 'en' },
  'filter.all': { en: 'All', ml: 'എല്ലാം', display: 'en' },
  'footer.about': { en: 'About us', ml: 'ഞങ്ങളെക്കുറിച്ച്', display: 'ml' },
  'footer.contact': { en: 'Contact', ml: 'ബന്ധപ്പെടുക', display: 'ml' },
  'footer.corrections': { en: 'Corrections', ml: 'തിരുത്തുകൾ', display: 'ml' },
  'footer.newsletter': { en: 'Newsletter', ml: 'വാർത്താക്കുറിപ്പ്', display: 'ml' },
  'footer.copyright': {
    en: 'All rights reserved.',
    ml: 'എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.',
    display: 'both',
  },
  'footer.sample': {
    en: 'Sample content for development. Stories and people are fictional.',
    ml: 'വികസനത്തിനുള്ള സാമ്പിൾ ഉള്ളടക്കം. വാർത്തകളും വ്യക്തികളും സാങ്കൽപികം.',
    display: 'en',
  },
} satisfies Record<string, SiteTextEntry>;

export type SiteTextKey = keyof typeof siteText;

/** Field name in the CMS: "label.topStories" → "label_topStories" (no dots allowed). */
export const siteTextFieldName = (key: SiteTextKey) => key.replace('.', '_');
