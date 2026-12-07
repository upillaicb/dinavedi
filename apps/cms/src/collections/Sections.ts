import type { CollectionConfig } from 'payload';
import { admins } from '@/access/roles';
import { displayField } from '@/fields/display';
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate';

export const Sections: CollectionConfig = {
  slug: 'sections',
  admin: {
    useAsTitle: 'nameEn',
    defaultColumns: ['nameEn', 'nameMl', 'display', 'order'],
    group: 'Settings',
    description: 'Navigation always uses the English name. Section headings on fronts follow "Heading shows".',
  },
  defaultSort: 'order',
  hooks: {
    afterChange: [revalidateAfterChange('sections', 'articles')],
    afterDelete: [revalidateAfterDelete('sections', 'articles')],
  },
  access: {
    read: () => true,
    create: admins,
    update: admins,
    delete: admins,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'nameEn', label: 'Name (English)', type: 'text', required: true },
        { name: 'nameMl', label: 'Name (Malayalam)', type: 'text', required: true },
      ],
    },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { description: 'Used in URLs, e.g. "kerala".' } },
    displayField({ label: 'Heading shows' }),
    { name: 'order', type: 'number', defaultValue: 0, admin: { description: 'Position in the navigation.' } },
  ],
};
