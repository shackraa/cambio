import { memo } from 'react';
import { motion } from 'framer-motion';
import { useLangStore } from '../store/useLangStore';
import { DEMO_COPY, type DemoStage } from '../engine/scriptedDemo';

export const GUIDED_ONBOARDING_KEY = 'cambio_guided_onboarding_done';

interface GuidedOnboardingOverlayProps {
  active: boolean;
  stage: DemoStage | null;
  stepNum: number;
  isMobilePortrait?: boolean;
  isShortPortrait?: boolean;
  onSkip: () => void;
}

/**
 * Clash-of-Clans tarzı 9 adımlı senaryolu canlı demo rehberi.
 * Masa kapsayıcısında üst/alt boş yeşil çuha şeritlerine oturur (0 çakışma).
 */
export const GuidedOnboardingOverlay = memo(function GuidedOnboardingOverlay({
  active,
  stage,
  stepNum,
  isMobilePortrait = false,
  isShortPortrait = false,
  onSkip,
}: GuidedOnboardingOverlayProps) {
  const lang = useLangStore((s) => s.lang);
  const copy = DEMO_COPY[lang] ?? DEMO_COPY.en;

  if (!active || !stage) return null;

  const info = copy.stages[stage];
  if (!info) return null;

  // Hangi adımlar aşağıda (kendi elinin üstünde), hangileri yukarıda (destenin üstünde) durmalı?
  const belowStages: DemoStage[] = [
    'peek_select',
    'peek_reveal',
    'own_stick_5',
    'peek_red_king',
    'give_9_to_opp',
    'call_cambio',
  ];
  const anchor: 'above' | 'below' = belowStages.includes(stage) ? 'below' : 'above';

  const noArrowStages: DemoStage[] = [
    'peek_reveal',
    'bot_demo_7',
    'bot_drop_6',
    'bot_drop_ace',
    'final_round',
  ];
  const showArrow = !noArrowStages.includes(stage);

  const anchorClass = isMobilePortrait
    ? anchor === 'above'
      ? isShortPortrait
        ? 'top-[5.6rem]'
        : 'top-[6.8rem]'
      : isShortPortrait
        ? 'bottom-[9.2rem]'
        : 'bottom-[10.4rem]'
    : anchor === 'above'
      ? 'top-[10.6rem]'
      : 'bottom-[11.2rem]';

  return (
    <div
      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${anchorClass} w-[min(92vw,372px)] z-[130] flex justify-center`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16 }}
        className={`pointer-events-auto relative w-full rounded-2xl bg-[#09231a]/96 border-2 border-[#fae19c]/85 shadow-[0_12px_34px_rgba(0,0,0,0.7),0_0_22px_rgba(250,225,156,0.25)] px-3.5 pt-2.5 ${
          showArrow ? 'pb-4' : 'pb-2.5'
        } flex flex-col gap-1.5`}
      >
        {/* Üst Satır: Adım Rozeti + 9'lu İlerleme Çubuğu + Demoyu Geç */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded-md bg-gradient-to-b from-[#fae19c] to-[#c79531] text-[#1c1302] text-[10px] font-black tracking-wider uppercase truncate">
              {info.stepLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              try {
                localStorage.setItem(GUIDED_ONBOARDING_KEY, 'true');
              } catch {
                /* ignore */
              }
              onSkip();
            }}
            className="text-[11px] font-bold text-emerald-100/70 hover:text-white px-1.5 py-0.5 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
          >
            {copy.skip}
          </button>
        </div>

        {/* 9 Adımlı İnce Altın İlerleme Şeridi */}
        <div className="w-full h-1 rounded-full bg-white/12 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#d4a843] to-[#fae19c] transition-all duration-300"
            style={{ width: `${Math.round((stepNum / 9) * 100)}%` }}
          />
        </div>

        {/* Yönlendirme Metni */}
        <p className="text-[11px] sm:text-[12.5px] font-bold text-white leading-snug">
          {info.body}
        </p>

        {/* Clash-of-Clans Tarzı Zıplayan Altın Ok */}
        {showArrow && (
          <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-gradient-to-b from-[#fae19c] to-[#c79531] text-[#1c1302] flex items-center justify-center shadow-lg border border-[#fff3c4] animate-bounce pointer-events-none">
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <polyline points="19 12 12 19 5 12" />
            </svg>
          </div>
        )}
      </motion.div>
    </div>
  );
});
