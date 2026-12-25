import { useEffect, useMemo } from 'react';
import { useGameStore } from '../store/useGameStore';
import {
  DEMO_IDS,
  assignPlayerPeekCards,
  findCardIndex,
  type DemoStage,
} from '../engine/scriptedDemo';
import { GUIDED_ONBOARDING_KEY } from '../components/GuidedOnboardingOverlay';

export interface ScriptedDemoDirective {
  stage: DemoStage | null;
  stepNum: number; // 1..9
  highlightSeatPos: { seat: number; pos: number } | null;
  highlightDeck: boolean;
  highlightDiscard: boolean;
  highlightCambio: boolean;
  pauseStickTimer: boolean;
  /** Hangi oyuncunun hangi hamlesine izin verilir (yanlış tıkla demoyu bozmamak için) */
  allowDrawFromDeck: boolean;
  allowDrawFromDiscard: boolean;
  allowDiscardDrawn: boolean;
  allowCallCambio: boolean;
}

export function useScriptedDemo(
  active: boolean,
  powerSelection: { seat: number; pos: number; step: number } | null,
  onFinished: () => void
): ScriptedDemoDirective {
  const phase = useGameStore((s) => s.phase);
  const peekState = useGameStore((s) => s.peekState);
  const peekSelectedPositions = useGameStore((s) => s.peekSelectedPositions);
  const currentTurn = useGameStore((s) => s.currentTurn);
  const players = useGameStore((s) => s.players);
  const deck = useGameStore((s) => s.deck);
  const discardPile = useGameStore((s) => s.discardPile);
  const drawnCard = useGameStore((s) => s.drawnCard);
  const activePower = useGameStore((s) => s.activePower);
  const cambioCaller = useGameStore((s) => s.cambioCaller);
  const lastSwappedPositions = useGameStore((s) => s.lastSwappedPositions);

  // ── 1) Mevcut oyun durumundan tam olarak hangi demo adımında olduğumuzu hesapla ──
  const directive = useMemo<ScriptedDemoDirective>(() => {
    const empty: ScriptedDemoDirective = {
      stage: null,
      stepNum: 1,
      highlightSeatPos: null,
      highlightDeck: false,
      highlightDiscard: false,
      highlightCambio: false,
      pauseStickTimer: false,
      allowDrawFromDeck: true,
      allowDrawFromDiscard: true,
      allowDiscardDrawn: true,
      allowCallCambio: true,
    };
    if (!active) return empty;
    if (phase === 'results' || phase === 'reveal' || phase === 'waiting') {
      return empty;
    }

    const p0 = players.find((p) => p.seat === 0);
    const p1 = players.find((p) => p.seat === 1);
    const p2 = players.find((p) => p.seat === 2);
    const topDiscard = discardPile[discardPile.length - 1];
    const nextDeck = deck[0];

    const idxP0Queen = findCardIndex(p0, DEMO_IDS.p0Queen);
    const idxP0Five = findCardIndex(p0, DEMO_IDS.p0Five);
    const idxP0RedKing = findCardIndex(p0, DEMO_IDS.p0RedKing);
    const idxP0Nine = findCardIndex(p0, DEMO_IDS.p0Nine);
    const idxP0Three = findCardIndex(p0, DEMO_IDS.deck3d);
    const idxP0Ace = findCardIndex(p0, DEMO_IDS.deckAh);
    const idxB1Six = findCardIndex(p1, DEMO_IDS.b1Six);
    const idxB2Joker = findCardIndex(p2, DEMO_IDS.b2Joker);

    if (phase === 'peek') {
      if (peekState === 'select') {
        return {
          ...empty,
          stage: 'peek_select',
          stepNum: 1,
        };
      }
      if (peekState === 'reveal') {
        return {
          ...empty,
          stage: 'peek_reveal',
          stepNum: 1,
        };
      }
      return empty;
    }

    if (cambioCaller === 0) {
      return {
        ...empty,
        stage: 'final_round',
        stepNum: 9,
        allowDrawFromDeck: false,
        allowDrawFromDiscard: false,
        allowDiscardDrawn: false,
        allowCallCambio: false,
      };
    }

    if (phase === 'give_card') {
      return {
        ...empty,
        stage: 'give_9_to_opp',
        stepNum: 6,
        highlightSeatPos: idxP0Nine >= 0 ? { seat: 0, pos: idxP0Nine } : null,
        allowDrawFromDeck: false,
        allowDrawFromDiscard: false,
        allowDiscardDrawn: false,
        allowCallCambio: false,
      };
    }

    if (phase === 'stick_window') {
      if (topDiscard?.id === DEMO_IDS.deck5d && idxP0Five >= 0) {
        return {
          ...empty,
          stage: 'own_stick_5',
          stepNum: 3,
          highlightSeatPos: { seat: 0, pos: idxP0Five },
          pauseStickTimer: true,
          allowDrawFromDeck: false,
          allowDrawFromDiscard: false,
          allowDiscardDrawn: false,
          allowCallCambio: false,
        };
      }
      if (topDiscard?.id === DEMO_IDS.deck6h && idxB1Six >= 0) {
        return {
          ...empty,
          stage: 'opp_stick_6',
          stepNum: 6,
          highlightSeatPos: { seat: 1, pos: idxB1Six },
          pauseStickTimer: true,
          allowDrawFromDeck: false,
          allowDrawFromDiscard: false,
          allowDiscardDrawn: false,
          allowCallCambio: false,
        };
      }
      // Kısa ara stick penceresi: o anki mekaniğe uygun net açıklamayı göster
      if (topDiscard?.id === DEMO_IDS.deck7c) {
        return { ...empty, stage: 'peek_red_king', stepNum: 4 };
      }
      if (nextDeck?.id === DEMO_IDS.deck6h) {
        return { ...empty, stage: 'bot_drop_6', stepNum: 6 };
      }
      if (nextDeck?.id === DEMO_IDS.deckAh) {
        return { ...empty, stage: 'bot_drop_ace', stepNum: 7 };
      }
      if (nextDeck?.id === DEMO_IDS.deckKs) {
        return { ...empty, stage: 'draw_black_k', stepNum: 8 };
      }
      if (idxP0Five >= 0) {
        return { ...empty, stage: 'bot_demo_7', stepNum: 3 };
      }
      return { ...empty, stage: 'swap_ace_joker', stepNum: 8 };
    }

    // ── Oyuncunun sırası (Seat 0) ──
    if (currentTurn === 0) {
      if (phase === 'draw') {
        if (idxP0Queen >= 0) {
          return {
            ...empty,
            stage: 'draw_3',
            stepNum: 2,
            highlightDeck: true,
            allowDrawFromDeck: true,
            allowDrawFromDiscard: false,
            allowCallCambio: false,
          };
        }
        if (nextDeck?.id === DEMO_IDS.deck7c) {
          return {
            ...empty,
            stage: 'draw_7',
            stepNum: 4,
            highlightDeck: true,
            allowDrawFromDeck: true,
            allowDrawFromDiscard: false,
            allowCallCambio: false,
          };
        }
        if (nextDeck?.id === DEMO_IDS.deck9d) {
          return {
            ...empty,
            stage: 'draw_9',
            stepNum: 5,
            highlightDeck: true,
            allowDrawFromDeck: true,
            allowDrawFromDiscard: false,
            allowCallCambio: false,
          };
        }
        if (topDiscard?.id === DEMO_IDS.deckAh && idxP0Three >= 0) {
          return {
            ...empty,
            stage: 'take_discard_ace',
            stepNum: 7,
            highlightDiscard: true,
            allowDrawFromDeck: false,
            allowDrawFromDiscard: true,
            allowCallCambio: false,
          };
        }
        if (nextDeck?.id === DEMO_IDS.deckKs) {
          return {
            ...empty,
            stage: 'draw_black_k',
            stepNum: 8,
            highlightDeck: true,
            allowDrawFromDeck: true,
            allowDrawFromDiscard: false,
            allowCallCambio: false,
          };
        }
        return {
          ...empty,
          stage: 'call_cambio',
          stepNum: 9,
          highlightCambio: true,
          allowDrawFromDeck: false,
          allowDrawFromDiscard: false,
          allowCallCambio: true,
        };
      }

      if (phase === 'action' && drawnCard) {
        if (drawnCard.id === DEMO_IDS.deck3d) {
          return {
            ...empty,
            stage: 'swap_q_for_3',
            stepNum: 2,
            highlightSeatPos: idxP0Queen >= 0 ? { seat: 0, pos: idxP0Queen } : null,
            allowDiscardDrawn: false,
          };
        }
        if (drawnCard.id === DEMO_IDS.deck7c) {
          return {
            ...empty,
            stage: 'discard_7',
            stepNum: 4,
            allowDiscardDrawn: true,
          };
        }
        if (drawnCard.id === DEMO_IDS.deck9d) {
          return {
            ...empty,
            stage: 'discard_9',
            stepNum: 5,
            allowDiscardDrawn: true,
          };
        }
        if (drawnCard.id === DEMO_IDS.deckAh) {
          return {
            ...empty,
            stage: 'swap_3_for_ace',
            stepNum: 7,
            highlightSeatPos: idxP0Three >= 0 ? { seat: 0, pos: idxP0Three } : null,
            allowDiscardDrawn: false,
          };
        }
        if (drawnCard.id === DEMO_IDS.deckKs) {
          return {
            ...empty,
            stage: 'discard_black_k',
            stepNum: 8,
            allowDiscardDrawn: true,
          };
        }
      }

      if (phase === 'power' && activePower) {
        if (activePower === 'peek_own') {
          return {
            ...empty,
            stage: 'peek_red_king',
            stepNum: 4,
            highlightSeatPos: idxP0RedKing >= 0 ? { seat: 0, pos: idxP0RedKing } : null,
          };
        }
        if (activePower === 'peek_other') {
          return {
            ...empty,
            stage: 'peek_opp_6',
            stepNum: 5,
            highlightSeatPos: idxB1Six >= 0 ? { seat: 1, pos: idxB1Six } : null,
          };
        }
        if (activePower === 'spy_swap') {
          if (!powerSelection) {
            return {
              ...empty,
              stage: 'spy_joker',
              stepNum: 8,
              highlightSeatPos: idxB2Joker >= 0 ? { seat: 2, pos: idxB2Joker } : null,
            };
          }
          return {
            ...empty,
            stage: 'swap_ace_joker',
            stepNum: 8,
            highlightSeatPos: idxP0Ace >= 0 ? { seat: 0, pos: idxP0Ace } : null,
          };
        }
      }
    }

    // ── Botların senaryolu hamle ekranları ──
    if (nextDeck?.id === DEMO_IDS.deck7d || nextDeck?.id === DEMO_IDS.deck5d) {
      return { ...empty, stage: 'bot_demo_7', stepNum: 3 };
    }
    if (nextDeck?.id === DEMO_IDS.deck6h) {
      return { ...empty, stage: 'bot_drop_6', stepNum: 6 };
    }
    if (nextDeck?.id === DEMO_IDS.deckAh || topDiscard?.id === DEMO_IDS.deckAh) {
      return { ...empty, stage: 'bot_drop_ace', stepNum: 7 };
    }

    return { ...empty, stage: 'bot_drop_ace', stepNum: 7 };
  }, [
    active,
    phase,
    peekState,
    currentTurn,
    players,
    deck,
    discardPile,
    drawnCard,
    activePower,
    cambioCaller,
    powerSelection,
  ]);

  // ── 2) Adım 1 (Peek): Botların seçimini yap & oyuncu hangi 2 karta basarsa bassın 5♥ + Q♠ ata! ──
  useEffect(() => {
    if (!active || phase !== 'peek' || peekState !== 'select') return;

    const myPicks = peekSelectedPositions.filter((p) => p.playerId === 'player-0');
    // Oyuncu 2 kart seçtiği an o 2 kartı deterministik olarak 5♥ ve Q♠ yap!
    if (myPicks.length === 2) {
      const p0 = useGameStore.getState().players.find((p) => p.seat === 0);
      if (p0 && p0.cards.length === 4) {
        const [a, b] = [myPicks[0].pos, myPicks[1].pos];
        const alreadyAligned =
          p0.cards[a]?.id === DEMO_IDS.p0Five && p0.cards[b]?.id === DEMO_IDS.p0Queen;
        if (!alreadyAligned) {
          useGameStore.setState((s) => {
            const me = s.players.find((p) => p.seat === 0);
            if (me) {
              me.cards = assignPlayerPeekCards(me.cards, a, b);
            }
          });
        }
      }
    }

    // Botlar hızlıca 2'şer kart seçsin
    const bots = players.filter((p) => p.seat !== 0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    bots.forEach((bot, idx) => {
      const botPicks = peekSelectedPositions.filter((p) => p.playerId === bot.id);
      if (botPicks.length < 2) {
        const t = setTimeout(() => {
          useGameStore.setState((s) => {
            if (s.phase !== 'peek' || s.peekState !== 'select') return;
            const existing = s.peekSelectedPositions.filter((p) => p.playerId === bot.id);
            if (existing.length >= 2) return;
            if (!existing.some((e) => e.pos === 0)) {
              s.peekSelectedPositions.push({ playerId: bot.id, pos: 0 });
            }
            if (!existing.some((e) => e.pos === 2)) {
              s.peekSelectedPositions.push({ playerId: bot.id, pos: 2 });
            }
          });
        }, 250 + idx * 180);
        timers.push(t);
      }
    });

    return () => timers.forEach(clearTimeout);
  }, [active, phase, peekState, peekSelectedPositions, players]);

  // ── 3) Ara stick pencerelerini hızlıca doğru sonraki oyuncuya yönlendir ──
  useEffect(() => {
    if (!active || phase !== 'stick_window') return;
    if (directive.pauseStickTimer) return;
    if (lastSwappedPositions.length > 0) return;

    const timer = setTimeout(() => {
      const s = useGameStore.getState();
      if (s.phase !== 'stick_window') return;

      // CAMBIO son turundaysak normal sıra ilerlesin (Bot 1 -> Bot 2 -> Bot 3 -> Bitiş)
      if (s.cambioCaller !== null) {
        if (s.remainingTurns <= 1) {
          s.endGame(false);
          return;
        }
        const nextSeat = (s.currentTurn + 1) % 4;
        if (nextSeat === s.cambioCaller) {
          s.endGame(false);
          return;
        }
        useGameStore.setState((st) => {
          st.remainingTurns -= 1;
          st.currentTurn = nextSeat;
          st.players.forEach((p) => { p.isCurrentTurn = p.seat === nextSeat; });
          st.phase = 'draw';
          st.turnCount += 1;
        });
        return;
      }

      const nextDeckId = s.deck[0]?.id;
      const topDiscId = s.discardPile[s.discardPile.length - 1]?.id;
      const p0 = s.players.find((p) => p.seat === 0);

      // Bir sonraki senaryo adımına hangi koltuk geçmeli?
      let targetSeat = 0;
      if (nextDeckId === DEMO_IDS.deck7d) {
        targetSeat = 1; // Bot 1 -> 7♦ çeker-atar (7-8 kuralı)
      } else if (nextDeckId === DEMO_IDS.deck5d) {
        targetSeat = 2; // Bot 2 -> 5♦ atar (kendi 5♥ yapıştırma)
      } else if (nextDeckId === DEMO_IDS.deck7c) {
        targetSeat = 0; // Oyuncu -> 7♣ çeker-atar (Kırmızı K keşfi)
      } else if (nextDeckId === DEMO_IDS.deck9d) {
        targetSeat = 0; // Oyuncu -> 9♦ çeker-atar (Bot 1'in 6♠ casusluk)
      } else if (nextDeckId === DEMO_IDS.deck6h) {
        targetSeat = 2; // Bot 2 -> 6♥ atar (Bot 1'in 6♠'ini yapıştırma)
      } else if (nextDeckId === DEMO_IDS.deckAh) {
        targetSeat = 3; // Bot 3 -> A♥ atar (Çöpten alma)
      } else if (topDiscId === DEMO_IDS.deckAh && findCardIndex(p0, DEMO_IDS.deck3d) >= 0) {
        targetSeat = 0; // Oyuncu -> Çöpten A♥ alır
      } else if (nextDeckId === DEMO_IDS.deckKs) {
        targetSeat = 0; // Oyuncu -> Siyah K çeker-atar (Joker takası)
      } else {
        targetSeat = 0; // Oyuncu -> CAMBIO!
      }

      useGameStore.setState((st) => {
        st.currentTurn = targetSeat;
        st.players.forEach((p) => { p.isCurrentTurn = p.seat === targetSeat; });
        st.phase = 'draw';
        st.turnCount += 1;
      });
    }, 1050);

    return () => clearTimeout(timer);
  }, [active, phase, directive.pauseStickTimer, lastSwappedPositions.length]);

  // ── 4) Botların önceden planlanmış hamlelerini oynat ──
  useEffect(() => {
    if (!active || currentTurn === 0) return;
    if (phase === 'peek' || phase === 'results' || phase === 'stick_window' || phase === 'give_card') {
      return;
    }

    if (phase === 'draw') {
      const t = setTimeout(() => {
        const s = useGameStore.getState();
        if (s.phase === 'draw' && s.currentTurn === currentTurn) {
          s.drawFromDeck();
        }
      }, 750);
      return () => clearTimeout(t);
    }

    if (phase === 'action' && drawnCard) {
      const t = setTimeout(() => {
        const s = useGameStore.getState();
        if (s.phase === 'action' && s.currentTurn === currentTurn) {
          s.discardDrawn(currentTurn);
        }
      }, 850);
      return () => clearTimeout(t);
    }

    if (phase === 'power' && activePower) {
      const t = setTimeout(() => {
        const s = useGameStore.getState();
        if (s.phase !== 'power' || s.currentTurn !== currentTurn) return;
        if (s.activePower === 'peek_own') {
          s.executePower('peek_own', currentTurn, 0, undefined, false, currentTurn);
        } else {
          s.skipPower(currentTurn);
        }
      }, 850);
      return () => clearTimeout(t);
    }
  }, [active, phase, currentTurn, drawnCard, activePower]);

  // ── 5) Demo zaferle bitince tamamlandı olarak işaretle ──
  useEffect(() => {
    if (!active || phase !== 'results') return;
    try {
      localStorage.setItem(GUIDED_ONBOARDING_KEY, 'true');
    } catch {
      /* ignore */
    }
    onFinished();
  }, [active, phase, onFinished]);

  return directive;
}
