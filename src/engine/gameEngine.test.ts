import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getCardValue,
  getPower,
  createDeck,
  shuffleDeck,
  dealCards,
  calculateHandScore,
  resolveWinner,
} from './gameEngine';
import { useGameStore } from '../store/useGameStore';
import { recordGameResult, getPlayerStats } from '../utils/playerStats';
import {
  buildScriptedDemoSetup,
  assignPlayerPeekCards,
  DEMO_IDS,
} from './scriptedDemo';
import type { Card } from '../types/game';

function mkCard(
  id: string,
  rank: Card['rank'],
  suit: Card['suit'],
  isRevealed = false
): Card {
  return {
    id,
    rank,
    suit,
    value: getCardValue(rank, suit),
    isRevealed,
    isPenalty: false,
  };
}

describe('Cambio official card values & powers', () => {
  it('scores Red Kings as -1, Jokers as 0, Aces as 1, and Black Kings/J/Q as 10', () => {
    expect(getCardValue('K', 'hearts')).toBe(-1);
    expect(getCardValue('K', 'diamonds')).toBe(-1);
    expect(getCardValue('K', 'spades')).toBe(10);
    expect(getCardValue('K', 'clubs')).toBe(10);
    expect(getCardValue('Joker', 'joker')).toBe(0);
    expect(getCardValue('A', 'spades')).toBe(1);
    expect(getCardValue('7', 'clubs')).toBe(7);
    expect(getCardValue('10', 'hearts')).toBe(10);
    expect(getCardValue('J', 'diamonds')).toBe(10);
    expect(getCardValue('Q', 'spades')).toBe(10);
  });

  it('maps special powers accurately', () => {
    expect(getPower('7', 'hearts')).toBe('peek_own');
    expect(getPower('8', 'clubs')).toBe('peek_own');
    expect(getPower('9', 'diamonds')).toBe('peek_other');
    expect(getPower('10', 'spades')).toBe('peek_other');
    expect(getPower('J', 'hearts')).toBe('blind_swap');
    expect(getPower('Q', 'clubs')).toBe('blind_swap');
    expect(getPower('K', 'spades')).toBe('spy_swap');
    expect(getPower('K', 'clubs')).toBe('spy_swap');
    // Red Kings and low cards have NO power
    expect(getPower('K', 'hearts')).toBeNull();
    expect(getPower('K', 'diamonds')).toBeNull();
    expect(getPower('Joker', 'joker')).toBeNull();
    expect(getPower('A', 'hearts')).toBeNull();
    expect(getPower('6', 'spades')).toBeNull();
  });

  it('builds a valid 54-card deck and deals 4 cards to each of 4 players', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(54);
    expect(new Set(deck.map((c) => c.id)).size).toBe(54);
    expect(deck.filter((c) => c.rank === 'Joker')).toHaveLength(2);

    const shuffled = shuffleDeck(deck);
    expect(shuffled).toHaveLength(54);

    const { playerHands, remainingDeck } = dealCards(shuffled);
    expect(playerHands).toHaveLength(4);
    playerHands.forEach((hand) => expect(hand).toHaveLength(4));
    expect(remainingDeck).toHaveLength(38);
  });

  it('resolves tie-breakers in favor of the Cambio caller', () => {
    expect(
      resolveWinner([
        { seat: 0, score: 5, calledCambio: false },
        { seat: 1, score: 5, calledCambio: true },
        { seat: 2, score: 9, calledCambio: false },
      ])
    ).toBe(1);

    expect(
      resolveWinner([
        { seat: 0, score: 2, calledCambio: false },
        { seat: 1, score: 5, calledCambio: true },
      ])
    ).toBe(0);
  });
});

