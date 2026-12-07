import { normalizeMalayalam } from '@dina/ml-tools';

/** Normalize every string in a value, including Lexical rich-text JSON. */
export function normalizeDeep<T>(value: T): T {
  if (typeof value === 'string') return normalizeMalayalam(value) as T;
  if (Array.isArray(value)) return value.map(normalizeDeep) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, normalizeDeep(v)])) as T;
  }
  return value;
}

/** Plain text of a Lexical rich-text value. */
export function lexicalText(value: unknown): string {
  if (!value || typeof value !== 'object') return '';
  const node = value as { text?: string; children?: unknown[]; root?: unknown };
  if (node.root) return lexicalText(node.root);
  return [node.text ?? '', ...(node.children ?? []).map(lexicalText)].join(' ');
}
