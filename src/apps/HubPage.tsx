import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass } from 'lucide-react';
import { balletData, contemDictionary, contemLibrary } from '../data';
import { usePageMeta } from '../lib/seo';

export function HubPage() {
  usePageMeta(
    'MehrAra — Ballet Dictionary & Contemporary Dance Encyclopedia',
    'Unified free web reference for the MehrAra Ballet Dictionary and Contemporary Dance Encyclopedia.',
    'en',
  );

  return (
    <div className="theme-hub">
      <div className="hub-container">
        <p className="eyebrow" style={{ color: '#7A4633' }}>MEHRARA DANCE REFERENCE</p>
        <h1 className="display-title" style={{ fontFamily: "'Source Serif', Georgia, serif" }}>
          Two Bilingual Dance References, One Web Home
        </h1>
        <p className="lead-copy" style={{ color: '#5C544D' }}>
          Explore every open-access term, illustrated plate, encyclopedia chapter, and movement study from both MehrAra mobile apps — in English and Persian.
        </p>

        <div className="hub-grid">
          <Link to="/balet" className="hub-card hub-card-ballet">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="badge" style={{ background: 'rgba(140,78,68,0.12)', color: '#7C4137' }}>
                  balet.*
                </span>
                <BookOpen size={22} color="#8C4E44" />
              </div>
              <h2 style={{ fontFamily: "'Source Serif', Georgia, serif", fontSize: '1.65rem', margin: '0 0 0.5rem' }}>
                Ballet Dictionary
              </h2>
              <p style={{ margin: '0 0 0.75rem', fontFamily: "'Vazirmatn', sans-serif", fontSize: '1rem', color: '#7C4137', fontWeight: 600 }}>
                فرهنگ باله مهرآرا
              </p>
              <p style={{ margin: 0, fontSize: '0.94rem', lineHeight: 1.65, color: '#634D48' }}>
                {balletData.entries.length} free classical ballet entries across {balletData.categories.length} foundational categories, complete with 127 illustrated plates, school variants, and reading guides.
              </p>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#8C4E44', fontWeight: 600 }}>
              Open Ballet Dictionary <ArrowRight size={17} />
            </div>
          </Link>

          <Link to="/contem" className="hub-card hub-card-contem">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="badge" style={{ background: 'rgba(122,70,51,0.12)', color: '#7A4633' }}>
                  contem.*
                </span>
                <Compass size={22} color="#7A4633" />
              </div>
              <h2 style={{ fontFamily: "'Source Serif', Georgia, serif", fontSize: '1.65rem', margin: '0 0 0.5rem' }}>
                Contemporary Dance Encyclopedia
              </h2>
              <p style={{ margin: '0 0 0.75rem', fontFamily: "'Vazirmatn', sans-serif", fontSize: '1rem', color: '#7A4633', fontWeight: 600 }}>
                دانشنامهٔ رقص معاصر مهرآرا
              </p>
              <p style={{ margin: 0, fontSize: '0.94rem', lineHeight: 1.65, color: '#5C544D' }}>
                {contemLibrary.entries.length} encyclopedia articles, {contemLibrary.routes.length} curated reading paths, and all {contemDictionary.entries.length} illustrated contemporary movement dictionary entries.
              </p>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#7A4633', fontWeight: 600 }}>
              Open Contemporary Encyclopedia <ArrowRight size={17} />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
