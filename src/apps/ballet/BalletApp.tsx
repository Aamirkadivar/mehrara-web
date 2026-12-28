import { useMemo, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Bookmark, BookOpen, Compass, Home, Image as ImageIcon, Search, X } from 'lucide-react';
import { balletById, balletCategoryById, balletData } from '../../data';
import { BasePathContext, useAppHref } from '../../lib/routing';
import { usePageMeta } from '../../lib/seo';
import { useAppLang, useStringList } from '../../lib/storage';
import { foldText, formatDigits, t } from '../../lib/text';
import { BalletEntry, Lang } from '../../types/content';
import { BalletEntryPage } from './BalletEntryPage';

const FEATURED_IDS = [
  'five-positions-of-the-feet',
  'plie',
  'arabesque',
  'attitude',
  'port-de-bras',
  'epaulement',
];

function BalletCard({
  entry,
  lang,
  saved,
  onToggleSave,
}: {
  entry: BalletEntry;
  lang: Lang;
  saved: boolean;
  onToggleSave: (id: string) => void;
}) {
  const href = useAppHref();
  const loc = entry[lang];

  return (
    <div className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem' }}>
      <Link to={href(`/entry/${entry.id}`)} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', flex: 1 }}>
        {entry.thumbnail && (
          <div className="plate-frame" style={{ height: '148px' }}>
            <img src={entry.thumbnail.src} alt={loc.name} loading="lazy" style={{ maxHeight: '132px' }} />
          </div>
        )}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span className="badge">{loc.categoryName}</span>
            {entry.figureCount > 0 && (
              <span style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <ImageIcon size={12} /> {formatDigits(entry.figureCount, lang)}
              </span>
            )}
          </div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', margin: '0.25rem 0 0.15rem' }}>{loc.name}</h3>
          {loc.gloss && <div style={{ fontSize: '0.84rem', color: 'var(--accent-ink)', marginBottom: '0.35rem' }}>{loc.gloss}</div>}
          {loc.shortDefinition && (
            <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.55, color: 'var(--ink-soft)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {loc.shortDefinition}
            </p>
          )}
        </div>
      </Link>
      <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border)', paddingTop: '0.55rem' }}>
        <button
          type="button"
          className="icon-btn"
          style={{ height: '30px', fontSize: '0.76rem' }}
          onClick={() => onToggleSave(entry.id)}
          aria-label={saved ? t(lang, 'حذف از ذخیره‌ها', 'Remove bookmark') : t(lang, 'ذخیره', 'Bookmark')}
        >
          <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
          {saved ? t(lang, 'ذخیره‌شده', 'Saved') : t(lang, 'ذخیره', 'Save')}
        </button>
      </div>
    </div>
  );
}

