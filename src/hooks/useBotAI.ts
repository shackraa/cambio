import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { getPower } from '../engine/gameEngine';
import type { GameEvent } from './useRealtimeGame';
import type { BotDifficulty, Card, Player } from '../types/game';
import {
  resetBotMemory,
  rememberCard,
  knowsCard,
  recalledCard,
  estimateValue,
  getUnseenDeckAverage,
  UNKNOWN_CARD_ESTIMATE,
} from '../utils/botMemory';

function getRandomDelay(min = 1200, max = 2100) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getDifficulty(): BotDifficulty {
  const raw = sessionStorage.getItem('botDifficulty');
  if (raw === 'casual' || raw === 'tactical' || raw === 'grandmaster' || raw === 'ultra') {
    return raw;
  }
  return 'tactical';
}

function isBotPlayer(
  player: { id: string; seat: number },
  isOnlineMode: boolean
): boolean {
  if (!isOnlineMode) return player.seat !== 0;
  return player.id.startsWith('bot-');
}

/** Botun kendi elindeki en kötü (tahmini en yüksek puanlı) kartın konumu — sadece bildiği/tahmin ettiği değerlerle */
function worstOwnCard(
  botSeat: number,
  cards: Card[],
  unknownFallback = UNKNOWN_CARD_ESTIMATE
) {
  let idx = -1;
  let val = -100;
  cards.forEach((c, i) => {
    if (c.isGhost) return;
    const v = estimateValue(botSeat, c, unknownFallback);
    // Eşit tahminde bilinmeyen kart yerine bilinen yüksek kartı tercih et
    if (v > val || (v === val && knowsCard(botSeat, c))) {
      val = v;
      idx = i;
    }
  });
  return { idx, val };
}

/** En tehlikeli rakibi seçer (en az karta sahip olan oyuncu en büyük tehdittir) */
function pickMostDangerousOpponent(opponents: Player[]): Player {
  const sorted = [...opponents].sort((a, b) => a.cards.length - b.cards.length);
  const minLen = sorted[0].cards.length;
  const tied = sorted.filter((p) => p.cards.length === minLen);
  return tied[Math.floor(Math.random() * tied.length)];
}

/** Bir rakibin tahmini el puanını sadece botun gördüğü kartlar + kalan deste ortalamasıyla hesaplar (hilesiz) */
function estimateOpponentScore(botSeat: number, opp: Player, unseenAvg: number): number {
  const cautiousUnknown = Math.max(2.5, unseenAvg - 1.2);
  return (opp.cards as Card[]).reduce((sum, c) => {
    if (c.isGhost) return sum;
    const r = recalledCard(botSeat, c);
    return sum + (r ? r.value : cautiousUnknown);
  }, 0);
}

