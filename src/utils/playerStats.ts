import type { Lang } from '../store/useLangStore';

export type AchievementId =
  | 'first_win'
  | 'zero_or_less'
  | 'ultra_slayer'
  | 'streak_3';

export interface PlayerStats {
  gamesPlayed: number;
  wins: number;
  bestScore: number | null;
  currentStreak: number;
  dailyStreak: number;
  lastPlayedDate: string | null;
  badges: AchievementId[];
}

const STATS_KEY = 'cambio_player_stats_v1';

function isoDay(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isYesterday(prevIso: string, todayDate = new Date()): boolean {
  const yesterday = new Date(todayDate);
  yesterday.setDate(yesterday.getDate() - 1);
  return isoDay(yesterday) === prevIso;
}

export const BADGE_LABELS: Record<Lang, Record<AchievementId, string>> = {
  en: {
    first_win: 'First Win',
    zero_or_less: 'Zero Master',
    ultra_slayer: 'Ultra Slayer',
    streak_3: '3x Win Streak',
  },
  tr: {
    first_win: 'İlk Zafer',
    zero_or_less: 'Sıfır Ustası',
    ultra_slayer: 'Ultra Avcısı',
    streak_3: '3x Galibiyet Serisi',
  },
  de: {
    first_win: 'Erster Sieg',
    zero_or_less: 'Null-Meister',
    ultra_slayer: 'Ultra-Bezwinger',
    streak_3: '3x Siegesserie',
  },
  fr: {
    first_win: '1re Victoire',
    zero_or_less: 'Maître du Zéro',
    ultra_slayer: 'Vainqueur Ultra',
    streak_3: 'Série 3 Victoires',
  },
  es: {
    first_win: '1.ª Victoria',
    zero_or_less: 'Maestro Cero',
    ultra_slayer: 'Vencedor Ultra',
    streak_3: 'Racha 3x',
  },
  pt: {
    first_win: '1ª Vitória',
    zero_or_less: 'Mestre Zero',
    ultra_slayer: 'Vencedor Ultra',
    streak_3: 'Sequência 3x',
  },
  it: {
    first_win: '1ª Vittoria',
    zero_or_less: 'Maestro Zero',
    ultra_slayer: 'Campione Ultra',
    streak_3: 'Serie 3x',
  },
};

export function getPlayerStats(): PlayerStats {
  const fallback: PlayerStats = {
    gamesPlayed: 0,
    wins: 0,
    bestScore: null,
    currentStreak: 0,
    dailyStreak: 0,
    lastPlayedDate: null,
    badges: [],
  };
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      gamesPlayed: parsed.gamesPlayed ?? 0,
      wins: parsed.wins ?? 0,
      bestScore: parsed.bestScore ?? null,
      currentStreak: parsed.currentStreak ?? 0,
      dailyStreak: parsed.dailyStreak ?? 0,
      lastPlayedDate: parsed.lastPlayedDate ?? null,
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
    };
  } catch {
    return fallback;
  }
}

export function recordGameResult(
  myScore: number,
  didWin: boolean,
  botDifficulty?: string | null,
  now = new Date()
): PlayerStats {
  const cur = getPlayerStats();
  const today = isoDay(now);

  let nextDaily = cur.dailyStreak;
  if (cur.lastPlayedDate === today) {
    nextDaily = Math.max(1, cur.dailyStreak);
  } else if (cur.lastPlayedDate && isYesterday(cur.lastPlayedDate, now)) {
    nextDaily = cur.dailyStreak + 1;
  } else {
    nextDaily = 1;
  }

  const nextWinStreak = didWin ? cur.currentStreak + 1 : 0;
  const badgeSet = new Set<AchievementId>(cur.badges);

  if (didWin) badgeSet.add('first_win');
  if (myScore <= 0) badgeSet.add('zero_or_less');
  if (didWin && botDifficulty === 'ultra') badgeSet.add('ultra_slayer');
  if (nextWinStreak >= 3) badgeSet.add('streak_3');

  const next: PlayerStats = {
    gamesPlayed: cur.gamesPlayed + 1,
    wins: cur.wins + (didWin ? 1 : 0),
    bestScore:
      cur.bestScore === null ? myScore : Math.min(cur.bestScore, myScore),
    currentStreak: nextWinStreak,
    dailyStreak: nextDaily,
    lastPlayedDate: today,
    badges: Array.from(badgeSet),
  };
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage errors */
  }
  return next;
}
