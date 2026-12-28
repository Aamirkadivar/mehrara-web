import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, BookOpen, ExternalLink, ZoomIn } from 'lucide-react';
import { balletById, balletCategoryById } from '../../data';
import { useAppHref } from '../../lib/routing';
import { usePageMeta } from '../../lib/seo';
import { formatDigits, t } from '../../lib/text';
import { BalletFigure, BalletLine, Lang } from '../../types/content';
import { LightboxModal } from '../../components/LightboxModal';

const LANG_NAMES: Record<string, { en: string; fa: string }> = {
  fr: { en: 'French', fa: 'فرانسوی' },
  fa: { en: 'Persian', fa: 'فارسی' },
  en: { en: 'English', fa: 'انگلیسی' },
  it: { en: 'Italian', fa: 'ایتالیایی' },
  da: { en: 'Danish', fa: 'دانمارکی' },
  es: { en: 'Spanish', fa: 'اسپانیایی' },
  de: { en: 'German', fa: 'آلمانی' },
  ru: { en: 'Russian', fa: 'روسی' },
};

function renderMarkdown(md: string) {
  const lines = md.split(/\r?\n/);
  const blocks: Array<{ type: 'h2' | 'h3' | 'p' | 'li'; text: string }> = [];
  let para: string[] = [];

  const flushPara = () => {
    if (para.length) {
      blocks.push({ type: 'p', text: para.join(' ') });
      para = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushPara();
      continue;
    }
    if (line.startsWith('### ')) {
      flushPara();
      blocks.push({ type: 'h3', text: line.slice(4).trim() });
    } else if (line.startsWith('## ')) {
      flushPara();
      blocks.push({ type: 'h2', text: line.slice(3).trim() });
    } else if (line.startsWith('# ')) {
      flushPara();
      // Skip duplicate H1 title
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      flushPara();
      blocks.push({ type: 'li', text: line.slice(2).trim() });
    } else {
      para.push(line);
    }
  }
  flushPara();

  const renderInline = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={idx}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={idx}>{part.slice(1, -1)}</em>;
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="prose">
      {blocks.map((b, i) => {
        if (b.type === 'h2') return <h2 key={i}>{renderInline(b.text)}</h2>;
        if (b.type === 'h3') return <h3 key={i}>{renderInline(b.text)}</h3>;
        if (b.type === 'li') {
          return (
            <p key={i} style={{ paddingInlineStart: '1rem', position: 'relative' }}>
              <span style={{ position: 'absolute', insetInlineStart: 0, color: 'var(--accent)' }}>•</span>
              {renderInline(b.text)}
            </p>
          );
        }
        return <p key={i}>{renderInline(b.text)}</p>;
      })}
    </div>
  );
}

