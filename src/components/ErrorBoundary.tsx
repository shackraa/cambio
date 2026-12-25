import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[PlayCambio ErrorBoundary]', error, info.componentStack);
    const msg = error?.message || '';
    if (
      msg.includes('dynamically imported module') ||
      msg.includes('ChunkLoadError') ||
      msg.includes('Loading chunk')
    ) {
      try {
        const key = 'cambio_chunk_reload_ts';
        const last = Number(sessionStorage.getItem(key) || '0');
        if (Date.now() - last > 15000) {
          sessionStorage.setItem(key, String(Date.now()));
          window.location.reload();
        }
      } catch {
        /* ignore */
      }
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isTr =
      typeof document !== 'undefined' && document.documentElement.lang === 'tr';

    return (
      <div className="min-h-dvh w-full flex items-center justify-center p-6 bg-[#0b241c] text-white">
        <div className="max-w-md w-full rounded-3xl border border-[#e8c468]/45 bg-[#103025] p-7 text-center shadow-2xl flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#fae19c]/15 border border-[#fae19c]/40 flex items-center justify-center text-[#fae19c] font-black text-xl">
            ♠
          </div>
          <h1 className="text-xl font-black uppercase tracking-[0.14em] text-[#fae19c] font-['Cinzel']">
            {isTr ? 'MASA YENİLENİYOR' : 'TABLE INTERRUPTED'}
          </h1>
          <p className="text-sm text-emerald-100/80 leading-relaxed">
            {isTr
              ? 'Beklenmedik bir hata oluştu. Tek tıkla masayı tazeleyebilir veya ana sayfaya dönebilirsin.'
              : 'Something unexpected happened on the table. Reload cleanly or jump back to the home lobby.'}
          </p>
          <div className="flex items-center gap-2.5 w-full pt-1">
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-extrabold uppercase tracking-wider cursor-pointer"
            >
              {isTr ? 'Ana Sayfa' : 'Home'}
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="flex-1 py-3 rounded-xl btn-gold-3d text-xs font-black uppercase tracking-wider cursor-pointer"
            >
              {isTr ? 'Yenile' : 'Reload'}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
