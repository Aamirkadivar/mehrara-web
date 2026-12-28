import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Minus, Plus } from 'lucide-react';
import { contemEntryById, contemPathById } from '../../data';
import { useAppHref } from '../../lib/routing';
import { usePageMeta } from '../../lib/seo';
import { formatDigits, t } from '../../lib/text';
import { Lang } from '../../types/content';
import { RichBlocks } from './RichBlocks';

const KIND_LABELS: Record<string, { fa: string; en: string }> = {
  chapter: { fa: 'فصل', en: 'Chapter' },
  artist: { fa: 'هنرمند و جریان', en: 'Artist & Community' },
  practice: { fa: 'شیوه و تمرین', en: 'Practice' },
  term: { fa: 'اصطلاح', en: 'Term' },
  reference: { fa: 'مرجع', en: 'Reference' },
};

interface Props {
  lang: Lang;
  isSaved: (id: string) => boolean;
  onToggleSave: (id: string) => void;
  isRead: (id: string) => boolean;
  onToggleRead: (id: string) => void;
  note: string;
  onNoteChange: (id: string, text: string) => void;
}

export function ContemReaderPage({
  lang,
  isSaved,
  onToggleSave,
  isRead,
  onToggleRead,
  note,
  onNoteChange,
}: Props) {
  const { slug } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const href = useAppHref();
  const [fontScale, setFontScale] = useState(1.02);

  const entry = slug ? contemEntryById.get(slug) : undefined;
  const loc = entry ? entry[lang] : undefined;
  const pathId = params.get('path');
  const activePath = pathId ? contemPathById.get(pathId) : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [slug]);

  usePageMeta(
    loc
      ? `${loc.title} — ${t(lang, 'دانشنامهٔ رقص معاصر مهرآرا', 'MehrAra Contemporary Dance Encyclopedia')}`
      : t(lang, 'مدخل پیدا نشد', 'Entry not found'),
    loc?.description || t(lang, 'مدخل دانشنامهٔ رقص معاصر مهرآرا', 'Contemporary dance encyclopedia article'),
    lang,
  );

  if (!entry || !loc) {
    return (
      <div className="article-wrap card" style={{ textAlign: 'center', padding: '2.5rem' }}>
        <h1 className="section-title">{t(lang, 'مدخل پیدا نشد', 'Entry not found')}</h1>
        <p className="lead-copy" style={{ margin: '0.75rem auto 1.25rem' }}>
          {t(lang, 'این مدخل در نسخهٔ رایگان وب وجود ندارد.', 'This entry is not available in the free web edition.')}
        </p>
        <Link to={href('/explore')} className="btn-primary">
          {t(lang, 'بازگشت به دانشنامه', 'Back to Encyclopedia')}
        </Link>
      </div>
    );
  }

  const saved = isSaved(entry.id);
  const read = isRead(entry.id);
  const relatedEntries = entry.related
    .map((id) => contemEntryById.get(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const pathIndex = activePath ? activePath.entries.indexOf(entry.id) : -1;
  const prevInPath = activePath && pathIndex > 0 ? contemEntryById.get(activePath.entries[pathIndex - 1]) : undefined;
  const nextInPath =
    activePath && pathIndex >= 0 && pathIndex < activePath.entries.length - 1
      ? contemEntryById.get(activePath.entries[pathIndex + 1])
      : undefined;

  return (
    <article className="article-wrap">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.65rem', marginBottom: '1.25rem' }}>
        <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
          {lang === 'fa' ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
          {t(lang, 'بازگشت', 'Back')}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setFontScale((s) => Math.max(0.88, Number((s - 0.08).toFixed(2))))}
            aria-label="Decrease font size"
          >
            <Minus size={14} /> A
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setFontScale((s) => Math.min(1.36, Number((s + 0.08).toFixed(2))))}
            aria-label="Increase font size"
          >
            <Plus size={14} /> A
          </button>
          <button type="button" className={read ? 'btn-primary' : 'btn-secondary'} onClick={() => onToggleRead(entry.id)}>
            <CheckCircle2 size={15} />
            {read ? t(lang, 'خوانده شد', 'Read') : t(lang, 'ثبت مطالعه', 'Mark read')}
          </button>
          <button type="button" className={saved ? 'btn-primary' : 'btn-secondary'} onClick={() => onToggleSave(entry.id)}>
            <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} />
            {saved ? t(lang, 'ذخیره‌شده', 'Saved') : t(lang, 'ذخیره', 'Save')}
          </button>
        </div>
      </div>

      {activePath && (
        <div className="card" style={{ background: 'var(--surface-alt)', marginBottom: '1.15rem', padding: '0.85rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <span className="eyebrow" style={{ margin: 0 }}>{t(lang, 'مسیر مطالعه', 'READING PATH')}</span>
            <div style={{ fontWeight: 600 }}>{activePath[lang].title}</div>
          </div>
          <Link to={href(`/path/${activePath.id}`)} className="text-link">
            {t(lang, 'مشاهدهٔ مسیر', 'View path')}
          </Link>
        </div>
      )}

      <header style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.55rem', flexWrap: 'wrap' }}>
          <span className="badge">{KIND_LABELS[entry.kind]?.[lang] || entry.kind}</span>
          {loc.minutes > 0 && (
            <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
              {formatDigits(loc.minutes, lang)} {t(lang, 'دقیقه مطالعه', 'min read')}
            </span>
          )}
        </div>
        <h1 className="display-title">{loc.title}</h1>
        {loc.description && <p className="lead-copy">{loc.description}</p>}
      </header>

      <div className="card" style={{ padding: 'clamp(1.2rem, 3vw, 2rem)' }}>
        <RichBlocks blocks={loc.blocks} lang={lang} excludeGlossaryId={entry.id} fontScale={fontScale} />
      </div>

      {/* Path Prev/Next */}
      {(prevInPath || nextInPath) && activePath && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem', marginTop: '1.25rem' }}>
          {prevInPath && (
            <Link to={href(`/entry/${prevInPath.id}?path=${activePath.id}`)} className="card card-interactive">
              <div className="eyebrow">{t(lang, 'مدخل قبلی در مسیر', 'PREVIOUS IN PATH')}</div>
              <strong>{prevInPath[lang].shortTitle || prevInPath[lang].title}</strong>
            </Link>
          )}
          {nextInPath && (
            <Link to={href(`/entry/${nextInPath.id}?path=${activePath.id}`)} className="card card-interactive">
              <div className="eyebrow">{t(lang, 'مدخل بعدی در مسیر', 'NEXT IN PATH')}</div>
              <strong>{nextInPath[lang].shortTitle || nextInPath[lang].title}</strong>
            </Link>
          )}
        </div>
      )}

      {/* Personal Note */}
      <section className="card" style={{ marginTop: '1.25rem' }}>
        <h2 className="section-title" style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
          {t(lang, 'یادداشت شخصی شما', 'Personal Note')}
        </h2>
        <p style={{ margin: '0 0 0.65rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
          {t(lang, 'فقط در مرورگر شما ذخیره می‌شود و می‌توانید از صفحهٔ کتابخانه خروجی بگیرید.', 'Stored only in your browser; exportable as Markdown from My Library.')}
        </p>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => onNoteChange(entry.id, e.target.value)}
          placeholder={t(lang, 'یادداشت خود دربارهٔ این مدخل را بنویسید…', 'Write your note about this entry…')}
          style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: '10px',
            border: '1px solid var(--border)',
            background: 'var(--bg)',
            color: 'var(--ink)',
            fontSize: '0.92rem',
            lineHeight: 1.6,
            resize: 'vertical',
          }}
        />
      </section>

      {/* Related Free Entries */}
      {relatedEntries.length > 0 && (
        <section className="card" style={{ marginTop: '1.25rem' }}>
          <h2 className="section-title" style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>
            {t(lang, 'مدخل‌های مرتبط', 'Related Entries')}
          </h2>
          <div className="pill-row">
            {relatedEntries.map((rel) => (
              <Link key={rel.id} to={href(`/entry/${rel.id}`)} className="chip" style={{ textDecoration: 'none' }}>
                {rel[lang].shortTitle || rel[lang].title}
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