function BalletHome({
  lang,
  savedIds,
  recentIds,
  onToggleSave,
}: {
  lang: Lang;
  savedIds: string[];
  recentIds: string[];
  onToggleSave: (id: string) => void;
}) {
  const href = useAppHref();
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState('');

  usePageMeta(
    t(lang, 'فرهنگ باله مهرآرا — نسخهٔ وب رایگان', 'MehrAra Ballet Dictionary — Free Web Reference'),
    t(
      lang,
      '۷۴ مدخل رایگان باله کلاسیک، ۱۲۷ نگارهٔ آموزشی و ۹ دسته‌بندی پایه به فارسی و انگلیسی.',
      '74 free classical ballet entries, 127 illustrated plates, and 9 foundational categories in English and Persian.',
    ),
    lang,
  );

  const featured = useMemo(
    () => FEATURED_IDS.map((id) => balletById.get(id)).filter((e): e is BalletEntry => Boolean(e)),
    [],
  );

  const recentEntries = useMemo(
    () => recentIds.map((id) => balletById.get(id)).filter((e): e is BalletEntry => Boolean(e)).slice(0, 4),
    [recentIds],
  );

  return (
    <div>
      {/* Hero */}
      <section className="card" style={{ padding: 'clamp(1.35rem, 3vw, 2.25rem)', background: 'var(--surface-lining)' }}>
        <p className="eyebrow">{t(lang, 'فرهنگ دوزبانهٔ باله کلاسیک', 'BILINGUAL CLASSICAL BALLET REFERENCE')}</p>
        <h1 className="display-title">{t(lang, 'فرهنگ باله مهرآرا', 'MehrAra Ballet Dictionary')}</h1>
        <p className="lead-copy">
          {t(
            lang,
            'دسترسی آزاد به ۷۴ مدخل پایهٔ باله کلاسیک در ۹ دسته‌بندی اصلی، همراه با ۱۲۷ نگارهٔ تحلیلی، روایت مکتب‌ها و راهنمای مطالعه.',
            'Open access to 74 foundational classical ballet terms across 9 core categories, with 127 illustrated plates, school variants, and reading guides.',
          )}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate(href(`/explore${quickQuery.trim() ? `?q=${encodeURIComponent(quickQuery.trim())}` : ''}`));
          }}
          style={{ marginTop: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}
        >
          <div className="search-box" style={{ flex: '1 1 260px' }}>
            <Search size={18} className="search-icon" />
            <input
              type="search"
              className="search-input"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={t(lang, 'جست‌وجوی حرکت یا اصطلاح (مثلاً Plié، آرابسک)…', 'Search any movement or term (e.g. Plié, Arabesque)…')}
            />
          </div>
          <button type="submit" className="btn-primary">
            {t(lang, 'جست‌وجو', 'Search')}
          </button>
        </form>

        <div className="pill-row" style={{ marginTop: '1.15rem' }}>
          <span className="badge">{formatDigits(balletData.entries.length, lang)} {t(lang, 'مدخل رایگان', 'Free Entries')}</span>
          <span className="badge">{formatDigits(balletData.categories.length, lang)} {t(lang, 'دسته‌بندی', 'Categories')}</span>
          <span className="badge">{formatDigits(127, lang)} {t(lang, 'نگارهٔ آموزشی', 'Illustrated Plates')}</span>
        </div>
      </section>

      {/* Recently Viewed */}
      {recentEntries.length > 0 && (
        <>
          <div className="section-header">
            <h2 className="section-title">{t(lang, 'بازدیدهای اخیر', 'Recently Viewed')}</h2>
            <Link to={href('/saved')} className="text-link">{t(lang, 'همه', 'View all')}</Link>
          </div>
          <div className="grid-cards">
            {recentEntries.map((entry) => (
              <BalletCard key={entry.id} entry={entry} lang={lang} saved={savedIds.includes(entry.id)} onToggleSave={onToggleSave} />
            ))}
          </div>
        </>
      )}

      {/* Categories */}
      <div className="section-header">
        <h2 className="section-title">{t(lang, 'دسته‌بندی‌ها', 'Categories')}</h2>
        <Link to={href('/explore')} className="text-link">{t(lang, 'مشاهدهٔ همهٔ مدخل‌ها', 'Browse all entries')}</Link>
      </div>
      <div className="grid-cards">
        {balletData.categories.map((cat) => (
          <Link key={cat.id} to={href(`/category/${cat.id}`)} className="card card-interactive">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', margin: 0 }}>{cat.name[lang]}</h3>
              <span className="badge">{formatDigits(cat.count, lang)}</span>
            </div>
            <p style={{ margin: '0.45rem 0 0', fontSize: '0.84rem', color: 'var(--ink-soft)' }}>
              {cat.name[lang === 'fa' ? 'en' : 'fa']}
            </p>
          </Link>
        ))}
      </div>

      {/* Featured Entries */}
      <div className="section-header">
        <h2 className="section-title">{t(lang, 'مدخل‌های برگزیدهٔ مصور', 'Featured Illustrated Entries')}</h2>
        <Link to={href('/explore')} className="text-link">{t(lang, 'همهٔ ۷۴ مدخل', 'All 74 entries')}</Link>
      </div>
      <div className="grid-cards">
        {featured.map((entry) => (
          <BalletCard key={entry.id} entry={entry} lang={lang} saved={savedIds.includes(entry.id)} onToggleSave={onToggleSave} />
        ))}
      </div>
    </div>
  );
}

