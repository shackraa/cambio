import './index.css';
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HomeScreen } from './pages/HomeScreen';
import { ToastContainer } from './components/ToastContainer';
import { GlobalBackground } from './components/GlobalBackground';
import { ErrorBoundary } from './components/ErrorBoundary';

function retryDynamicImport<T>(importer: () => Promise<T>): Promise<T> {
  return importer().catch((err) => {
    try {
      const key = 'cambio_chunk_reload_ts';
      const last = Number(sessionStorage.getItem(key) || '0');
      if (Date.now() - last > 15000) {
        sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
        return new Promise<T>(() => {});
      }
    } catch {
      /* ignore */
    }
    throw err;
  });
}

const LobbyScreen = lazy(() =>
  retryDynamicImport(() => import('./pages/LobbyScreen')).then((m) => ({ default: m.LobbyScreen }))
);
const GameBoard = lazy(() =>
  retryDynamicImport(() => import('./pages/GameBoard')).then((m) => ({ default: m.GameBoard }))
);
const RulesGuidePage = lazy(() =>
  retryDynamicImport(() => import('./pages/RulesGuidePage')).then((m) => ({ default: m.RulesGuidePage }))
);
const AlternativeGamePage = lazy(() =>
  retryDynamicImport(() => import('./pages/AlternativeGamePage')).then((m) => ({ default: m.AlternativeGamePage }))
);
const ScoreCalculatorPage = lazy(() =>
  retryDynamicImport(() => import('./pages/ScoreCalculatorPage')).then((m) => ({ default: m.ScoreCalculatorPage }))
);
const PrivacyPolicyPage = lazy(() =>
  retryDynamicImport(() => import('./pages/PrivacyPolicyPage')).then((m) => ({ default: m.PrivacyPolicyPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-dvh w-full flex items-center justify-center bg-[#082e1f]">
      <div className="flex items-center gap-3 px-5 py-3 rounded-2xl border border-[#e8c468]/35 bg-[#0e2a20]/90 text-[#f7e2ab] text-xs font-extrabold uppercase tracking-[0.2em]">
        <span className="w-2.5 h-2.5 rounded-full bg-[#fae19c] animate-pulse" />
        <span>CAMBIO</span>
      </div>
    </div>
  );
}

function AppLayout() {
  const location = useLocation();
  const isInGame = location.pathname.startsWith('/game/');

  return (
    <>
      <ToastContainer />
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/join/:inviteCode" element={<HomeScreen />} />
          <Route path="/rules" element={<RulesGuidePage forcedLang="en" />} />
          <Route path="/nasil-oynanir" element={<RulesGuidePage forcedLang="tr" />} />
          <Route path="/play-cabo-online" element={<AlternativeGamePage variant="cabo" />} />
          <Route path="/play-dutch-online" element={<AlternativeGamePage variant="dutch" />} />
          <Route path="/play-golf-card-game" element={<AlternativeGamePage variant="golf" />} />
          <Route path="/score-calculator" element={<ScoreCalculatorPage forcedLang="en" />} />
          <Route path="/puan-hesaplama" element={<ScoreCalculatorPage forcedLang="tr" />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/lobby/:code" element={<LobbyScreen />} />
          <Route path="/game/:code" element={<GameBoard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      {/* Oyun sırasında arka planda gereksiz GPU/CPU harcamaması için GlobalBackground yalnızca ana ekranda ve lobide çalışır */}
      {!isInGame && <GlobalBackground />}
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
