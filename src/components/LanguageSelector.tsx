import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  useLangStore,
  SUPPORTED_LANGUAGES,
  type Lang,
} from '../store/useLangStore';

interface LanguageSelectorProps {
  variant?: 'dropdown' | 'grid';
}

export function LanguageSelector({ variant = 'dropdown' }: LanguageSelectorProps) {
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const current =
    SUPPORTED_LANGUAGES.find((l) => l.code === lang) ?? SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  if (variant === 'grid') {
    return (
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 w-full">
        {SUPPORTED_LANGUAGES.map((item) => {
          const active = item.code === lang;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              title={item.nativeName}
              className={`py-2 px-1.5 rounded-xl text-[11px] font-black tracking-wider transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 border ${
                active
                  ? 'bg-gradient-to-b from-[#fae19c] to-[#c79531] text-[#1c1302] border-[#fff3c4] shadow-sm'
                  : 'bg-black/35 text-emerald-100/75 border-white/10 hover:text-white hover:border-white/25'
              }`}
            >
              <span>{item.short}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="h-10 sm:h-11 lg:h-10 px-3.5 rounded-xl bg-black/35 hover:bg-white/10 border border-white/15 hover:border-[#fae19c]/45 text-emerald-100/90 hover:text-white text-xs font-bold flex items-center gap-2 transition-all backdrop-blur-sm cursor-pointer"
        title="Language"
      >
        <svg
          className="w-3.5 h-3.5 text-[#f7e2ab] shrink-0"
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
        <span className="text-[11px] font-extrabold tracking-wider text-[#fae19c]">
          {current.short}
        </span>
        <span className="hidden sm:inline text-[11px] font-semibold text-emerald-100/80">
          {current.nativeName}
        </span>
        <svg
          className={`w-3 h-3 text-emerald-200/70 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            role="listbox"
            style={{ position: 'absolute' }}
            className="right-0 top-full mt-2 w-44 rounded-2xl bg-[#0c261d]/95 backdrop-blur-xl border border-[#e8c468]/40 shadow-[0_18px_48px_rgba(0,0,0,0.72)] p-1.5 z-[120] flex flex-col gap-0.5"
          >
            {SUPPORTED_LANGUAGES.map((item) => {
              const active = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setLang(item.code as Lang);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#fae19c]/20 text-[#fae19c] font-black border border-[#fae19c]/40'
                      : 'text-emerald-100/85 hover:bg-white/10 hover:text-white font-semibold border border-transparent'
                  }`}
                >
                  <span>{item.nativeName}</span>
                  <span className="text-[10px] font-mono tracking-wider opacity-75">
                    {item.short}
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
