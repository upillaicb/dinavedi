import type { BodyBlock, LexicalNode, RichText } from './types';

// Payload's types require `version` on every node.
type Node = LexicalNode & { version: number };

const text = (value: string): Node => ({ type: 'text', text: value, detail: 0, format: 0, mode: 'normal', style: '', version: 1 });

const element = (type: string, children: Node[], extra: object = {}) => ({
  type,
  children,
  direction: 'ltr' as const,
  format: '' as const,
  indent: 0,
  version: 1,
  ...extra,
});

/** Converts simple sample blocks into Lexical rich-text JSON. */
export function toLexical(blocks: BodyBlock[]) {
  const children = blocks.map((b): Node => {
    switch (b.type) {
      case 'paragraph':
        return element('paragraph', [text(b.text)], { textFormat: 0, textStyle: '' });
      case 'subhead':
        return element('heading', [text(b.text)], { tag: 'h2' });
      case 'quote':
        return element('quote', b.cite ? [text(b.text), { type: 'linebreak', version: 1 }, text(`— ${b.cite}`)] : [text(b.text)]);
    }
  });
  return { root: element('root', children) } satisfies RichText;
}
