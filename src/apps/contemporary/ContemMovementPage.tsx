import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, ZoomIn } from 'lucide-react';
import { contemDictionary, contemMovementById, contemPartById, resolveMovementImage } from '../../data';
import { useAppHref } from '../../lib/routing';
import { usePageMeta } from '../../lib/seo';
import { formatDigits, t } from '../../lib/text';
import { Lang } from '../../types/content';
import { LightboxModal } from '../../components/LightboxModal';
import { RichBlocks } from './RichBlocks';

interface Props {
  lang: Lang;
  isSaved: (id: string) => boolean;
  onToggleSave: (id: string) => void;
}

export function ContemMovementPage({ lang, isSaved, onToggleSave }: Props) {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const href = useAppHref();
  const [zoomOpen, setZoomOpen] = useState(false);

  const entry = slug ? contemMovementById.get(slug) : undefined;
  const loc = entry ? entry[lang] : undefined;
  const part = entry ? contemPartById.get(entry.part) : undefined;
  const img = entry ? resolveMovementImage(entry) : { full: '', thumb: '' };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [slug]);

  usePageMeta(
    loc
      ? `${loc.title} — ${t(lang, 'فرهنگ حرکت معاصر مهرآرا', 'MehrAra Contemporary Movement Dictionary')}`
      : t(lang, 'حرکت پیدا نشد', 'Movement not found'),
    loc?.caption || loc?.context || t(lang, 'مدخل فرهنگ حرکت رقص معاصر', 'Contemporary movement vocabulary entry'),
    lang,
  );

  if (!entry || !loc) {
    return (
      <div className="article-wrap card" style={{ textAlign: 'center', padding: '2.5rem' }}>
        <h1 className="section-title">{t(lang, 'حرکت پیدا نشد', 'Movement not found')}</h1>
        <Link to={href('/dictionary')} className="btn-primary" style={{ marginTop: '1rem' }}>
          {t(lang, 'بازگشت به فرهنگ حرکت', 'Back to Movement Dictionary')}
        </Link>
      </div>
    );
  }

  const saved = isSaved(entry.id);
  const idx = contemDictionary.entries.findIndex((e) => e.id === entry.id);
  const prev = idx > 0 ? contemDictionary.entries[idx - 1] : undefined;
  const next = idx >= 0 && idx < contemDictionary.entries.length - 1 ? contemDictionary.entries[idx + 1] : undefined;
  const seeRef = entry.seeEntry ? contemMovementById.get(entry.seeEntry) : undefined;

  return (
    <article className="article-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
          {lang === 'fa' ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
          {t(lang, 'بازگشت', 'Back')}
        </button>

        <button type="button" className={saved ? 'btn-primary' : 'btn-secondary'} onClick={() => onToggleSave(entry.id)}>
          <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
          {saved ? t(lang, 'ذخیره‌شده', 'Saved') : t(lang, 'ذخیره', 'Save')}
        </button>
      </div>

      <header style={{ marginBottom: '1.35rem' }}>
        <div className="pill-row" style={{ marginBottom: '0.5rem' }}>
          {entry.number > 0 && (
            <span className="badge">
              {t(lang, `مدخل ${formatDigits(entry.number, lang)}`, `NO. ${entry.number}`)}
            </span>
          )}
          {part && <span className="badge">{part[lang].short}</span>}
        </div>
        <h1 className="display-title" style={{ marginBottom: '0.25rem' }}>{loc.title}</h1>
        {loc.original && lang === 'fa' && (
          <p style={{ margin: '0 0 0.45rem', fontSize: '1.05rem', color: 'var(--accent-ink)', fontWeight: 500 }} dir="ltr">
            {loc.original}
          </p>
        )}
        {loc.context && (
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-soft)' }}>{loc.context}</p>
        )}
      </header>

      {/* Illustration Plate */}
      {img.full && (
        <figure className="card" style={{ margin: '0 0 1.25rem' }}>
          <button
            type="button"
            className="plate-frame"
            style={{ width: '100%', cursor: 'zoom-in', position: 'relative' }}
            onClick={() => setZoomOpen(true)}
            aria-label={t(lang, 'بزرگ‌نمایی تصویر', 'Zoom plate')}
          >
            <img src={img.full} alt={loc.title} style={{ maxHeight: '460px' }} />
            <span
              style={{
                position: 'absolute',
                bottom: '0.55rem',
                insetInlineEnd: '0.55rem',
                background: 'rgba(35,31,28,0.78)',
                color: '#fff',
                borderRadius: '8px',
                padding: '0.25rem 0.5rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                fontSize: '0.74rem',
              }}
            >
              <ZoomIn size={13} /> {t(lang, 'بزرگ‌نمایی', 'Zoom')}
            </span>
          </button>
          <figcaption style={{ marginTop: '0.85rem' }}>
            {loc.caption && <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.65, color: 'var(--ink)' }}>{loc.caption}</p>}
            {loc.imageKey && (
              <p style={{ margin: '0.45rem 0 0', fontSize: '0.84rem', lineHeight: 1.65, color: 'var(--ink-soft)' }}>
                {loc.imageKey}
              </p>
            )}
            {loc.seeAlso && (
              <p style={{ margin: '0.45rem 0 0', fontSize: '0.84rem', color: 'var(--accent-ink)' }}>
                {loc.seeAlso}
                {seeRef && (
                  <>
                    {' '}
                    <Link to={href(`/movement/${seeRef.id}`)} className="inline-link">
                      ({seeRef[lang].title})
                    </Link>
                  </>
                )}
              </p>
            )}
          </figcaption>
        </figure>
      )}

      {/* Body Blocks */}
      <div className="card" style={{ padding: 'clamp(1.2rem, 3vw, 1.85rem)' }}>
        <RichBlocks blocks={loc.blocks} lang={lang} />
      </div>

      {/* Footnoted Terms */}
      {loc.terms && loc.terms.length > 0 && (
        <section className="card" style={{ marginTop: '1.25rem' }}>
          <h2 className="section-title" style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>
            {t(lang, 'واژگان و اصطلاحات این مدخل', 'Key Terms in This Entry')}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {loc.terms.map((term, i) => (
              <div key={i} style={{ background: 'var(--bg)', borderRadius: '10px', padding: '0.7rem 0.9rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'baseline', marginBottom: '0.2rem' }}>
                  <strong>{term.term}</strong>
                  {term.en && <span style={{ fontSize: '0.84rem', color: 'var(--accent-ink)' }} dir="ltr">{term.en}</span>}
                </div>
                {term.meaning && <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-soft)', lineHeight: 1.6 }}>{term.meaning}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Prev / Next Movement */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem', marginTop: '1.25rem' }}>
        {prev && (
          <Link to={href(`/movement/${prev.id}`)} className="card card-interactive">
            <div className="eyebrow">{t(lang, 'مدخل قبلی', 'PREVIOUS')}</div>
            <strong>{prev[lang].title}</strong>
          </Link>
        )}
        {next && (
          <Link to={href(`/movement/${next.id}`)} className="card card-interactive">
            <div className="eyebrow">{t(lang, 'مدخل بعدی', 'NEXT')}</div>
            <strong>{next[lang].title}</strong>
          </Link>
        )}
      </div>

      {zoomOpen && img.full && (
        <LightboxModal
          src={img.full}
          alt={loc.title}
          caption={loc.caption || loc.imageKey}
          onClose={() => setZoomOpen(false)}
        />
      )}
    </article>
  );
}
