import { useState, useEffect, useRef } from 'react';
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

// Gerçek masa kompozisyonu: yelpaze eller, katmanlı mini desteler ve derinlik (depth-of-field) kartları
const AMBIENT_FAN_TOP_LEFT: Array<{ id: string; angle: number; tx: number; ty: number; card: Card }> = [
  { id: 'fan-tl-1', angle: -26, tx: -18, ty: 10, card: { id: 'amb-tl-1', suit: 'clubs', rank: '7', value: 7, isRevealed: false, isPenalty: false } },
  { id: 'fan-tl-2', angle: -12, tx: -4, ty: 2, card: { id: 'amb-tl-2', suit: 'spades', rank: 'A', value: 1, isRevealed: true, isPenalty: false } },
  { id: 'fan-tl-3', angle: 2, tx: 10, ty: -2, card: { id: 'amb-tl-3', suit: 'diamonds', rank: 'Q', value: 10, isRevealed: true, isPenalty: false } },
  { id: 'fan-tl-4', angle: 16, tx: 24, ty: 4, card: { id: 'amb-tl-4', suit: 'hearts', rank: 'K', value: -1, isRevealed: true, isPenalty: false } },
];

const AMBIENT_STACK_BOTTOM_LEFT: Array<{ id: string; angle: number; tx: number; ty: number; card: Card }> = [
  { id: 'stk-bl-1', angle: -12, tx: 0, ty: 8, card: { id: 'amb-bl-1', suit: 'spades', rank: '8', value: 8, isRevealed: false, isPenalty: false } },
  { id: 'stk-bl-2', angle: -8, tx: 4, ty: 4, card: { id: 'amb-bl-2', suit: 'hearts', rank: '9', value: 9, isRevealed: false, isPenalty: false } },
  { id: 'stk-bl-3', angle: -4, tx: 8, ty: 0, card: { id: 'amb-bl-3', suit: 'clubs', rank: 'J', value: 10, isRevealed: false, isPenalty: false } },
  { id: 'stk-bl-4', angle: 18, tx: 42, ty: 14, card: { id: 'amb-bl-4', suit: 'joker', rank: 'Joker', value: 0, isRevealed: true, isPenalty: false } },
];

const AMBIENT_STACK_TOP_RIGHT: Array<{ id: string; angle: number; tx: number; ty: number; card: Card }> = [
  { id: 'stk-tr-1', angle: 14, tx: 8, ty: 8, card: { id: 'amb-tr-1', suit: 'clubs', rank: '6', value: 6, isRevealed: false, isPenalty: false } },
  { id: 'stk-tr-2', angle: 10, tx: 4, ty: 4, card: { id: 'amb-tr-2', suit: 'spades', rank: '9', value: 9, isRevealed: false, isPenalty: false } },
  { id: 'stk-tr-3', angle: 6, tx: 0, ty: 0, card: { id: 'amb-tr-3', suit: 'hearts', rank: '10', value: 10, isRevealed: false, isPenalty: false } },
  { id: 'stk-tr-4', angle: -14, tx: -34, ty: 18, card: { id: 'amb-tr-4', suit: 'diamonds', rank: 'K', value: -1, isRevealed: true, isPenalty: false } },
];

const AMBIENT_FAN_BOTTOM_RIGHT: Array<{ id: string; angle: number; tx: number; ty: number; card: Card }> = [
  { id: 'fan-br-1', angle: 22, tx: 16, ty: 10, card: { id: 'amb-br-1', suit: 'diamonds', rank: '7', value: 7, isRevealed: false, isPenalty: false } },
  { id: 'fan-br-2', angle: 6, tx: 0, ty: 2, card: { id: 'amb-br-2', suit: 'hearts', rank: '10', value: 10, isRevealed: true, isPenalty: false } },
  { id: 'fan-br-3', angle: -10, tx: -16, ty: 4, card: { id: 'amb-br-3', suit: 'clubs', rank: 'A', value: 1, isRevealed: true, isPenalty: false } },
];

const AMBIENT_FAR_CARDS: Array<{ id: string; posClass: string; rotate: number; card: Card }> = [
  {
    id: 'far-ml',
    posClass: 'top-[47%] left-[3.2%]',
    rotate: -22,
    card: { id: 'amb-far-1', suit: 'spades', rank: '8', value: 8, isRevealed: false, isPenalty: false },
  },
  {
    id: 'far-mr',
    posClass: 'top-[48%] right-[3.2%]',
    rotate: 20,
    card: { id: 'amb-far-2', suit: 'clubs', rank: '7', value: 7, isRevealed: true, isPenalty: false },
  },
];

const RANDOM_NICKNAMES_EN = [
  'RedKing', 'AceHunter', 'VelvetFox', 'RoyalFlush', 'CardShark',
  'LuckySeven', 'GoldSpade', 'ShadowAce', 'DiamondPro', 'ClubMaster',
];

