import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { applyPageSEO } from '../utils/seo';
import { useProportionalViewportScale } from '../hooks/useProportionalViewportScale';
import { track } from '../utils/analytics';

interface ScoreCalculatorPageProps {
  forcedLang: 'en' | 'tr';
}

interface TrackerPlayer {
  id: string;
  name: string;
}

interface RoundEntry {
  round: number;
  cambioCallerId: string | null;
  scores: Record<string, { base: number; modifier: number; final: number }>;
}

const STORAGE_KEY = 'cambio_score_tracker_v1';

const QUICK_CARDS: Array<{ label: string; value: number; accent?: string }> = [
  { label: 'K♥/♦', value: -1, accent: 'border-amber-400/60 text-amber-200 bg-amber-500/15' },
  { label: '★', value: 0, accent: 'border-emerald-400/50 text-emerald-200 bg-emerald-500/15' },
  { label: 'A', value: 1 },
  { label: '2', value: 2 },
  { label: '3', value: 3 },
  { label: '4', value: 4 },
  { label: '5', value: 5 },
  { label: '6', value: 6 },
  { label: '7', value: 7 },
  { label: '8', value: 8 },
  { label: '9', value: 9 },
  { label: '10/J/Q/K♠', value: 10, accent: 'border-rose-400/45 text-rose-200 bg-rose-500/10' },
];

