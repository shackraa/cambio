import { useLayoutEffect } from 'react';

// Büyük masaüstü monitördeki ideal oranları referans alır (1480x820 -> 16px root font).
// 15 inç veya daha kompakt dizüstü ekranlara geçildiğinde tüm rem tabanlı ölçüler
// (kartlar, yazılar, yan paneller, boşluklar) birebir aynı oranda küçülür; böylece masa her monitörde aynı görünür.
const REF_W = 1480;
const REF_H = 820;

export function useProportionalViewportScale(enabled = true) {
  useLayoutEffect(() => {
    if (!enabled) {
      document.documentElement.style.fontSize = '';
      return;
    }

    const applyScale = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isPortrait = h > w;

      // Dikey ekranlarda "Masaüstü Sitesi" modu açıksa (örn. telefonda 980x2000 sanal genişlik),
      // root font-size'ı orantılı büyüt ki tüm yazılar, butonlar ve kartlar mikroskobik kalmasın!
      if (isPortrait) {
        if (w >= 680) {
          const portraitBoost = Math.max(1.25, Math.min(1.85, w / 520));
          document.documentElement.style.fontSize = `${(16 * portraitBoost).toFixed(2)}px`;
        } else {
          document.documentElement.style.fontSize = '';
        }
        return;
      }

      const isTouchPhone =
        typeof navigator !== 'undefined' &&
        navigator.maxTouchPoints > 0 &&
        Math.min(window.screen.width, window.screen.height) <= 520;

      // Yatay küçük telefonlarda doğal 16px korunur
      if (isTouchPhone || w < 1024 || h < 520) {
        document.documentElement.style.fontSize = '';
        return;
      }

      const scale = Math.max(0.68, Math.min(1, w / REF_W, h / REF_H));
      document.documentElement.style.fontSize = `${(16 * scale).toFixed(2)}px`;
    };

    applyScale();
    window.addEventListener('resize', applyScale);
    window.addEventListener('fullscreenchange', applyScale);
    return () => {
      window.removeEventListener('resize', applyScale);
      window.removeEventListener('fullscreenchange', applyScale);
      document.documentElement.style.fontSize = '';
    };
  }, [enabled]);
}
