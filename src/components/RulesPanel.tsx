import { useState, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { useLangStore } from '../store/useLangStore';
import { translations } from '../i18n/translations';

interface RulesPanelProps {
  onStartTutorial?: () => void;
  onStartGuidedDemo?: () => void;
}

const DEMO_LABELS = {
  en: {
    btn: 'Live Demo',
    ctaTitle: 'Learn in a Live Guided Match',
    ctaSub: 'Step-by-step arrows right on the real table (30s)',
    ctaBadge: 'PLAY',
    headerSub: 'How to Play & Card Powers',
    guideTitle: 'GAME GUIDE',
  },
  tr: {
    btn: 'Canlı Demo',
    ctaTitle: 'Canlı Rehberli Maçta Öğren',
    ctaSub: 'Gerçek masada adım adım oklarla oyna (30 sn)',
    ctaBadge: 'BAŞLA',
    headerSub: 'Nasıl Oynanır & Kart Güçleri',
    guideTitle: 'OYUN REHBERİ',
  },
  de: {
    btn: 'Live-Demo',
    ctaTitle: 'Im geführten Live-Match lernen',
    ctaSub: 'Schritt-für-Schritt-Pfeile direkt am Spieltisch (30s)',
    ctaBadge: 'START',
    headerSub: 'Spielanleitung & Kartenkräfte',
    guideTitle: 'SPIELANLEITUNG',
  },
  fr: {
    btn: 'Démo Live',
    ctaTitle: 'Apprendre en partie guidée',
    ctaSub: 'Flèches étape par étape sur la vraie table (30s)',
    ctaBadge: 'JOUER',
    headerSub: 'Comment jouer & Pouvoirs',
    guideTitle: 'GUIDE DU JEU',
  },
  es: {
    btn: 'Demo Viva',
    ctaTitle: 'Aprende en partida guiada',
    ctaSub: 'Flechas paso a paso en la mesa real (30s)',
    ctaBadge: 'JUGAR',
    headerSub: 'Cómo jugar y Poderes',
    guideTitle: 'GUÍA DEL JUEGO',
  },
  pt: {
    btn: 'Demo Viva',
    ctaTitle: 'Aprenda em partida guiada',
    ctaSub: 'Setas passo a passo direto na mesa real (30s)',
    ctaBadge: 'JOGAR',
    headerSub: 'Como Jogar e Poderes',
    guideTitle: 'GUIA DO JOGO',
  },
  it: {
    btn: 'Demo Live',
    ctaTitle: 'Impara con partita guidata',
    ctaSub: 'Frecce passo dopo passo sul vero tavolo (30s)',
    ctaBadge: 'GIOCA',
    headerSub: 'Come giocare e Poteri',
    guideTitle: 'GUIDA AL GIOCO',
  },
} as const;

export const RulesPanel = memo(function RulesPanel({
  onStartTutorial,
  onStartGuidedDemo,
}: RulesPanelProps = {}) {
  const lang = useLangStore((s) => s.lang);
  const t = translations[lang];
  const demoCopy = DEMO_LABELS[lang] ?? DEMO_LABELS.en;
  const startDemoHandler = onStartGuidedDemo ?? onStartTutorial;
  const activePower = useGameStore(s => s.activePower);
  const phase = useGameStore(s => s.phase);

  // Önce "Nasıl Oynanır" açılır, sonra "Kart Güçleri" gelir
  const [activeTab, setActiveTab] = useState<'rules' | 'powers'>('rules');

  const CARD_POWERS = [
    {
      id: 'red_king',
      rank: 'K',
      suit: '♥♦',
      isRed: true,
      value: '−1 pt',
      title: t.note_valuable,
      desc: lang === 'tr' ? 'Oyundaki en değerli kart, puanı düşürür' : 'Best card in the game, subtracts 1 pt',
      badgeColor: '#fbbf24',
      activeMatch: false,
    },
    {
      id: 'joker',
      rank: '★',
      suit: 'JKR',
      isRed: false,
      value: '0 pt',
      title: t.note_zero,
      desc: lang === 'tr' ? 'El puanına hiç yük bindirmez' : 'Zero points, safe to keep',
      badgeColor: '#c084fc',
      activeMatch: false,
    },
    {
      id: 'peek_own',
      rank: '7·8',
      suit: '♠♥',
      isRed: false,
      value: '7–8 pt',
      title: t.power_7_8,
      desc: lang === 'tr' ? 'Desteden çekip çöpe atınca 1 kartına bak' : 'Discard from deck to peek 1 own card',
      badgeColor: '#a78bfa',
      activeMatch: phase === 'power' && activePower === 'peek_own',
    },
    {
      id: 'peek_other',
      rank: '9·10',
      suit: '♣♦',
      isRed: true,
      value: '9–10 pt',
      title: t.power_9_10,
      desc: lang === 'tr' ? 'Desteden çekip çöpe atınca rakip kartına bak' : 'Discard from deck to peek opponent card',
      badgeColor: '#34d399',
      activeMatch: phase === 'power' && activePower === 'peek_other',
    },
    {
      id: 'blind_swap',
      rank: 'J·Q',
      suit: '♠♦',
      isRed: false,
      value: '10 pt',
      title: t.power_J_Q,
      desc: lang === 'tr' ? 'Bakmadan kendi kartınla rakip kartını değiştir' : 'Swap your card with an opponent blindly',
      badgeColor: '#fb923c',
      activeMatch: phase === 'power' && activePower === 'blind_swap',
    },
    {
      id: 'spy_swap',
      rank: 'K',
      suit: '♠♣',
      isRed: false,
      value: '10 pt',
      title: t.power_K_black,
      desc: lang === 'tr' ? 'Önce rakip kartını gör, istersen takasla' : 'Look at opponent card first, then swap',
      badgeColor: '#f87171',
      activeMatch: phase === 'power' && activePower === 'spy_swap',
    },
  ];

  const RULES = [
    { step: '01', title: lang === 'tr' ? 'En Düşük Puan Kazanır' : 'Lowest Score Wins', text: t.rule_1 },
    { step: '02', title: lang === 'tr' ? 'İlk 2 Kartı Ezberle' : 'Memorize 2 Cards', text: t.rule_2 },
    { step: '03', title: lang === 'tr' ? 'Çek, Değiştir veya At' : 'Draw, Swap or Discard', text: t.rule_3 },
    { step: '04', title: lang === 'tr' ? 'Aynı Kartı Yapıştır' : 'Stick Matching Cards', text: t.rule_5 },
    { step: '05', title: lang === 'tr' ? 'Ceza Kartına Dikkat' : 'Watch Out for Penalties', text: t.rule_6 },
    { step: '06', title: 'CAMBIO!', text: t.rule_4 },
  ];

  return (
    <div className="luxury-panel flex flex-col flex-1 min-h-0 rounded-[24px] overflow-hidden">
      {/* Lüks Başlık + Sekme Seçici */}
      <div className="luxury-panel-header flex flex-col gap-3 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[var(--gold-light)]/25 to-[var(--gold)]/10 border border-[var(--gold)]/45 flex items-center justify-center shadow-inner">
              <svg className="w-4 h-4 text-[var(--gold-light)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <h3 className="text-amber-50 font-extrabold text-xs uppercase tracking-[0.16em] font-['Cinzel']">
                {demoCopy.guideTitle}
              </h3>
              <span className="text-[10px] text-emerald-200/55 font-medium mt-0.5">
                {demoCopy.headerSub}
              </span>
            </div>
          </div>
          {startDemoHandler && (
            <button
              type="button"
              onClick={startDemoHandler}
              className="btn-gold-3d px-2.5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider cursor-pointer shrink-0 flex items-center gap-1"
            >
              <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              <span>{demoCopy.btn}</span>
            </button>
          )}
        </div>

        {/* Geniş, Ferah Sekme Anahtarı: Önce Nasıl Oynanır, sonra Kart Güçleri */}
        <div className="grid grid-cols-2 bg-black/40 p-1 rounded-xl border border-[var(--gold)]/25 shadow-inner gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className={`py-1.5 px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'rules'
                ? 'bg-gradient-to-b from-[#fae19c] to-[#c79531] text-black shadow-sm'
                : 'text-emerald-100/70 hover:text-white'
            }`}
          >
            {t.howToPlaySubtitle}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('powers')}
            className={`py-1.5 px-3 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'powers'
                ? 'bg-gradient-to-b from-[#fae19c] to-[#c79531] text-black shadow-sm'
                : 'text-emerald-100/70 hover:text-white'
            }`}
          >
            {t.powersSubtitle}
          </button>
        </div>
      </div>

      {/* İçerik */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5 scrollbar-thin">
        <AnimatePresence mode="wait">
          {activeTab === 'powers' ? (
            <motion.div
              key="powers"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-2"
            >
              {CARD_POWERS.map((row) => (
                <div
                  key={row.id}
                  className={`flex items-center gap-3 p-2.5 rounded-2xl transition-all border ${
                    row.activeMatch
                      ? 'bg-gradient-to-r from-[var(--gold)]/25 to-emerald-900/50 border-[var(--gold)] shadow-[0_0_22px_rgba(212,168,67,0.35)] scale-[1.01]'
                      : 'bg-black/25 hover:bg-black/35 border-white/[0.07]'
                  }`}
                >
                  {/* Gerçek Minyatür Oyun Kartı İllüstrasyonu */}
                  <div
                    className="w-10 h-14 rounded-lg flex flex-col items-center justify-between p-1.5 shrink-0 relative overflow-hidden"
                    style={{
                      background: 'linear-gradient(145deg, #fffdf7 0%, #f3e5c2 100%)',
                      border: '1.5px solid rgba(212, 168, 67, 0.75)',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.4)',
                    }}
                  >
                    <span
                      className={`text-[9px] font-black leading-none self-start ${
                        row.isRed ? 'text-[#c0392b]' : 'text-[#1a1a1a]'
                      }`}
                    >
                      {row.rank}
                    </span>
                    <span
                      className={`text-[11px] font-black leading-none ${
                        row.isRed ? 'text-[#c0392b]' : 'text-[#1a1a1a]'
                      }`}
                    >
                      {row.suit}
                    </span>
                    <span
                      className="text-[7px] font-black px-1 rounded bg-black/10 text-black/75 font-['JetBrains_Mono']"
                    >
                      {row.value.replace(' pt', '')}
                    </span>
                  </div>

                  {/* Açıklama */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-amber-50 truncate">
                        {row.title}
                      </span>
                      <span
                        className="text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 font-['JetBrains_Mono']"
                        style={{
                          backgroundColor: `${row.badgeColor}20`,
                          color: row.badgeColor,
                          border: `1px solid ${row.badgeColor}45`,
                        }}
                      >
                        {row.value}
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-100/65 leading-snug mt-0.5 font-medium">
                      {row.desc}
                    </p>
                  </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="rules"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-2"
            >
              {/* Clash-of-Clans Tarzı Canlı Rehberli Maç Başlatıcı */}
              {startDemoHandler && (
                <button
                  type="button"
                  onClick={startDemoHandler}
                  className="w-full text-left flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-[#fae19c]/20 via-[#d4a843]/14 to-emerald-900/40 hover:from-[#fae19c]/28 hover:to-emerald-800/45 border border-[#fae19c]/55 transition-all cursor-pointer group"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#fae19c] to-[#c79531] text-[#1c1302] flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                    <svg className="w-4 h-4 translate-x-[1px]" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="6 4 20 12 6 20 6 4" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-extrabold text-[#fae19c] leading-tight">
                      {demoCopy.ctaTitle}
                    </div>
                    <p className="text-[11px] text-emerald-100/80 leading-snug mt-0.5 font-medium">
                      {demoCopy.ctaSub}
                    </p>
                  </div>
                  <span className="px-2 py-1 rounded-lg bg-[#fae19c] text-[#1c1302] text-[10px] font-black uppercase tracking-wider shrink-0">
                    {demoCopy.ctaBadge}
                  </span>
                </button>
              )}

              {/* Görsel Tur Akışı Özeti (1 Bakışta Oyun Döngüsü) */}
              <div className="grid grid-cols-4 gap-1 p-2 rounded-2xl bg-black/35 border border-[var(--gold)]/25 text-center">
                {(lang === 'tr'
                  ? [
                      { n: '1', label: 'Çek' },
                      { n: '2', label: 'Takas / At' },
                      { n: '3', label: 'Yapıştır' },
                      { n: '4', label: 'Cambio!' },
                    ]
                  : [
                      { n: '1', label: 'Draw' },
                      { n: '2', label: 'Swap / Drop' },
                      { n: '3', label: 'Stick' },
                      { n: '4', label: 'Cambio!' },
                    ]
                ).map((step) => (
                  <div key={step.n} className="flex flex-col items-center gap-0.5 px-1 py-1 rounded-xl bg-white/[0.04]">
                    <span className="w-4 h-4 rounded-full bg-[var(--gold)]/25 text-[var(--gold-light)] text-[9px] font-black flex items-center justify-center">
                      {step.n}
                    </span>
                    <span className="text-[9px] font-bold text-amber-50/90 leading-tight">
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
              {RULES.map((rule) => (
                <div
                  key={rule.step}
                  className="flex items-start gap-3 p-3 rounded-2xl bg-black/25 hover:bg-black/35 border border-white/[0.07] transition-colors"
                >
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#fae19c]/25 to-[#b88728]/15 border border-[var(--gold)]/45 flex items-center justify-center text-[11px] font-black font-['JetBrains_Mono'] text-[var(--gold-light)] shrink-0 mt-0.5 shadow-inner">
                    {rule.step}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-extrabold text-amber-50">
                      {rule.title}
                    </div>
                    <p className="text-[11px] text-emerald-100/70 leading-relaxed mt-0.5 font-medium">
                      {rule.text}
                    </p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});
