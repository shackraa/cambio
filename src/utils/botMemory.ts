import type { Card } from '../types/game';

/**
 * Bot Hafızası (Hile Yok!)
 * Botlar SADECE gerçekten gördükleri kartları bilir:
 *  - Oyun başında seçip baktıkları 2 kart
 *  - Kendi çektikleri ve eline aldıkları kart
 *  - 7/8 (kendine bak), 9/10 (rakibe bak) ve Siyah K (gör + takas) ile baktıkları kartlar
 *  - Masada herkesin gözü önünde açık açılan kartlar (çöpten çekilen kartlar, yanlış stick'te açılan kartlar)
 * Kör takasla eline gelen kartı, ceza kartını veya hiç bakmadığı kartları ASLA bilmez.
 * Kart id'leri oyun boyunca sabit olduğu için hafıza id bazlıdır (kart yer değiştirse bile doğru kalır).
 */

type MemCard = Pick<Card, 'rank' | 'suit' | 'value'>;

const memory = new Map<number, Map<string, MemCard>>();

/** Bilinmeyen bir kartın varsayılan ortalama beklenen puanı (54 kartlık destenin ortalaması: 318 / 54 ≈ 5.89) */
export const UNKNOWN_CARD_ESTIMATE = 6;
const FULL_DECK_COUNT = 54;
const FULL_DECK_SUM = 318;

export function resetBotMemory() {
  memory.clear();
}

export function rememberCard(botSeat: number, card: Card | undefined | null) {
  if (!card || card.isGhost) return;
  let m = memory.get(botSeat);
  if (!m) {
    m = new Map();
    memory.set(botSeat, m);
  }
  m.set(card.id, { rank: card.rank, suit: card.suit, value: card.value });
}

export function knowsCard(botSeat: number, card: Card | undefined | null): boolean {
  if (!card) return false;
  return memory.get(botSeat)?.has(card.id) ?? false;
}

export function recalledCard(botSeat: number, card: Card | undefined | null): MemCard | null {
  if (!card) return null;
  return memory.get(botSeat)?.get(card.id) ?? null;
}

/**
 * Kart Sayma (100% Hilesiz):
 * Sadece masadaki açık çöp yığını + botun bizzat gördüğü kartları çıkararak
 * kalan görülmemiş kartların gerçek beklenen puan ortalamasını hesaplar.
 */
export function getUnseenDeckAverage(botSeat: number, discardPile: Card[]): number {
  const seen = new Map<string, number>();

  for (const c of discardPile) {
    if (!c.isGhost) seen.set(c.id, c.value);
  }
  const botMem = memory.get(botSeat);
  if (botMem) {
    botMem.forEach((c, id) => {
      seen.set(id, c.value);
    });
  }

  let seenSum = 0;
  seen.forEach((v) => {
    seenSum += v;
  });

  const remainingCount = FULL_DECK_COUNT - seen.size;
  if (remainingCount <= 0) return UNKNOWN_CARD_ESTIMATE;

  const avg = (FULL_DECK_SUM - seenSum) / remainingCount;
  return Math.max(1.5, Math.min(9.5, avg));
}

/** Botun bir kart için tahmini puanı: biliyorsa gerçek değer, bilmiyorsa ortalama tahmin */
export function estimateValue(
  botSeat: number,
  card: Card | undefined | null,
  unknownFallback = UNKNOWN_CARD_ESTIMATE
): number {
  const r = recalledCard(botSeat, card);
  return r ? r.value : unknownFallback;
}