function BalletExplore({
  lang,
  savedIds,
  onToggleSave,
  fixedCategoryId,
}: {
  lang: Lang;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  fixedCategoryId?: string;
}) {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [categoryId, setCategoryId] = useState(fixedCategoryId || params.get('cat') || 'all');
  const [illustratedOnly, setIllustratedOnly] = useState(false);

  const activeCategory = fixedCategoryId ? balletCategoryById.get(fixedCategoryId) : undefined;

  usePageMeta(
    activeCategory
      ? `${activeCategory.name[lang]} — ${t(lang, 'فرهنگ باله مهرآرا', 'MehrAra Ballet Dictionary')}`
      : t(lang, 'فهرست مدخل‌ها — فرهنگ باله مهرآرا', 'Dictionary Index — MehrAra Ballet Dictionary'),
    t(lang, 'جست‌وجو و فیلتر در ۷۴ مدخل رایگان فرهنگ باله کلاسیک.', 'Search and filter all 74 free classical ballet dictionary entries.'),
    lang,
  );

  const filtered = useMemo(() => {
    const q = foldText(query);
    const qc = q.replace(/\s+/g, '');
    const catFilter = fixedCategoryId || categoryId;

    return balletData.entries
      .filter((e) => (catFilter === 'all' ? true : e.categoryId === catFilter))
      .filter((e) => (!illustratedOnly ? true : e.figureCount > 0))
      .map((e) => {
        if (!q) return { entry: e, score: 1 };
        let best = -1;
        for (const term of e.searchTerms) {
          const k = foldText(term);
          if (k === q) best = Math.max(best, 4);
          else if (k.startsWith(q)) best = Math.max(best, 3);
          else if (k.includes(` ${q}`)) best = Math.max(best, 2);
          else if (k.includes(q) || k.replace(/\s+/g, '').includes(qc)) best = Math.max(best, 1);
        }
        if (best < 0 && foldText(e[lang].shortDefinition).includes(q)) best = 0;
        return { entry: e, score: best };
      })
      .filter((x) => x.score >= 0)
      .sort((a, b) => b.score - a.score || a.entry.bookOrder - b.entry.bookOrder)
      .map((x) => x.entry);
  }, [query, categoryId, fixedCategoryId, illustratedOnly, lang]);

  return (
    <div>
      <p className="eyebrow">{t(lang, 'فهرست کامل رایگان', 'OPEN-ACCESS INDEX')}</p>
      <h1 className="display-title">
        {activeCategory ? activeCategory.name[lang] : t(lang, 'فرهنگ اصطلاحات باله', 'Ballet Dictionary')}
      </h1>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', margin: '1rem 0 1.25rem' }}>
        <div className="search-box" style={{ flex: '1 1 280px' }}>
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
            placeholder={t(lang, 'جست‌وجو به فارسی، فرانسوی یا انگلیسی…', 'Search in French, English, or Persian…')}
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear">
              <X size={16} />
            </button>
          )}
        </div>

        <button
          type="button"
          className={`chip ${illustratedOnly ? 'active' : ''}`}
          onClick={() => setIllustratedOnly((v) => !v)}
        >
          <ImageIcon size={15} />
          {t(lang, 'فقط مصور', 'Illustrated only')}
        </button>
      </div>

      {!fixedCategoryId && (
        <div className="pill-row" style={{ marginBottom: '1.25rem' }}>
          <button
            type="button"
            className={`chip ${categoryId === 'all' ? 'active' : ''}`}
            onClick={() => setCategoryId('all')}
          >
            {t(lang, 'همه', 'All')} ({formatDigits(balletData.entries.length, lang)})
          </button>
          {balletData.categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`chip ${categoryId === c.id ? 'active' : ''}`}
              onClick={() => setCategoryId(c.id)}
            >
              {c.name[lang]} ({formatDigits(c.count, lang)})
            </button>
          ))}
        </div>
      )}

      <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginBottom: '1rem' }}>
        {formatDigits(filtered.length, lang)} {t(lang, 'مدخل نمایش داده شده', 'entries shown')}
      </p>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ margin: 0, color: 'var(--ink-soft)' }}>
            {t(lang, 'مدخلی با این عبارت پیدا نشد.', 'No matching entries found.')}
          </p>
        </div>
      ) : (
        <div className="grid-cards">
          {filtered.map((entry) => (
            <BalletCard key={entry.id} entry={entry} lang={lang} saved={savedIds.includes(entry.id)} onToggleSave={onToggleSave} />
          ))}
        </div>
      )}
    </div>
  );
}

