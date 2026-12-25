import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

// Deploy sonrası eski HTML'in silinmiş Vite chunk'ını istemesi durumunda
// yeşil ekranda takılmak yerine 1 kez otomatik taze yükleme yap (döngü korumalı)
const RELOAD_GUARD_KEY = 'cambio_chunk_reload_ts';
export function recoverFromStaleChunk() {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || '0');
    const now = Date.now();
    if (now - last < 15000) return false;
    sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
    if ('caches' in window) {
      caches.keys().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {});
    }
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  recoverFromStaleChunk();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Üretim ortamında çevrimdışı bot modu ve hızlı PWA yüklemesi için Service Worker kaydı
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* Service worker desteklenmiyorsa sessizce devam et */
    });
  });
}
