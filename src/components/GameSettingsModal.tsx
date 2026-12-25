import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLangStore } from '../store/useLangStore';
import { translations } from '../i18n/translations';
import { LanguageSelector } from './LanguageSelector';
import { BuyMeACoffeeButton } from './BuyMeACoffeeButton';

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

export const GameSettingsModal = memo(function GameSettingsModal({
  open,
  onClose,
  isMuted,
  onToggleMute,
  showCoach,
  onToggleCoach,
  onOpenDecks,
  onOpenTutorial,
}: GameSettingsModalProps) {
  const lang = useLangStore((s) => s.lang);
  const t = translations[lang];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-[230] flex items-center justify-center p-4 bg-black/75"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.97, opacity: 0, y: 6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            style={{ willChange: 'transform, opacity' }}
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
                    {t.set_title}
                  </h2>
                  <p className="text-[11px] text-emerald-200/65 font-medium">
                    {t.set_sub}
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
              {/* 1. Dil Seçimi (7 Dil) */}
              <div className="flex flex-col gap-2.5 px-4 py-3.5 rounded-2xl bg-black/30 border border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-extrabold text-white">
                    {t.set_lang_title}
                  </span>
                  <span className="text-[11px] text-emerald-100/60">
                    {t.set_lang_sub}
                  </span>
                </div>
                <LanguageSelector variant="grid" />
              </div>

              {/* 2. Ses Efektleri (Kayan Switch) */}
              <div className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-black/30 border border-white/10">
                <div className="flex flex-col">
                  <span className="text-[13px] font-extrabold text-white">
                    {t.set_sound_title}
                  </span>
                  <span className="text-[11px] text-emerald-100/60">
                    {t.set_sound_sub}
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
                    {t.set_coach_title}
                  </span>
                  <span className="text-[11px] text-emerald-100/60">
                    {t.set_coach_sub}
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

              {/* 4. İki Ferah Araç Kartı (Desteler & 1 Dk Pratik) */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDecks();
                  }}
                  className="btn-emerald-3d p-3 sm:p-3.5 rounded-2xl flex items-center gap-2.5 sm:gap-3 text-left cursor-pointer"
                >
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-black/30 border border-[#f3d47c]/35 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--gold-light)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <rect x="4" y="3" width="12" height="16" rx="2" />
                      <path d="M8 21h10a2 2 0 0 0 2-2V7" />
                    </svg>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-black uppercase tracking-wider text-white">
                      {t.set_decks_title}
                    </span>
                    <span className="text-[10px] text-emerald-100/75 leading-tight">
                      {t.set_decks_sub}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenTutorial();
                  }}
                  className="btn-emerald-3d p-3 sm:p-3.5 rounded-2xl flex items-center gap-2.5 sm:gap-3 text-left cursor-pointer"
                >
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-black/30 border border-[#f3d47c]/35 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--gold-light)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                      <circle cx="12" cy="12" r="10" />
                      <polygon points="10 8 16 12 10 16 10 8" />
                    </svg>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-black uppercase tracking-wider text-white">
                      {t.set_guide_title}
                    </span>
                    <span className="text-[10px] text-emerald-100/75 leading-tight">
                      {t.set_guide_sub}
                    </span>
                  </div>
                </button>
              </div>

              {/* 5. Geliştiriciye Destek Kartı (Animasyonlu Buharlı Kahve) */}
              <BuyMeACoffeeButton variant="card" location="settings_modal" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
