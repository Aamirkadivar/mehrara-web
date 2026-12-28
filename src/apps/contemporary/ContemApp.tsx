import { useMemo, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  Compass,
  Download,
  Home,
  Info,
  Map as MapIcon,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  contemDictionary,
  contemEntryById,
  contemLibrary,
  contemMovementById,
  contemPartById,
  contemPathById,
  resolveMovementImage,
} from '../../data';
import { BasePathContext, useAppHref } from '../../lib/routing';
import { usePageMeta } from '../../lib/seo';
import { useAppLang, usePersistedState, useStringList } from '../../lib/storage';
import { foldText, formatDigits, t } from '../../lib/text';
import { ContemEntry, Lang, MovementEntry } from '../../types/content';
import { ContemMovementPage } from './ContemMovementPage';
import { ContemReaderPage } from './ContemReaderPage';
import { RichBlocks } from './RichBlocks';

const KIND_FILTERS = [
  { id: 'all', fa: 'همه', en: 'All' },
  { id: 'chapter', fa: 'فصل‌ها', en: 'Chapters' },
  { id: 'term', fa: 'اصطلاحات', en: 'Terms' },
  { id: 'artist', fa: 'هنرمندان', en: 'Artists' },
  { id: 'practice', fa: 'شیوه‌ها', en: 'Practices' },
  { id: 'reference', fa: 'مراجع', en: 'References' },
] as const;

