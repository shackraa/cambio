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

interface LangStore {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
}

if (typeof document !== 'undefined') {
  document.documentElement.lang = 'en';
}

export const useLangStore = create<LangStore>((set) => ({
  lang: 'en',
  setLang: (lang) => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    set({ lang });
  },
  toggleLang: () =>
    set((state) => {
      const idx = SUPPORTED_LANGUAGES.findIndex((l) => l.code === state.lang);
      const next = SUPPORTED_LANGUAGES[(idx + 1) % SUPPORTED_LANGUAGES.length].code;
      if (typeof document !== 'undefined') {
        document.documentElement.lang = next;
      }
      return { lang: next };
    }),
}));
