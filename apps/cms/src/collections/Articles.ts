import { APIError, type CollectionConfig, type FieldHook, type TextFieldSingleValidation } from 'payload';
import { detectLanguage } from '@dina/ml-tools';
import { canEditArticle, isEditor, loggedIn, publishedOrStaff, roleOf, seniorEditors } from '@/access/roles';
import { languageOptions } from '@/fields/display';
import { lexicalText, normalizeDeep } from '@/hooks/malayalam';
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate';

const LANGUAGE_NAME = { en: 'English', ml: 'Malayalam' } as const;

/**
 * Catch text typed in the wrong language for the article. Payload skips
 * validation on draft saves, so this only blocks publishing.
 */
const matchesLanguage =
  (field: 'headline' | 'altHeadline'): TextFieldSingleValidation =>
  (value, { siblingData }) => {
    const articleLang = (siblingData as { language?: 'en' | 'ml' }).language;
    if (!value || !articleLang) return true;
    const expected = field === 'headline' ? articleLang : articleLang === 'en' ? 'ml' : 'en';
    const detected = detectLanguage(value);
    if (detected && detected !== expected) {
      return `This looks like ${LANGUAGE_NAME[detected]}, but it should be in ${LANGUAGE_NAME[expected]}.`;
    }
    return true;
  };

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);

/** Fill the slug from the English headline (main or other-language) if empty. */
const fillSlug: FieldHook = ({ value, data }) => {
  if (value) return slugify(value);
  const english = data?.language === 'en' ? data?.headline : data?.altHeadline;
  return english ? slugify(english) : value;
};

export const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    useAsTitle: 'headline',
    defaultColumns: ['headline', 'language', 'section', 'workflow', '_status', 'updatedAt'],
    listSearchableFields: ['headline', 'altHeadline', 'dek'],
    group: 'Newsroom',
  },
  defaultSort: '-updatedAt',
  versions: {
    maxPerDoc: 50,
    drafts: { autosave: { interval: 2000 } },
  },
  access: {
    read: publishedOrStaff,
    create: loggedIn,
    update: canEditArticle,
    delete: seniorEditors,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Story',
          fields: [
            { name: 'kicker', type: 'text', admin: { description: 'Short label above the headline, e.g. "Weather".' } },
            { name: 'headline', type: 'text', required: true, validate: matchesLanguage('headline') },
            {
              name: 'altHeadline',
              label: 'Headline in the other language',
              type: 'text',
              validate: matchesLanguage('altHeadline'),
              admin: { description: 'Optional. Fronts can show this instead of, or under, the main headline.' },
            },
            { name: 'dek', label: 'Summary (dek)', type: 'textarea', required: true },
            { name: 'body', type: 'richText', required: true },
          ],
        },
        {
          label: 'Media',
          fields: [{ name: 'image', type: 'upload', relationTo: 'media' }],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'slug', type: 'text', index: true, hooks: { beforeValidate: [fillSlug] }, admin: { description: 'English letters only. Filled from the English headline if left empty.' } },
            { name: 'tags', type: 'text', hasMany: true },
          ],
        },
      ],
    },
    {
      name: 'language',
      type: 'radio',
      required: true,
      defaultValue: 'en',
      options: languageOptions,
      admin: { position: 'sidebar' },
    },
    {
      name: 'workflow',
      label: 'Stage',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'In review', value: 'in-review' },
        { label: 'Approved', value: 'approved' },
      ],
      admin: { position: 'sidebar', description: 'Reporters send stories for review; the copy desk approves; editors publish.' },
    },
    { name: 'section', type: 'relationship', relationTo: 'sections', required: true, admin: { position: 'sidebar' } },
    { name: 'author', type: 'relationship', relationTo: 'authors', required: true, admin: { position: 'sidebar' } },
    {
      name: 'translationOf',
      label: 'Same story in the other language',
      type: 'relationship',
      relationTo: 'articles',
      admin: { position: 'sidebar' },
    },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
  hooks: {
    afterChange: [revalidateAfterChange('articles')],
    afterDelete: [revalidateAfterDelete('articles')],
    beforeChange: [
      ({ data, req, operation, originalDoc }) => {
        const publishing = data._status === 'published' && originalDoc?._status !== 'published';
        // Requests without a user are server-side scripts (e.g. the seed);
        // anonymous API calls never get this far because of `access.update`.
        if (publishing && req.user && !isEditor(req)) {
          throw new APIError('Only editors can publish. Set the stage to "In review" and save a draft instead.', 403);
        }
        if (data.workflow === 'approved' && originalDoc?.workflow !== 'approved' && roleOf(req) === 'reporter') {
          throw new APIError('Reporters cannot approve stories.', 403);
        }

        if (operation === 'create' && req.user) data.createdBy = req.user.id;
        if (publishing && !data.publishedAt) data.publishedAt = new Date().toISOString();

        // Unify old and new chillu encodings so search and comparisons match.
        return normalizeDeep(data);
      },
    ],
    beforeValidate: [
      ({ data }) => {
        // Warn early in the editor if the body is in the wrong language.
        if (data?._status === 'published' && data.language && data.body) {
          const detected = detectLanguage(lexicalText(data.body));
          if (detected && detected !== data.language) {
            throw new APIError(`The story text looks like ${LANGUAGE_NAME[detected]}, but the language is set to ${LANGUAGE_NAME[data.language as 'en' | 'ml']}.`, 400);
          }
        }
        return data;
      },
    ],
  },
};
