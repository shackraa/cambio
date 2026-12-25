import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { useLangStore } from '../store/useLangStore';
import { getPower } from '../engine/gameEngine';
import { COACH_UI } from '../i18n/uiCopy';

interface SmartCoachBannerProps {
  visible: boolean;
  mySeat: number;
  onDismiss: () => void;
}

export function SmartCoachBanner({ visible, mySeat, onDismiss }: SmartCoachBannerProps) {
  const lang = useLangStore((s) => s.lang);
  const c = COACH_UI[lang] ?? COACH_UI.en;

  const phase = useGameStore((s) => s.phase);
  const peekState = useGameStore((s) => s.peekState);
  const currentTurn = useGameStore((s) => s.currentTurn);
  const drawnCard = useGameStore((s) => s.drawnCard);
  const drawnFrom = useGameStore((s) => s.drawnFrom);
  const discardPile = useGameStore((s) => s.discardPile);
  const activePower = useGameStore((s) => s.activePower);

  if (!visible || phase === 'results' || phase === 'waiting') return null;

  const myTurn = currentTurn === mySeat;
  const topDiscard = discardPile[discardPile.length - 1];

  const getCoachHint = (): { title: string; body: string } | null => {
    if (phase === 'peek') {
      if (peekState === 'select') return c.peekSelect;
      if (peekState === 'reveal') return c.peekReveal;
      return null;
    }

    if (phase === 'stick_window' && topDiscard) {
      return c.stick(topDiscard.rank);
    }

    if (phase === 'give_card' && myTurn) {
      return c.giveCard;
    }

    if (phase === 'power' && myTurn && activePower) {
      const body = c.powerTips[activePower];
      return body ? { title: c.powerTitle, body } : null;
    }

    if (!myTurn) {
      return c.watch;
    }

    if (phase === 'draw') {
      if (topDiscard && topDiscard.value <= 2) {
        return c.opportunity(topDiscard.rank, topDiscard.value);
      }
      return c.yourTurn;
    }

    if (phase === 'action' && drawnCard) {
      if (drawnFrom === 'discard') return c.placeDiscard;
      const pw = getPower(drawnCard.rank, drawnCard.suit);
      if (pw) return c.powerCard(drawnCard.rank);
      if (drawnCard.value <= 2) return c.lowCard(drawnCard.rank, drawnCard.value);
      return c.highCard(drawnCard.rank, drawnCard.value);
    }

    return null;
  };

  const hint = getCoachHint();
  if (!hint) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={hint.title + hint.body}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2 }}
        className="flex items-center md:items-start gap-2 max-w-[92vw] md:max-w-[260px] xl:max-w-[300px] px-2.5 py-1.5 md:px-3 md:py-2 rounded-xl md:rounded-2xl bg-black/75 md:bg-black/55 border border-[var(--gold)]/35 shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
      >
        <svg
          className="w-3.5 h-3.5 text-[var(--gold-light)] md:mt-0.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
        </svg>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-[9.5px] md:text-[10px] font-black uppercase tracking-[0.12em] md:tracking-[0.14em] text-[var(--gold-light)] leading-tight truncate">
            {hint.title}
          </span>
          <span className="text-[10.5px] md:text-[11px] text-emerald-50/90 font-medium leading-snug mt-0.5 line-clamp-1 md:line-clamp-none">
            {hint.body}
          </span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-white/45 hover:text-white text-[10px] font-bold leading-none p-0.5 cursor-pointer shrink-0"
          title={c.hideTitle}
        >
          ✕
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