function EntryCard({ entry, lang, pathId }: { entry: ContemEntry; lang: Lang; pathId?: string }) {
  const href = useAppHref();
  const loc = entry[lang];
  const target = pathId ? `/entry/${entry.id}?path=${pathId}` : `/entry/${entry.id}`;
  return (
    <Link to={href(target)} className="card card-interactive">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem' }}>
        <span className="badge">{KIND_FILTERS.find((k) => k.id === entry.kind)?.[lang] || entry.kind}</span>
        {loc.minutes > 0 && (
          <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
            {formatDigits(loc.minutes, lang)} {t(lang, 'دقیقه', 'min')}
          </span>
        )}
      </div>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.12rem', margin: '0 0 0.4rem', lineHeight: 1.38 }}>
        {loc.title}
      </h3>
      {loc.description && (
        <p style={{ margin: 0, fontSize: '0.86rem', lineHeight: 1.6, color: 'var(--ink-soft)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {loc.description}
        </p>
      )}
    </Link>
  );
}

function MovementCard({ entry, lang }: { entry: MovementEntry; lang: Lang }) {
  const href = useAppHref();
  const loc = entry[lang];
  const part = contemPartById.get(entry.part);
  const img = resolveMovementImage(entry);

  return (
    <Link to={href(`/movement/${entry.id}`)} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', padding: '0.95rem' }}>
      {img.thumb && (
        <div className="plate-frame" style={{ height: '148px' }}>
          <img src={img.thumb} alt={loc.title} loading="lazy" style={{ maxHeight: '132px' }} />
        </div>
      )}
      <div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.3rem' }}>
          {entry.number > 0 && <span className="badge">{t(lang, `مدخل ${formatDigits(entry.number, lang)}`, `NO. ${entry.number}`)}</span>}
          {part && <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>{part[lang].short}</span>}
        </div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', margin: '0.15rem 0' }}>{loc.title}</h3>
        {loc.original && lang === 'fa' && (
          <div style={{ fontSize: '0.8rem', color: 'var(--accent-ink)' }} dir="ltr">{loc.original}</div>
        )}
      </div>
    </Link>
  );
}

function ContemHome({ lang }: { lang: Lang }) {
  const href = useAppHref();
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  usePageMeta(
    t(lang, 'دانشنامهٔ رقص معاصر مهرآرا — نسخهٔ وب رایگان', 'MehrAra Contemporary Dance Encyclopedia — Free Web Edition'),
    t(
      lang,
      '۵۹ مدخل دانشنامه‌ای رایگان (۱۶ فصل، ۳۵ اصطلاح، هنرمندان و شیوه‌ها)، ۵ مسیر مطالعه و ۹۸ مدخل مصور فرهنگ حرکت معاصر.',
      '59 free encyclopedia entries (16 chapters, 35 terms, artists & practices), 5 reading paths, and all 98 illustrated contemporary movement dictionary entries.',
    ),
    lang,
  );

  const featuredChapters = useMemo(
    () => contemLibrary.entries.filter((e) => e.kind === 'chapter').slice(0, 6),
    [],
  );
  const featuredMovements = useMemo(
    () => contemDictionary.entries.slice(0, 6),
    [],
  );

  return (
    <div>
      {/* Editorial Hero */}
      <section className="card" style={{ background: 'var(--spotlight-bg)', color: 'var(--spotlight-fg)', padding: 'clamp(1.4rem, 3.2vw, 2.4rem)', border: 'none' }}>
        <p className="eyebrow" style={{ color: 'var(--spotlight-accent)' }}>
          {t(lang, 'دانشنامهٔ دوزبانهٔ رقص معاصر', 'BILINGUAL CONTEMPORARY DANCE ENCYCLOPEDIA')}
        </p>
        <h1 className="display-title" style={{ color: 'var(--spotlight-fg)' }}>
          {t(lang, 'دانش، در حرکت.', 'Knowledge, in motion.')}
        </h1>
        <p className="lead-copy" style={{ color: 'var(--spotlight-muted)' }}>
          {t(
            lang,
            'دسترسی آزاد به ۱۶ فصل مرجع، ۳۵ اصطلاح کلیدی، پرونده‌های هنرمندان و شیوه‌های پایه، ۵ مسیر مطالعه و مجموعهٔ کامل ۹۸ حرکت مصور رقص معاصر.',
            'Open access to 16 reference chapters, 35 key terms, foundational artist & practice profiles, 5 reading paths, and the complete 98-entry illustrated Contemporary Movement Vocabulary.',
          )}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate(href(`/explore${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`));
          }}
          style={{ marginTop: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}
        >
          <div className="search-box" style={{ flex: '1 1 260px' }}>
            <Search size={18} className="search-icon" />
            <input
              type="search"
              className="search-input"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t(lang, 'جست‌وجو در دانشنامه (مثلاً فلورورک، پینا باوش، بداهه‌پردازی)…', 'Search encyclopedia (e.g. Floor work, Pina Bausch, Improvisation)…')}
            />
          </div>
          <button type="submit" className="btn-primary" style={{ background: 'var(--spotlight-accent)', color: '#1C1511' }}>
            {t(lang, 'جست‌وجو', 'Search')}
          </button>
        </form>

        <div className="pill-row" style={{ marginTop: '1.25rem' }}>
          <span className="badge" style={{ background: 'rgba(221,169,141,0.18)', color: 'var(--spotlight-accent)' }}>
            {formatDigits(contemLibrary.entries.length, lang)} {t(lang, 'مدخل دانشنامه', 'Encyclopedia Entries')}
          </span>
          <span className="badge" style={{ background: 'rgba(221,169,141,0.18)', color: 'var(--spotlight-accent)' }}>
            {formatDigits(contemDictionary.entries.length, lang)} {t(lang, 'حرکت مصور', 'Illustrated Movements')}
          </span>
          <span className="badge" style={{ background: 'rgba(221,169,141,0.18)', color: 'var(--spotlight-accent)' }}>
            {formatDigits(contemLibrary.routes.length, lang)} {t(lang, 'مسیر مطالعه', 'Reading Paths')}
          </span>
        </div>
      </section>

      {/* Reading Paths Preview */}
      <div className="section-header">
        <h2 className="section-title">{t(lang, 'مسیرهای مطالعه', 'Reading Paths')}</h2>
        <Link to={href('/paths')} className="text-link">{t(lang, 'همهٔ مسیرها', 'All paths')}</Link>
      </div>
      <div className="grid-cards">
        {contemLibrary.routes.map((r) => (
          <Link key={r.id} to={href(`/path/${r.id}`)} className="card card-interactive">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
              <span className="badge">{r[lang].tag}</span>
              <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                {formatDigits(r.entries.length, lang)} {t(lang, 'مدخل', 'entries')}
              </span>
            </div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.14rem', margin: '0 0 0.35rem' }}>{r[lang].title}</h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-soft)', lineHeight: 1.6 }}>{r[lang].subtitle}</p>
          </Link>
        ))}
      </div>

      {/* Movement Dictionary Preview */}
      <div className="section-header">
        <h2 className="section-title">{t(lang, 'فرهنگ مصور حرکت معاصر', 'Contemporary Movement Dictionary')}</h2>
        <Link to={href('/dictionary')} className="text-link">
          {t(lang, 'مشاهدهٔ همهٔ ۹۸ حرکت', 'Explore all 98 movements')}
        </Link>
      </div>
      <div className="grid-cards">
        {featuredMovements.map((m) => (
          <MovementCard key={m.id} entry={m} lang={lang} />
        ))}
      </div>

      {/* Chapters Preview */}
      <div className="section-header">
        <h2 className="section-title">{t(lang, 'فصل‌های دانشنامه', 'Encyclopedia Chapters')}</h2>
        <Link to={href('/explore?kind=chapter')} className="text-link">
          {t(lang, 'همهٔ ۱۶ فصل', 'All 16 chapters')}
        </Link>
      </div>
      <div className="grid-cards">
        {featuredChapters.map((e) => (
          <EntryCard key={e.id} entry={e} lang={lang} />
        ))}
      </div>
    </div>
  );
}

