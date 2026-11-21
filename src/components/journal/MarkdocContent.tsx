import Markdoc, { type Config, type Node, type RenderableTreeNode, type Schema } from '@markdoc/markdoc';
import React, { type ReactNode } from 'react';
import { highlight } from 'sugar-high';
import { slugify } from '@/lib/text';
import { BarChart } from './BarChart';

function Callout({ tone = 'note', children }: { tone?: string; children?: ReactNode }) {
  const color = tone === 'insight' ? 'var(--gold)' : tone === 'caution' ? '#e0735f' : 'var(--blue)';
  const label = tone === 'insight' ? 'Insight' : tone === 'caution' ? 'Caution' : 'Note';
  return (
    <aside className="my-8 border-l-2 py-1 pl-5 font-sans text-[1rem] leading-relaxed" style={{ borderColor: color }}>
      <p className="label mb-1" style={{ color }}>
        {label}
      </p>
      <div className="[&>p+p]:mt-3">{children}</div>
    </aside>
  );
}

function CodeBlock({ content, language }: { content: string; language?: string }) {
  const html = highlight(content.replace(/\n$/, ''));
  return (
    <div className="not-prose relative my-8">
      {language ? <span className="mono absolute right-3 top-2 text-[0.6875rem] text-muted">{language}</span> : null}
      <pre className="code-block">
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  );
}

function Heading({ level, id, children }: { level: number; id?: string; children?: ReactNode }) {
  const Tag = `h${Math.min(6, Math.max(2, level))}` as 'h2';
  return (
    <Tag id={id} className="scroll-mt-[calc(var(--header-h)+2rem)]">
      {children}
    </Tag>
  );
}

const heading: Schema = {
  children: ['inline'],
  attributes: { level: { type: Number, required: true }, id: { type: String } },
  transform(node, config) {
    const attributes = node.transformAttributes(config);
    const children = node.transformChildren(config);
    const text = children.filter((c) => typeof c === 'string').join(' ');
    return new Markdoc.Tag('Heading', { ...attributes, id: attributes.id || slugify(text) }, children);
  },
};

const config: Config = {
  tags: {
    callout: { render: 'Callout', attributes: { tone: { type: String, default: 'note' } }, children: ['paragraph', 'list', 'fence'] },
    chart: {
      render: 'BarChart',
      selfClosing: true,
      attributes: { title: { type: String }, labels: { type: String }, values: { type: String }, unit: { type: String }, source: { type: String } },
    },
  },
  nodes: {
    heading,
    fence: { render: 'CodeBlock', attributes: { content: { type: String }, language: { type: String } } },
    link: {
      render: 'a',
      attributes: { href: { type: String, required: true }, title: { type: String } },
      transform(node, cfg) {
        const attrs = node.transformAttributes(cfg) as { href: string; title?: string };
        const external = /^https?:\/\//.test(attrs.href);
        return new Markdoc.Tag('a', { ...attrs, ...(external ? { target: '_blank', rel: 'noopener' } : {}) }, node.transformChildren(cfg));
      },
    },
  },
};

export function headingsOf(node: Node): { id: string; text: string }[] {
  const out: { id: string; text: string }[] = [];
  for (const n of node.walk()) {
    if (n.type === 'heading' && n.attributes.level === 2) {
      const text = [...n.walk()].filter((c) => c.type === 'text').map((c) => String(c.attributes.content)).join('');
      out.push({ id: slugify(text), text });
    }
  }
  return out;
}

export function MarkdocContent({ node, className = 'prose' }: { node: Node; className?: string }) {
  const tree: RenderableTreeNode = Markdoc.transform(node, config);
  return (
    <div className={className}>
      {Markdoc.renderers.react(tree, React, { components: { Callout, BarChart, CodeBlock, Heading } })}
    </div>
  );
}
