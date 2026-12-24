import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import { useRoom } from '../hooks/useRoom';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { RulesPanel } from '../components/RulesPanel';
import { InteractiveTutorialModal } from '../components/InteractiveTutorialModal';
import { GameCard } from '../components/GameCard';
import { useLangStore } from '../store/useLangStore';
import { useCustomizationStore, type CardBackSkin } from '../store/useCustomizationStore';
import { translations } from '../i18n/translations';
import { getPlayerStats } from '../utils/playerStats';
import { SoundManager } from '../utils/SoundManager';
import { applyPageSEO } from '../utils/seo';
import { track } from '../utils/analytics';
import { useProportionalViewportScale } from '../hooks/useProportionalViewportScale';
import type { BotDifficulty, Card } from '../types/game';

interface ShowcaseCardItem {
  id: string;
  badge: string;
  pointsTr: string;
  pointsEn: string;
  titleTr: string;
  titleEn: string;
  roleTr: string;
  roleEn: string;
  descTr: string;
  descEn: string;
  card: Card;
}

const CAMBIO_CARD_LINEUP: ShowcaseCardItem[] = [
  {
    id: 'lineup-red-king',
    badge: 'K ♥ ♦',
    pointsTr: '-1 PUAN',
    pointsEn: '-1 PT',
    titleTr: 'Kırmızı Papaz (K ♥ / K ♦)',
    titleEn: 'Red King (K ♥ / K ♦)',
    roleTr: 'OYUNDAKİ EN DEĞERLİ KART',
    roleEn: 'BEST CARD IN THE GAME',
    descTr:
      'Elindeki toplam puanı 1 puan düşürür. Elinde tutmak isteyeceğin en değerli karttır; özel gücü yoktur.',
    descEn:
      'Reduces your total hand score by 1 point. The most valuable card to keep in your hand; has no active power.',
    card: {
      id: 'showcase-k-hearts',
      suit: 'hearts',
      rank: 'K',
      value: -1,
      isRevealed: true,
      isPenalty: false,
    },
  },
  {
    id: 'lineup-joker',
    badge: 'JOKER',
    pointsTr: '0 PUAN',
    pointsEn: '0 PT',
    titleTr: 'Joker',
    titleEn: 'Joker',
    roleTr: 'SIFIR YÜK',
    roleEn: 'ZERO WEIGHT',
    descTr:
      'El toplamına 0 puan ekler. Yüksek kartlarla takas etmek için mükemmel bir savunma kartıdır.',
    descEn:
      'Adds 0 points to your hand total. Ideal for replacing high-value cards in your grid.',
    card: {
      id: 'showcase-joker',
      suit: 'joker',
      rank: 'Joker',
      value: 0,
      isRevealed: true,
      isPenalty: false,
    },
  },
  {
    id: 'lineup-ace',
    badge: 'A',
    pointsTr: '1 PUAN',
    pointsEn: '1 PT',
    titleTr: 'As (A ♠ ♥ ♦ ♣)',
    titleEn: 'Ace (A ♠ ♥ ♦ ♣)',
    roleTr: 'DÜŞÜK PUAN',
    roleEn: 'LOW SCORE CARD',
    descTr:
      'Sadece 1 puan değerindedir. Özel gücü yoktur; el puanını düşük tutmak için saklanır.',
    descEn:
      'Worth only 1 point. Has no special power; great for keeping your total score low.',
    card: {
      id: 'showcase-ace',
      suit: 'spades',
      rank: 'A',
      value: 1,
      isRevealed: true,
      isPenalty: false,
    },
  },
  {
    id: 'lineup-numbers',
    badge: '2 – 6',
    pointsTr: '2–6 PUAN',
    pointsEn: '2–6 PTS',
    titleTr: 'Sayı Kartları (2, 3, 4, 5, 6)',
    titleEn: 'Number Cards (2, 3, 4, 5, 6)',
    roleTr: 'STANDART KART',
    roleEn: 'STANDARD CARD',
    descTr:
      'Üzerindeki sayı kadar puan değerindedir. Çöpe aynı değerde bir kart atıldığında hızla üstüne yapıştırıp elinden eksiltebilirsin.',
    descEn:
      'Worth their face value in points. Stick matching ranks onto the discard pile to eliminate cards from your hand.',
    card: {
      id: 'showcase-4',
      suit: 'diamonds',
      rank: '4',
      value: 4,
      isRevealed: true,
      isPenalty: false,
    },
  },
  {
    id: 'lineup-7-8',
    badge: '7 & 8',
    pointsTr: '7–8 PUAN',
    pointsEn: '7–8 PTS',
    titleTr: '7 ve 8 — Kendi Kartına Bak',
    titleEn: '7 & 8 — Peek at Your Own Card',
    roleTr: 'ÖZEL GÜÇ: GİZLİ BAKIŞ',
    roleEn: 'POWER: PEEK OWN',
    descTr:
      'Desteden çekip doğrudan çöpe attığında kendi önündeki kapalı kartlardan birine gizlice bakmanı sağlar.',
    descEn:
      'When drawn from the deck and discarded immediately, lets you secretly peek at one of your own face-down cards.',
    card: {
      id: 'showcase-8',
      suit: 'clubs',
      rank: '8',
      value: 8,
      isRevealed: true,
      isPenalty: false,
    },
  },
  {
    id: 'lineup-9-10',
    badge: '9 & 10',
    pointsTr: '9–10 PUAN',
    pointsEn: '9–10 PTS',
    titleTr: '9 ve 10 — Rakip Kartına Bak',
    titleEn: '9 & 10 — Spy on Opponent Card',
    roleTr: 'ÖZEL GÜÇ: CASUS BAKIŞ',
    roleEn: 'POWER: SPY OPPONENT',
    descTr:
      'Desteden çekip doğrudan çöpe attığında masadaki herhangi bir rakibin 1 kartına gizlice bakmanı sağlar.',
    descEn:
      'When drawn from the deck and discarded immediately, lets you secretly inspect any opponent’s face-down card.',
    card: {
      id: 'showcase-10',
      suit: 'hearts',
      rank: '10',
      value: 10,
      isRevealed: true,
      isPenalty: false,
    },
  },
  {
    id: 'lineup-j-q',
    badge: 'J & Q',
    pointsTr: '10 PUAN',
    pointsEn: '10 PTS',
    titleTr: 'Vale (J) ve Kız (Q) — Kör Takas',
    titleEn: 'Jack (J) & Queen (Q) — Blind Swap',
    roleTr: 'ÖZEL GÜÇ: KÖR TAKAS',
    roleEn: 'POWER: BLIND SWAP',
    descTr:
      'Desteden çekip çöpe attığında, kartların yüzüne bakmadan kendi 1 kartınla rakibin 1 kartını yer değiştirirsin.',
    descEn:
      'When drawn from the deck and discarded, swap one of your cards with any opponent’s card without looking.',
    card: {
      id: 'showcase-queen',
      suit: 'spades',
      rank: 'Q',
      value: 10,
      isRevealed: true,
      isPenalty: false,
    },
  },
  {
    id: 'lineup-black-king',
    badge: 'K ♠ ♣',
    pointsTr: '10 PUAN',
    pointsEn: '10 PTS',
    titleTr: 'Siyah Papaz (K ♠ / K ♣) — Gör ve Takasla',
    titleEn: 'Black King (K ♠ / K ♣) — Look & Swap',
    roleTr: 'ÖZEL GÜÇ: GÖR & TAKASLA',
    roleEn: 'POWER: LOOK & SWAP',
    descTr:
      'Desteden çekip çöpe attığında önce rakibin 1 kartını gizlice görürsün; işine gelirse kendi kartınla takas edersin.',
    descEn:
      'When drawn from the deck and discarded, secretly look at an opponent’s card first, then choose whether to swap.',
    card: {
      id: 'showcase-k-spades',
      suit: 'spades',
      rank: 'K',
      value: 10,
      isRevealed: true,
      isPenalty: false,
    },
  },
];

