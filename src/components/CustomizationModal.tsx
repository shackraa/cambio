import { motion, AnimatePresence } from 'framer-motion';
import {
  useCustomizationStore,
  type CardBackSkin,
  type CardFrontStyle,
  type TableTheme,
} from '../store/useCustomizationStore';
import { useLangStore } from '../store/useLangStore';
import { CUSTOMIZE_UI } from '../i18n/uiCopy';
import { GameCard } from './GameCard';
import type { Card } from '../types/game';

const PREVIEW_BACK_CARD: Card = {
  id: 'preview-back',
  suit: 'spades',
  rank: 'A',
  value: 1,
  isRevealed: false,
  isPenalty: false,
};

const PREVIEW_FRONT_CARD: Card = {
  id: 'preview-front',
  suit: 'hearts',
  rank: 'A',
  value: 1,
  isRevealed: true,
  isPenalty: false,
};

const BACK_IDS: CardBackSkin[] = [
  'classic_red',
  'classic_blue',
  'royal_compass',
  'emerald_botanical',
];

const FRONT_IDS: CardFrontStyle[] = ['classic', 'vintage'];

const TABLE_ITEMS: { id: TableTheme; previewColor: string }[] = [
  { id: 'emerald', previewColor: '#246b53' },
  { id: 'ocean', previewColor: '#1e4e6e' },
  { id: 'burgundy', previewColor: '#5c202e' },
];

export function CustomizationModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const lang = useLangStore((s) => s.lang);
  const ui = CUSTOMIZE_UI[lang] ?? CUSTOMIZE_UI.en;
  const {
    cardBack,
    cardFront,
    tableTheme,
    setCardBack,
    setCardFront,
    setTableTheme,
  } = useCustomizationStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[220] flex items-center justify-center p-4 bg-black/80"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-xl rounded-3xl luxury-panel overflow-hidden flex flex-col max-h-[88dvh]"
            initial={{ scale: 0.95, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Başlık */}
            <div className="luxury-panel-header flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-300/35 flex items-center justify-center text-[#f7e2ab]">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <rect x="4" y="3" width="12" height="17" rx="2" />
                    <path d="M16 6h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-white tracking-wide">
                    {ui.title}
                  </h2>
                  <p className="text-[11px] text-emerald-100/65 font-medium">
                    {ui.sub}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center font-bold text-xs cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            {/* İçerik */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
              {/* 1. KART ARKASI SEÇİMİ */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#f7e2ab]">
                    {ui.secBack}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {BACK_IDS.map((id) => {
                    const active = cardBack === id;
                    const meta = ui.backs[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setCardBack(id)}
                        className={`flex flex-col items-center gap-2.5 p-3 rounded-2xl border transition-all cursor-pointer ${
                          active
                            ? 'bg-amber-400/15 border-[#f7e2ab] shadow-[0_0_20px_rgba(232,196,104,0.25)]'
                            : 'bg-black/25 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="pointer-events-none">
                          <GameCard
                            card={{
                              ...PREVIEW_BACK_CARD,
                              id: `preview-${id}`,
                            }}
                            size="md"
                            overrideBackSkin={id}
                            disableLayout
                          />
                        </div>
                        <div className="text-center">
                          <div className="text-[11px] font-bold text-white leading-tight">
                            {meta.label}
                          </div>
                          <span className="text-[9px] font-semibold text-[#f7e2ab]/75">
                            {meta.tag}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. KART ÖN YÜZÜ STİLİ */}
              <div>
                <span className="block text-xs font-extrabold uppercase tracking-[0.14em] text-[#f7e2ab] mb-3">
                  {ui.secFront}
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {FRONT_IDS.map((id) => {
                    const active = cardFront === id;
                    const meta = ui.fronts[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setCardFront(id)}
                        className={`flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          active
                            ? 'bg-amber-400/15 border-[#f7e2ab] shadow-[0_0_18px_rgba(232,196,104,0.2)]'
                            : 'bg-black/25 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="pointer-events-none shrink-0">
                          <GameCard
                            card={{
                              ...PREVIEW_FRONT_CARD,
                              id: `preview-front-${id}`,
                            }}
                            size="sm"
                            overrideFrontStyle={id}
                            disableLayout
                          />
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-xs font-extrabold text-white">
                            {meta.label}
                          </span>
                          <span className="text-[10px] text-emerald-100/65 mt-0.5">
                            {meta.desc}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. MASA ÖRTÜSÜ RENGİ */}
              <div>
                <span className="block text-xs font-extrabold uppercase tracking-[0.14em] text-[#f7e2ab] mb-3">
                  {ui.secTable}
                </span>
                <div className="grid grid-cols-3 gap-3">
                  {TABLE_ITEMS.map((opt) => {
                    const active = tableTheme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTableTheme(opt.id)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all cursor-pointer ${
                          active
                            ? 'bg-amber-400/15 border-[#f7e2ab]'
                            : 'bg-black/25 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div
                          className="w-full h-8 rounded-xl border border-white/25 shadow-inner"
                          style={{ backgroundColor: opt.previewColor }}
                        />
                        <span className="text-[11px] font-bold text-white text-center">
                          {ui.tables[opt.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Alt Buton */}
            <div className="px-6 py-4 bg-black/30 border-t border-white/10 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="btn-gold-3d px-6 py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider cursor-pointer"
              >
                {ui.apply}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
