import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HubPage } from './apps/HubPage';
import { detectHostSite } from './lib/routing';

const BalletApp = lazy(() => import('./apps/ballet/BalletApp').then((m) => ({ default: m.BalletApp })));
const ContemApp = lazy(() => import('./apps/contemporary/ContemApp').then((m) => ({ default: m.ContemApp })));

function LoadingFallback() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, sans-serif', color: '#634D48' }}>
      Loading MehrAra…
    </div>
  );
}

export function App() {
  const hostSite = detectHostSite();

  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        {hostSite === 'balet' ? (
          <BalletApp basePath="" />
        ) : hostSite === 'contem' ? (
          <ContemApp basePath="" />
        ) : (
          <Routes>
            <Route path="/" element={<HubPage />} />
            <Route path="/balet/*" element={<BalletApp basePath="/balet" />} />
            <Route path="/contem/*" element={<ContemApp basePath="/contem" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