// Arka plandaki yeşil çuhayı zenginleştiren dekoratif masa kartları (4K vektörel keskinlikte)
const TABLE_AMBIENT_CARDS: Array<{
  id: string;
  posClass: string;
  rotate: number;
  card: Card;
}> = [
  // Sol Üst Köşe Yelpazesi (tüm monitör boyutlarında aynı yüzdesel konum)
  {
    id: 'amb-tl-1',
    posClass: 'top-[4%] left-[2.5%]',
    rotate: -18,
    card: { id: 'amb-1', suit: 'spades', rank: 'A', value: 1, isRevealed: true, isPenalty: false },
  },
  {
    id: 'amb-tl-2',
    posClass: 'top-[5.5%] left-[6.5%]',
    rotate: -4,
    card: { id: 'amb-2', suit: 'hearts', rank: 'K', value: -1, isRevealed: false, isPenalty: false },
  },
  {
    id: 'amb-tl-3',
    posClass: 'top-[18%] left-[3%]',
    rotate: 14,
    card: { id: 'amb-3', suit: 'diamonds', rank: 'Q', value: 10, isRevealed: true, isPenalty: false },
  },
  // Sol Orta Kenar
  {
    id: 'amb-ml-1',
    posClass: 'top-[46%] left-[2%]',
    rotate: -12,
    card: { id: 'amb-4', suit: 'clubs', rank: '7', value: 7, isRevealed: false, isPenalty: false },
  },
  {
    id: 'amb-ml-2',
    posClass: 'top-[54%] left-[5.5%]',
    rotate: 9,
    card: { id: 'amb-5', suit: 'hearts', rank: '10', value: 10, isRevealed: true, isPenalty: false },
  },
  // Sol Alt Köşe Yelpazesi
  {
    id: 'amb-bl-1',
    posClass: 'bottom-[5%] left-[2.5%]',
    rotate: 16,
    card: { id: 'amb-6', suit: 'joker', rank: 'Joker', value: 0, isRevealed: true, isPenalty: false },
  },
  {
    id: 'amb-bl-2',
    posClass: 'bottom-[7%] left-[7%]',
    rotate: -8,
    card: { id: 'amb-7', suit: 'spades', rank: '8', value: 8, isRevealed: false, isPenalty: false },
  },
  // Sağ Üst Köşe Yelpazesi
  {
    id: 'amb-tr-1',
    posClass: 'top-[9%] right-[2.5%]',
    rotate: 15,
    card: { id: 'amb-8', suit: 'diamonds', rank: 'K', value: -1, isRevealed: true, isPenalty: false },
  },
  {
    id: 'amb-tr-2',
    posClass: 'top-[11%] right-[7%]',
    rotate: -9,
    card: { id: 'amb-9', suit: 'clubs', rank: 'J', value: 10, isRevealed: false, isPenalty: false },
  },
  // Sağ Orta Kenar
  {
    id: 'amb-mr-1',
    posClass: 'top-[46%] right-[2%]',
    rotate: 11,
    card: { id: 'amb-10', suit: 'spades', rank: 'K', value: 10, isRevealed: true, isPenalty: false },
  },
  {
    id: 'amb-mr-2',
    posClass: 'top-[54%] right-[5.5%]',
    rotate: -14,
    card: { id: 'amb-11', suit: 'hearts', rank: '9', value: 9, isRevealed: false, isPenalty: false },
  },
  // Sağ Alt Köşe Yelpazesi
  {
    id: 'amb-br-1',
    posClass: 'bottom-[5%] right-[2.5%]',
    rotate: -16,
    card: { id: 'amb-12', suit: 'clubs', rank: 'A', value: 1, isRevealed: true, isPenalty: false },
  },
  {
    id: 'amb-br-2',
    posClass: 'bottom-[7%] right-[7%]',
    rotate: 7,
    card: { id: 'amb-13', suit: 'diamonds', rank: '7', value: 7, isRevealed: false, isPenalty: false },
  },
];

