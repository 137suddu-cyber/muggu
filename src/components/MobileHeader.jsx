import React, { useState, useRef, useEffect } from 'react';
import { Plus, Languages, Check } from 'lucide-react';
import { SUPPORTED_LANGUAGES, useLanguage } from '../utils/i18n.jsx';

export default function MobileHeader({ onOpenSubmit, translucent = false }) {
  const { lang, isManual, deviceLang, setLanguage, resetToDeviceLanguage, t } = useLanguage();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef(null);

  const activeLangMeta =
    SUPPORTED_LANGUAGES.find(item => item.code === lang) || SUPPORTED_LANGUAGES[SUPPORTED_LANGUAGES.length - 1];

  useEffect(() => {
    if (!langMenuOpen) return;
    const handlePointerDown = (e) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setLangMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [langMenuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 backdrop-blur-xl backdrop-saturate-150 px-3.5 flex items-center justify-between transition-colors ${
        translucent
          ? 'h-11 bg-black/10 border-b border-white/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.18)]'
          : 'h-13 bg-black/18 border-b border-white/[0.09] shadow-[0_4px_24px_rgba(0,0,0,0.28)]'
      }`}
    >
      {/* Subtle glass rim highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />

      {/* Brand: Golden Muggu logo + wordmark */}
      <div className={`flex items-center gap-2 transition-opacity ${translucent ? 'opacity-85 hover:opacity-100' : ''}`}>
        <div
          className={`rounded-full overflow-hidden shrink-0 flex items-center justify-center ${
            translucent
              ? 'w-7 h-7 border border-[#f5c518]/30 bg-black/20'
              : 'w-8 h-8 border border-[#f5c518]/40 bg-black/25'
          }`}
        >
          <img
            src="/assets/aistudio/muggu-logo.png"
            alt="muggu logo"
            className="w-full h-full object-contain block"
          />
        </div>
        <span
          className={`font-bold font-serif tracking-tight whitespace-nowrap ${
            translucent ? 'text-lg text-[#facc15]/85' : 'text-xl text-[#facc15]'
          }`}
        >
          muggu
        </span>
      </div>

      {/* Top-Right Actions: Language Switcher (to the left of Enter) + Enter CTA */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Language Toggle Button */}
        <div ref={langMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setLangMenuOpen(prev => !prev)}
            aria-expanded={langMenuOpen}
            aria-haspopup="listbox"
            aria-label={t('languageLabel')}
            title={`${t('languageLabel')}: ${activeLangMeta.native}`}
            className={`flex items-center gap-1 rounded-full border backdrop-blur-md transition active:scale-95 whitespace-nowrap shrink-0 ${
              translucent ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-[11px]'
            } ${
              langMenuOpen
                ? 'bg-[#f5c518]/18 border-[#f5c518]/45 text-[#facc15]'
                : 'bg-white/[0.05] hover:bg-white/[0.11] border-white/15 text-zinc-200/90'
            }`}
          >
            <Languages className="w-3.5 h-3.5 text-[#facc15]/85 shrink-0" />
            <span className="font-bold leading-none">{activeLangMeta.short}</span>
          </button>

          {langMenuOpen && (
            <div
              role="listbox"
              aria-label={t('languageLabel')}
              className="absolute right-0 top-full mt-1.5 z-50 w-44 bg-black/65 backdrop-blur-2xl border border-white/15 rounded-2xl p-1.5 shadow-2xl shadow-black/60 space-y-0.5"
            >
              {SUPPORTED_LANGUAGES.map(item => {
                const isSelected = lang === item.code;
                const isDeviceMatch = deviceLang === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setLanguage(item.code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-left transition ${
                      isSelected
                        ? 'bg-[#f5c518]/18 text-[#facc15]'
                        : 'text-zinc-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="min-w-0 flex items-baseline gap-1.5">
                      <span className="text-xs font-bold truncate">{item.native}</span>
                      {item.code !== 'en' && (
                        <span className="text-[10px] text-zinc-400 truncate">{item.english}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {!isManual && isDeviceMatch && (
                        <span className="text-[9px] text-zinc-400 font-medium">Auto</span>
                      )}
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#facc15]" />}
                    </div>
                  </button>
                );
              })}

              {isManual && (
                <button
                  type="button"
                  onClick={() => {
                    resetToDeviceLanguage();
                    setLangMenuOpen(false);
                  }}
                  className="w-full mt-1 pt-1.5 border-t border-white/10 px-2.5 py-1 text-[10px] font-semibold text-zinc-400 hover:text-[#facc15] text-left transition"
                >
                  ↺ {t('deviceDefault')}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Enter CTA */}
        <button
          type="button"
          onClick={onOpenSubmit}
          className={`flex items-center gap-1 text-xs font-bold rounded-full transition active:scale-95 whitespace-nowrap shrink-0 ${
            translucent
              ? 'bg-white/[0.06] hover:bg-[#f5c518]/20 border border-[#f5c518]/35 text-[#facc15]/90 backdrop-blur-md px-2.5 py-1'
              : 'bg-[#f5c518]/90 hover:bg-[#fde047] text-black px-3 py-1.5 shadow-sm shadow-[#f5c518]/20'
          }`}
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
          <span>{t('enterBtn')}</span>
        </button>
      </div>
    </header>
  );
}
