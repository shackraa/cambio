const TR_BOT_NAMES = [
  'Ahmet', 'Zeliha', 'Mehmet', 'Elif', 'Kerem',
  'Defne', 'Emre', 'Selin', 'Kaan', 'Ece',
  'Burak', 'Merve', 'Arda', 'Ceren', 'Mert',
  'Zeynep', 'Yusuf', 'Derya', 'Can', 'Buse',
];

const EN_BOT_NAMES = [
  'Alex', 'Maya', 'Lucas', 'Chloe', 'Liam',
  'Sofia', 'Noah', 'Emma', 'Ethan', 'Clara',
  'Oliver', 'Nora', 'Leo', 'Hannah', 'Daniel',
  'Aria', 'Mason', 'Zoe', 'Julian', 'Ruby',
];

export function pickRandomBotNames(
  lang: 'tr' | 'en',
  count = 3,
  excludeNames: string[] = []
): string[] {
  const excluded = new Set(excludeNames.map((n) => n.trim().toLowerCase()));
  const pool = (lang === 'tr' ? TR_BOT_NAMES : EN_BOT_NAMES).filter(
    (n) => !excluded.has(n.toLowerCase())
  );
  // Fisher-Yates karıştırma
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

export function isBotPlayerRecord(player: {
  id?: string;
  isBot?: boolean;
}): boolean {
  return Boolean(player.isBot || player.id?.startsWith('bot-'));
}
