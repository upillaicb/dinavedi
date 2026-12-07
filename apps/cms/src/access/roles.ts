import type { Access, AccessResult, PayloadRequest } from 'payload';

export const ROLES = [
  { label: 'Admin', value: 'admin' },
  { label: 'Chief editor', value: 'chief-editor' },
  { label: 'Section editor', value: 'section-editor' },
  { label: 'Sub-editor (copy desk)', value: 'sub-editor' },
  { label: 'Reporter', value: 'reporter' },
] as const;

export type Role = (typeof ROLES)[number]['value'];

type User = NonNullable<PayloadRequest['user']> & { role?: Role; sections?: Array<number | { id: number }> };

export const roleOf = (req: PayloadRequest): Role | undefined => (req.user as User | null)?.role;

export const hasRole =
  (...roles: Role[]) =>
  (req: PayloadRequest) => {
    const role = roleOf(req);
    return role !== undefined && roles.includes(role);
  };

/** Can publish articles, send alerts and edit the home page and site text. */
export const isEditor = hasRole('admin', 'chief-editor', 'section-editor');
export const isSeniorEditor = hasRole('admin', 'chief-editor');

export const loggedIn: Access = ({ req }) => Boolean(req.user);
export const seniorEditors: Access = ({ req }) => isSeniorEditor(req);
export const admins: Access = ({ req }) => hasRole('admin')(req);

/** Readers see published content only; logged-in staff see drafts too. */
export const publishedOrStaff: Access = ({ req }) => (req.user ? true : { _status: { equals: 'published' } });

/**
 * Who can edit an article: senior editors and the copy desk edit anything,
 * section editors edit their sections, reporters edit their own stories.
 */
export const canEditArticle: Access = ({ req }): AccessResult => {
  const user = req.user as User | null;
  switch (user?.role) {
    case 'admin':
    case 'chief-editor':
    case 'sub-editor':
      return true;
    case 'section-editor': {
      const ids = (user.sections ?? []).map((s) => (typeof s === 'object' ? s.id : s));
      return { section: { in: ids } };
    }
    case 'reporter':
      return { createdBy: { equals: user.id } };
    default:
      return false;
  }
};