function ContemExplore({ lang }: { lang: Lang }) {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [kind, setKind] = useState(params.get('kind') || 'all');

  usePageMeta(
    t(lang, 'کاوش در دانشنامه — مهرآرا', 'Explore Encyclopedia — MehrAra'),
    t(lang, 'جست‌وجو و فیلتر در ۵۹ مدخل رایگان دانشنامهٔ رقص معاصر مهرآرا.', 'Search and filter all 59 free contemporary dance encyclopedia entries.'),
    lang,
  );

  const filtered = useMemo(() => {
    const words = foldText(query).split(' ').filter(Boolean);
    return contemLibrary.entries
      .filter((e) => (kind === 'all' ? true : e.kind === kind))
      .map((e) => {
        if (!words.length) return { entry: e, score: 1 };
        const titleIdx = foldText(`${e.fa.title} ${e.en.title} ${e.fa.shortTitle} ${e.en.shortTitle}`);
        const bodyIdx = foldText(
          `${e.fa.description} ${e.en.description} ` +
            e.fa.blocks.map((b) => b.parts.map((p) => p.text).join('')).join(' ') +
            ' ' +
            e.en.blocks.map((b) => b.parts.map((p) => p.text).join('')).join(' '),
        );
        const matches = words.every((w) => titleIdx.includes(w) || bodyIdx.includes(w));
        if (!matches) return { entry: e, score: -1 };
        const score = words.length + 9 * words.filter((w) => titleIdx.includes(w)).length;
        return { entry: e, score };
      })
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.entry);
  }, [query, kind]);

  return (
    <div>
      <p className="eyebrow">{t(lang, 'دانشنامهٔ رقص معاصر', 'ENCYCLOPEDIA INDEX')}</p>
      <h1 className="display-title">{t(lang, 'کاوش در دانشنامه', 'Explore Encyclopedia')}</h1>

      <div style={{ margin: '1rem 0 1.15rem' }}>
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              const next = new URLSearchParams(params);
              if (e.target.value) next.set('q', e.target.value);
              else next.delete('q');
              setParams(next, { replace: true });
            }}
            placeholder={t(lang, 'جست‌وجو در عنوان و متن مدخل‌ها…', 'Search titles and full text…')}
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="pill-row" style={{ marginBottom: '1.15rem' }}>
        {KIND_FILTERS.map((f) => {
          const count = f.id === 'all' ? contemLibrary.entries.length : contemLibrary.entries.filter((e) => e.kind === f.id).length;
          return (
            <button
              key={f.id}
              type="button"
              className={`chip ${kind === f.id ? 'active' : ''}`}
              onClick={() => setKind(f.id)}
            >
              {f[lang]} ({formatDigits(count, lang)})
            </button>
          );
        })}
      </div>

      <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginBottom: '1rem' }}>
        {formatDigits(filtered.length, lang)} {t(lang, 'مدخل', 'entries')}
      </p>

      <div className="grid-cards">
        {filtered.map((e) => (
          <EntryCard key={e.id} entry={e} lang={lang} />
        ))}
      </div>
    </div>
  );
}

