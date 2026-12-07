import type { CollectionConfig } from 'payload';
import { admins, ROLES } from '@/access/roles';

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role'],
    group: 'Settings',
  },
  auth: true,
  access: {
    create: admins,
    delete: admins,
    // Everyone can see their own account; admins see all.
    read: ({ req }) => (req.user?.role === 'admin' ? true : { id: { equals: req.user?.id } }),
    update: ({ req }) => (req.user?.role === 'admin' ? true : { id: { equals: req.user?.id } }),
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'reporter',
      options: [...ROLES],
      saveToJWT: true,
      access: {
        // Only admins can change roles (including their own).
        update: ({ req }) => req.user?.role === 'admin',
      },
    },
    {
      name: 'sections',
      type: 'relationship',
      relationTo: 'sections',
      hasMany: true,
      saveToJWT: true,
      admin: {
        description: 'Sections a section editor can publish in.',
        condition: (data) => data?.role === 'section-editor',
      },
    },
    {
      name: 'languages',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'English', value: 'en' },
        { label: 'Malayalam', value: 'ml' },
      ],
      admin: { description: 'Languages this person edits. Used to route copy-desk reviews.' },
    },
  ],
  hooks: {
    beforeChange: [
      // The first account created (on the "Create first user" screen) is the admin.
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req });
          if (totalDocs === 0) data.role = 'admin';
        }
        return data;
      },
    ],
  },
};