export function HomeScreen() {
  useProportionalViewportScale(true);
  const langStore = useLangStore();
  const lang = langStore.lang;
  const t = translations[lang];

  const [nickname, setNickname] = useState(() => {
    const saved = sessionStorage.getItem('nickname');
    if (!saved || saved === 'You' || saved === 'Sen') {
      return lang === 'tr' ? 'Sen' : 'You';
    }
    return saved;
  });

  const { inviteCode } = useParams<{ inviteCode?: string }>();
  const urlJoinParam =
    inviteCode ||
    (typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('join') ?? ''
      : '');
  const initialJoin = urlJoinParam.trim().toUpperCase().slice(0, 4);

  useEffect(() => {
    applyPageSEO({
      lang,
      canonicalPath: '/',
      title:
        lang === 'tr'
          ? 'PlayCambio — Ücretsiz Online Cambio Kart Oyunu | Arkadaşlarınla Oyna'
          : 'PlayCambio — Play Cambio Card Game Online Free | Multiplayer',
      description:
        lang === 'tr'
          ? 'Arkadaşlarınla veya yapay zekaya karşı ücretsiz online Cambio kart oyunu oyna! Kuralları 1 dakikada öğren, hafızanı test et ve en düşük puanla kazan.'
          : 'Play the Cambio card game online free with friends or AI bots directly in your browser — no download or signup required. Learn rules in 1 minute!',
    });
    setNickname((prev) => {
      if (!prev || prev === 'You' || prev === 'Sen') {
        const next = lang === 'tr' ? 'Sen' : 'You';
        sessionStorage.setItem('nickname', next);
        return next;
      }
      return prev;
    });
  }, [lang]);

  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>(
    () => (sessionStorage.getItem('botDifficulty') as BotDifficulty) || 'tactical'
  );
  const [joinCode, setJoinCode] = useState(initialJoin);
  const [mode, setMode] = useState<'idle' | 'join'>(initialJoin.length === 4 ? 'join' : 'idle');
  const [showRules, setShowRules] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialCompleted] = useState(
    () => localStorage.getItem('cambio_tutorial_completed') === 'true'
  );
  const [selectedCardIdx, setSelectedCardIdx] = useState<number>(0);
  const [flippedCardIds, setFlippedCardIds] = useState<Record<string, boolean>>({});
  const [stats] = useState(() => getPlayerStats());
  const cardBack = useCustomizationStore((s) => s.cardBack);
  const setCardBack = useCustomizationStore((s) => s.setCardBack);

  const { loading, error, createRoom, joinRoom } = useRoom();
  const navigate = useNavigate();

  const canProceed = nickname.trim().length >= 2;
  const activeShowcase = CAMBIO_CARD_LINEUP[selectedCardIdx] ?? CAMBIO_CARD_LINEUP[0];

  const handlePlayWithBots = async () => {
    const cleanNick = nickname.trim() || (lang === 'tr' ? 'Sen' : 'You');
    sessionStorage.setItem('nickname', cleanNick);
    sessionStorage.setItem('avatar', '♠');
    sessionStorage.setItem('botDifficulty', botDifficulty);
    sessionStorage.removeItem('roomId');
    sessionStorage.setItem('playerId', 'local');
    sessionStorage.setItem('seat', '0');
    sessionStorage.setItem('isHost', 'true');
    navigate('/game/local');
  };

  const handleCreateRoom = async () => {
    if (!canProceed || loading) return;
    const cleanNick = nickname.trim();
    sessionStorage.setItem('nickname', cleanNick);
    sessionStorage.setItem('avatar', '♠');
    sessionStorage.setItem('botDifficulty', botDifficulty);
    await createRoom(cleanNick, '♠', botDifficulty);
  };

  const handleJoinRoom = async () => {
    if (!canProceed || joinCode.length < 4 || loading) return;
    const cleanNick = nickname.trim();
    sessionStorage.setItem('nickname', cleanNick);
    sessionStorage.setItem('avatar', '♠');
    await joinRoom(joinCode, cleanNick, '♠');
  };

  const handleSelectShowcaseCard = (idx: number) => {
    SoundManager.playCardFlip();
    const item = CAMBIO_CARD_LINEUP[idx];
    if (selectedCardIdx === idx) {
      // Zaten seçili olan karta tekrar tıklanırsa kartın arka/ön yüzünü çevir
      setFlippedCardIds((prev) => ({
        ...prev,
        [item.id]: !prev[item.id],
      }));
    } else {
      setSelectedCardIdx(idx);
    }
  };

  return (
    <div className="min-h-dvh w-full flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 overflow-x-hidden relative antialiased">
      {/* ─── ARKA PLAN: LÜKS MONTE-CARLO ÇUHA ÇERÇEVESİ & UYUMLA SÜZÜLEN İSKAMBİL KARTLARI ─── */}
      <div className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0">
        {/* Çift Altın Masa Bordürü + İç Vinyet */}
        <div className="absolute inset-3 sm:inset-6 rounded-[34px] border border-[#e8c468]/25 shadow-[inset_0_0_110px_rgba(0,0,0,0.45)]" />
        <div className="absolute inset-5 sm:inset-8 rounded-[28px] border border-[#f7e2ab]/10" />

        {/* Köşelerde Altın Çuha Filigran Takım Sembolleri */}
        <span className="hidden md:block absolute top-10 left-12 text-5xl text-[#e8c468]/[0.07] font-serif">♠</span>
        <span className="hidden md:block absolute top-10 right-12 text-5xl text-[#e8c468]/[0.07] font-serif">♥</span>
        <span className="hidden md:block absolute bottom-10 left-12 text-5xl text-[#e8c468]/[0.07] font-serif">♣</span>
        <span className="hidden md:block absolute bottom-10 right-12 text-5xl text-[#e8c468]/[0.07] font-serif">♦</span>

        {/* Masanın dört bir yanındaki TÜM ambient iskambil kartları (yalnızca çok geniş 2XL ekranlarda gösterilir, orta/laptop ekranlarda panellerle asla çakışmaz) */}
        <div className="hidden 2xl:block">
          {TABLE_AMBIENT_CARDS.map((item, idx) => (
            <div
              key={item.id}
              className={`absolute ${item.posClass} opacity-65 animate-ambient-card`}
              style={
                {
                  '--base-rot': `${item.rotate}deg`,
                  '--float-dur': `${6.2 + (idx % 4) * 0.9}s`,
                  '--float-delay': `${(idx * 0.45).toFixed(2)}s`,
                } as React.CSSProperties
              }
            >
              <GameCard card={item.card} size="md" />
            </div>
          ))}
        </div>
      </div>

      {/* ─── ANA 4K WIDESCREEN İÇERİK KAPSAYICISI ─── */}
      <div className="relative z-10 w-full max-w-[78rem] flex flex-col items-center gap-4 sm:gap-5">
        {/* Akış İçi Üst Bar (Hiçbir ekranda başlık veya panellerle üst üste binmez!) */}
        <div className="w-full flex items-center justify-between gap-2 px-1">
          {/* Sol: Premium Buy Me a Coffee Destek Pulu */}
          <a
            href="https://buymeacoffee.com/atakantrpct"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('support_clicked', { location: 'home_top' })}
            className="group h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-gradient-to-r from-[#fae19c] via-[#e8bc50] to-[#c79531] text-[#1c1302] border border-[#fff3c4] text-xs font-black flex items-center gap-2 transition-all shadow-[0_4px_16px_rgba(212,168,67,0.32)] hover:brightness-105 hover:-translate-y-0.5"
            title={lang === 'tr' ? 'Geliştiriciye Kahve Ismarla' : 'Buy Me a Coffee — Support PlayCambio'}
          >
            <svg
              className="w-4 h-4 shrink-0 transition-transform group-hover:-rotate-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
              <line x1="6" y1="2" x2="6" y2="4" />
              <line x1="10" y1="2" x2="10" y2="4" />
              <line x1="14" y1="2" x2="14" y2="4" />
            </svg>
            <span className="text-[11px] uppercase tracking-wider whitespace-nowrap">
              {lang === 'tr' ? 'Kahve Ismarla' : 'Buy Me a Coffee'}
            </span>
          </a>

          {/* Sağ: Dil Seçici (EN / TR) ve Tam Ekran Tuşu */}
          <div className="flex items-center gap-2">
            <div className="luxury-panel h-9 sm:h-10 p-1 rounded-xl flex items-center gap-1">
              <span
                className="pl-1.5 pr-0.5 text-emerald-200/80 hidden sm:flex items-center select-none"
                title="Language / Dil"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </span>
              <button
                type="button"
                onClick={() => langStore.setLang('en')}
                className={`h-full px-2.5 sm:px-3 rounded-lg text-xs font-extrabold tracking-wider transition-all cursor-pointer ${
                  lang === 'en'
                    ? 'bg-gradient-to-b from-[#fae19c] to-[#c79531] text-black'
                    : 'text-emerald-100/75 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => langStore.setLang('tr')}
                className={`h-full px-2.5 sm:px-3 rounded-lg text-xs font-extrabold tracking-wider transition-all cursor-pointer ${
                  lang === 'tr'
                    ? 'bg-gradient-to-b from-[#fae19c] to-[#c79531] text-black'
                    : 'text-emerald-100/75 hover:text-white'
                }`}
              >
                TR
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!document.fullscreenElement) {
                  document.documentElement.requestFullscreen?.().catch(() => {});
                } else {
                  document.exitFullscreen?.().catch(() => {});
                }
              }}
              className="btn-emerald-3d h-9 sm:h-10 px-3 sm:px-3.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              title={t.fullScreen}
            >
              <svg
                className="w-3.5 h-3.5 text-[#f7e2ab]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              </svg>
              <span className="hidden sm:inline text-[11px] uppercase tracking-wider">
                {t.fullScreen}
              </span>
            </button>
          </div>
        </div>
        {/* Üst Başlık: Monte-Carlo Altın Amblem + Değer Rozetleri */}
        <motion.div
          className="flex flex-col items-center text-center gap-2"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <div className="flex items-center gap-3.5">
            <span className="h-[1px] w-8 sm:w-14 bg-gradient-to-r from-transparent to-[#e8c468]/70" />
            <span className="text-[#e8c468] text-xs sm:text-sm tracking-[0.25em] font-black">
              ♠ ♥
            </span>
            <h1 className="text-4xl sm:text-6xl font-black tracking-[0.22em] font-['Cinzel'] gold-shimmer-text leading-none">
              CAMBIO
            </h1>
            <span className="text-[#e8c468] text-xs sm:text-sm tracking-[0.25em] font-black">
              ♦ ♣
            </span>
            <span className="h-[1px] w-8 sm:w-14 bg-gradient-to-l from-transparent to-[#e8c468]/70" />
          </div>

          <p className="text-emerald-100/85 text-xs sm:text-sm tracking-[0.26em] uppercase font-bold">
            {lang === 'tr'
              ? 'HAFIZA & STRATEJİ İSKAMBİL OYUNU'
              : 'MEMORY & STRATEGY PLAYING CARD GAME'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
            {(lang === 'tr'
              ? ['ÜCRETSİZ · ÜYELİKSİZ', '2–4 KİŞİ ÇEVRİMİÇİ', 'HİLESİZ ULTRA BOT']
              : ['FREE · NO SIGNUP', '2–4 PLAYERS ONLINE', 'FAIR PRO AI']
            ).map((pill) => (
              <span
                key={pill}
                className="px-2.5 py-0.5 rounded-full bg-black/35 border border-[#e8c468]/25 text-[10px] font-extrabold tracking-[0.14em] text-emerald-100/85"
              >
                {pill}
              </span>
            ))}
          </div>
        </motion.div>

        {/* İki Sütunlu 4K Masaüstü Düzeni: Sol (Tüm Kartların Dizilimi & Açıklamaları) + Sağ (Oyuna Giriş & Lobi) */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* SOL PANEL (7 Sütun): Tüm Kartların Sıralı Dizilimi ve Tıklanan Kartın Ne Yaptığı */}
          <motion.div
            className="lg:col-span-7 luxury-panel rounded-[28px] p-5 sm:p-7 flex flex-col justify-between gap-5"
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-sm sm:text-base font-black uppercase tracking-[0.15em] text-[#f7e2ab]">
                  {lang === 'tr'
                    ? 'İSKAMBİL DESTESİ & KART GÜÇLERİ'
                    : 'PLAYING CARD DECK & CARD POWERS'}
                </h2>
                <p className="text-xs text-emerald-100/75 font-medium mt-0.5">
                  {lang === 'tr'
                    ? 'Bir karta tıklayarak puanını ve oyundaki özel görevini inceleyin'
                    : 'Select any card below to inspect its point value and table power'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowTutorial(true)}
                  className="px-3 py-1.5 rounded-full bg-gradient-to-b from-[#fae19c] to-[#c79531] text-black text-[11px] font-black uppercase tracking-wider cursor-pointer shadow hover:brightness-105 transition-all"
                >
                  {lang === 'tr' ? '1 Dk Pratik Masa' : '1m Playable Tutorial'}
                </button>
                <span className="px-3 py-1 rounded-full bg-black/35 border border-[#e8c468]/35 text-[11px] font-extrabold text-[#f7e2ab] tracking-wider">
                  54 {lang === 'tr' ? 'KART' : 'CARDS'}
                </span>
              </div>
            </div>

            {/* Tüm Kartların Yan Yana Sıralı Dizilimi (3D Parallax Tilt ile 8 Kart Kategorisi) */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-2.5 place-items-center py-1">
              {CAMBIO_CARD_LINEUP.map((item, idx) => {
                const isSelected = selectedCardIdx === idx;
                const isFlippedBack = Boolean(flippedCardIds[item.id]);
                const displayCard: Card = {
                  ...item.card,
                  isRevealed: !isFlippedBack,
                };

                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectShowcaseCard(idx)}
                    className={`flex flex-col items-center gap-1.5 cursor-pointer group transition-transform duration-200 ${
                      isSelected ? '-translate-y-2' : 'hover:-translate-y-1'
                    }`}
                  >
                    <Tilt
                      tiltMaxAngleX={12}
                      tiltMaxAngleY={12}
                      glareEnable
                      glareMaxOpacity={0.22}
                      glareColor="#fae19c"
                      glareBorderRadius="12px"
                      perspective={800}
                      scale={isSelected ? 1.04 : 1.02}
                      transitionSpeed={350}
                      className={`p-1 rounded-xl transition-all ${
                        isSelected
                          ? 'ring-2 ring-[#f7e2ab] bg-[#f7e2ab]/15 shadow-[0_10px_26px_rgba(0,0,0,0.5)]'
                          : 'opacity-85 group-hover:opacity-100'
                      }`}
                    >
                      <GameCard card={displayCard} size="sm" />
                    </Tilt>
                    <span
                      className={`text-[10px] font-extrabold tracking-wider px-2 py-0.5 rounded-md transition-colors ${
                        isSelected
                          ? 'bg-[#f7e2ab] text-black'
                          : 'bg-black/35 text-emerald-100/80 group-hover:text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Seçili Kartın 3D Parallax İnceleme Sahnesi & Detay Kutusu */}
            <div className="rounded-2xl bg-gradient-to-r from-black/50 via-[#0e2e23]/75 to-black/45 border border-[#e8c468]/40 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5 shadow-[inset_0_1px_0_rgba(250,225,156,0.12)]">
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <Tilt
                  tiltMaxAngleX={18}
                  tiltMaxAngleY={18}
                  glareEnable
                  glareMaxOpacity={0.35}
                  glareColor="#fae19c"
                  glarePosition="all"
                  glareBorderRadius="10px"
                  perspective={900}
                  scale={1.06}
                  transitionSpeed={350}
                  className="cursor-pointer rounded-xl p-1 bg-radial from-[#fae19c]/15 to-transparent"
                >
                  <div
                    onClick={() => handleSelectShowcaseCard(selectedCardIdx)}
                    title={
                      lang === 'tr'
                        ? 'Kartın arka yüzünü görmek için tıkla'
                        : 'Click to flip card back/front'
                    }
                  >
                    <GameCard
                      card={{
                        ...activeShowcase.card,
                        id: `${activeShowcase.card.id}-detail`,
                        isRevealed: !flippedCardIds[activeShowcase.id],
                      }}
                      size="lg"
                    />
                  </div>
                </Tilt>
                <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#f7e2ab]/75">
                  {lang === 'tr' ? 'Çevirmek için tıkla' : 'Click to flip'}
                </span>
              </div>

              <div className="flex-1 flex flex-col gap-1.5 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-gradient-to-b from-[#fae19c] to-[#c79531] text-black text-[11px] font-black uppercase tracking-wider">
                    {lang === 'tr'
                      ? activeShowcase.pointsTr
                      : activeShowcase.pointsEn}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 text-[10px] font-extrabold uppercase tracking-wider">
                    {lang === 'tr'
                      ? activeShowcase.roleTr
                      : activeShowcase.roleEn}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-extrabold text-white tracking-wide">
                  {lang === 'tr'
                    ? activeShowcase.titleTr
                    : activeShowcase.titleEn}
                </h3>

                <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-medium">
                  {lang === 'tr'
                    ? activeShowcase.descTr
                    : activeShowcase.descEn}
                </p>

                {/* Canlı Kart Sırtı Önizleme Seçicisi */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2 mt-1 border-t border-white/10">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-200/70">
                    {lang === 'tr' ? 'Kart Sırtı:' : 'Card Back:'}
                  </span>
                  {(
                    [
                      { id: 'classic_red', color: '#9e1c24', label: 'Red' },
                      { id: 'classic_blue', color: '#1b3a73', label: 'Navy' },
                      { id: 'royal_compass', color: '#182442', label: 'Gold' },
                      { id: 'emerald_botanical', color: '#0f4734', label: 'Emerald' },
                    ] as Array<{ id: CardBackSkin; color: string; label: string }>
                  ).map((skin) => (
                    <button
                      key={skin.id}
                      type="button"
                      onClick={() => {
                        SoundManager.playCardFlip();
                        setCardBack(skin.id);
                      }}
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                        cardBack === skin.id
                          ? 'border-[#fae19c] bg-[#fae19c]/15 text-[#fae19c]'
                          : 'border-white/15 bg-black/30 text-white/65 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/40"
                        style={{ backgroundColor: skin.color }}
                      />
                      <span>{skin.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Alt Oyuncu İstatistik Rozetleri */}
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className="rounded-2xl bg-black/30 border border-white/10 px-3 py-2.5 flex flex-col items-center text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/75">
                  {lang === 'tr' ? 'OYNANAN EL' : 'HANDS PLAYED'}
                </span>
                <span className="text-lg font-black text-white font-['JetBrains_Mono'] mt-0.5">
                  {stats.gamesPlayed}
                </span>
              </div>

              <div className="rounded-2xl bg-black/30 border border-white/10 px-3 py-2.5 flex flex-col items-center text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/75">
                  {lang === 'tr' ? 'GALİBİYET' : 'VICTORIES'}
                </span>
                <span className="text-lg font-black text-[#f7e2ab] font-['JetBrains_Mono'] mt-0.5">
                  {stats.wins}
                </span>
              </div>

              <div className="rounded-2xl bg-black/30 border border-white/10 px-3 py-2.5 flex flex-col items-center text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/75">
                  {lang === 'tr' ? 'EN DÜŞÜK SKOR' : 'BEST LOW SCORE'}
                </span>
                <span className="text-lg font-black text-emerald-300 font-['JetBrains_Mono'] mt-0.5">
                  {stats.bestScore !== null ? `${stats.bestScore} pt` : '—'}
                </span>
              </div>
            </div>
          </motion.div>

          {/* SAĞ PANEL (5 Sütun): Oyuncu Girişi, Bot Zorluğu ve Masa Kurma Aksiyonları */}
          <motion.div
            className="lg:col-span-5 luxury-panel rounded-[28px] p-5 sm:p-7 flex flex-col justify-between gap-4"
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05, duration: 0.35, ease: 'easeOut' }}
          >
            <div className="flex flex-col gap-4 w-full">
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-sm sm:text-base font-black uppercase tracking-[0.15em] text-[#f7e2ab]">
                  {lang === 'tr' ? 'MASAYA OTUR' : 'JOIN THE TABLE'}
                </h2>
                <p className="text-xs text-emerald-100/75 font-medium mt-0.5">
                  {lang === 'tr'
                    ? 'Arkadaşlarınla özel oda kur veya yapay zekaya karşı hemen başla'
                    : 'Create a private room with friends or start immediately against AI'}
                </p>
              </div>

              {/* Oyuncu İsmi Girişi */}
              <div className="flex flex-col gap-1.5 w-full">
                <div className="flex items-center justify-between px-1">
                  <label className="text-[#f7e2ab] text-xs font-extrabold uppercase tracking-[0.15em]">
                    {t.hs_player_name}
                  </label>
                  <span className="text-xs text-emerald-200/70 font-bold tracking-widest">
                    ♠ ♥ ♦ ♣
                  </span>
                </div>

                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={t.hs_placeholder}
                  maxLength={16}
                  className="w-full h-12 bg-black/40 border border-white/20 rounded-2xl px-4
                             text-white placeholder-white/35 text-center focus:outline-none focus:border-[#f7e2ab]
                             focus:ring-2 focus:ring-[#f7e2ab]/25 transition-all text-base font-extrabold tracking-wide"
                />
              </div>

              {/* Bot Zorluk Seçici */}
              <div className="flex flex-col gap-1.5 w-full">
                <div className="flex items-center justify-between px-1">
                  <span className="text-emerald-100/85 text-xs font-extrabold uppercase tracking-[0.14em]">
                    {lang === 'tr' ? 'BOT ZORLUK SEVİYESİ' : 'BOT AI DIFFICULTY'}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      botDifficulty === 'ultra' ? 'text-rose-300' : 'text-[#f7e2ab]'
                    }`}
                  >
                    {botDifficulty === 'casual'
                      ? lang === 'tr'
                        ? 'Rahat Tempo'
                        : 'Casual Pace'
                      : botDifficulty === 'tactical'
                        ? lang === 'tr'
                          ? 'Dengeli Strateji'
                          : 'Balanced Strategy'
                        : botDifficulty === 'grandmaster'
                          ? lang === 'tr'
                            ? 'Kusursuz Hafıza'
                            : 'Master Memory'
                          : lang === 'tr'
                            ? 'Hilesiz Turnuva Zekası'
                            : 'Fair Pro Card-Counting'}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-black/40 border border-white/15">
                  {(
                    [
                      {
                        id: 'casual',
                        suit: '♣',
                        tr: 'Rahat',
                        en: 'Casual',
                      },
                      {
                        id: 'tactical',
                        suit: '♦',
                        tr: 'Stratejik',
                        en: 'Tactical',
                      },
                      {
                        id: 'grandmaster',
                        suit: '♠',
                        tr: 'Usta',
                        en: 'Master',
                      },
                      {
                        id: 'ultra',
                        suit: '♥',
                        tr: 'Ultra',
                        en: 'Ultra',
                      },
                    ] as const
                  ).map((lv) => (
                    <button
                      key={lv.id}
                      type="button"
                      onClick={() => setBotDifficulty(lv.id)}
                      className={`py-2.5 px-1 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                        botDifficulty === lv.id
                          ? lv.id === 'ultra'
                            ? 'bg-gradient-to-b from-[#fda4af] via-[#e11d48] to-[#9f1239] text-white shadow-[0_0_14px_rgba(225,29,72,0.5)]'
                            : 'bg-gradient-to-b from-[#fae19c] to-[#c79531] text-[#1c1302]'
                          : lv.id === 'ultra'
                            ? 'text-rose-300/90 hover:text-rose-200'
                            : 'text-emerald-100/80 hover:text-white'
                      }`}
                    >
                      <span className="text-[11px]">{lv.suit}</span>
                      <span>{lang === 'tr' ? lv.tr : lv.en}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Aksiyon Butonları */}
            <div className="relative z-10 w-full pt-2">
              <AnimatePresence mode="wait">
                {mode === 'idle' ? (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.15 }}
                    className="flex flex-col items-center gap-2.5 w-full"
                  >
                    <button
                      type="button"
                      disabled={!canProceed || loading}
                      onClick={handleCreateRoom}
                      className="w-full py-3.5 rounded-2xl btn-gold-3d font-black text-xs sm:text-sm uppercase tracking-[0.14em] disabled:opacity-45 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-2"
                    >
                      <svg
                        className="w-4 h-4 shrink-0"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      <span>{loading ? t.hs_creating : t.hs_create_room}</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2.5 w-full">
                      <button
                        type="button"
                        disabled={!canProceed}
                        onClick={() => setMode('join')}
                        className="py-3.5 rounded-2xl btn-emerald-3d font-bold text-xs tracking-wider uppercase disabled:opacity-40 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <svg
                          className="w-3.5 h-3.5 text-[#f7e2ab] shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                          <polyline points="10 17 15 12 10 7" />
                          <line x1="15" y1="12" x2="3" y2="12" />
                        </svg>
                        <span>{t.hs_join_room}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handlePlayWithBots}
                        className="py-3.5 rounded-2xl btn-emerald-3d font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <svg
                          className="w-3.5 h-3.5 text-[#f7e2ab] shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                        <span>{t.hs_with_bots}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 w-full mt-0.5">
                      <button
                        type="button"
                        onClick={() => setShowTutorial(true)}
                        className="relative py-2.5 px-2 rounded-2xl bg-[#fae19c]/15 hover:bg-[#fae19c]/25 border border-[#f3d47c]/55 text-[#fae19c] font-extrabold text-xs tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <svg
                          className="w-3.5 h-3.5 shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <polygon points="10 8 16 12 10 16 10 8" />
                        </svg>
                        <span>{lang === 'tr' ? '1 Dk Öğren' : '1m Learn'}</span>
                        {!tutorialCompleted && (
                          <span className="px-1.5 py-0.5 rounded-full bg-emerald-400 text-black text-[8px] font-black uppercase">
                            {lang === 'tr' ? 'YENİ' : 'NEW'}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowRules(true)}
                        className="py-2.5 px-2 rounded-2xl bg-white/[0.07] hover:bg-white/[0.13] border border-white/15 text-white font-bold text-xs tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <svg
                          className="w-3.5 h-3.5 text-[#f7e2ab] shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                        </svg>
                        <span>
                          {lang === 'tr' ? 'Kurallar' : 'Rules'}
                        </span>
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="join"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className="flex flex-col items-center gap-3.5 w-full"
                  >
                    <div className="flex flex-col items-center gap-1.5 w-full mx-auto">
                      <label className="text-white/75 text-xs font-bold uppercase tracking-[0.15em] text-center w-full">
                        {t.hs_join_code}
                      </label>
                      <input
                        type="text"
                        value={joinCode}
                        onChange={(e) =>
                          setJoinCode(e.target.value.toUpperCase())
                        }
                        placeholder="XXXX"
                        maxLength={4}
                        className="w-full bg-black/40 border border-white/20 rounded-2xl px-5 py-3
                                   text-[#f7e2ab] placeholder-white/20 text-center tracking-[0.5em]
                                   text-2xl font-black focus:outline-none focus:border-[#f7e2ab]
                                   focus:ring-2 focus:ring-[#f7e2ab]/20 transition-all uppercase font-['JetBrains_Mono']"
                      />
                    </div>

                    <div className="flex gap-2.5 justify-center w-full">
                      <button
                        type="button"
                        onClick={() => {
                          setMode('idle');
                          setJoinCode('');
                        }}
                        className="py-3.5 px-6 rounded-2xl btn-emerald-3d text-xs font-bold tracking-wide cursor-pointer"
                      >
                        {t.hs_cancel}
                      </button>
                      <button
                        type="button"
                        disabled={
                          !canProceed || joinCode.length < 4 || loading
                        }
                        onClick={handleJoinRoom}
                        className="flex-1 py-3.5 rounded-2xl btn-gold-3d font-black text-xs uppercase tracking-wider disabled:opacity-45 cursor-pointer"
                      >
                        {loading ? t.hs_joining : t.hs_sit_table}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Hata Mesajı */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="w-full"
                >
                  <div className="text-red-200 text-xs bg-red-500/20 border border-red-400/40 rounded-xl py-2.5 px-4 font-bold text-center">
                    {error.includes('fetch') || error.includes('Failed')
                      ? langStore.lang === 'tr'
                        ? 'Oda bağlantısı kurulamadı. Lütfen ağınızı kontrol edin veya "Botlarla" seçeneğini seçin.'
                        : 'Could not connect to room. Please check network or play with Bots.'
                      : error}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* Rules Modal */}
      <AnimatePresence>
        {showRules && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-md"
            onClick={() => setShowRules(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md h-[82dvh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowRules(false)}
                className="absolute -top-11 right-0 text-white/80 hover:text-white font-bold bg-white/10 hover:bg-white/20 rounded-full w-9 h-9 flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
              <RulesPanel
                onStartTutorial={() => {
                  setShowRules(false);
                  setShowTutorial(true);
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* İnteraktif 1 Dakikalık Öğren & Oyna Simülasyonu */}
      <InteractiveTutorialModal
        open={showTutorial}
        onClose={() => setShowTutorial(false)}
        onStartPracticeMatch={handlePlayWithBots}
      />

      {/* SEO İç Linkler (Tarayıcılar ve Googlebot için Kurallar & Alternatif Oyun Rehberleri) + Sürüm */}
      <footer className="relative z-20 mt-4 flex flex-wrap items-center justify-center gap-3 text-[11px] text-emerald-100/55">
        <Link to="/rules" className="hover:text-[#fae19c] transition-colors underline underline-offset-4">
          Rules (EN)
        </Link>
        <span>·</span>
        <Link to="/nasil-oynanir" className="hover:text-[#fae19c] transition-colors underline underline-offset-4">
          Kurallar (TR)
        </Link>
        <span>·</span>
        <Link to="/play-cabo-online" className="hover:text-[#fae19c] transition-colors underline underline-offset-4">
          Cabo Online
        </Link>
        <span>·</span>
        <Link to="/play-dutch-online" className="hover:text-[#fae19c] transition-colors underline underline-offset-4">
          Dutch / Tamalou
        </Link>
        <span>·</span>
        <Link to="/play-golf-card-game" className="hover:text-[#fae19c] transition-colors underline underline-offset-4">
          4-Card Golf
        </Link>
        <span>·</span>
        <Link
          to={lang === 'tr' ? '/puan-hesaplama' : '/score-calculator'}
          className="hover:text-[#fae19c] transition-colors underline underline-offset-4"
        >
          {lang === 'tr' ? 'Puan Hesaplama' : 'Score Tracker'}
        </Link>
        <span>·</span>
        <a
          href="https://buymeacoffee.com/atakantrpct"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('support_clicked', { location: 'home_footer' })}
          className="text-[#fae19c]/85 hover:text-[#fae19c] transition-colors underline underline-offset-4 font-bold"
        >
          {lang === 'tr' ? 'Kahve Ismarla' : 'Buy Me a Coffee'}
        </a>
        <span>·</span>
        <Link to="/privacy" className="hover:text-[#fae19c] transition-colors underline underline-offset-4">
          {lang === 'tr' ? 'Gizlilik' : 'Privacy'}
        </Link>
        <span>·</span>
        <span className="font-mono text-white/40 select-none">v33</span>
      </footer>
    </div>
  );
}
