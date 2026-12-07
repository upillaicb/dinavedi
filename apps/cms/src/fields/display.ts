import type { Field } from 'payload';

export const displayOptions = [
  { label: 'English', value: 'en' },
  { label: 'Malayalam', value: 'ml' },
  { label: 'Both', value: 'both' },
];

/** English / Malayalam / Both choice used by labels, sections and alerts. */
export const displayField = (overrides: Partial<Field> = {}): Field =>
  ({
    name: 'display',
    type: 'radio',
    required: true,
    defaultValue: 'en',
    options: displayOptions,
    admin: { layout: 'horizontal' },
    ...overrides,
  }) as Field;

export const languageOptions = [
  { label: 'English', value: 'en' },
  { label: 'Malayalam (മലയാളം)', value: 'ml' },
];
