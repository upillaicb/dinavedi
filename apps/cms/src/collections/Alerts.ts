import type { CollectionConfig } from 'payload';
import { seniorEditors } from '@/access/roles';
import { displayField } from '@/fields/display';
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate';

// Push notifications have short limits; Malayalam needs more characters per word.
const MAX_HEADLINE = 120;

export const Alerts: CollectionConfig = {
  slug: 'alerts',
  labels: { singular: 'Breaking alert', plural: 'Breaking alerts' },
  admin: {
    useAsTitle: 'headlineEn',
    defaultColumns: ['headlineEn', 'headlineMl', 'status', 'issuedAt'],
    group: 'Newsroom',
    description: 'The breaking news banner on the site. Push and email delivery come in a later phase.',
  },
  defaultSort: '-issuedAt',
  access: {
    // The reader site needs live alerts; staff see all of them.
    read: ({ req }) => (req.user ? true : { status: { equals: 'live' } }),
    create: seniorEditors,
    update: seniorEditors,
    delete: seniorEditors,
  },
  fields: [
    { name: 'headlineEn', label: 'Headline (English)', type: 'text', maxLength: MAX_HEADLINE },
    { name: 'headlineMl', label: 'Headline (Malayalam)', type: 'text', maxLength: MAX_HEADLINE },
    displayField({ label: 'Banner shows', defaultValue: 'both' }),
    { name: 'article', label: 'Linked story', type: 'relationship', relationTo: 'articles' },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Live', value: 'live' },
        { label: 'Recalled', value: 'recalled' },
      ],
      admin: { position: 'sidebar', description: 'Set to Live to show the banner. Recalled removes it.' },
    },
    { name: 'issuedAt', type: 'date', admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'expiresAt', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
  ],
  hooks: {
    afterChange: [revalidateAfterChange('alerts')],
    afterDelete: [revalidateAfterDelete('alerts')],
    beforeValidate: [
      ({ data }) => {
        if (data && !data.headlineEn && !data.headlineMl) {
          throw new Error('Add a headline in English, Malayalam, or both.');
        }
        return data;
      },
    ],
    beforeChange: [
      ({ data, originalDoc }) => {
        if (data.status === 'live' && originalDoc?.status !== 'live') data.issuedAt = new Date().toISOString();
        return data;
      },
    ],
  },
};
