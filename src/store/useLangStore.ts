import { create } from 'zustand';

export type Lang = 'en' | 'de' | 'fr' | 'es' | 'pt' | 'it' | 'tr';

export interface LanguageOption {
  code: Lang;
  short: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', short: 'EN', nativeName: 'English' },
  { code: 'de', short: 'DE', nativeName: 'Deutsch' },
  { code: 'fr', short: 'FR', nativeName: 'Français' },
  { code: 'es', short: 'ES', nativeName: 'Español' },
  { code: 'pt', short: 'PT', nativeName: 'Português' },
  { code: 'it', short: 'IT', nativeName: 'Italiano' },
  { code: 'tr', short: 'TR', nativeName: 'Türkçe' },
];

const SUPPORTED_SET = new Set<string>(SUPPORTED_LANGUAGES.map((l) => l.code));
const LANG_STORAGE_KEY = 'cambio_lang_manual';

function detectInitialLang(): Lang {
  if (typeof window === 'undefined') return 'en';

  // 1. Respect explicit user selection if they previously switched languages
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && SUPPORTED_SET.has(saved)) {
      return saved as Lang;
    }
  } catch {
    // ignore storage access errors
  }

  // 2. Auto-detect from browser preferred languages (zero-latency, privacy-safe)
  const navLangs: string[] = [];
  if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) {
      navLangs.push(...navigator.languages);
    }
    if (navigator.language) {
      navLangs.push(navigator.language);
    }
  }

  for (const raw of navLangs) {
    const base = raw.toLowerCase().split('-')[0];
    if (SUPPORTED_SET.has(base)) {
      return base as Lang;
    }
  }

  // 3. Fallback: infer region from IANA timezone if browser language wasn't matched
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Europe/Istanbul' || tz === 'Asia/Istanbul') return 'tr';
    if (tz === 'Europe/Berlin' || tz === 'Europe/Vienna' || tz === 'Europe/Zurich') return 'de';
    if (tz === 'Europe/Paris' || tz === 'Europe/Brussels' || tz === 'America/Montreal') return 'fr';
    if (tz === 'Europe/Madrid' || tz === 'America/Mexico_City' || tz === 'America/Argentina/Buenos_Aires') return 'es';
    if (tz === 'America/Sao_Paulo' || tz === 'Europe/Lisbon') return 'pt';
    if (tz === 'Europe/Rome') return 'it';
  } catch {
    // ignore Intl errors
  }

  return 'en';
}

const initialLang: Lang = detectInitialLang();

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLang;
}

interface LangStore {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
}

export const useLangStore = create<LangStore>((set) => ({
  lang: initialLang,
  setLang: (lang) => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    set({ lang });
  },
  toggleLang: () =>
    set((state) => {
      const idx = SUPPORTED_LANGUAGES.findIndex((l) => l.code === state.lang);
      const next = SUPPORTED_LANGUAGES[(idx + 1) % SUPPORTED_LANGUAGES.length].code;
      try {
        localStorage.setItem(LANG_STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      if (typeof document !== 'undefined') {
        document.documentElement.lang = next;
      }
      return { lang: next };
    }),
}));