describe('Cambio store official rules & timer isolation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    const storage = new Map<string, string>();
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => storage.get(k) ?? null,
      setItem: (k: string, v: string) => storage.set(k, v),
      removeItem: (k: string) => storage.delete(k),
      clear: () => storage.clear(),
    });
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => storage.get(k) ?? null,
      setItem: (k: string, v: string) => storage.set(k, v),
      removeItem: (k: string) => storage.delete(k),
      clear: () => storage.clear(),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('awards -10 bonus when Cambio caller ties for lowest, and +10 penalty when strictly beaten', () => {
    useGameStore.setState({
      phase: 'draw',
      cambioCaller: 0,
      players: [
        { id: 'p0', nickname: 'A', seat: 0, score: 0, isOnline: true, isCurrentTurn: false, cards: [mkCard('c1', '2', 'hearts')] },
        { id: 'p1', nickname: 'B', seat: 1, score: 0, isOnline: true, isCurrentTurn: true, cards: [mkCard('c2', '2', 'spades')] },
      ],
      finalScores: [],
      winner: null,
      leaderboard: [],
    });

    useGameStore.getState().endGame(false);
    const s1 = useGameStore.getState();
    expect(s1.winner).toBe(0);
    expect(s1.finalScores.find((f) => f.seat === 0)?.score).toBe(-8);
    expect(s1.finalScores.find((f) => f.seat === 0)?.cambioModifier).toBe(-10);

    // Strictly beaten -> +10 penalty
    useGameStore.setState({
      phase: 'draw',
      cambioCaller: 0,
      players: [
        { id: 'p0', nickname: 'A', seat: 0, score: 0, isOnline: true, isCurrentTurn: false, cards: [mkCard('c1', '5', 'hearts')] },
        { id: 'p1', nickname: 'B', seat: 1, score: 0, isOnline: true, isCurrentTurn: true, cards: [mkCard('c2', 'K', 'hearts')] },
      ],
      finalScores: [],
      winner: null,
    });

    useGameStore.getState().endGame(false);
    const s2 = useGameStore.getState();
    expect(s2.winner).toBe(1);
    expect(s2.finalScores.find((f) => f.seat === 0)?.score).toBe(15);
    expect(s2.finalScores.find((f) => f.seat === 0)?.cambioModifier).toBe(10);
  });

  it('ends round immediately without Cambio bonus/penalty when a player empties their hand via stick', () => {
    const lastCard = mkCard('c-last', '7', 'hearts');
    const discardTop = mkCard('c-top', '7', 'spades', true);

    useGameStore.setState({
      phase: 'stick_window',
      cambioCaller: 1,
      discardPile: [discardTop],
      deck: createDeck().slice(0, 10),
      players: [
        { id: 'p0', nickname: 'A', seat: 0, score: 0, isOnline: true, isCurrentTurn: true, cards: [lastCard] },
        { id: 'p1', nickname: 'B', seat: 1, score: 0, isOnline: true, isCurrentTurn: false, cards: [mkCard('c2', '3', 'clubs')] },
      ],
      finalScores: [],
      winner: null,
      lastSwappedPositions: [],
      knownCards: [],
    });

    useGameStore.getState().stickCard(0, 0, discardTop.id, 0);
    vi.advanceTimersByTime(900);

    const st = useGameStore.getState();
    expect(st.phase).toBe('results');
    expect(st.winner).toBe(0);
    expect(st.finalScores.find((f) => f.seat === 0)?.score).toBe(0);
    // Cambio caller (seat 1) should NOT get +10 penalty when hand ended by empty hand
    expect(st.finalScores.find((f) => f.seat === 1)?.cambioModifier).toBe(0);
    expect(st.finalScores.find((f) => f.seat === 1)?.score).toBe(3);
  });

  it('locks the Cambio caller hand against opponent sticks and swaps', () => {
    const callerCard = mkCard('c-lock', '9', 'hearts');
    const oppCard = mkCard('c-opp', 'Q', 'clubs');
    const discardTop = mkCard('c-top', '9', 'diamonds', true);

    useGameStore.setState({
      phase: 'stick_window',
      currentTurn: 1,
      cambioCaller: 0,
      discardPile: [discardTop],
      deck: [mkCard('c-pen', '4', 'spades')],
      players: [
        { id: 'p0', nickname: 'Caller', seat: 0, score: 0, isOnline: true, isCurrentTurn: false, cards: [callerCard] },
        { id: 'p1', nickname: 'Opp', seat: 1, score: 0, isOnline: true, isCurrentTurn: true, cards: [oppCard] },
      ],
      lastSwappedPositions: [],
    });

    // Opponent cannot stick caller's locked card
    useGameStore.getState().stickCard(0, 0, discardTop.id, 1);
    vi.advanceTimersByTime(1000);
    expect(useGameStore.getState().players[0].cards).toHaveLength(1);

    // Opponent cannot blind_swap with caller's locked card
    useGameStore.setState({ phase: 'power', activePower: 'blind_swap' });
    useGameStore.getState().executePower('blind_swap', 0, 0, 0, true, 1);
    vi.advanceTimersByTime(1000);
    expect(useGameStore.getState().players[0].cards[0].id).toBe('c-lock');
    expect(useGameStore.getState().players[1].cards[0].id).toBe('c-opp');
  });

  it('adds a penalty card on wrong stick and cancels stale swap timers on initGame', () => {
    const wrongCard = mkCard('c-wrong', '4', 'hearts');
    const discardTop = mkCard('c-top', '9', 'spades', true);

    useGameStore.setState({
      phase: 'stick_window',
      cambioCaller: null,
      discardPile: [discardTop],
      deck: [mkCard('c-pen', '6', 'clubs')],
      players: [
        { id: 'p0', nickname: 'A', seat: 0, score: 0, isOnline: true, isCurrentTurn: true, cards: [wrongCard] },
      ],
      lastSwappedPositions: [],
    });

    useGameStore.getState().stickCard(0, 0, discardTop.id, 0);
    expect(useGameStore.getState().players[0].cards).toHaveLength(2);
    expect(useGameStore.getState().players[0].cards[1].isPenalty).toBe(true);
    expect(calculateHandScore(useGameStore.getState().players[0].cards)).toBe(10);

    // Start a swap, then immediately reset via initGame -> stale swap timer must NOT overwrite new hand
    useGameStore.setState({
      phase: 'action',
      currentTurn: 0,
      drawnCard: mkCard('c-drawn', 'A', 'hearts'),
      drawnFrom: 'deck',
      lastSwappedPositions: [],
    });
    useGameStore.getState().swapCard(0, 0);
    useGameStore.getState().initGame('Atakan', ['Bot1', 'Bot2', 'Bot3']);
    vi.advanceTimersByTime(4500);

    const fresh = useGameStore.getState();
    expect(fresh.phase).toBe('peek');
    expect(fresh.players.every((p) => p.cards.length === 4)).toBe(true);
    expect(fresh.discardPile).toHaveLength(0);
  });

  it('tracks daily streaks and unlocks achievement badges accurately', () => {
    const day1 = new Date(2026, 11, 24, 12, 0, 0);
    const day2 = new Date(2026, 11, 25, 12, 0, 0);

    recordGameResult(4, true, 'tactical', day1);
    recordGameResult(-2, true, 'ultra', day2);
    const s = recordGameResult(3, true, 'tactical', day2);

    expect(s.dailyStreak).toBe(2);
    expect(s.currentStreak).toBe(3);
    expect(s.bestScore).toBe(-2);
    expect(s.badges).toContain('first_win');
    expect(s.badges).toContain('zero_or_less');
    expect(s.badges).toContain('ultra_slayer');
    expect(s.badges).toContain('streak_3');
    expect(getPlayerStats().wins).toBe(3);
  });

  it('always assigns 5♥ and Q♠ to whichever 2 peek slots the player taps in the scripted demo', () => {
    const setup = buildScriptedDemoSetup('Atakan', ['Bot1', 'Bot2', 'Bot3']);
    const reassigned = assignPlayerPeekCards(setup.players[0].cards, 2, 0);

    expect(reassigned[2].id).toBe(DEMO_IDS.p0Five);
    expect(reassigned[2].rank).toBe('5');
    expect(reassigned[0].id).toBe(DEMO_IDS.p0Queen);
    expect(reassigned[0].rank).toBe('Q');
    // Untapped slots hold Red King (-1) and 9♣
    const untappedIds = [reassigned[1].id, reassigned[3].id];
    expect(untappedIds).toContain(DEMO_IDS.p0RedKing);
    expect(untappedIds).toContain(DEMO_IDS.p0Nine);
  });
});
