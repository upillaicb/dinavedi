import type { Field, GlobalConfig } from 'payload';
import { seniorEditors } from '@/access/roles';
import { revalidateGlobal } from '@/hooks/revalidate';

const headlineDisplay: Field = {
  name: 'headlineDisplay',
  label: 'Headline shows',
  type: 'radio',
  defaultValue: 'primary',
  options: [
    { label: 'Main headline', value: 'primary' },
    { label: 'Other-language headline', value: 'alt' },
    { label: 'Both', value: 'both' },
  ],
  admin: { layout: 'horizontal' },
};

const slotFields: Field[] = [
  { name: 'article', type: 'relationship', relationTo: 'articles', required: true },
  headlineDisplay,
];

const slots = (name: string, label: string, maxRows?: number): Field => ({
  name,
  label,
  type: 'array',
  maxRows,
  labels: { singular: 'Story', plural: 'Stories' },
  fields: slotFields,
  admin: { initCollapsed: false },
});

export const HomeFront: GlobalConfig = {
  slug: 'home-front',
  label: 'Home Page',
  admin: {
    group: 'Front pages',
    description: 'Pick and order the stories on the home page. Drag rows to reorder.',
  },
  versions: { max: 50, drafts: true },
  access: { read: () => true, update: seniorEditors },
  hooks: { afterChange: [revalidateGlobal('home-front')] },
  fields: [
    { name: 'lead', label: 'Lead story', type: 'group', fields: slotFields },
    slots('topStories', 'Top Stories (left column)', 6),
    slots('opinion', 'Opinion (right column)', 4),
    {
      name: 'blocks',
      label: 'Section blocks',
      type: 'array',
      labels: { singular: 'Section block', plural: 'Section blocks' },
      fields: [
        { name: 'section', type: 'relationship', relationTo: 'sections', required: true },
        slots('slots', 'Stories', 4),
      ],
    },
  ],
};
