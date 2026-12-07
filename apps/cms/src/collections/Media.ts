import type { CollectionConfig } from 'payload';
import { loggedIn, seniorEditors } from '@/access/roles';
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate';

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Newsroom' },
  hooks: {
    afterChange: [revalidateAfterChange('articles')],
    afterDelete: [revalidateAfterDelete('articles')],
  },
  access: {
    read: () => true,
    create: loggedIn,
    update: loggedIn,
    delete: seniorEditors,
  },
  upload: {
    // Local disk in development; Vercel Blob in production (see plan).
    staticDir: 'media',
    mimeTypes: ['image/*'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 400 },
      { name: 'card', width: 800 },
      { name: 'feature', width: 1600 },
    ],
  },
  fields: [
    { name: 'alt', label: 'Alt text', type: 'text', required: true, admin: { description: 'Describe the image for screen readers.' } },
    { name: 'caption', type: 'textarea' },
    { name: 'credit', type: 'text', required: true, admin: { description: 'e.g. "Photo: The Dina Times".' } },
  ],
};