const RANDOM_NICKNAMES_TR = [
  'KırmızıPapaz', 'AsAvcısı', 'KartUstası', 'KupaBeyi', 'MaçaKralı',
  'ŞanslıYedi', 'KaroAsı', 'AltınDeste', 'SinekUstası', 'JokerAvcısı',
];

function isReservedDefaultName(raw: string): boolean {
  const n = raw.trim().toLowerCase();
  return n === 'you' || n === 'sen';
}

export function HomeScreen() {
  useProportionalViewportScale(true);
  const langStore = useLangStore();
  const lang = langStore.lang;
  const t = translations[lang];

  const [nickname, setNickname] = useState(() => {
    const saved =
      localStorage.getItem('cambio_player_name') ||
      sessionStorage.getItem('nickname') ||
      '';
    if (!saved || isReservedDefaultName(saved)) {
      return '';
    }
    return saved;
  });
  const [nameWarning, setNameWarning] = useState(false);
  const nicknameInputRef = useRef<HTMLInputElement | null>(null);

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
  }, [lang]);

  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>(
    () => (sessionStorage.getItem('botDifficulty') as BotDifficulty) || 'tactical'
  );
  const [joinCode, setJoinCode] = useState(initialJoin);
  const [lobbyTab, setLobbyTab] = useState<'bots' | 'friends'>(
    initialJoin.length === 4 ? 'friends' : 'bots'
  );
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

  const canProceed =
    nickname.trim().length >= 2 && !isReservedDefaultName(nickname);
  const activeShowcase = CAMBIO_CARD_LINEUP[selectedCardIdx] ?? CAMBIO_CARD_LINEUP[0];

  const requireValidNickname = (): string | null => {
    const cleanNick = nickname.trim();
    if (cleanNick.length < 2 || isReservedDefaultName(cleanNick)) {
      setNameWarning(true);
      nicknameInputRef.current?.focus();
      return null;
    }
    setNameWarning(false);
    localStorage.setItem('cambio_player_name', cleanNick);
    sessionStorage.setItem('nickname', cleanNick);
    return cleanNick;
  };

  const handlePickRandomName = () => {
    const pool = lang === 'tr' ? RANDOM_NICKNAMES_TR : RANDOM_NICKNAMES_EN;
    const filtered = pool.filter((n) => n !== nickname.trim());
    const next = filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
    setNickname(next);
    setNameWarning(false);
    localStorage.setItem('cambio_player_name', next);
    sessionStorage.setItem('nickname', next);
  };

  const handlePlayWithBots = async () => {
    const cleanNick = requireValidNickname();
    if (!cleanNick) return;
    sessionStorage.setItem('avatar', '♠');
    sessionStorage.setItem('botDifficulty', botDifficulty);
    sessionStorage.removeItem('roomId');
    sessionStorage.setItem('playerId', 'local');
    sessionStorage.setItem('seat', '0');
    sessionStorage.setItem('isHost', 'true');
    navigate('/game/local');
  };

  const handleCreateRoom = async () => {
    if (loading) return;
    const cleanNick = requireValidNickname();
    if (!cleanNick) return;
    sessionStorage.setItem('avatar', '♠');
    sessionStorage.setItem('botDifficulty', botDifficulty);
    await createRoom(cleanNick, '♠', botDifficulty);
  };

  const handleJoinRoom = async () => {
    if (joinCode.length < 4 || loading) return;
    const cleanNick = requireValidNickname();
    if (!cleanNick) return;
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
    <div className="min-h-dvh w-full flex flex-col items-center justify-between px-5 sm:px-10 lg:px-12 py-6 sm:py-8 overflow-x-hidden relative antialiased">
      {/* ─── ARKA PLAN: LÜKS MONTE-CARLO ÇUHA ÇERÇEVESİ & UYUMLA SÜZÜLEN İSKAMBİL KARTLARI ─── */}
      <div className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0">
        {/* Çift Altın Masa Bordürü + İç Vinyet (İçeriği tamamen sarar, asla kesmez) */}
        <div className="absolute inset-2 sm:inset-4 rounded-[28px] sm:rounded-[34px] border border-[#e8c468]/25 shadow-[inset_0_0_110px_rgba(0,0,0,0.45)]" />
        <div className="absolute inset-3.5 sm:inset-5.5 rounded-[22px] sm:rounded-[28px] border border-[#f7e2ab]/10" />

        {/* Köşelerde Altın Çuha Filigran Takım Sembolleri */}
        <span className="hidden xl:block absolute top-8 left-9 text-4xl text-[#e8c468]/[0.06] font-serif">♠</span>
        <span className="hidden xl:block absolute top-8 right-9 text-4xl text-[#e8c468]/[0.06] font-serif">♥</span>
        <span className="hidden xl:block absolute bottom-8 left-9 text-4xl text-[#e8c468]/[0.06] font-serif">♣</span>
        <span className="hidden xl:block absolute bottom-8 right-9 text-4xl text-[#e8c468]/[0.06] font-serif">♦</span>

        {/* Gerçek Masa Kompozisyonu: 3 Katmanlı Derinlik (Yelpaze Eller + Mini Desteler + Uzak Flulaşmış Kartlar, yalnızca 2XL+ ekranlarda) */}
        <div className="hidden 2xl:block">
          {/* Uzak Derinlik Katmanı (Hafif küçük, yumuşak blur, çuhayla bütünleşir) */}
          {AMBIENT_FAR_CARDS.map((item, idx) => (
            <div
              key={item.id}
              className={`absolute ${item.posClass} scale-[0.84] opacity-[0.28] blur-[1.2px] animate-ambient-card`}
              style={
                {
                  '--base-rot': `${item.rotate}deg`,
                  '--float-dur': `${8.4 + idx * 1.1}s`,
                  '--float-delay': `${idx * 1.2}s`,
                } as React.CSSProperties
              }
            >
              <GameCard card={item.card} size="md" hidePointBadge />
            </div>
          ))}

          {/* Sol Üst Köşe: 4 Kartlık Gerçek Yelpaze El (Kırmızı Papaz en üstte parlar) */}
          <div
            className="absolute top-[10%] left-[2.8%] w-28 h-36 opacity-80 scale-105 animate-ambient-card"
            style={
              {
                '--base-rot': '0deg',
                '--float-dur': '7.6s',
                '--float-delay': '0s',
              } as React.CSSProperties
            }
          >
            {AMBIENT_FAN_TOP_LEFT.map((c) => (
              <div
                key={c.id}
                className="absolute inset-0 drop-shadow-[0_14px_22px_rgba(0,0,0,0.52)]"
                style={{
                  transform: `translate(${c.tx}px, ${c.ty}px) rotate(${c.angle}deg)`,
                }}
              >
                <GameCard card={c.card} size="md" hidePointBadge />
              </div>
            ))}
          </div>

          {/* Sol Alt Köşe: Hafif Dağınık 3'lü Kapalı Deste + Yanında Joker */}
          <div
            className="absolute bottom-[9%] left-[2.6%] w-28 h-36 opacity-75 animate-ambient-card"
            style={
              {
                '--base-rot': '0deg',
                '--float-dur': '8.2s',
                '--float-delay': '1.1s',
              } as React.CSSProperties
            }
          >
            {AMBIENT_STACK_BOTTOM_LEFT.map((c) => (
              <div
                key={c.id}
                className="absolute inset-0 drop-shadow-[0_12px_18px_rgba(0,0,0,0.48)]"
                style={{
                  transform: `translate(${c.tx}px, ${c.ty}px) rotate(${c.angle}deg)`,
                }}
              >
                <GameCard card={c.card} size="md" hidePointBadge />
              </div>
            ))}
          </div>

          {/* Sağ Üst Köşe: 3'lü Mini Kapalı Deste + Kırmızı Karo Papaz */}
          <div
            className="absolute top-[11%] right-[3.2%] w-28 h-36 opacity-80 animate-ambient-card"
            style={
              {
                '--base-rot': '0deg',
                '--float-dur': '7.9s',
                '--float-delay': '0.6s',
              } as React.CSSProperties
            }
          >
            {AMBIENT_STACK_TOP_RIGHT.map((c) => (
              <div
                key={c.id}
                className="absolute inset-0 drop-shadow-[0_12px_20px_rgba(0,0,0,0.5)]"
                style={{
                  transform: `translate(${c.tx}px, ${c.ty}px) rotate(${c.angle}deg)`,
                }}
              >
                <GameCard card={c.card} size="md" hidePointBadge />
              </div>
            ))}
          </div>

          {/* Sağ Alt Köşe: 3 Kartlık Yelpaze El */}
          <div
            className="absolute bottom-[9%] right-[2.8%] w-28 h-36 opacity-80 scale-105 animate-ambient-card"
            style={
              {
                '--base-rot': '0deg',
                '--float-dur': '8.6s',
                '--float-delay': '1.6s',
              } as React.CSSProperties
            }
          >
            {AMBIENT_FAN_BOTTOM_RIGHT.map((c) => (
              <div
                key={c.id}
                className="absolute inset-0 drop-shadow-[0_14px_22px_rgba(0,0,0,0.52)]"
                style={{
                  transform: `translate(${c.tx}px, ${c.ty}px) rotate(${c.angle}deg)`,
                }}
              >
                <GameCard card={c.card} size="md" hidePointBadge />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── ÜST BAR: ÇERÇEVE İÇİNDE FERAH, ZARİF VE ÇAKIŞMASIZ ─── */}
      <header className="relative z-10 w-full max-w-[78rem] flex items-center justify-between gap-3">
        {/* Sol: Zarif Cam Efektli Destek Butonu (Ana CTA ile yarışmaz) */}
        <a
          href="https://buymeacoffee.com/atakantrpct"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('support_clicked', { location: 'home_top' })}
          className="group h-9 px-3.5 rounded-xl bg-black/35 hover:bg-[#e8c468]/15 border border-[#e8c468]/30 hover:border-[#fae19c]/60 text-[#fae19c]/90 hover:text-[#fae19c] text-xs font-bold flex items-center gap-2 transition-all backdrop-blur-sm"
          title={lang === 'tr' ? 'Geliştiriciye Kahve Ismarla' : 'Buy Me a Coffee — Support PlayCambio'}
        >
          <svg
            className="w-3.5 h-3.5 shrink-0 text-[#f3d47c] transition-transform group-hover:-rotate-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
            <line x1="6" y1="2" x2="6" y2="4" />
            <line x1="10" y1="2" x2="10" y2="4" />
            <line x1="14" y1="2" x2="14" y2="4" />
          </svg>
          <span className="text-[11px] tracking-wide whitespace-nowrap">
            {lang === 'tr' ? 'Kahve Ismarla' : 'Buy Me a Coffee'}
          </span>
        </a>

        {/* Sağ: Dil Seçici (EN / TR) ve Tam Ekran Tuşu */}
        <div className="flex items-center gap-2">
          <div className="h-9 p-1 rounded-xl bg-black/35 border border-white/15 backdrop-blur-sm flex items-center gap-0.5">
            <span
              className="pl-1.5 pr-1 text-emerald-200/70 hidden sm:flex items-center"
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
              className={`h-full px-2.5 rounded-lg text-[11px] font-extrabold tracking-wider transition-all cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#fae19c]/20 text-[#fae19c] border border-[#fae19c]/45'
                  : 'text-emerald-100/65 hover:text-white border border-transparent'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => langStore.setLang('tr')}
              className={`h-full px-2.5 rounded-lg text-[11px] font-extrabold tracking-wider transition-all cursor-pointer ${
                lang === 'tr'
                  ? 'bg-[#fae19c]/20 text-[#fae19c] border border-[#fae19c]/45'
                  : 'text-emerald-100/65 hover:text-white border border-transparent'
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
            className="h-9 px-3 rounded-xl bg-black/35 hover:bg-white/10 border border-white/15 text-emerald-100/85 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all backdrop-blur-sm cursor-pointer"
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
            <span className="hidden sm:inline text-[11px] tracking-wide">
              {t.fullScreen}
            </span>
          </button>
        </div>
      </header>

      {/* ─── ANA 4K WIDESCREEN İÇERİK KAPSAYICISI ─── */}
      <main className="relative z-10 w-full max-w-[78rem] flex flex-col items-center gap-5 sm:gap-6 my-4 sm:my-5">
        {/* Üst Başlık: Monte-Carlo Altın Amblem */}
        <motion.div
          className="flex flex-col items-center text-center gap-1.5"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <div className="flex items-center gap-3.5">
            <span className="h-[1px] w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#e8c468]/70" />
            <span className="text-[#e8c468] text-xs sm:text-sm tracking-[0.25em] font-black">
              ♠ ♥
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-[0.22em] font-['Cinzel'] gold-shimmer-text leading-none">
              CAMBIO
            </h1>
            <span className="text-[#e8c468] text-xs sm:text-sm tracking-[0.25em] font-black">
              ♦ ♣
            </span>
            <span className="h-[1px] w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#e8c468]/70" />
          </div>

          <p className="text-emerald-100/75 text-[11px] sm:text-xs tracking-[0.24em] uppercase font-bold">
            {lang === 'tr'
              ? 'HAFIZA & STRATEJİ İSKAMBİL OYUNU · ÜCRETSİZ · 2–4 OYUNCU'
              : 'MEMORY & STRATEGY CARD GAME · FREE · 2–4 PLAYERS'}
          </p>
        </motion.div>

        {/* İki Sütunlu Dengeli Masaüstü Düzeni: Sol (Kart Güçleri & İnceleme) + Sağ (Oyuna Giriş Lobisi) */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* SOL PANEL (7 Sütun): Tüm Kartların Sıralı Dizilimi ve Tıklanan Kartın Ne Yaptığı */}
          <motion.div
            className="lg:col-span-7 luxury-panel rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-4"
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3 gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-black uppercase tracking-[0.15em] text-[#f7e2ab]">
                  {lang === 'tr'
                    ? 'İSKAMBİL DESTESİ & KART GÜÇLERİ'
                    : 'DECK & CARD POWERS'}
                </h2>
                <p className="text-xs text-emerald-100/70 font-medium mt-0.5">
                  {lang === 'tr'
                    ? 'Puanını ve özel gücünü görmek için bir karta tıkla'
                    : 'Select any card below to inspect its point value and power'}
                </p>
              </div>
              <span className="shrink-0 px-3 py-1 rounded-full bg-black/35 border border-[#e8c468]/30 text-[11px] font-extrabold text-[#f7e2ab] tracking-wider">
                54 {lang === 'tr' ? 'KART' : 'CARDS'}
              </span>
            </div>

            {/* Tüm Kartların Yan Yana Sıralı Dizilimi (Temiz, çakışmasız mini kartlar) */}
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
                      isSelected ? '-translate-y-1.5' : 'hover:-translate-y-1'
                    }`}
                  >
                    <Tilt
                      tiltMaxAngleX={12}
                      tiltMaxAngleY={12}
                      glareEnable
                      glareMaxOpacity={0.2}
                      glareColor="#fae19c"
                      glareBorderRadius="12px"
                      perspective={800}
                      scale={isSelected ? 1.04 : 1.02}
                      transitionSpeed={350}
                      className={`p-1 rounded-xl transition-all ${
                        isSelected
                          ? 'ring-2 ring-[#f7e2ab] bg-[#f7e2ab]/15 shadow-[0_10px_24px_rgba(0,0,0,0.48)]'
                          : 'opacity-85 group-hover:opacity-100'
                      }`}
                    >
                      <GameCard card={displayCard} size="sm" hidePointBadge />
                    </Tilt>
                    <span
                      className={`text-[10px] font-extrabold tracking-wider px-2 py-0.5 rounded-md transition-colors whitespace-nowrap ${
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
            <div className="rounded-2xl bg-gradient-to-r from-black/45 via-[#0e2e23]/75 to-black/40 border border-[#e8c468]/35 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5 shadow-[inset_0_1px_0_rgba(250,225,156,0.1)]">
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <Tilt
                  tiltMaxAngleX={16}
                  tiltMaxAngleY={16}
                  glareEnable
                  glareMaxOpacity={0.32}
                  glareColor="#fae19c"
                  glarePosition="all"
                  glareBorderRadius="10px"
                  perspective={900}
                  scale={1.05}
                  transitionSpeed={350}
                  className="cursor-pointer rounded-xl p-1"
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
                <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#f7e2ab]/70">
                  {lang === 'tr' ? 'Çevirmek için tıkla' : 'Click to flip'}
                </span>
              </div>

              <div className="flex-1 flex flex-col gap-1.5 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#fae19c]/20 border border-[#fae19c]/50 text-[#fae19c] text-[11px] font-black uppercase tracking-wider">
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

                <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed font-medium">
                  {lang === 'tr'
                    ? activeShowcase.descTr
                    : activeShowcase.descEn}
                </p>

                {/* Canlı Kart Sırtı Önizleme Seçicisi */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 pt-2.5 mt-1 border-t border-white/10">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-200/65 mr-1">
                    {lang === 'tr' ? 'Kart Sırtı:' : 'Card Back:'}
                  </span>
                  {(
                    [
                      { id: 'classic_red', color: '#b91c1c', label: lang === 'tr' ? 'Kırmızı' : 'Red' },
                      { id: 'classic_blue', color: '#1e3a8a', label: lang === 'tr' ? 'Lacivert' : 'Navy' },
                      { id: 'royal_compass', color: '#d4a843', label: lang === 'tr' ? 'Altın' : 'Gold' },
                      { id: 'emerald_botanical', color: '#14532d', label: lang === 'tr' ? 'Zümrüt' : 'Emerald' },
                    ] as Array<{ id: CardBackSkin; color: string; label: string }>
                  ).map((skin) => (
                    <button
                      key={skin.id}
                      type="button"
                      onClick={() => {
                        SoundManager.playCardFlip();
                        setCardBack(skin.id);
                      }}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                        cardBack === skin.id
                          ? 'border-[#fae19c]/80 bg-[#fae19c]/15 text-[#fae19c]'
                          : 'border-white/12 bg-black/30 text-white/65 hover:text-white hover:border-white/25'
                      }`}
                    >
                      <span
                        className="w-2.5 h-3.5 rounded-[2px] border border-white/55 shrink-0"
                        style={{ backgroundColor: skin.color }}
                      />
                      <span>{skin.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Alt Oyuncu İstatistik Şeridi (Sade & Kompakt) */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-black/30 border border-white/10 px-3 py-2 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/70">
                  {lang === 'tr' ? 'EL' : 'HANDS'}
                </span>
                <span className="text-base font-black text-white font-['JetBrains_Mono']">
                  {stats.gamesPlayed}
                </span>
              </div>

              <div className="rounded-xl bg-black/30 border border-white/10 px-3 py-2 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/70">
                  {lang === 'tr' ? 'GALİBİYET' : 'WINS'}
                </span>
                <span className="text-base font-black text-[#f7e2ab] font-['JetBrains_Mono']">
                  {stats.wins}
                </span>
              </div>

              <div className="rounded-xl bg-black/30 border border-white/10 px-3 py-2 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/70">
                  {lang === 'tr' ? 'EN İYİ' : 'BEST'}
                </span>
                <span className="text-base font-black text-emerald-300 font-['JetBrains_Mono']">
                  {stats.bestScore !== null ? `${stats.bestScore} pt` : '—'}
                </span>
              </div>
            </div>
          </motion.div>

          {/* SAĞ PANEL (5 Sütun): Dengeli Oyun Lobisi (Boşluksuz, Tek Net Altın CTA) */}
          <motion.div
            className="lg:col-span-5 luxury-panel rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-4"
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05, duration: 0.35, ease: 'easeOut' }}
          >
            <div className="flex flex-col gap-4 w-full">
              {/* Panel Başlığı + Oyun Modu Sekmeleri */}
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-sm sm:text-base font-black uppercase tracking-[0.15em] text-[#f7e2ab]">
                  {lang === 'tr' ? 'MASAYA OTUR' : 'JOIN THE TABLE'}
                </h2>
                <p className="text-xs text-emerald-100/70 font-medium mt-0.5">
                  {lang === 'tr'
                    ? 'Botlara karşı hemen oyna veya arkadaşlarınla özel masa aç'
                    : 'Play solo against AI or host a private table with friends'}
                </p>
              </div>

              {/* Mod Seçici: Solo vs Arkadaşlarla */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-black/40 border border-white/15">
                <button
                  type="button"
                  onClick={() => setLobbyTab('bots')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-extrabold tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    lobbyTab === 'bots'
                      ? 'bg-emerald-500/25 border border-emerald-400/50 text-white shadow-inner'
                      : 'text-emerald-100/65 hover:text-white border border-transparent'
                  }`}
                >
                  <svg className="w-3.5 h-3.5 text-[#f7e2ab]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                  <span>{lang === 'tr' ? 'Botlarla Oyna' : 'Play vs Bots'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLobbyTab('friends')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-extrabold tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    lobbyTab === 'friends'
                      ? 'bg-emerald-500/25 border border-emerald-400/50 text-white shadow-inner'
                      : 'text-emerald-100/65 hover:text-white border border-transparent'
                  }`}
                >
                  <svg className="w-3.5 h-3.5 text-[#f7e2ab]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <span>{lang === 'tr' ? 'Arkadaşlarla' : 'With Friends'}</span>
                </button>
              </div>

              {/* Oyuncu İsmi Girişi */}
              <div className="flex flex-col gap-1.5 w-full">
                <div className="flex items-center justify-between px-1">
                  <label
                    htmlFor="player-nickname-input"
                    className="text-[#f7e2ab] text-[11px] font-extrabold uppercase tracking-[0.15em]"
                  >
                    {t.hs_player_name}
                  </label>
                  <span className="text-[11px] text-emerald-200/60 font-bold tracking-widest">
                    ♠ ♥ ♦ ♣
                  </span>
                </div>

                <div className="relative w-full flex items-center">
                  <span
                    className="pointer-events-none absolute left-3.5 text-emerald-200/45"
                    aria-hidden="true"
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                  </span>

                  <input
                    id="player-nickname-input"
                    ref={nicknameInputRef}
                    type="text"
                    value={nickname}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNickname(val);
                      if (val.trim().length >= 2 && !isReservedDefaultName(val)) {
                        setNameWarning(false);
                        localStorage.setItem('cambio_player_name', val.trim());
                      }
                    }}
                    placeholder={
                      lang === 'tr' ? 'Oyuncu adını yaz...' : 'Enter your nickname...'
                    }
                    maxLength={16}
                    className={`w-full h-11 bg-black/45 rounded-xl pl-10 pr-11 text-white placeholder-emerald-100/35 text-center focus:outline-none transition-all text-sm font-extrabold tracking-wide border ${
                      nameWarning
                        ? 'border-amber-400 ring-2 ring-amber-400/35'
                        : 'border-white/20 focus:border-[#f7e2ab] focus:ring-2 focus:ring-[#f7e2ab]/25'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={handlePickRandomName}
                    title={lang === 'tr' ? 'Rastgele İsim Öner' : 'Random Nickname'}
                    className="absolute right-2 w-8 h-8 rounded-lg bg-white/[0.06] hover:bg-[#fae19c]/20 border border-white/10 hover:border-[#fae19c]/50 text-[#f7e2ab] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="3" />
                      <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" />
                      <circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" />
                      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
                      <circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" />
                      <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" />
                    </svg>
                  </button>
                </div>

                {nameWarning && (
                  <p className="text-[11px] font-bold text-amber-300 px-1">
                    {lang === 'tr'
                      ? 'Lütfen kendi oyuncu adını yaz (en az 2 karakter) veya zar ikonuna bas.'
                      : 'Please enter a player nickname (min 2 chars) or tap the dice icon.'}
                  </p>
                )}
              </div>

              {/* Sekmeye Göre İçerik: Bot Ayarları veya Oda Kur / Katıl */}
              <AnimatePresence mode="wait">
                {lobbyTab === 'bots' ? (
                  <motion.div
                    key="bots-tab"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }}
                    className="flex flex-col gap-3 w-full"
                  >
                    {/* Bot Zorluk Seçici */}
                    <div className="flex flex-col gap-1.5 w-full">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-emerald-100/80 text-[11px] font-extrabold uppercase tracking-[0.14em]">
                          {lang === 'tr' ? 'BOT ZORLUĞU' : 'AI DIFFICULTY'}
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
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

                      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-black/40 border border-white/15">
                        {(
                          [
                            { id: 'casual', suit: '♣', tr: 'Rahat', en: 'Casual' },
                            { id: 'tactical', suit: '♦', tr: 'Stratejik', en: 'Tactical' },
                            { id: 'grandmaster', suit: '♠', tr: 'Usta', en: 'Master' },
                            { id: 'ultra', suit: '♥', tr: 'Ultra', en: 'Ultra' },
                          ] as const
                        ).map((lv) => (
                          <button
                            key={lv.id}
                            type="button"
                            onClick={() => setBotDifficulty(lv.id)}
                            className={`py-2 px-1 rounded-lg text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                              botDifficulty === lv.id
                                ? lv.id === 'ultra'
                                  ? 'bg-gradient-to-b from-[#fda4af] via-[#e11d48] to-[#9f1239] text-white shadow-[0_0_12px_rgba(225,29,72,0.45)]'
                                  : 'bg-[#fae19c]/25 border border-[#fae19c]/65 text-[#fae19c]'
                                : lv.id === 'ultra'
                                  ? 'text-rose-300/85 hover:text-rose-200 border border-transparent'
                                  : 'text-emerald-100/75 hover:text-white border border-transparent'
                            }`}
                          >
                            <span className="text-[10px]">{lv.suit}</span>
                            <span>{lang === 'tr' ? lv.tr : lv.en}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Seçili Botun Kısa Oyun Stili Kartı (Boşluğu anlamlı doldurur) */}
                    <div className="rounded-xl bg-black/30 border border-white/10 px-3.5 py-2.5 text-xs text-emerald-100/80 leading-relaxed">
                      {botDifficulty === 'casual'
                        ? lang === 'tr'
                          ? 'Yeni başlayanlar için ideal. Botlar bazen kartlarını unutur ve rahat tempoda oynar.'
                          : 'Great for learning the ropes. Bots occasionally forget cards and play at a relaxed pace.'
                        : botDifficulty === 'tactical'
                          ? lang === 'tr'
                            ? 'Dengeli hafıza ve akıllı takas kararları. Keyifli, adil bir standart masa deneyimi.'
                            : 'Balanced memory and smart swap choices. A fun, fair standard tabletop match.'
                          : botDifficulty === 'grandmaster'
                            ? lang === 'tr'
                              ? 'Keskin hafıza ve hızlı yapıştırma refleksi. Hata affetmeyen güçlü rakipler.'
                              : 'Sharp memory and quick sticking reflexes. Tough opponents who rarely miss a match.'
                            : lang === 'tr'
                              ? 'Sıfır hile, gerçek kart sayımı ve agresif Cambio zamanlaması. Turnuva seviyesi.'
                              : 'Zero-cheat card counting, public table tracking, and razor-sharp Cambio timing.'}
                    </div>

                    {/* TEK ANA PARLAK ALTIN CTA */}
                    <button
                      type="button"
                      onClick={handlePlayWithBots}
                      className="w-full py-3.5 rounded-2xl btn-gold-3d font-black text-xs sm:text-sm uppercase tracking-[0.14em] cursor-pointer flex items-center justify-center gap-2 mt-1"
                    >
                      <svg
                        className="w-4 h-4 shrink-0"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                      <span>{lang === 'tr' ? 'HEMEN OYNA (BOTLARA KARŞI)' : 'PLAY NOW VS BOTS'}</span>
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="friends-tab"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }}
                    className="flex flex-col gap-3 w-full"
                  >
                    {/* TEK ANA PARLAK ALTIN CTA: ODA KUR */}
                    <button
                      type="button"
                      disabled={loading}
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

                    {/* Ayırıcı */}
                    <div className="flex items-center gap-2.5 my-0.5">
                      <span className="h-[1px] flex-1 bg-white/10" />
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-200/55">
                        {lang === 'tr' ? 'VEYA ODA KODUYLA KATIL' : 'OR JOIN WITH CODE'}
                      </span>
                      <span className="h-[1px] flex-1 bg-white/10" />
                    </div>

                    {/* Oda Kodu + Katıl Satırı */}
                    <div className="flex gap-2 w-full">
                      <input
                        type="text"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        placeholder="XXXX"
                        maxLength={4}
                        className="w-32 bg-black/40 border border-white/20 rounded-xl px-3 py-2.5
                                   text-[#f7e2ab] placeholder-white/25 text-center tracking-[0.35em]
                                   text-lg font-black focus:outline-none focus:border-[#f7e2ab]
                                   focus:ring-2 focus:ring-[#f7e2ab]/20 transition-all uppercase font-['JetBrains_Mono']"
                      />
                      <button
                        type="button"
                        disabled={joinCode.length < 4 || loading}
                        onClick={handleJoinRoom}
                        className={`flex-1 py-2.5 px-4 rounded-xl btn-emerald-3d font-extrabold text-xs uppercase tracking-wider disabled:opacity-40 disabled:pointer-events-none cursor-pointer ${
                          canProceed ? '' : 'opacity-85'
                        }`}
                      >
                        {loading ? t.hs_joining : t.hs_sit_table}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Alt Yardımcı Bar: 1 Dk Öğren & Kurallar (Tekil, tekrarsız) */}
            <div className="flex flex-col gap-2.5 w-full pt-3 border-t border-white/10">
              <div className="grid grid-cols-2 gap-2.5 w-full">
                <button
                  type="button"
                  onClick={() => setShowTutorial(true)}
                  className="py-2.5 px-3 rounded-xl bg-[#fae19c]/12 hover:bg-[#fae19c]/20 border border-[#f3d47c]/40 text-[#fae19c] font-bold text-xs tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-1.5"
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
                  <span>{lang === 'tr' ? '1 Dk Pratik' : '1m Tutorial'}</span>
                  {!tutorialCompleted && (
                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-400 text-black text-[8px] font-black uppercase">
                      {lang === 'tr' ? 'YENİ' : 'NEW'}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowRules(true)}
                  className="py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white/90 font-bold text-xs tracking-wide transition-colors cursor-pointer flex items-center justify-center gap-1.5"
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
                  <span>{lang === 'tr' ? 'Kurallar' : 'Rules'}</span>
                </button>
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
                    <div className="text-red-200 text-xs bg-red-500/20 border border-red-400/40 rounded-xl py-2 px-3 font-bold text-center">
                      {error.includes('fetch') || error.includes('Failed')
                        ? langStore.lang === 'tr'
                          ? 'Oda bağlantısı kurulamadı. Ağınızı kontrol edin veya Botlarla oynayın.'
                          : 'Could not connect to room. Check network or play vs Bots.'
                        : error}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </main>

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

      {/* SEO İç Linkler + Sürüm (Çerçeve içinde sade tek satır) */}
      <footer className="relative z-10 w-full max-w-[78rem] pt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-emerald-100/50">
        <Link to="/rules" className="hover:text-[#fae19c] transition-colors">
          Rules (EN)
        </Link>
        <span>·</span>
        <Link to="/nasil-oynanir" className="hover:text-[#fae19c] transition-colors">
          Kurallar (TR)
        </Link>
        <span>·</span>
        <Link to="/play-cabo-online" className="hover:text-[#fae19c] transition-colors">
          Cabo Online
        </Link>
        <span>·</span>
        <Link to="/play-dutch-online" className="hover:text-[#fae19c] transition-colors">
          Dutch / Tamalou
        </Link>
        <span>·</span>
        <Link to="/play-golf-card-game" className="hover:text-[#fae19c] transition-colors">
          4-Card Golf
        </Link>
        <span>·</span>
        <Link
          to={lang === 'tr' ? '/puan-hesaplama' : '/score-calculator'}
          className="hover:text-[#fae19c] transition-colors"
        >
          {lang === 'tr' ? 'Puan Hesaplama' : 'Score Tracker'}
        </Link>
        <span>·</span>
        <Link to="/privacy" className="hover:text-[#fae19c] transition-colors">
          {lang === 'tr' ? 'Gizlilik' : 'Privacy'}
        </Link>
        <span>·</span>
        <span className="font-mono text-white/35">v38</span>
      </footer>
    </div>
  );
}