function ClaimList({ title, lines }: { title: string; lines: BalletLine[] }) {
  if (!lines.length) return null;
  return (
    <section className="card" style={{ marginTop: '1.15rem' }}>
      <h2 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>{title}</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
        {lines.map((line, i) => (
          <div key={i} style={{ borderBottom: i < lines.length - 1 ? '1px solid var(--border)' : 'none', paddingBottom: i < lines.length - 1 ? '0.7rem' : 0 }}>
            <p style={{ margin: 0, lineHeight: 1.75 }}>{line.text}</p>
            {(line.citation || line.evidenceMark) && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.35rem', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {line.evidenceMark && <span className="badge">{line.evidenceMark}</span>}
                {line.citation && <span>{line.citation}</span>}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

interface BalletEntryPageProps {
  lang: Lang;
  isSaved: (id: string) => boolean;
  onToggleSave: (id: string) => void;
  onRecordView: (id: string) => void;
}

export function BalletEntryPage({ lang, isSaved, onToggleSave, onRecordView }: BalletEntryPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const href = useAppHref();
  const navigate = useNavigate();
  const [lightbox, setLightbox] = useState<BalletFigure | null>(null);

  const entry = slug ? balletById.get(slug) : undefined;
  const loc = entry ? entry[lang] : undefined;
  const cat = entry ? balletCategoryById.get(entry.categoryId) : undefined;

  useEffect(() => {
    if (entry) {
      onRecordView(entry.id);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [entry, onRecordView]);

  const metaTitle = loc
    ? `${loc.name} — ${t(lang, 'فرهنگ باله مهرآرا', 'MehrAra Ballet Dictionary')}`
    : t(lang, 'مدخل پیدا نشد — فرهنگ باله مهرآرا', 'Entry not found — MehrAra Ballet Dictionary');
  const metaDesc = loc?.shortDefinition || loc?.definition[0]?.text || t(lang, 'مدخل فرهنگ باله کلاسیک مهرآرا', 'Classical ballet dictionary entry');
  usePageMeta(metaTitle, metaDesc, lang);

  const saved = entry ? isSaved(entry.id) : false;

  const hasStructured = useMemo(() => {
    if (!loc) return false;
    return (
      loc.definition.length > 0 ||
      loc.execution.length > 0 ||
      loc.teaching.length > 0 ||
      loc.variants.length > 0 ||
      loc.historical.length > 0
    );
  }, [loc]);

  if (!entry || !loc) {
    return (
      <div className="article-wrap card" style={{ textAlign: 'center', padding: '2.5rem' }}>
        <h1 className="section-title">{t(lang, 'مدخل پیدا نشد', 'Entry not found')}</h1>
        <p className="lead-copy" style={{ margin: '0.75rem auto 1.25rem' }}>
          {t(lang, 'این مدخل در نسخهٔ رایگان وب وجود ندارد.', 'This entry is not available in the free web dictionary.')}
        </p>
        <Link to={href('/explore')} className="btn-primary">
          {t(lang, 'بازگشت به فرهنگ', 'Back to Dictionary')}
        </Link>
      </div>
    );
  }

  return (
    <article className="article-wrap">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
          {lang === 'fa' ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
          {t(lang, 'بازگشت', 'Back')}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {cat && (
            <Link to={href(`/category/${cat.id}`)} className="badge" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
              {cat.name[lang]}
            </Link>
          )}
          <button
            type="button"
            className={saved ? 'btn-primary' : 'btn-secondary'}
            onClick={() => onToggleSave(entry.id)}
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
            {saved ? t(lang, 'ذخیره‌شده', 'Saved') : t(lang, 'ذخیره', 'Save')}
          </button>
        </div>
      </div>

      {/* Header */}
      <header style={{ marginBottom: '1.5rem' }}>
        {loc.subcategory && <p className="eyebrow">{loc.subcategory}</p>}
        <h1 className="display-title" style={{ marginBottom: '0.35rem' }}>{loc.name}</h1>
        {loc.gloss && (
          <p style={{ margin: '0 0 0.75rem', fontSize: '1.1rem', color: 'var(--accent-ink)', fontWeight: 500 }}>
            {loc.gloss}
          </p>
        )}
        {loc.shortDefinition && (
          <p className="lead-copy" style={{ color: 'var(--ink)' }}>{loc.shortDefinition}</p>
        )}
      </header>

      {/* Figures / Plates */}
      {loc.figures.length > 0 && (
        <section style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: loc.figures.length > 1 ? 'repeat(auto-fit, minmax(260px, 1fr))' : '1fr', gap: '1rem' }}>
            {loc.figures.map((fig) => (
              <figure key={`${fig.number}-${fig.image.src}`} className="card" style={{ margin: 0 }}>
                <button
                  type="button"
                  onClick={() => setLightbox(fig)}
                  className="plate-frame"
                  style={{ width: '100%', cursor: 'zoom-in', position: 'relative' }}
                  aria-label={t(lang, 'بزرگ‌نمایی تصویر', 'Zoom illustration')}
                >
                  <img src={fig.image.src} alt={fig.label || loc.name} loading="lazy" />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '0.5rem',
                      insetInlineEnd: '0.5rem',
                      background: 'rgba(63,43,38,0.75)',
                      color: '#fff',
                      borderRadius: '8px',
                      padding: '0.25rem 0.45rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontSize: '0.72rem',
                    }}
                  >
                    <ZoomIn size={13} />
                    {t(lang, 'بزرگ‌نمایی', 'Zoom')}
                  </span>
                </button>
                <figcaption style={{ marginTop: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <strong style={{ fontSize: '0.9rem' }}>
                      {t(lang, `نگارهٔ ${formatDigits(fig.number, lang)}`, `Figure ${fig.number}`)}
                      {fig.label ? ` · ${fig.label}` : ''}
                    </strong>
                    {fig.scopeName && <span className="badge">{fig.scopeName}</span>}
                  </div>
                  {fig.caption && <p style={{ margin: '0.25rem 0 0', fontSize: '0.86rem', lineHeight: 1.65, color: 'var(--ink-soft)' }}>{fig.caption}</p>}
                  {fig.technicalNote && <p style={{ margin: '0.35rem 0 0', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>{fig.technicalNote}</p>}
                  {fig.schoolNote && <p style={{ margin: '0.35rem 0 0', fontSize: '0.82rem', color: 'var(--accent-ink)' }}>{fig.schoolNote}</p>}
                  {fig.footnote && <p style={{ margin: '0.35rem 0 0', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{fig.footnote}</p>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Reading Guide (Book Markdown) */}
      {loc.bookMarkdown && (
        <section className="card" style={{ background: 'var(--surface-lining)', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: 'var(--accent-ink)' }}>
            <BookOpen size={18} />
            <span className="eyebrow" style={{ margin: 0 }}>{t(lang, 'راهنمای مطالعه', 'READING GUIDE')}</span>
          </div>
          {renderMarkdown(loc.bookMarkdown)}
        </section>
      )}

      {/* Multilingual Names */}
      {loc.names.length > 0 && (
        <section className="card" style={{ marginBottom: '1.25rem' }}>
          <h2 className="section-title" style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>
            {t(lang, 'نام‌ها در زبان‌های دیگر', 'Names & Equivalents')}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.65rem' }}>
            {loc.names.map((nl) => (
              <div key={nl.lang} style={{ background: 'var(--bg)', borderRadius: '10px', padding: '0.6rem 0.8rem' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-ink)', marginBottom: '0.2rem' }}>
                  {LANG_NAMES[nl.lang]?.[lang] || nl.lang.toUpperCase()}
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{nl.values.join(' · ')}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Structured Reference Sections */}
      {hasStructured && (
        <>
          <ClaimList title={t(lang, 'تعریف مرجع', 'Definition')} lines={loc.definition} />
          <ClaimList title={t(lang, 'اجرا و تکنیک', 'Execution')} lines={loc.execution} />
          <ClaimList title={t(lang, 'نکات آموزشی', 'Teaching Notes')} lines={loc.teaching} />
          <ClaimList title={t(lang, 'مقایسهٔ مکتب‌ها', 'Across Schools')} lines={loc.schoolSummary} />

          {loc.variants.length > 0 && (
            <section className="card" style={{ marginTop: '1.15rem' }}>
              <h2 className="section-title" style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>
                {t(lang, 'روایت مکتب‌ها و سبک‌ها', 'School Variants')}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                {loc.variants.map((v, idx) => (
                  <div key={idx} style={{ background: 'var(--bg)', borderRadius: '12px', padding: '0.9rem 1rem' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem' }}>
                      <strong>{v.scopeName}</strong>
                      {v.nameInScope && <span className="badge">{v.nameInScope}</span>}
                      {v.form && <span style={{ fontSize: '0.82rem', color: 'var(--ink-soft)' }}>{v.form}</span>}
                    </div>
                    {v.lines.map((line, j) => (
                      <p key={j} style={{ margin: j > 0 ? '0.45rem 0 0' : 0, fontSize: '0.92rem', lineHeight: 1.7 }}>
                        {line.text}
                        {line.citation && (
                          <span style={{ display: 'block', fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
                            {line.citation}
                          </span>
                        )}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          )}

          <ClaimList title={t(lang, 'پیشینهٔ تاریخی', 'Historical Notes')} lines={loc.historical} />
        </>
      )}

      {/* Related Free Terms */}
      {loc.related.length > 0 && (
        <section className="card" style={{ marginTop: '1.25rem' }}>
          <h2 className="section-title" style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>
            {t(lang, 'مدخل‌های مرتبط', 'Related Terms')}
          </h2>
          <div className="pill-row">
            {loc.related.map((rel) => (
              <Link key={rel.id} to={href(`/entry/${rel.id}`)} className="chip" style={{ textDecoration: 'none' }}>
                <span>{rel.name}</span>
                <ExternalLink size={12} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {lightbox && (
        <LightboxModal
          src={lightbox.image.src}
          alt={lightbox.label || loc.name}
          caption={lightbox.caption}
          onClose={() => setLightbox(null)}
        />
      )}
    </article>
  );
}
