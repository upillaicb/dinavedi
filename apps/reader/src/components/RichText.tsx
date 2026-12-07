import type { LexicalNode, RichText as RichTextValue } from '@dina/content';
import type { ReactNode } from 'react';

// Renders the editorial app's rich text (Lexical JSON). Unknown node types
// render their children, so new editor features degrade gracefully.

// Lexical stores text formatting as bit flags.
const BOLD = 1;
const ITALIC = 2;
const STRIKETHROUGH = 4;
const UNDERLINE = 8;
const CODE = 16;
const SUBSCRIPT = 32;
const SUPERSCRIPT = 64;

function renderText(node: LexicalNode, key: number) {
  const format = typeof node.format === 'number' ? node.format : 0;
  let out: ReactNode = String(node.text ?? '');
  if (format & CODE) out = <code>{out}</code>;
  if (format & BOLD) out = <strong>{out}</strong>;
  if (format & ITALIC) out = <em>{out}</em>;
  if (format & UNDERLINE) out = <u>{out}</u>;
  if (format & STRIKETHROUGH) out = <s>{out}</s>;
  if (format & SUBSCRIPT) out = <sub>{out}</sub>;
  if (format & SUPERSCRIPT) out = <sup>{out}</sup>;
  return <span key={key}>{out}</span>;
}

function renderChildren(node: LexicalNode) {
  return (node.children ?? []).map(renderNode);
}

function renderNode(node: LexicalNode, key: number): ReactNode {
  switch (node.type) {
    case 'text':
      return renderText(node, key);
    case 'linebreak':
      return <br key={key} />;
    case 'paragraph':
      return <p key={key}>{renderChildren(node)}</p>;
    case 'heading': {
      const Tag = (['h2', 'h3', 'h4'].includes(String(node.tag)) ? node.tag : 'h2') as 'h2' | 'h3' | 'h4';
      return (
        <Tag key={key} className={`hl ${Tag === 'h2' ? 'hl-md' : 'hl-sm'} mt-10 mb-3`}>
          {renderChildren(node)}
        </Tag>
      );
    }
    case 'quote':
      return (
        <blockquote key={key} className="my-10 border-y-2 border-ink py-6 text-center">
          <p className="hl hl-lg font-normal italic">{renderChildren(node)}</p>
        </blockquote>
      );
    case 'list': {
      const Tag = node.listType === 'number' ? 'ol' : 'ul';
      return (
        <Tag key={key} className={`my-6 pl-6 ${Tag === 'ol' ? 'list-decimal' : 'list-disc'} [&>li]:mb-2`}>
          {renderChildren(node)}
        </Tag>
      );
    }
    case 'listitem':
      return <li key={key}>{renderChildren(node)}</li>;
    case 'link':
    case 'autolink': {
      const fields = (node.fields ?? {}) as { url?: string; newTab?: boolean };
      return (
        <a
          key={key}
          href={fields.url}
          className="text-link underline decoration-1 underline-offset-2"
          {...(fields.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {renderChildren(node)}
        </a>
      );
    }
    case 'horizontalrule':
      return <hr key={key} className="my-10 border-rule" />;
    case 'upload': {
      const media = node.value as { url?: string; alt?: string; caption?: string; credit?: string } | undefined;
      if (!media?.url) return null;
      return (
        <figure key={key} className="my-8">
          <img src={media.url} alt={media.alt ?? ''} loading="lazy" className="w-full" />
          {(media.caption || media.credit) && (
            <figcaption className="meta mt-2">
              {media.caption} {media.credit && <span className="uppercase">{media.credit}</span>}
            </figcaption>
          )}
        </figure>
      );
    }
    default:
      return <span key={key}>{renderChildren(node)}</span>;
  }
}

export function RichText({ value, className }: { value: RichTextValue; className?: string }) {
  return <div className={className}>{renderChildren(value.root)}</div>;
}