export function useBotAI(
  isOnlineMode: boolean,
  isHost = true,
  sendAction?: (event: GameEvent, overrideSeat?: number) => void,
  syncGameState?: () => Promise<void>,
  disabled = false
) {
  const phase = useGameStore((s) => s.phase);
  const currentTurn = useGameStore((s) => s.currentTurn);
  const peekState = useGameStore((s) => s.peekState);
  const activePower = useGameStore((s) => s.activePower);
  const drawnCard = useGameStore((s) => s.drawnCard);
  const drawnFrom = useGameStore((s) => s.drawnFrom);
  const lastStickFeedbackId = useGameStore((s) => s.lastStickFeedback?.id ?? null);
  const discardTopId = useGameStore(
    (s) => s.discardPile[s.discardPile.length - 1]?.id ?? null
  );
  const giveCardInitiator = useGameStore((s) => s.giveCardInitiator);
  const isGameOver = useGameStore(
    (s) => s.winner !== null || s.phase === 'results'
  );

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Yeni el dağıtılırken bot hafızası sıfırlanır (kart id'leri her elde aynı olduğu için zorunlu)
  useEffect(() => {
    if (phase === 'peek' && peekState === 'dealing') {
      resetBotMemory();
    }
  }, [phase, peekState]);

  // ── HİLESİZ AÇIK MASA GÖZLEMCİSİ (Grandmaster & Ultra) ──
  // Herkesin gözü önünde çöpten çekilen açık kartları ve yanlış stick'te yüzü açılan kartları hatırlar
  useEffect(() => {
    if (disabled || (isOnlineMode && !isHost) || isGameOver) return;
    const difficulty = getDifficulty();
    if (difficulty !== 'ultra' && difficulty !== 'grandmaster') return;

    const s = useGameStore.getState();
    const bots = s.players.filter((p) => isBotPlayer(p, isOnlineMode));

    // 1) Biri çöpten açık kart çektiğinde tüm masadaki oyuncular o kartı görür
    if (s.drawnFrom === 'discard' && s.drawnCard?.isRevealed) {
      bots.forEach((bot) => rememberCard(bot.seat, s.drawnCard));
    }

    // 2) Ultra bot, yanlış yapıştırmada yüzü açık kalan (isRevealed === true) kartı da hafızaya alır
    if (difficulty === 'ultra' && s.lastStickFeedback && s.phase !== 'peek' && s.phase !== 'results') {
      s.players.forEach((p) => {
        (p.cards as Card[]).forEach((c) => {
          if (c.isRevealed && !c.isGhost) {
            bots.forEach((bot) => rememberCard(bot.seat, c));
          }
        });
      });
    }
  }, [drawnCard, drawnFrom, lastStickFeedbackId, isOnlineMode, isHost, isGameOver, disabled]);

  useEffect(() => {
    // Online modda sadece Host olan cihaz botların hamlelerini hesaplar ve odaya yayınlar
    if (disabled || (isOnlineMode && !isHost) || isGameOver) return;

    const state = useGameStore.getState();
    const { players, peekSelectedPositions, discardPile } = state;
    const difficulty = getDifficulty();
    const isUltra = difficulty === 'ultra';

    const broadcastBotMove = (ev: GameEvent, seat: number) => {
      if (isOnlineMode && sendAction) {
        sendAction(ev, seat);
        setTimeout(() => {
          syncGameState?.();
        }, 120);
      }
    };

    // ── 1) PEEK FAZI: Botlar 2 kart seçer ve SADECE o 2 kartı hafızaya alır ──
    if (phase === 'peek' && peekState === 'select') {
      const bots = players.filter((p) => isBotPlayer(p, isOnlineMode));
      const timeouts: ReturnType<typeof setTimeout>[] = [];

      bots.forEach((bot, idx) => {
        const hasSelected =
          peekSelectedPositions.filter((pos) => pos.playerId === bot.id)
            .length >= 2;
        if (!hasSelected) {
          const timeout = setTimeout(() => {
            useGameStore.setState((s) => {
              const mySelections = s.peekSelectedPositions.filter(
                (p) => p.playerId === bot.id
              );
              if (mySelections.length < 2) {
                const available = [0, 1, 2, 3].filter(
                  (pos) => !mySelections.some((m) => m.pos === pos)
                );
                const picked = available
                  .sort(() => Math.random() - 0.5)
                  .slice(0, 2 - mySelections.length);
                const botNow = s.players.find((p) => p.id === bot.id);
                picked.forEach((p) => {
                  s.peekSelectedPositions.push({ playerId: bot.id, pos: p });
                  if (botNow?.cards[p]) {
                    rememberCard(bot.seat, botNow.cards[p] as Card);
                  }
                  if (isOnlineMode && sendAction) {
                    sendAction(
                      { type: 'PEEK_CARD_SELECT', seat: bot.seat, pos: p },
                      bot.seat
                    );
                  }
                });
              }
            });
          }, 900 + idx * 450);
          timeouts.push(timeout);
        }
      });
      return () => timeouts.forEach((t) => clearTimeout(t));
    }

    // ── 2) STICK WINDOW: Bot SADECE bildiği ve eşleşen kartı yapıştırır ──
    if (phase === 'stick_window' && discardPile.length > 0) {
      const topDiscard = discardPile[discardPile.length - 1];
      if (!topDiscard) return;

      const bots = players.filter(
        (p) => isBotPlayer(p, isOnlineMode) && p.cards.length > 0
      );

      interface StickCandidate {
        initiatorSeat: number;
        targetSeat: number;
        cardId: string;
        priority: number;
      }

      const candidates: StickCandidate[] = [];

      bots.forEach((bot) => {
        const unseenAvg = isUltra
          ? getUnseenDeckAverage(bot.seat, discardPile as Card[])
          : UNKNOWN_CARD_ESTIMATE;
        const { val: worstVal } = worstOwnCard(bot.seat, bot.cards as Card[], unseenAvg);

        // A) Kendi elindeki bilinen + eşleşen + Kırmızı K (-1) olmayan kartlar
        const ownMatch = (bot.cards as Card[]).find((c) => {
          const r = recalledCard(bot.seat, c);
          return r !== null && r.rank === topDiscard.rank && r.value >= 0;
        });
        if (ownMatch) {
          const r = recalledCard(bot.seat, ownMatch)!;
          // 0 puanlık Joker'i elden çıkarmak Ultra için düşük öncelikli; yüksek kartlar çok yüksek öncelikli
          if (!isUltra || r.value > 0 || bot.cards.length === 1) {
            candidates.push({
              initiatorSeat: bot.seat,
              targetSeat: bot.seat,
              cardId: ownMatch.id,
              priority: r.value + 1.5,
            });
          }
        }

        // B) ULTRA ÖZEL (Hilesiz Ofansif Yapıştırma):
        // Botun daha önce gördüğü bir rakip kartı çöple eşleşiyorsa (ve o rakip Cambio kilidinde değilse),
        // rakibin kartını yapıştırıp kendi en kötü kartını rakibe hediye eder!
        // Özellikle rakibin -1 Kırmızı K'sini veya 0 Joker'ini patlatmak dev avantajdır!
        if (isUltra) {
          players.forEach((target) => {
            if (target.seat === bot.seat || target.cards.length === 0) return;
            if (state.cambioCaller !== null && target.seat === state.cambioCaller) return;

            const oppMatch = (target.cards as Card[]).find((c) => {
              const r = recalledCard(bot.seat, c);
              return r !== null && r.rank === topDiscard.rank;
            });

            if (oppMatch) {
              const oppRec = recalledCard(bot.seat, oppMatch)!;
              // Kendi vereceği kart rakibin kaybedeceği karttan büyükse (veya rakibin -1/0 kartını yok ediyorsa) saldır!
              if (worstVal > oppRec.value || (oppRec.value <= 0 && worstVal > 0)) {
                const swingScore = worstVal + (worstVal - oppRec.value) * 0.7;
                candidates.push({
                  initiatorSeat: bot.seat,
                  targetSeat: target.seat,
                  cardId: oppMatch.id,
                  priority: swingScore,
                });
              }
            }
          });
        }
      });

      if (candidates.length > 0) {
        const stickChance =
          difficulty === 'ultra'
            ? 0.98
            : difficulty === 'grandmaster'
              ? 0.92
              : difficulty === 'tactical'
                ? 0.75
                : 0.5;

        if (Math.random() <= stickChance) {
          // Ultra en yüksek stratejik getirili yapıştırmayı seçer
          candidates.sort((a, b) => b.priority - a.priority);
          const chosen = isUltra
            ? candidates[0]
            : candidates[Math.floor(Math.random() * candidates.length)];

          const reactionMs =
            difficulty === 'ultra'
              ? getRandomDelay(720, 1150)
              : difficulty === 'grandmaster'
                ? getRandomDelay(1000, 1600)
                : getRandomDelay(1300, 2200);

          const stickTimer = setTimeout(() => {
            const cur = useGameStore.getState();
            const curTop = cur.discardPile[cur.discardPile.length - 1];
            if (cur.phase !== 'stick_window' || !curTop || curTop.id !== topDiscard.id) {
              return;
            }
            if (
              cur.cambioCaller !== null &&
              chosen.targetSeat === cur.cambioCaller &&
              chosen.initiatorSeat !== chosen.targetSeat
            ) {
              return;
            }
            const targetPlayer = cur.players.find((p) => p.seat === chosen.targetSeat);
            if (!targetPlayer) return;
            const currentPos = targetPlayer.cards.findIndex((c) => c.id === chosen.cardId);
            if (currentPos === -1) return;

            cur.stickCard(chosen.targetSeat, currentPos, curTop.id, chosen.initiatorSeat);
            broadcastBotMove(
              {
                type: 'STICK_CARD',
                targetSeat: chosen.targetSeat,
                position: currentPos,
                discardCardId: curTop.id,
                initiatorSeat: chosen.initiatorSeat,
              },
              chosen.initiatorSeat
            );
          }, reactionMs);

          return () => clearTimeout(stickTimer);
        }
      }
      return;
    }

    // ── 3) GIVE CARD: Bot bildiği en yüksek kartı verir (bilmiyorsa rastgele bilinmeyen) ──
    if (phase === 'give_card' && giveCardInitiator !== undefined) {
      const initiatorPlayer = players.find((p) => p.seat === giveCardInitiator);
      if (initiatorPlayer && isBotPlayer(initiatorPlayer, isOnlineMode)) {
        const giveTimer = setTimeout(() => {
          const cur = useGameStore.getState();
          if (cur.phase !== 'give_card') return;
          const me = cur.players.find((p) => p.seat === giveCardInitiator);
          if (!me || me.cards.length === 0) return;

          const unseenAvg = isUltra
            ? getUnseenDeckAverage(giveCardInitiator, cur.discardPile as Card[])
            : UNKNOWN_CARD_ESTIMATE;
          const { idx } = worstOwnCard(giveCardInitiator, me.cards as Card[], unseenAvg);
          const givePos = idx === -1 ? 0 : idx;

          cur.giveCardToOpponent(givePos, giveCardInitiator);
          broadcastBotMove(
            { type: 'GIVE_CARD', position: givePos, initiatorSeat: giveCardInitiator },
            giveCardInitiator
          );
        }, isUltra ? 900 : 1200);
        return () => clearTimeout(giveTimer);
      }
      return;
    }

    const currentPlayer = players.find((p) => p.seat === currentTurn);
    if (!currentPlayer || !isBotPlayer(currentPlayer, isOnlineMode)) return;

    const botSeat = currentPlayer.seat;

    if (timerRef.current) clearTimeout(timerRef.current);

    const thinkDelay = isUltra ? getRandomDelay(1100, 1750) : getRandomDelay(1500, 2500);

    timerRef.current = setTimeout(() => {
      const s = useGameStore.getState();
      const unseenAvg = isUltra
        ? getUnseenDeckAverage(botSeat, s.discardPile as Card[])
        : UNKNOWN_CARD_ESTIMATE;

      // ── DRAW FAZI ──────────────────────────────────────────────────
      if (s.phase === 'draw') {
        const me = s.players.find((p) => p.seat === botSeat);
        if (!me) return;

        // Cambio kararı SADECE botun bildiği/tahmin ettiği puanla verilir
        const cards = me.cards as Card[];
        const unknownCount = cards.filter((c) => !knowsCard(botSeat, c)).length;
        const estScore = cards.reduce(
          (sum, c) => sum + estimateValue(botSeat, c, unseenAvg),
          0
        );

        let shouldCallCambio = false;
        if (s.cambioCaller === null) {
          if (cards.length === 0) {
            shouldCallCambio = true;
          } else if (isUltra) {
            // Ultra: Rakiplerin el boyutuna ve bildiği rakip kartlarına göre matematiksel Cambio eşiği hesaplar
            const opps = s.players.filter((p) => p.seat !== botSeat);
            const minOppEst = Math.min(
              ...opps.map((o) => estimateOpponentScore(botSeat, o, unseenAvg))
            );
            const minOppCards = Math.min(...opps.map((o) => o.cards.length));
            // Eğer bir rakip 1-2 karta düştüyse daha temkinli ol; hepsi 3-4 karttaysa ≤5 puanla kilitle!
            const dynamicThreshold =
              minOppCards <= 1
                ? Math.min(2, minOppEst - 1)
                : minOppCards === 2
                  ? Math.min(4, minOppEst - 2)
                  : Math.min(5, minOppEst - 2.5);

            const minTurn = cards.length <= 2 && estScore <= 2 ? 2 : 3;
            if (s.turnCount >= minTurn && unknownCount === 0 && estScore <= dynamicThreshold) {
              shouldCallCambio = true;
            }
          } else {
            const maxUnknown = difficulty === 'grandmaster' ? 0 : 1;
            const cambioThreshold =
              difficulty === 'grandmaster' ? 6 : difficulty === 'tactical' ? 7 : 9;
            if (
              s.turnCount >= 3 &&
              unknownCount <= maxUnknown &&
              estScore <= cambioThreshold
            ) {
              shouldCallCambio = true;
            }
          }
        }

        if (shouldCallCambio) {
          s.callCambio();
          broadcastBotMove({ type: 'CALL_CAMBIO', seat: botSeat }, botSeat);
          return;
        }

        // Çöpteki açık kart (herkes görür) elindeki en kötü karttan belirgin biçimde iyiyse onu al
        const topDiscard = s.discardPile[s.discardPile.length - 1];
        const { val: worstVal } = worstOwnCard(botSeat, cards, unseenAvg);

        const wantDiscard = (() => {
          if (!topDiscard || cards.length === 0) return false;
          if (topDiscard.value <= 0 && topDiscard.value < worstVal) return true;
          if (isUltra) {
            // Ultra: ≤2 puanı her zaman alır (elinden büyükse); 3-4 puanı ise elde ≥8 puanlık ağır kart varsa alır
            if (topDiscard.value <= 2 && topDiscard.value < worstVal) return true;
            if (topDiscard.value <= 4 && worstVal >= 8) return true;
            return false;
          }
          const maxAcceptableDiscard = difficulty === 'grandmaster' ? 3 : 4;
          return topDiscard.value <= maxAcceptableDiscard && topDiscard.value < worstVal;
        })();

        if (wantDiscard) {
          s.drawFromDiscard();
          broadcastBotMove({ type: 'DRAW_FROM_DISCARD' }, botSeat);
        } else {
          s.drawFromDeck();
          broadcastBotMove({ type: 'DRAW_FROM_DECK' }, botSeat);
        }
        return;
      }

      // ── ACTION FAZI ───────────────────────────────────────────────
      if (s.phase === 'action' && s.drawnCard) {
        const card = s.drawnCard;
        const power = s.drawnFrom === 'deck' ? getPower(card.rank, card.suit) : null;
        const me = s.players.find((p) => p.seat === botSeat);
        if (!me || me.cards.length === 0) {
          s.discardDrawn(botSeat);
          broadcastBotMove({ type: 'DISCARD_DRAWN' }, botSeat);
          return;
        }

        const myCards = me.cards as Card[];
        const doSwap = (pos: number) => {
          rememberCard(botSeat, card); // Eline aldığı kartı gördü → hafızaya al
          s.swapCard(pos, botSeat);
          broadcastBotMove({ type: 'SWAP_CARD', position: pos }, botSeat);
        };
        const doDiscard = () => {
          s.discardDrawn(botSeat);
          broadcastBotMove({ type: 'DISCARD_DRAWN' }, botSeat);
        };

        let { idx: worstIdx, val: worstVal } = worstOwnCard(botSeat, myCards, unseenAvg);
        if (worstIdx === -1) worstIdx = 0;

        // Casual bot bazen en kötü kart yerine rastgele bir kartı seçer (ama bildiği -1/0'ı asla)
        if (difficulty === 'casual' && Math.random() < 0.25) {
          const pool = myCards
            .map((c, i) => ({ i, v: estimateValue(botSeat, c, unseenAvg) }))
            .filter((x) => x.v > 0 && x.v > card.value);
          if (pool.length > 0) {
            const pick = pool[Math.floor(Math.random() * pool.length)];
            worstIdx = pick.i;
            worstVal = pick.v;
          }
        }

        // Çöpten alınan kart mutlaka elde bir kartla değiştirilmelidir
        if (s.drawnFrom === 'discard') {
          doSwap(worstIdx);
          return;
        }

        // Kırmızı K (-1) veya Joker (0) asla çöpe atılmaz (tüm el zaten ondan iyi değilse)
        if (card.value <= 0 && worstVal > card.value) {
          doSwap(worstIdx);
          return;
        }

        if (isUltra) {
          const unknownOwnCount = myCards.filter((c) => !knowsCard(botSeat, c)).length;
          const worstIsKnown = knowsCard(botSeat, myCards[worstIdx]);

          // 1) Gücü olmayan düşük kart (A–6): dinamik kart sayma ortalamasına göre +EV ise değiştir
          if (!power) {
            if (worstIsKnown && card.value < worstVal) {
              doSwap(worstIdx);
            } else if (!worstIsKnown && card.value <= unseenAvg - 0.5) {
              doSwap(worstIdx);
            } else {
              doDiscard();
            }
            return;
          }

          // 2) 7/8 (kendi kartına bak): elde bilinmeyen kart varsa bilgi almak çok değerli;
          // ama tüm el biliniyorsa ve elde 10'luk kart varsa 7'yi takaslayıp -3 puan kazan!
          if (power === 'peek_own') {
            if (unknownOwnCount > 0) {
              doDiscard();
            } else if (worstIsKnown && worstVal - card.value >= 3) {
              doSwap(worstIdx);
            } else {
              doDiscard();
            }
            return;
          }

          // 3) 9/10, J/Q, Siyah K: daima çöpe atıp gücünü kullan
          doDiscard();
          return;
        }

        // Standart (Casual / Tactical / Grandmaster) karar ağacı
        if (card.value <= 4 && card.value < worstVal) {
          doSwap(worstIdx);
        } else if (power) {
          doDiscard();
        } else if (card.value < worstVal && worstVal >= 8) {
          doSwap(worstIdx);
        } else if (
          card.value <= 5 &&
          worstVal === UNKNOWN_CARD_ESTIMATE &&
          !knowsCard(botSeat, myCards[worstIdx])
        ) {
          doSwap(worstIdx);
        } else {
          doDiscard();
        }
        return;
      }

      // ── POWER FAZI ───────────────────────────────────────────────
      if (s.phase === 'power' && s.activePower) {
        const power = s.activePower;
        const me = s.players.find((p) => p.seat === botSeat);
        // Cambio diyen oyuncunun kartları kilitlidir: takas hedefi olamaz
        const opponents = s.players.filter(
          (p) => p.seat !== botSeat && p.cards.length > 0
        );
        const swapTargets = opponents.filter((p) => p.seat !== s.cambioCaller);

        if (!me || me.cards.length === 0 || opponents.length === 0) {
          s.skipPower(botSeat);
          broadcastBotMove({ type: 'SKIP_POWER' }, botSeat);
          return;
        }

        const myCards = me.cards as Card[];
        const { idx: worstIdx, val: worstVal } = worstOwnCard(botSeat, myCards, unseenAvg);

        if (power === 'peek_own') {
          const unknownIdx = myCards
            .map((c, i) => (knowsCard(botSeat, c) ? -1 : i))
            .filter((i) => i !== -1);
          const pos =
            unknownIdx.length > 0
              ? unknownIdx[Math.floor(Math.random() * unknownIdx.length)]
              : Math.floor(Math.random() * myCards.length);
          rememberCard(botSeat, myCards[pos]);
          s.executePower('peek_own', botSeat, pos, undefined, false, botSeat);
          broadcastBotMove(
            { type: 'USE_POWER', power: 'peek_own', targetSeat: botSeat, targetPos: pos },
            botSeat
          );
          return;
        }

        if (power === 'peek_other') {
          // Ultra en tehlikeli (en az kartlı ve kilitsiz) rakibin bilmediği kartına bakar
          const pool = isUltra && swapTargets.length > 0 ? swapTargets : opponents;
          const opp = isUltra
            ? pickMostDangerousOpponent(pool)
            : opponents[Math.floor(Math.random() * opponents.length)];
          const unknownIdx = (opp.cards as Card[])
            .map((c, i) => (knowsCard(botSeat, c) ? -1 : i))
            .filter((i) => i !== -1);
          const pos =
            unknownIdx.length > 0
              ? unknownIdx[Math.floor(Math.random() * unknownIdx.length)]
              : Math.floor(Math.random() * opp.cards.length);
          rememberCard(botSeat, opp.cards[pos] as Card);
          s.executePower('peek_other', opp.seat, pos, undefined, false, botSeat);
          broadcastBotMove(
            { type: 'USE_POWER', power: 'peek_other', targetSeat: opp.seat, targetPos: pos },
            botSeat
          );
          return;
        }

        if (swapTargets.length === 0 || worstIdx === -1) {
          s.skipPower(botSeat);
          broadcastBotMove({ type: 'SKIP_POWER' }, botSeat);
          return;
        }

        // Rakiplerde botun gerçekten bildiği en düşük kartı bul
        let best: { seat: number; pos: number; val: number } | null = null;
        swapTargets.forEach((p) => {
          (p.cards as Card[]).forEach((c, i) => {
            const r = recalledCard(botSeat, c);
            if (r && (!best || r.value < best.val)) {
              best = { seat: p.seat, pos: i, val: r.value };
            }
          });
        });

        // Bilinmeyen bir rakip kartı seçimi: Ultra en az kartlı (düşük puanlı olma ihtimali en yüksek) rakibi hedefler
        const chosenOpp = isUltra
          ? pickMostDangerousOpponent(swapTargets)
          : swapTargets[Math.floor(Math.random() * swapTargets.length)];
        const oppUnknownPositions = (chosenOpp.cards as Card[])
          .map((c, i) => (knowsCard(botSeat, c) ? -1 : i))
          .filter((i) => i !== -1);
        const pickOppPos =
          oppUnknownPositions.length > 0
            ? oppUnknownPositions[Math.floor(Math.random() * oppUnknownPositions.length)]
            : Math.floor(Math.random() * chosenOpp.cards.length);
        const blindTarget = {
          seat: chosenOpp.seat,
          pos: pickOppPos,
          val: unseenAvg,
        };

        if (power === 'blind_swap') {
          const knownBest = best as { seat: number; pos: number; val: number } | null;

          // Ultra: rakipte bildiği daha düşük bir kart varsa (ör. Kırmızı K -1, Joker 0, As 1) hemen avlar!
          if (isUltra && knownBest && knownBest.val < worstVal) {
            s.executePower('blind_swap', knownBest.seat, knownBest.pos, worstIdx, false, botSeat);
            broadcastBotMove(
              {
                type: 'USE_POWER',
                power: 'blind_swap',
                targetSeat: knownBest.seat,
                targetPos: knownBest.pos,
                swapWith: worstIdx,
              },
              botSeat
            );
            return;
          }

          const target = knownBest && knownBest.val < worstVal ? knownBest : blindTarget;
          // Kör takas: elde yüksek bir kart (≥7, Ultra'da bilinen ≥7.5 veya unseenAvg+1.5 üstü) varsa tehlikeli rakiple takasla
          if (worstVal >= 7 && target.val < worstVal) {
            s.executePower('blind_swap', target.seat, target.pos, worstIdx, false, botSeat);
            broadcastBotMove(
              {
                type: 'USE_POWER',
                power: 'blind_swap',
                targetSeat: target.seat,
                targetPos: target.pos,
                swapWith: worstIdx,
              },
              botSeat
            );
          } else {
            s.skipPower(botSeat);
            broadcastBotMove({ type: 'SKIP_POWER' }, botSeat);
          }
          return;
        }

        if (power === 'spy_swap') {
          const knownBest = best as { seat: number; pos: number; val: number } | null;
          // Ultra: rakipte bildiği süper bir kart (-1 / 0 / 1) varsa direkt çalar; yoksa en tehlikeli rakibin bilinmeyen kartına bakar!
          const target =
            isUltra && knownBest && knownBest.val <= 1 && worstVal >= knownBest.val + 2
              ? knownBest
              : !isUltra && knownBest
                ? knownBest
                : blindTarget;

          const targetPlayer = s.players.find((p) => p.seat === target.seat);
          const seenCard = targetPlayer?.cards[target.pos] as Card | undefined;
          rememberCard(botSeat, seenCard); // 1. aşama: rakibin kartını gördü
          s.executePower('spy_swap', target.seat, target.pos, undefined, false, botSeat);
          broadcastBotMove(
            { type: 'USE_POWER', power: 'spy_swap', targetSeat: target.seat, targetPos: target.pos },
            botSeat
          );
          setTimeout(() => {
            const cs = useGameStore.getState();
            if (cs.phase !== 'power' || cs.activePower !== 'spy_swap') return;
            const seenVal = seenCard ? seenCard.value : unseenAvg;
            if (seenVal < worstVal) {
              cs.executePower('spy_swap', target.seat, target.pos, worstIdx, false, botSeat);
              broadcastBotMove(
                {
                  type: 'USE_POWER',
                  power: 'spy_swap',
                  targetSeat: target.seat,
                  targetPos: target.pos,
                  swapWith: worstIdx,
                },
                botSeat
              );
            } else {
              cs.skipPower(botSeat);
              broadcastBotMove({ type: 'SKIP_POWER' }, botSeat);
            }
          }, isUltra ? 1900 : 2400);
        }
        return;
      }
    }, thinkDelay);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [
    phase,
    currentTurn,
    peekState,
    activePower,
    drawnCard,
    discardTopId,
    giveCardInitiator,
    isOnlineMode,
    isHost,
    isGameOver,
    sendAction,
    syncGameState,
    disabled,
  ]);
}
