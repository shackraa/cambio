import { useLangStore } from '../store/useLangStore';
import { translations } from '../i18n/translations';
import { track } from '../utils/analytics';

interface BuyMeACoffeeButtonProps {
  variant?: 'pill' | 'card';
  location: string;
}

function SteamingCoffeeIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      className={className}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Animated rising steam wisps */}
      <path
        className="coffee-steam coffee-steam-1"
        d="M9.5 9.5C9.5 7.8 10.8 7.4 10.8 5.6C10.8 4.4 10 3.7 9.6 3.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        className="coffee-steam coffee-steam-2"
        d="M13.5 9C13.5 7.2 14.9 6.8 14.9 4.9C14.9 3.6 14 2.9 13.6 2.3"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        className="coffee-steam coffee-steam-3"
        d="M17.5 9.6C17.5 8 18.6 7.5 18.6 5.9C18.6 4.8 17.9 4.1 17.5 3.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Cup body */}
      <path
        d="M5.5 12.2H19.5V17.4C19.5 21.1 16.6 24 12.9 24H12.1C8.4 24 5.5 21.1 5.5 17.4V12.2Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Cup handle */}
      <path
        d="M19.5 13.6H21.2C22.9 13.6 24.2 14.9 24.2 16.5C24.2 18.1 22.9 19.4 21.2 19.4H19.2"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Tiny heart on the cup */}
      <path
        d="M12.5 20.1C12.5 20.1 10 18.5 10 16.9C10 16.1 10.6 15.6 11.3 15.6C11.8 15.6 12.2 15.9 12.5 16.3C12.8 15.9 13.2 15.6 13.7 15.6C14.4 15.6 15 16.1 15 16.9C15 18.5 12.5 20.1 12.5 20.1Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function BuyMeACoffeeButton({
  variant = 'pill',
  location,
}: BuyMeACoffeeButtonProps) {
  const lang = useLangStore((s) => s.lang);
  const t = translations[lang];

  if (variant === 'card') {
    return (
      <a
        href="https://buymeacoffee.com/atakantrpct"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track('support_clicked', { location })}
        className="coffee-btn-rose group relative overflow-hidden mt-1 p-3.5 rounded-2xl flex items-center justify-between gap-3 transition-all hover:-translate-y-0.5"
      >
        <span className="coffee-shimmer-sweep" aria-hidden="true" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 border border-rose-100/45 text-white flex items-center justify-center shrink-0 shadow-inner">
            <SteamingCoffeeIcon className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-black text-white tracking-wide">
              {t.hs_coffee}
            </span>
            <span className="text-[11px] text-rose-100/85 font-medium">
              {t.hs_coffee_sub}
            </span>
          </div>
        </div>
        <span className="relative z-10 text-white text-sm font-black transition-transform group-hover:translate-x-0.5">
          →
        </span>
      </a>
    );
  }

  return (
    <a
      href="https://buymeacoffee.com/atakantrpct"
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track('support_clicked', { location })}
      className="coffee-btn-rose group relative overflow-hidden h-10 sm:h-11 lg:h-10 px-4 sm:px-4.5 rounded-xl text-white text-xs font-black flex items-center gap-2 transition-all hover:-translate-y-0.5"
      title={t.hs_coffee_sub}
    >
      <span className="coffee-shimmer-sweep" aria-hidden="true" />
      <SteamingCoffeeIcon className="relative z-10 w-5 h-5 shrink-0 text-rose-50 transition-transform group-hover:scale-105" />
      <span className="relative z-10 text-xs lg:text-[11px] uppercase tracking-wider whitespace-nowrap drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]">
        {t.hs_coffee}
      </span>
    </a>
  );
}