function BalletCategoryRoute({ lang, savedIds, onToggleSave }: { lang: Lang; savedIds: string[]; onToggleSave: (id: string) => void }) {
  const { slug } = useParams<{ slug: string }>();
  return <BalletExplore lang={lang} savedIds={savedIds} onToggleSave={onToggleSave} fixedCategoryId={slug} />;
}

function BalletSaved({
  lang,
  savedIds,
  recentIds,
  onToggleSave,
}: {
  lang: Lang;
  savedIds: string[];
  recentIds: string[];
  onToggleSave: (id: string) => void;
}) {
  const href = useAppHref();
  usePageMeta(
    t(lang, 'ذخیره‌شده‌ها — فرهنگ باله مهرآرا', 'Saved — MehrAra Ballet Dictionary'),
    t(lang, 'مدخل‌های ذخیره‌شده و بازدیدهای اخیر شما در مرورگر.', 'Your bookmarked and recently viewed ballet entries stored locally.'),
    lang,
  );

  const savedEntries = savedIds.map((id) => balletById.get(id)).filter((e): e is BalletEntry => Boolean(e));
  const recentEntries = recentIds.map((id) => balletById.get(id)).filter((e): e is BalletEntry => Boolean(e));

  return (
    <div>
      <p className="eyebrow">{t(lang, 'کتابخانهٔ شخصی در مرورگر', 'LOCAL LIBRARY')}</p>
      <h1 className="display-title">{t(lang, 'مدخل‌های ذخیره‌شده', 'Saved Entries')}</h1>

      {savedEntries.length === 0 ? (
        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <p className="lead-copy" style={{ margin: '0 auto 1rem' }}>
            {t(lang, 'هنوز مدخلی ذخیره نکرده‌اید.', 'You have not bookmarked any entries yet.')}
          </p>
          <Link to={href('/explore')} className="btn-primary">
            {t(lang, 'کاوش در فرهنگ باله', 'Explore Dictionary')}
          </Link>
        </div>
      ) : (
        <div className="grid-cards">
          {savedEntries.map((e) => (
            <BalletCard key={e.id} entry={e} lang={lang} saved onToggleSave={onToggleSave} />
          ))}
        </div>
      )}

      {recentEntries.length > 0 && (
        <>
          <div className="section-header">
            <h2 className="section-title">{t(lang, 'بازدیدهای اخیر', 'Recently Viewed')}</h2>
          </div>
          <div className="grid-cards">
            {recentEntries.map((e) => (
              <BalletCard key={e.id} entry={e} lang={lang} saved={savedIds.includes(e.id)} onToggleSave={onToggleSave} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function BalletApp({ basePath = '' }: { basePath?: string }) {
  const { lang, toggleLang } = useAppLang('mehrara_ballet_lang', 'en');
  const saved = useStringList('mehrara_ballet_saved');
  const recent = useStringList('mehrara_ballet_recent');
  const location = useLocation();

  const relPath = basePath && location.pathname.startsWith(basePath)
    ? location.pathname.slice(basePath.length) || '/'
    : location.pathname;

  const isHome = relPath === '/' || relPath === '';
  const isExplore = relPath.startsWith('/explore') || relPath.startsWith('/category') || relPath.startsWith('/entry');
  const isSaved = relPath.startsWith('/saved');

  const mk = (p: string) => (!basePath ? p : p === '/' ? basePath : `${basePath}${p}`);

  return (
    <BasePathContext.Provider value={basePath}>
      <div className="theme-ballet app-shell" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
        <header className="site-header">
          <div className="header-inner">
            <Link to={mk('/')} className="brand-lockup">
              <span className="brand-title">MehrAra</span>
              <span className="brand-sub">{t(lang, 'فرهنگ باله', 'BALLET DICTIONARY')}</span>
            </Link>

            <nav className="desktop-nav" aria-label="Primary">
              <Link to={mk('/')} className={`nav-link ${isHome ? 'active' : ''}`}>
                {t(lang, 'خانه', 'Home')}
              </Link>
              <Link to={mk('/explore')} className={`nav-link ${isExplore ? 'active' : ''}`}>
                {t(lang, 'فرهنگ', 'Dictionary')}
              </Link>
              <Link to={mk('/saved')} className={`nav-link ${isSaved ? 'active' : ''}`}>
                {t(lang, 'ذخیره‌ها', 'Saved')} ({formatDigits(saved.items.length, lang)})
              </Link>
            </nav>

            <div className="header-actions">
              {basePath && (
                <Link to="/contem" className="icon-btn" title="Switch to Contemporary Encyclopedia">
                  <Compass size={15} />
                  <span>{t(lang, 'معاصر', 'Contem')}</span>
                </Link>
              )}
              <button type="button" className="icon-btn" onClick={toggleLang} aria-label="Switch language">
                {lang === 'fa' ? 'EN' : 'فا'}
              </button>
            </div>
          </div>
        </header>

        <main className="page-main">
          <Routes>
            <Route index element={<BalletHome lang={lang} savedIds={saved.items} recentIds={recent.items} onToggleSave={saved.toggle} />} />
            <Route path="explore" element={<BalletExplore lang={lang} savedIds={saved.items} onToggleSave={saved.toggle} />} />
            <Route path="category/:slug" element={<BalletCategoryRoute lang={lang} savedIds={saved.items} onToggleSave={saved.toggle} />} />
            <Route
              path="entry/:slug"
              element={
                <BalletEntryPage
                  lang={lang}
                  isSaved={saved.has}
                  onToggleSave={saved.toggle}
                  onRecordView={recent.pushRecent}
                />
              }
            />
            <Route path="saved" element={<BalletSaved lang={lang} savedIds={saved.items} recentIds={recent.items} onToggleSave={saved.toggle} />} />
            <Route path="*" element={<BalletHome lang={lang} savedIds={saved.items} recentIds={recent.items} onToggleSave={saved.toggle} />} />
          </Routes>
        </main>

        <nav className="mobile-nav" aria-label="Mobile Navigation">
          <Link to={mk('/')} className={`mobile-nav-item ${isHome ? 'active' : ''}`}>
            <Home size={19} />
            <span>{t(lang, 'خانه', 'Home')}</span>
          </Link>
          <Link to={mk('/explore')} className={`mobile-nav-item ${isExplore ? 'active' : ''}`}>
            <BookOpen size={19} />
            <span>{t(lang, 'فرهنگ', 'Dictionary')}</span>
          </Link>
          <Link to={mk('/saved')} className={`mobile-nav-item ${isSaved ? 'active' : ''}`}>
            <Bookmark size={19} />
            <span>{t(lang, 'ذخیره‌ها', 'Saved')}</span>
          </Link>
        </nav>
      </div>
    </BasePathContext.Provider>
  );
}
