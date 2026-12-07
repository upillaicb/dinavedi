import type { Field, GlobalConfig } from 'payload';
import { siteText, siteTextFieldName as fieldName, type SiteTextKey } from '@dina/content';
import { seniorEditors } from '@/access/roles';
import { displayOptions } from '@/fields/display';
import { revalidateGlobal } from '@/hooks/revalidate';

const LABELS: Record<SiteTextKey, string> = {
  'site.name': 'Paper name',
  'site.tagline': 'Tagline',
  'label.breaking': '"Breaking" label',
  'label.topStories': '"Top Stories" heading',
  'label.opinion': '"Opinion" heading',
  'label.latest': '"Latest" heading',
  'label.more': '"More" (in "More in Kerala")',
  'label.updated': '"Updated" (on article timestamps)',
  'filter.all': '"All" (language filter)',
  'footer.about': 'About us',
  'footer.contact': 'Contact',
  'footer.corrections': 'Corrections',
  'footer.newsletter': 'Newsletter',
  'footer.copyright': 'Copyright line',
  'footer.sample': 'Sample content notice',
};

const entry = (key: SiteTextKey): Field => ({
  name: fieldName(key),
  label: LABELS[key],
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'en', label: 'English', type: 'text', required: true, defaultValue: siteText[key].en },
        { name: 'ml', label: 'Malayalam', type: 'text', required: true, defaultValue: siteText[key].ml },
        {
          name: 'display',
          label: 'Shows',
          type: 'radio',
          required: true,
          defaultValue: siteText[key].display,
          options: displayOptions,
          admin: { layout: 'horizontal' },
        },
      ],
    },
  ],
});

const keys = Object.keys(siteText) as SiteTextKey[];
const byPrefix = (prefix: string) => keys.filter((k) => k.startsWith(prefix)).map(entry);

export const SiteText: GlobalConfig = {
  slug: 'site-text',
  label: 'Site Text & Labels',
  admin: {
    group: 'Settings',
    description: 'Choose whether each label shows in English, Malayalam or both. Navigation is always English.',
  },
  versions: { max: 20 },
  access: { read: () => true, update: seniorEditors },
  hooks: { afterChange: [revalidateGlobal('site-text')] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        { label: 'Header', fields: byPrefix('site.') },
        { label: 'Labels', fields: [...byPrefix('label.'), ...byPrefix('filter.')] },
        { label: 'Footer', fields: byPrefix('footer.') },
      ],
    },
  ],
};
