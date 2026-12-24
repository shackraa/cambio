import { motion, AnimatePresence } from 'framer-motion';
import { useLangStore } from '../store/useLangStore';
import { track } from '../utils/analytics';

interface GameSettingsModalProps {
  open: boolean;
  onClose: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  showCoach: boolean;
  onToggleCoach: () => void;
  onOpenDecks: () => void;
  onOpenTutorial: () => void;
  onToggleFullscreen?: () => void;
}

export function GameSettingsModal({
  open,
  onClose,
  isMuted,
  onToggleMute,
  showCoach,
  onToggleCoach,
  onOpenDecks,
  onOpenTutorial,
}: GameSettingsModalProps) {
  const langStore = useLangStore();
  const tr = langStore.lang === 'tr';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[230] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[30rem] luxury-panel rounded-[28px] border border-[var(--gold)]/45 shadow-[0_24px_80px_rgba(0,0,0,0.68)] overflow-hidden flex flex-col"
          >
            {/* Başlık */}
            <div className="luxury-panel-header flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#fae19c]/15 border border-[#fae19c]/40 flex items-center justify-center text-[#fae19c]">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-sm font-black uppercase tracking-[0.16em] text-amber-50 font-['Cinzel']">
                    {tr ? 'OYUN AYARLARI' : 'GAME SETTINGS'}
                  </h2>
                  <p className="text-[11px] text-emerald-200/65 font-medium">
                    {tr ? 'Dil, ses, koç ve masa görünümü' : 'Language, audio, coach & table style'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Ayar Satırları */}
            <div className="p-5 sm:p-6 flex flex-col gap-3.5">
              {/* 1. Dil Seçimi */}
              <div className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-black/30 border border-white/10">
                <div className="flex flex-col">
                  <span className="text-[13px] font-extrabold text-white">
                    {tr ? 'Dil / Language' : 'Language'}
                  </span>
                  <span className="text-[11px] text-emerald-100/60">
                    {tr ? 'Arayüz ve kurallar dili' : 'Interface & guide language'}
                  </span>
                </div>
                <div className="bg-black/45 p-1 rounded-xl border border-white/15 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => langStore.setLang('en')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-black tracking-wider transition-all cursor-pointer ${
                      !tr
                        ? 'bg-gradient-to-b from-[#fae19c] to-[#c79531] text-black shadow-sm'
                        : 'text-emerald-100/70 hover:text-white'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => langStore.setLang('tr')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-black tracking-wider transition-all cursor-pointer ${
                      tr
                        ? 'bg-gradient-to-b from-[#fae19c] to-[#c79531] text-black shadow-sm'
                        : 'text-emerald-100/70 hover:text-white'
                    }`}
                  >
                    TR
                  </button>
                </div>
              </div>

              {/* 2. Ses Efektleri (Kayan Switch) */}
              <div className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-black/30 border border-white/10">
                <div className="flex flex-col">
                  <span className="text-[13px] font-extrabold text-white">
                    {tr ? 'Ses Efektleri' : 'Sound Effects'}
                  </span>
                  <span className="text-[11px] text-emerald-100/60">
                    {tr ? 'Kart dağıtma, çevirme ve masa sesleri' : 'Card deal, flip & table audio'}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!isMuted}
                  onClick={onToggleMute}
                  className={`relative w-14 h-8 rounded-full border transition-colors cursor-pointer shrink-0 ${
                    !isMuted
                      ? 'bg-emerald-500/35 border-emerald-400/70'
                      : 'bg-black/50 border-white/20'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-6 h-6 rounded-full shadow-md transition-transform duration-200 ${
                      !isMuted
                        ? 'translate-x-6 bg-emerald-300'
                        : 'translate-x-0 bg-white/55'
                    }`}
                  />
                </button>
              </div>

              {/* 3. Oyun İçi Taktik Koçu (Kayan Switch) */}
              <div className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-black/30 border border-white/10">
                <div className="flex flex-col">
                  <span className="text-[13px] font-extrabold text-white">
                    {tr ? 'Oyun İçi Taktik Koçu' : 'In-Game Tactical Coach'}
                  </span>
                  <span className="text-[11px] text-emerald-100/60">
                    {tr ? 'Hamle sırasında anlık strateji ipuçları' : 'Live strategy hints during turns'}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showCoach}
                  onClick={onToggleCoach}
                  className={`relative w-14 h-8 rounded-full border transition-colors cursor-pointer shrink-0 ${
                    showCoach
                      ? 'bg-[#fae19c]/30 border-[#f3d47c]/75'
                      : 'bg-black/50 border-white/20'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-6 h-6 rounded-full shadow-md transition-transform duration-200 ${
                      showCoach
                        ? 'translate-x-6 bg-[#fae19c]'
                        : 'translate-x-0 bg-white/55'
                    }`}
                  />
                </button>
              </div>

              {/* 4. İki Ferah Araç Kartı (Desteler & 1 Dk Pratik — Fullscreen zaten üst barda mevcut) */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDecks();
                  }}
                  className="btn-emerald-3d p-3.5 rounded-2xl flex items-center gap-3 text-left cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-black/30 border border-[#f3d47c]/35 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-[var(--gold-light)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <rect x="4" y="3" width="12" height="16" rx="2" />
                      <path d="M8 21h10a2 2 0 0 0 2-2V7" />
                    </svg>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-black uppercase tracking-wider text-white">
                      {tr ? 'Desteler' : 'Decks'}
                    </span>
                    <span className="text-[10px] text-emerald-100/70 truncate">
                      {tr ? 'Kart sırtı & masa' : 'Card backs & felt'}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenTutorial();
                  }}
                  className="btn-emerald-3d p-3.5 rounded-2xl flex items-center gap-3 text-left cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-black/30 border border-[#f3d47c]/35 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-[var(--gold-light)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <circle cx="12" cy="12" r="10" />
                      <polygon points="10 8 16 12 10 16 10 8" />
                    </svg>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-black uppercase tracking-wider text-white">
                      {tr ? '1 Dk Pratik' : '1m Guide'}
                    </span>
                    <span className="text-[10px] text-emerald-100/70 truncate">
                      {tr ? 'İnteraktif öğretici' : 'Interactive demo'}
                    </span>
                  </div>
                </button>
              </div>

              {/* 5. Geliştiriciye Destek Kartı */}
              <a
                href="https://buymeacoffee.com/atakantrpct"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('support_clicked', { location: 'settings_modal' })}
                className="mt-1 p-3 rounded-2xl bg-gradient-to-r from-[#fae19c]/15 via-[#d4a843]/10 to-black/35 hover:from-[#fae19c]/25 border border-[#f3d47c]/40 flex items-center justify-between gap-3 transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-b from-[#fae19c] to-[#c79531] text-[#1c1302] flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                      <line x1="6" y1="2" x2="6" y2="4" />
                      <line x1="10" y1="2" x2="10" y2="4" />
                      <line x1="14" y1="2" x2="14" y2="4" />
                    </svg>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-[#fae19c]">
                      {tr ? 'Geliştiriciye Kahve Ismarla' : 'Buy Me a Coffee'}
                    </span>
                    <span className="text-[10px] text-emerald-100/70">
                      {tr ? 'PlayCambio’nun ücretsiz kalmasına destek ol' : 'Help keep PlayCambio free & growing'}
                    </span>
                  </div>
                </div>
                <span className="text-[#fae19c] text-xs font-black">→</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