function ContemDictionaryIndex({ lang }: { lang: Lang }) {
  const [query, setQuery] = useState('');
  const [partId, setPartId] = useState('all');

  usePageMeta(
    t(lang, 'فرهنگ حرکت رقص معاصر — مهرآرا', 'Contemporary Movement Dictionary — MehrAra'),
    t(lang, '۹۸ حرکت و شیوهٔ رقص معاصر با توضیح دوزبانه و تصویر آموزشی.', 'All 98 contemporary movements and practices with bilingual descriptions and illustrations.'),
    lang,
  );

  const activePart = partId !== 'all' ? contemPartById.get(partId) : undefined;

  const filtered = useMemo(() => {
    const words = foldText(query).split(' ').filter(Boolean);
    return contemDictionary.entries
      .filter((e) => (partId === 'all' ? true : e.part === partId))
      .map((e) => {
        if (!words.length) return { entry: e, score: 1 };
        const titleIdx = foldText(`${e.fa.title} ${e.fa.original || ''} ${e.en.title}`);
        const bodyIdx = foldText(
          e.fa.blocks.map((b) => b.parts.map((p) => p.text).join('')).join(' ') +
            ' ' +
            e.en.blocks.map((b) => b.parts.map((p) => p.text).join('')).join(' '),
        );
        const matches = words.every((w) => titleIdx.includes(w) || bodyIdx.includes(w));
        if (!matches) return { entry: e, score: -1 };
        const score = words.length + 9 * words.filter((w) => titleIdx.includes(w)).length;
        return { entry: e, score };
      })
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.entry);
  }, [query, partId]);

  return (
    <div>
      <p className="eyebrow">{t(lang, 'واژگان حرکت در رقص معاصر', 'CONTEMPORARY MOVEMENT VOCABULARY')}</p>
      <h1 className="display-title">{t(lang, 'فرهنگ حرکت', 'Movement Dictionary')}</h1>
      <p className="lead-copy" style={{ marginBottom: '1rem' }}>
        {t(
          lang,
          '۹۸ حرکت و شیوه در ۱۰ بخش موضوعی، هرکدام با توضیح دوزبانه و نگارهٔ آموزشی.',
          '98 movements and practices across 10 thematic parts, each with bilingual descriptions and illustrated plates.',
        )}
      </p>

      <div style={{ margin: '1rem 0 1.15rem' }}>
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'جست‌وجوی حرکت (مثلاً فلورورک، اسپیرال، Gaga، Spiral)…', 'Search movements (e.g. Floor work, Spiral, Gaga)…')}
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="pill-row" style={{ marginBottom: '1.15rem' }}>
        <button type="button" className={`chip ${partId === 'all' ? 'active' : ''}`} onClick={() => setPartId('all')}>
          {t(lang, 'همهٔ بخش‌ها', 'All Parts')} ({formatDigits(contemDictionary.entries.length, lang)})
        </button>
        {contemDictionary.parts.map((p) => {
          const count = contemDictionary.entries.filter((e) => e.part === p.id).length;
          return (
            <button
              key={p.id}
              type="button"
              className={`chip ${partId === p.id ? 'active' : ''}`}
              onClick={() => setPartId(p.id)}
            >
              {p[lang].short} ({formatDigits(count, lang)})
            </button>
          );
        })}
      </div>

      {activePart && activePart[lang].intro.length > 0 && (
        <div className="card" style={{ background: 'var(--surface-alt)', marginBottom: '1.25rem' }}>
          <h2 className="section-title" style={{ fontSize: '1.18rem', marginBottom: '0.5rem' }}>{activePart[lang].title}</h2>
          <RichBlocks blocks={activePart[lang].intro} lang={lang} />
        </div>
      )}

      <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginBottom: '1rem' }}>
        {formatDigits(filtered.length, lang)} {t(lang, 'حرکت', 'movements')}
      </p>

      <div className="grid-cards">
        {filtered.map((m) => (
          <MovementCard key={m.id} entry={m} lang={lang} />
        ))}
      </div>
    </div>
  );
}

