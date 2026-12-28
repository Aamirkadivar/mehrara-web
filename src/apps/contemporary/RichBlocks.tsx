import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { contemLibrary } from '../../data';
import { useAppHref } from '../../lib/routing';
import { t } from '../../lib/text';
import { ContentBlock, ContemGlossary, Lang, TextPart } from '../../types/content';

function buildGlossaryLookup() {
  const map = new Map<string, ContemGlossary>();
  for (const g of contemLibrary.glossary) {
    for (const alias of g.aliases) {
      map.set(alias.toLowerCase(), g);
      map.set(alias.replace(/\u200c/g, ' ').toLowerCase(), g);
    }
  }
  return map;
}

const glossaryLookup = buildGlossaryLookup();

export function RichBlocks({
  blocks,
  lang,
  excludeGlossaryId,
  fontScale = 1,
}: {
  blocks: ContentBlock[];
  lang: Lang;
  excludeGlossaryId?: string;
  fontScale?: number;
}) {
  const href = useAppHref();
  const [activeTerm, setActiveTerm] = useState<ContemGlossary | null>(null);

  const renderPart = (part: TextPart, idx: number) => {
    const content = part.text;

    if (part.link) {
      if (part.link.startsWith('#/entry/')) {
        const target = part.link.slice('#/entry/'.length);
        return (
          <Link key={idx} to={href(`/entry/${target}`)} className="inline-link">
            {part.bold ? <strong>{content}</strong> : part.italic ? <em>{content}</em> : content}
          </Link>
        );
      }
      if (part.link.startsWith('dict:')) {
        const target = part.link.slice('dict:'.length);
        return (
          <Link key={idx} to={href(`/movement/${target}`)} className="inline-link">
            {part.bold ? <strong>{content}</strong> : part.italic ? <em>{content}</em> : content}
          </Link>
        );
      }
      if (part.link.startsWith('http://') || part.link.startsWith('https://')) {
        return (
          <a key={idx} href={part.link} target="_blank" rel="noopener noreferrer" className="inline-link">
            {content}
          </a>
        );
      }
    }

    // Check if bold text matches a glossary term
    if (part.bold) {
      const hit = glossaryLookup.get(content.trim().toLowerCase());
      if (hit && hit.id !== excludeGlossaryId) {
        return (
          <button
            key={idx}
            type="button"
            className="glossary-trigger"
            onClick={() => setActiveTerm(hit)}
          >
            {content}
          </button>
        );
      }
      return <strong key={idx}>{content}</strong>;
    }

    if (part.italic) return <em key={idx}>{content}</em>;
    return <span key={idx}>{content}</span>;
  };

  const rendered = useMemo(
    () =>
      blocks.map((block, i) => {
        const children = block.parts.map((p, j) => renderPart(p, j));
        switch (block.kind) {
          case 'h2':
          case 'heading':
            return <h2 key={i} id={block.id}>{children}</h2>;
          case 'h3':
          case 'subheading':
            return <h3 key={i} id={block.id}>{children}</h3>;
          case 'quote':
          case 'callout':
          case 'note':
            return <blockquote key={i}>{children}</blockquote>;
          case 'bullet':
          case 'li':
            return (
              <p key={i} style={{ paddingInlineStart: '1.1rem', position: 'relative' }}>
                <span style={{ position: 'absolute', insetInlineStart: 0, color: 'var(--accent)' }}>•</span>
                {children}
              </p>
            );
          default:
            return <p key={i}>{children}</p>;
        }
      }),
    [blocks, excludeGlossaryId],
  );

  return (
    <>
      <div className="prose" style={{ fontSize: `${fontScale}rem` }}>
        {rendered}
      </div>

      {activeTerm && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setActiveTerm(null)}>
          <div className="modal-card" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
              <span className="eyebrow" style={{ margin: 0 }}>{t(lang, 'اصطلاح کلیدی', 'GLOSSARY TERM')}</span>
              <button type="button" className="icon-btn" onClick={() => setActiveTerm(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', margin: '0 0 0.6rem' }}>
              {activeTerm.aliases[0]}
            </h3>
            <p style={{ margin: '0 0 1.1rem', lineHeight: 1.75, color: 'var(--ink-soft)' }}>
              {activeTerm.meaningFa}
            </p>
            <Link
              to={href(`/entry/${activeTerm.id}`)}
              className="btn-primary"
              onClick={() => setActiveTerm(null)}
            >
              {t(lang, 'خواندن مدخل کامل', 'Read full term entry')}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
