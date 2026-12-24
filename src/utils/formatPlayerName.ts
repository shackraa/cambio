import type { Lang } from '../store/useLangStore';

const DEFAULT_SELF_LABEL: Record<Lang, string> = {
  en: 'You',
  de: 'Du',
  fr: 'Toi',
  es: 'Tú',
  pt: 'Você',
  it: 'Tu',
  tr: 'Sen',
};

const RESERVED = new Set([
  'you', 'sen', 'du', 'toi', 'tú', 'tu', 'você', 'voce', 'oyuncu', 'player',
]);

export function formatPlayerName(
  nickname: string | undefined | null,
  lang: Lang
): string {
  if (!nickname) return DEFAULT_SELF_LABEL[lang] ?? 'You';
  const trimmed = nickname.trim();
  if (RESERVED.has(trimmed.toLowerCase())) {
    return DEFAULT_SELF_LABEL[lang] ?? 'You';
  }
  return trimmed;
}
