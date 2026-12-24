import type { Lang } from '../store/useLangStore';

const BOT_NAMES_BY_LANG: Record<Lang, string[]> = {
  en: [
    'Alex', 'Maya', 'Lucas', 'Chloe', 'Liam',
    'Sofia', 'Noah', 'Emma', 'Ethan', 'Clara',
    'Oliver', 'Nora', 'Leo', 'Hannah', 'Daniel',
    'Aria', 'Mason', 'Zoe', 'Julian', 'Ruby',
  ],
  de: [
    'Lukas', 'Hannah', 'Leon', 'Mia', 'Jonas',
    'Lena', 'Felix', 'Clara', 'Maximilian', 'Laura',
    'Paul', 'Sophie', 'Julian', 'Anna', 'Tim',
    'Lea', 'Moritz', 'Nina', 'Niklas', 'Marie',
  ],
  fr: [
    'Lucas', 'Camille', 'Léo', 'Chloé', 'Gabriel',
    'Manon', 'Raphaël', 'Léa', 'Arthur', 'Inès',
    'Jules', 'Jade', 'Louis', 'Louise', 'Hugo',
    'Alice', 'Nathan', 'Zoé', 'Théo', 'Clara',
  ],
  es: [
    'Mateo', 'Lucía', 'Hugo', 'Sofía', 'Martín',
    'Valeria', 'Daniel', 'Paula', 'Pablo', 'Julia',
    'Alejandro', 'Alba', 'Álvaro', 'Carla', 'Adrián',
    'Noa', 'Diego', 'Elena', 'Marcos', 'Sara',
  ],
  pt: [
    'Miguel', 'Sofia', 'Arthur', 'Alice', 'Gabriel',
    'Helena', 'Lucas', 'Laura', 'Matheus', 'Valentina',
    'Pedro', 'Beatriz', 'Rafael', 'Mariana', 'Bruno',
    'Camila', 'Thiago', 'Júlia', 'Diogo', 'Inês',
  ],
  it: [
    'Leonardo', 'Sofia', 'Francesco', 'Giulia', 'Alessandro',
    'Aurora', 'Lorenzo', 'Alice', 'Mattia', 'Ginevra',
    'Andrea', 'Emma', 'Gabriele', 'Giorgia', 'Riccardo',
    'Chiara', 'Tommaso', 'Beatrice', 'Matteo', 'Elena',
  ],
  tr: [
    'Ahmet', 'Zeliha', 'Mehmet', 'Elif', 'Kerem',
    'Defne', 'Emre', 'Selin', 'Kaan', 'Ece',
    'Burak', 'Merve', 'Arda', 'Ceren', 'Mert',
    'Zeynep', 'Yusuf', 'Derya', 'Can', 'Buse',
  ],
};

export function pickRandomBotNames(
  lang: Lang,
  count = 3,
  excludeNames: string[] = []
): string[] {
  const excluded = new Set(excludeNames.map((n) => n.trim().toLowerCase()));
  const pool = (BOT_NAMES_BY_LANG[lang] ?? BOT_NAMES_BY_LANG.en).filter(
    (n) => !excluded.has(n.toLowerCase())
  );
  // Fisher-Yates shuffle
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