function ContemPaths({ lang, readIds }: { lang: Lang; readIds: string[] }) {
  const href = useAppHref();
  usePageMeta(
    t(lang, 'مسیرهای مطالعه — دانشنامهٔ رقص معاصر مهرآرا', 'Reading Paths — MehrAra Contemporary Dance Encyclopedia'),
    t(lang, '۵ مسیر پیشنهادی مطالعه در دانشنامهٔ رقص معاصر.', '5 curated reading paths through the Contemporary Dance Encyclopedia.'),
    lang,
  );

  return (
    <div>
      <p className="eyebrow">{t(lang, 'پیشنهادهای مطالعه', 'CURATED READING PATHS')}</p>
      <h1 className="display-title">{t(lang, 'مسیرهای مطالعه', 'Reading Paths')}</h1>
      <p className="lead-copy" style={{ marginBottom: '1.5rem' }}>
        {t(
          lang,
          'مسیرها پیشنهاد مطالعه‌اند، نه برنامهٔ تمرین جسمانی یا رتبه‌بندی توانایی.',
          'Paths are reading suggestions, not physical training plans or rankings of ability.',
        )}
      </p>

      <div className="grid-2">
        {contemLibrary.routes.map((r) => {
          const done = r.entries.filter((id) => readIds.includes(id)).length;
          return (
            <Link key={r.id} to={href(`/path/${r.id}`)} className="card card-interactive">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span className="badge">{r[lang].tag}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  {formatDigits(done, lang)} / {formatDigits(r.entries.length, lang)} {t(lang, 'خوانده‌شده', 'read')}
                </span>
              </div>
              <h2 className="section-title" style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>{r[lang].title}</h2>
              <p style={{ margin: '0 0 0.5rem', fontWeight: 500, color: 'var(--accent-ink)', fontSize: '0.9rem' }}>{r[lang].subtitle}</p>
              <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.65, color: 'var(--ink-soft)' }}>{r[lang].description}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function ContemPathDetail({ lang }: { lang: Lang }) {
  const { slug } = useParams<{ slug: string }>();
  const href = useAppHref();
  const path = slug ? contemPathById.get(slug) : undefined;

  usePageMeta(
    path
      ? `${path[lang].title} — ${t(lang, 'دانشنامهٔ رقص معاصر مهرآرا', 'MehrAra Encyclopedia')}`
      : t(lang, 'مسیر پیدا نشد', 'Path not found'),
    path?.[lang].description || '',
    lang,
  );

  if (!path) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
        <p>{t(lang, 'مسیر پیدا نشد.', 'Reading path not found.')}</p>
        <Link to={href('/paths')} className="btn-primary">{t(lang, 'همهٔ مسیرها', 'All paths')}</Link>
      </div>
    );
  }

  const entries = path.entries
    .map((id) => contemEntryById.get(id))
    .filter((e): e is ContemEntry => Boolean(e));

  return (
    <div>
      <span className="badge">{path[lang].tag}</span>
      <h1 className="display-title" style={{ marginTop: '0.5rem' }}>{path[lang].title}</h1>
      <p className="lead-copy" style={{ marginBottom: '0.5rem', color: 'var(--accent-ink)', fontWeight: 500 }}>
        {path[lang].subtitle}
      </p>
      <p className="lead-copy" style={{ marginBottom: '1.5rem' }}>{path[lang].description}</p>

      <div className="grid-cards">
        {entries.map((e) => (
          <EntryCard key={e.id} entry={e} lang={lang} pathId={path.id} />
        ))}
      </div>
    </div>
  );
}

function ContemSaved({
  lang,
  savedEntryIds,
  savedMoveIds,
  notes,
}: {
  lang: Lang;
  savedEntryIds: string[];
  savedMoveIds: string[];
  notes: Record<string, string>;
}) {
  const href = useAppHref();
  usePageMeta(
    t(lang, 'کتابخانهٔ من — دانشنامهٔ رقص معاصر مهرآرا', 'My Library — MehrAra Contemporary Dance Encyclopedia'),
    t(lang, 'مدخل‌ها و حرکت‌های ذخیره‌شده و یادداشت‌های شخصی شما.', 'Your bookmarked encyclopedia entries, movements, and personal notes.'),
    lang,
  );

  const savedEntries = savedEntryIds.map((id) => contemEntryById.get(id)).filter((e): e is ContemEntry => Boolean(e));
  const savedMoves = savedMoveIds.map((id) => contemMovementById.get(id)).filter((m): m is MovementEntry => Boolean(m));
  const noteEntries = Object.entries(notes).filter(([, text]) => text.trim().length > 0);

  const exportNotes = () => {
    const lines = ['# MehrAra Personal Notes', ''];
    for (const [id, text] of noteEntries) {
      const entry = contemEntryById.get(id);
      lines.push(`## ${entry ? entry[lang].title : id}`);
      lines.push('');
      lines.push(text.trim());
      lines.push('');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MehrAra-my-notes.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div>
          <p className="eyebrow">{t(lang, 'کتابخانهٔ شخصی در مرورگر', 'PERSONAL LIBRARY')}</p>
          <h1 className="display-title" style={{ marginBottom: 0 }}>{t(lang, 'کتابخانهٔ من', 'My Library')}</h1>
        </div>
        {noteEntries.length > 0 && (
          <button type="button" className="btn-primary" onClick={exportNotes}>
            <Download size={16} />
            {t(lang, 'خروجی یادداشت‌ها (Markdown)', 'Export Notes (.md)')}
          </button>
        )}
      </div>

      <div className="section-header" style={{ marginTop: '1rem' }}>
        <h2 className="section-title">{t(lang, 'مدخل‌های دانشنامه', 'Saved Encyclopedia Entries')}</h2>
      </div>
      {savedEntries.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0, color: 'var(--ink-soft)' }}>
            {t(lang, 'هنوز مدخلی از دانشنامه ذخیره نکرده‌اید.', 'No encyclopedia entries saved yet.')}
          </p>
        </div>
      ) : (
        <div className="grid-cards">
          {savedEntries.map((e) => (
            <EntryCard key={e.id} entry={e} lang={lang} />
          ))}
        </div>
      )}

      <div className="section-header">
        <h2 className="section-title">{t(lang, 'حرکت‌های ذخیره‌شده', 'Saved Movements')}</h2>
      </div>
      {savedMoves.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0, color: 'var(--ink-soft)' }}>
            {t(lang, 'هنوز حرکتی از فرهنگ حرکت ذخیره نکرده‌اید.', 'No movements saved yet.')}
          </p>
        </div>
      ) : (
        <div className="grid-cards">
          {savedMoves.map((m) => (
            <MovementCard key={m.id} entry={m} lang={lang} />
          ))}
        </div>
      )}

      {noteEntries.length > 0 && (
        <>
          <div className="section-header">
            <h2 className="section-title">{t(lang, 'یادداشت‌های من', 'My Notes')}</h2>
          </div>
          <div className="grid-2">
            {noteEntries.map(([id, text]) => {
              const entry = contemEntryById.get(id);
              return (
                <Link key={id} to={href(`/entry/${id}`)} className="card card-interactive">
                  <strong style={{ display: 'block', marginBottom: '0.45rem' }}>{entry ? entry[lang].title : id}</strong>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-soft)', whiteSpace: 'pre-wrap' }}>{text}</p>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function ContemAbout({ lang }: { lang: Lang }) {
  const href = useAppHref();
  usePageMeta(
    t(lang, 'دربارهٔ دانشنامهٔ مهرآرا', 'About MehrAra Encyclopedia'),
    t(lang, 'دربارهٔ دانشنامهٔ دوزبانهٔ رقص معاصر و فرهنگ حرکت مهرآرا.', 'About the bilingual MehrAra Contemporary Dance Encyclopedia and Movement Dictionary.'),
    lang,
  );

  return (
    <div className="article-wrap" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div>
        <p className="eyebrow">MEHRARA DANCE ECOSYSTEM</p>
        <h1 className="display-title">MehrAra Encyclopedia</h1>
        <p style={{ margin: 0, fontSize: '1.15rem', color: 'var(--accent-ink)', fontWeight: 600 }}>
          {t(lang, 'دانش، در حرکت.', 'Knowledge, in motion.')}
        </p>
      </div>

      <div className="card">
        <p style={{ margin: 0, lineHeight: 1.8 }}>
          {t(
            lang,
            'دانشنامه‌ای دوزبانه از رقص معاصر؛ شامل ۱۶ فصل، ۳۵ اصطلاح کلیدی، پرونده‌های پایهٔ هنرمندان و شیوه‌ها و ۹۸ حرکت مصور از کتاب همراه «واژگان حرکت در رقص معاصر» به فارسی و انگلیسی.',
            'A bilingual contemporary dance encyclopedia featuring 16 reference chapters, 35 key terms, foundational artist and practice profiles, and all 98 illustrated movements from the companion book “The Contemporary Movement Vocabulary”, in English and Persian.',
          )}
        </p>
      </div>

      <div className="card">
        <h2 className="section-title" style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>
          {t(lang, 'اصطلاح را لمس کن', 'Tap a term')}
        </h2>
        <p style={{ margin: 0, lineHeight: 1.75, color: 'var(--ink-soft)' }}>
          {t(
            lang,
            'اصطلاح‌های پررنگ را لمس یا کلیک کنید تا معنی روان فارسی آن‌ها در همان صفحه باز شود و به مدخل کامل دسترسی داشته باشید.',
            'Click any highlighted bold term inside an article to open its plain Persian meaning right in place and jump to its full entry.',
          )}
        </p>
      </div>

      <div className="card" style={{ background: 'var(--surface-alt)' }}>
        <h2 className="section-title" style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>
          {t(lang, 'مرز مسیرها', 'About the paths')}
        </h2>
        <p style={{ margin: 0, lineHeight: 1.75, color: 'var(--ink-soft)' }}>
          {t(
            lang,
            'مسیرها پیشنهاد مطالعه‌اند، نه رتبه‌بندی توانایی یا برنامهٔ تمرین جسمانی. ثبت مطالعه گواه تسلط نیست.',
            'Paths are reading suggestions, not physical training plans or rankings of ability. Reading marks do not certify mastery.',
          )}
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <Link to={href('/entry/bibliography')} className="btn-secondary">
          {t(lang, 'منابع و کتاب‌نامه', 'Bibliography')}
        </Link>
        <Link to={href('/entry/study-routes')} className="btn-secondary">
          {t(lang, 'یادداشت تحریریه', 'Editorial note')}
        </Link>
      </div>
    </div>
  );
}

export function ContemApp({ basePath = '' }: { basePath?: string }) {
  const { lang, toggleLang } = useAppLang('mehrara_contem_lang', 'fa');
  const [dark, setDark] = usePersistedState<boolean>('mehrara_contem_dark', false);
  const savedEntries = useStringList('mehrara_contem_saved_entries');
  const savedMoves = useStringList('mehrara_contem_saved_moves');
  const readEntries = useStringList('mehrara_contem_read_entries');
  const [notes, setNotes] = usePersistedState<Record<string, string>>('mehrara_contem_notes', {});
  const location = useLocation();

  const relPath = basePath && location.pathname.startsWith(basePath)
    ? location.pathname.slice(basePath.length) || '/'
    : location.pathname;

  const isHome = relPath === '/' || relPath === '';
  const isExplore = relPath.startsWith('/explore') || relPath.startsWith('/entry');
  const isDict = relPath.startsWith('/dictionary') || relPath.startsWith('/movement');
  const isPaths = relPath.startsWith('/path');
  const isSaved = relPath.startsWith('/saved');
  const isAbout = relPath.startsWith('/about');

  const mk = (p: string) => (!basePath ? p : p === '/' ? basePath : `${basePath}${p}`);

  const updateNote = (id: string, text: string) => {
    setNotes((prev) => ({ ...prev, [id]: text }));
  };

  return (
    <BasePathContext.Provider value={basePath}>
      <div className={`theme-contem app-shell ${dark ? 'dark' : ''}`} dir={lang === 'fa' ? 'rtl' : 'ltr'}>
        <header className="site-header">
          <div className="header-inner">
            <Link to={mk('/')} className="brand-lockup">
              <span className="brand-title">MehrAra</span>
              <span className="brand-sub">{t(lang, 'دانشنامهٔ رقص', 'ENCYCLOPEDIA')}</span>
            </Link>

            <nav className="desktop-nav" aria-label="Primary">
              <Link to={mk('/')} className={`nav-link ${isHome ? 'active' : ''}`}>{t(lang, 'خانه', 'Home')}</Link>
              <Link to={mk('/explore')} className={`nav-link ${isExplore ? 'active' : ''}`}>{t(lang, 'دانشنامه', 'Explore')}</Link>
              <Link to={mk('/dictionary')} className={`nav-link ${isDict ? 'active' : ''}`}>{t(lang, 'فرهنگ حرکت', 'Dictionary')}</Link>
              <Link to={mk('/paths')} className={`nav-link ${isPaths ? 'active' : ''}`}>{t(lang, 'مسیرها', 'Paths')}</Link>
              <Link to={mk('/saved')} className={`nav-link ${isSaved ? 'active' : ''}`}>{t(lang, 'کتابخانه', 'Library')}</Link>
              <Link to={mk('/about')} className={`nav-link ${isAbout ? 'active' : ''}`}>{t(lang, 'درباره', 'About')}</Link>
            </nav>

            <div className="header-actions">
              {basePath && (
                <Link to="/balet" className="icon-btn" title="Switch to Ballet Dictionary">
                  <BookOpen size={15} />
                  <span>{t(lang, 'باله', 'Ballet')}</span>
                </Link>
              )}
              <button type="button" className="icon-btn" onClick={toggleLang} aria-label="Switch language">
                {lang === 'fa' ? 'EN' : 'فا'}
              </button>
              <button type="button" className="icon-btn" onClick={() => setDark((d) => !d)} aria-label="Toggle dark mode">
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>
          </div>
        </header>

        <main className="page-main">
          <Routes>
            <Route index element={<ContemHome lang={lang} />} />
            <Route path="explore" element={<ContemExplore lang={lang} />} />
            <Route path="dictionary" element={<ContemDictionaryIndex lang={lang} />} />
            <Route path="paths" element={<ContemPaths lang={lang} readIds={readEntries.items} />} />
            <Route path="path/:slug" element={<ContemPathDetail lang={lang} />} />
            <Route
              path="entry/:slug"
              element={
                <ContemReaderPage
                  lang={lang}
                  isSaved={savedEntries.has}
                  onToggleSave={savedEntries.toggle}
                  isRead={readEntries.has}
                  onToggleRead={readEntries.toggle}
                  note={notes[relPath.split('/')[2] || ''] || ''}
                  onNoteChange={updateNote}
                />
              }
            />
            <Route
              path="movement/:slug"
              element={
                <ContemMovementPage
                  lang={lang}
                  isSaved={savedMoves.has}
                  onToggleSave={savedMoves.toggle}
                />
              }
            />
            <Route
              path="saved"
              element={
                <ContemSaved
                  lang={lang}
                  savedEntryIds={savedEntries.items}
                  savedMoveIds={savedMoves.items}
                  notes={notes}
                />
              }
            />
            <Route path="about" element={<ContemAbout lang={lang} />} />
            <Route path="*" element={<ContemHome lang={lang} />} />
          </Routes>
        </main>

        <nav className="mobile-nav" aria-label="Mobile Navigation">
          <Link to={mk('/')} className={`mobile-nav-item ${isHome ? 'active' : ''}`}>
            <Home size={18} />
            <span>{t(lang, 'خانه', 'Home')}</span>
          </Link>
          <Link to={mk('/explore')} className={`mobile-nav-item ${isExplore ? 'active' : ''}`}>
            <Compass size={18} />
            <span>{t(lang, 'دانشنامه', 'Explore')}</span>
          </Link>
          <Link to={mk('/dictionary')} className={`mobile-nav-item ${isDict ? 'active' : ''}`}>
            <BookOpen size={18} />
            <span>{t(lang, 'فرهنگ', 'Dict')}</span>
          </Link>
          <Link to={mk('/paths')} className={`mobile-nav-item ${isPaths ? 'active' : ''}`}>
            <MapIcon size={18} />
            <span>{t(lang, 'مسیرها', 'Paths')}</span>
          </Link>
          <Link to={mk('/saved')} className={`mobile-nav-item ${isSaved ? 'active' : ''}`}>
            <Bookmark size={18} />
            <span>{t(lang, 'کتابخانه', 'Library')}</span>
          </Link>
          <Link to={mk('/about')} className={`mobile-nav-item ${isAbout ? 'active' : ''}`}>
            <Info size={18} />
            <span>{t(lang, 'درباره', 'About')}</span>
          </Link>
        </nav>
      </div>
    </BasePathContext.Provider>
  );
}
