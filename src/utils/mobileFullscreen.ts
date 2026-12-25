/**
 * Requests fullscreen on touch/mobile devices right inside a user click gesture
 * (zero extra prompt, gracefully no-ops on desktop or browsers without fullscreen API like iOS Safari).
 */
export function tryMobileFullscreen(): void {
  try {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const isTouch =
      Boolean(window.matchMedia?.('(pointer: coarse)').matches) ||
      window.innerWidth < 1024;
    if (
      isTouch &&
      document.fullscreenEnabled &&
      !document.fullscreenElement &&
      typeof document.documentElement.requestFullscreen === 'function'
    ) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } catch {
    // Ignore unsupported browsers
  }
}
