import type { CollectionConfig } from 'payload';
import { loggedIn, seniorEditors } from '@/access/roles';
import { languageOptions } from '@/fields/display';
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate';

export const Authors: CollectionConfig = {
  slug: 'authors',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'role', 'language'],
    group: 'Newsroom',
    description: 'Bylines shown on stories. Separate from login accounts.',
  },
  hooks: {
    afterChange: [revalidateAfterChange('authors')],
    afterDelete: [revalidateAfterDelete('authors')],
  },
  access: {
    read: () => true,
    create: loggedIn,
    update: seniorEditors,
    delete: seniorEditors,
  },
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'As it appears in the byline, in its own script.' } },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'role', type: 'text', admin: { description: 'e.g. "Kerala correspondent" or "സ്റ്റാഫ് ലേഖകൻ".' } },
    { name: 'language', type: 'select', required: true, defaultValue: 'en', options: languageOptions },
  ],
};