function loadSavedState(): { players: TrackerPlayer[]; rounds: RoundEntry[] } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { players?: TrackerPlayer[]; rounds?: RoundEntry[] };
    if (Array.isArray(parsed.players) && parsed.players.length >= 2) {
      return {
        players: parsed.players,
        rounds: Array.isArray(parsed.rounds) ? parsed.rounds : [],
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function ScoreCalculatorPage({ forcedLang }: ScoreCalculatorPageProps) {
  useProportionalViewportScale(true);
  const navigate = useNavigate();
  const tr = forcedLang === 'tr';

  const [players, setPlayers] = useState<TrackerPlayer[]>(() => {
    const saved = loadSavedState();
    if (saved) return saved.players;
    return [
      { id: 'tp-1', name: tr ? 'Oyuncu 1' : 'Player 1' },
      { id: 'tp-2', name: tr ? 'Oyuncu 2' : 'Player 2' },
      { id: 'tp-3', name: tr ? 'Oyuncu 3' : 'Player 3' },
      { id: 'tp-4', name: tr ? 'Oyuncu 4' : 'Player 4' },
    ];
  });

  const [rounds, setRounds] = useState<RoundEntry[]>(() => loadSavedState()?.rounds ?? []);
  const [draftScores, setDraftScores] = useState<Record<string, number>>({});
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('tp-1');
  const [cambioCallerId, setCambioCallerId] = useState<string | null>(null);

  useEffect(() => {
    applyPageSEO({
      lang: forcedLang,
      canonicalPath: tr ? '/puan-hesaplama' : '/score-calculator',
      title: tr
        ? 'Cambio Puan Hesaplama & Skor Tablosu (Ücretsiz) | PlayCambio'
        : 'Free Cambio Score Tracker & Calculator — Live Card Point Counter | PlayCambio',
      description: tr
        ? 'Gerçek iskambil kağıdıyla Cambio oynarken puan tut! Kırmızı Papaz (-1), Joker (0) ve otomatik Cambio (-10/+10) bonusu hesaplayan ücretsiz skor takipçisi.'
        : 'Track scores for your physical Cambio card game night! Tap cards to auto-sum Red King (-1), Joker (0), and automatic Cambio (-10 / +10) bonuses on mobile or desktop.',
    });
  }, [forcedLang, tr]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ players, rounds }));
    } catch {
      /* ignore storage quota errors */
    }
  }, [players, rounds]);

  const addPlayer = () => {
    if (players.length >= 6) return;
    const nextIdx = players.length + 1;
    const newId = `tp-${Date.now()}`;
    setPlayers((prev) => [
      ...prev,
      { id: newId, name: tr ? `Oyuncu ${nextIdx}` : `Player ${nextIdx}` },
    ]);
  };

  const removePlayer = (id: string) => {
    if (players.length <= 2) return;
    setPlayers((prev) => prev.filter((p) => p.id !== id));
    if (cambioCallerId === id) setCambioCallerId(null);
    if (selectedPlayerId === id) {
      const remaining = players.find((p) => p.id !== id);
      if (remaining) setSelectedPlayerId(remaining.id);
    }
  };

  const addCardValue = (val: number) => {
    setDraftScores((prev) => ({
      ...prev,
      [selectedPlayerId]: (prev[selectedPlayerId] ?? 0) + val,
    }));
  };

  const recordRound = () => {
    const baseMap: Record<string, number> = {};
    players.forEach((p) => {
      baseMap[p.id] = draftScores[p.id] ?? 0;
    });
    const minBase = Math.min(...Object.values(baseMap));
    const scoreMap: RoundEntry['scores'] = {};

    players.forEach((p) => {
      const base = baseMap[p.id];
      let modifier = 0;
      if (cambioCallerId === p.id) {
        modifier = base === minBase ? -10 : 10;
      }
      scoreMap[p.id] = { base, modifier, final: base + modifier };
    });

    setRounds((prev) => [
      ...prev,
      { round: prev.length + 1, cambioCallerId, scores: scoreMap },
    ]);
    setDraftScores({});
    setCambioCallerId(null);
    track('score_calculator_round_added', { players: players.length });
  };

  const totals = players
    .map((p) => ({
      ...p,
      total: rounds.reduce((sum, r) => sum + (r.scores[p.id]?.final ?? 0), 0),
    }))
    .sort((a, b) => a.total - b.total);

  const handlePlayBots = () => {
    sessionStorage.setItem('nickname', tr ? 'Sen' : 'You');
    sessionStorage.setItem('avatar', '♠');
    sessionStorage.setItem('botDifficulty', 'tactical');
    sessionStorage.removeItem('roomId');
    sessionStorage.setItem('playerId', 'local');
    sessionStorage.setItem('seat', '0');
    sessionStorage.setItem('isHost', 'true');
    navigate('/game/local');
  };

  return (
    <div className="min-h-dvh w-full px-4 sm:px-6 py-6 sm:py-10 relative z-10 flex flex-col items-center">
      <div className="w-full max-w-4xl flex flex-col gap-5">
        {/* Üst Navigasyon */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="btn-emerald-3d px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center gap-2"
          >
            <span>←</span>
            <span>{tr ? 'Online Oyuna Dön' : 'Back to Online Game'}</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/score-calculator"
              className={`px-3 py-1.5 rounded-lg text-xs font-black tracking-wider border ${
                !tr
                  ? 'bg-[#fae19c] text-black border-[#fae19c]'
                  : 'bg-black/35 text-emerald-100/80 border-white/15 hover:text-white'
              }`}
            >
              EN Tracker
            </Link>
            <Link
              to="/puan-hesaplama"
              className={`px-3 py-1.5 rounded-lg text-xs font-black tracking-wider border ${
                tr
                  ? 'bg-[#fae19c] text-black border-[#fae19c]'
                  : 'bg-black/35 text-emerald-100/80 border-white/15 hover:text-white'
              }`}
            >
              TR Puanlama
            </Link>
          </div>
        </header>

        {/* Ana Puan Hesaplayıcı Paneli */}
        <main className="luxury-panel rounded-[28px] p-5 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-2 border-b border-white/10 pb-5">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--gold)]">
              {tr ? 'FİZİKSEL MASA SKOR TAKİPÇİSİ' : 'PHYSICAL TABLE SCORE TRACKER'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#fdf6e3] leading-tight">
              {tr
                ? 'Ücretsiz Cambio Puan Hesaplama & Skor Tablosu'
                : 'Free Cambio Score Calculator & Live Point Tracker'}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              {tr
                ? 'Arkadaşlarınla gerçek iskambil kağıtlarıyla oynarken puanları anında topla. Kırmızı Papaz (-1), Joker (0) ve Cambio bonusu (-10 / +10) otomatik hesaplanır, skorlar telefonunda saklanır.'
                : 'Playing Cambio with real cards? Tap cards below to sum each hand automatically, mark who called CAMBIO for automatic -10/+10 scoring, and keep your match saved on your phone.'}
            </p>
          </div>

          {/* 1. Tur Girişi + Hızlı Kart Ekleme */}
          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-black uppercase tracking-wider text-[#f7e2ab]">
                {tr ? `El #${rounds.length + 1} Puan Girişi` : `Round #${rounds.length + 1} Entry`}
              </h2>
              <div className="flex items-center gap-2">
                {players.length < 6 && (
                  <button
                    type="button"
                    onClick={addPlayer}
                    className="btn-emerald-3d px-3 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer"
                  >
                    + {tr ? 'Oyuncu Ekle' : 'Add Player'}
                  </button>
                )}
              </div>
            </div>

            {/* Oyuncu Kartları */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {players.map((p) => {
                const isSelected = selectedPlayerId === p.id;
                const isCaller = cambioCallerId === p.id;
                const val = draftScores[p.id] ?? 0;

                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPlayerId(p.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2.5 ${
                      isSelected
                        ? 'bg-[#fae19c]/12 border-[#f3d47c]/70 shadow-[0_0_20px_rgba(243,212,124,0.14)]'
                        : 'bg-black/30 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={p.name}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          setPlayers((prev) =>
                            prev.map((x) =>
                              x.id === p.id ? { ...x, name: e.target.value.slice(0, 16) } : x
                            )
                          )
                        }
                        className="bg-transparent border-b border-white/15 focus:border-[#f3d47c] text-sm font-extrabold text-white focus:outline-none w-36"
                      />
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCambioCallerId(isCaller ? null : p.id);
                          }}
                          className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border cursor-pointer transition-colors ${
                            isCaller
                              ? 'bg-amber-500 text-black border-amber-200'
                              : 'bg-white/5 text-white/60 border-white/15 hover:text-white'
                          }`}
                        >
                          {isCaller ? '★ CAMBIO' : 'CAMBIO'}
                        </button>
                        {players.length > 2 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removePlayer(p.id);
                            }}
                            className="w-6 h-6 rounded-lg bg-white/5 hover:bg-red-500/30 text-white/60 hover:text-white text-xs font-bold cursor-pointer"
                            title={tr ? 'Oyuncuyu kaldır' : 'Remove player'}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-emerald-100/70 font-semibold">
                        {tr ? 'Bu El Puanı:' : 'Hand Score:'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDraftScores((prev) => ({ ...prev, [p.id]: val - 1 }));
                          }}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-black text-sm cursor-pointer"
                        >
                          −
                        </button>
                        <input
                          type="number"
                          value={val}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            setDraftScores((prev) => ({
                              ...prev,
                              [p.id]: parseInt(e.target.value, 10) || 0,
                            }))
                          }
                          className="w-16 text-center bg-black/45 border border-white/15 rounded-lg py-1 text-sm font-black font-['JetBrains_Mono'] text-[#f7e2ab] focus:outline-none focus:border-[#f3d47c]"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDraftScores((prev) => ({ ...prev, [p.id]: val + 1 }));
                          }}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-black text-sm cursor-pointer"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDraftScores((prev) => ({ ...prev, [p.id]: 0 }));
                          }}
                          className="px-2 h-7 rounded-lg bg-white/5 hover:bg-white/15 text-[10px] font-bold text-white/60 cursor-pointer"
                        >
                          0
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Seçili Oyuncuya Hızlı Kart Tıklayarak Puan Ekle */}
            <div className="p-3.5 rounded-2xl bg-black/35 border border-white/10 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-emerald-100/80">
                  {tr ? 'Hızlı Kart Ekle → ' : 'Quick-Tap Cards → '}
                  <strong className="text-[#fae19c]">
                    {players.find((p) => p.id === selectedPlayerId)?.name ?? players[0]?.name}
                  </strong>
                </span>
                <span className="text-white/45 font-mono">
                  {tr ? 'Önce oyuncu seç, sonra kartlara tıkla' : 'Select player, tap their cards'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_CARDS.map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => addCardValue(card.value)}
                    className={`px-2.5 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer transition-transform active:scale-95 ${
                      card.accent ?? 'border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.12]'
                    }`}
                  >
                    {card.label}{' '}
                    <span className="opacity-75 font-mono text-[10px]">
                      ({card.value > 0 ? `+${card.value}` : card.value})
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={recordRound}
                className="btn-gold-3d px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                {tr ? `El #${rounds.length + 1} Skorunu Kaydet` : `Save Round #${rounds.length + 1}`}
              </button>
              <div className="flex items-center gap-2">
                {rounds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setRounds((prev) => prev.slice(0, -1))}
                    className="btn-emerald-3d px-3.5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    {tr ? 'Son Eli Geri Al' : 'Undo Last Round'}
                  </button>
                )}
                {rounds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setRounds([]);
                      setDraftScores({});
                      setCambioCallerId(null);
                    }}
                    className="px-3.5 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/35 text-red-200 text-xs font-bold cursor-pointer"
                  >
                    {tr ? 'Sıfırla' : 'Reset'}
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* 2. Canlı Liderlik Tablosu */}
          <section className="flex flex-col gap-3 border-t border-white/10 pt-5">
            <h2 className="text-sm font-black uppercase tracking-wider text-[#f7e2ab]">
              {tr
                ? `Genel Sıralama (${rounds.length} El · En Düşük Kazanır)`
                : `Live Standings (${rounds.length} Rounds · Lowest Wins)`}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {totals.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between px-4 py-3 rounded-2xl border ${
                    idx === 0 && rounds.length > 0
                      ? 'bg-[#fae19c]/15 border-[#f3d47c]/60'
                      : 'bg-black/25 border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black font-mono ${
                        idx === 0 && rounds.length > 0
                          ? 'bg-[#fae19c] text-black'
                          : 'bg-white/10 text-white/70'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-extrabold text-sm text-white">{p.name}</span>
                  </div>
                  <span className="font-black font-['JetBrains_Mono'] text-base text-[#f7e2ab]">
                    {p.total} pt
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Online Oyuna Geçiş CTA */}
          <section className="rounded-2xl bg-gradient-to-r from-emerald-900/60 to-black/40 border border-[#e8c468]/35 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-black text-amber-50">
                {tr ? 'Deste Yanında Yok mu? Tarayıcıdan Oyna!' : 'No Deck Nearby? Play Cambio Free Online!'}
              </h3>
              <p className="text-xs text-emerald-100/75 mt-0.5">
                {tr
                  ? 'Ücretsiz oda kurup arkadaşlarınla veya hilesiz Ultra yapay zekaya karşı hemen oyna.'
                  : 'Create a free instant room with friends or challenge fair pro AI bots — no signup.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePlayBots}
                className="btn-gold-3d px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                {tr ? 'Botlarla Oyna' : 'Play vs Bots'}
              </button>
              <Link
                to="/"
                className="btn-emerald-3d px-4 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider"
              >
                {tr ? 'Oda Kur' : 'Create Room'}
              </Link>
              <a
                href="https://buymeacoffee.com/atakantrpct"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('support_clicked', { location: 'score_calculator' })}
                className="px-3.5 py-2.5 rounded-xl bg-[#fae19c]/15 hover:bg-[#fae19c]/25 border border-[#f3d47c]/50 text-[#fae19c] text-xs font-extrabold uppercase tracking-wider transition-colors"
              >
                {tr ? 'Destek Ol' : 'Support'}
              </a>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
