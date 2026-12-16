import React, { useEffect } from 'react';
import { Language } from '../types/game';
import { t } from '../localization/strings';
import { FolderOpen, Globe, Info, Play, RotateCcw, Settings } from 'lucide-react';

interface TitleScreenProps {
  lang: Language;
  hasSave: boolean;
  onNewGame: () => void;
  onContinue: () => void;
  onOpenLoad: () => void;
  onOpenSettings: () => void;
  onToggleLanguage: () => void;
  onOpenCredits: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  lang,
  hasSave,
  onNewGame,
  onContinue,
  onOpenLoad,
  onOpenSettings,
  onToggleLanguage,
  onOpenCredits,
}) => {
  const isAr = lang === Language.AR;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (hasSave) onContinue();
        else onNewGame();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hasSave, onContinue, onNewGame]);

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-12 pointer-events-none ${
        isAr ? 'font-body-ar' : 'font-body-en'
      }`}
      style={{
        background:
          'linear-gradient(90deg, rgba(11,13,16,0.92) 0%, rgba(11,13,16,0.68) 48%, rgba(11,13,16,0.28) 100%)',
      }}
    >
      {/* Top minimal language bar */}
      <div className="flex items-center justify-between pointer-events-auto">
        <div className="text-xs text-[#9e9788] tracking-wide">
          <span>{t(lang, 'gameSubtitle')}</span>
        </div>
        <button
          onClick={onToggleLanguage}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[#ede6d6]/15 bg-[#171a1e]/90 text-xs text-[#ede6d6] hover:border-[#d4943a]/70 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Globe className="w-3.5 h-3.5 text-[#d4943a]" />
          <span>{isAr ? 'English' : 'العربية'}</span>
        </button>
      </div>

      {/* Main Title Lockup & Menu */}
      <div className="max-w-lg space-y-8 pointer-events-auto my-auto">
        <div className="space-y-3">
          {/* Bespoke inline SVG cassette tape reel emblem */}
          <svg
            viewBox="0 0 180 38"
            className="w-40 h-9 text-[#d4943a]"
            fill="none"
            aria-hidden="true"
          >
            <rect x="1" y="4" width="54" height="30" rx="3" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="17" cy="19" r="6" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="39" cy="19" r="6" stroke="currentColor" strokeWidth="1.4" />
            <line x1="23" y1="19" x2="33" y2="19" stroke="currentColor" strokeWidth="1.4" />
            <line x1="66" y1="19" x2="176" y2="19" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
            <text
              x="68"
              y="14"
              fill="#ede6d6"
              fillOpacity="0.7"
              fontSize="8"
              fontFamily="JetBrains Mono, monospace"
            >
              FILE R-17 · 02:17
            </text>
          </svg>

          <h1
            className={`text-4xl md:text-6xl font-bold tracking-tight text-[#ede6d6] ${
              isAr ? 'font-display-ar leading-tight' : 'font-display-en leading-none'
            }`}
          >
            {t(lang, 'gameTitle')}
          </h1>
          <p className="text-sm md:text-base text-[#9e9788] max-w-md leading-relaxed">
            {isAr
              ? 'أُرسلتَ إلى بلدة ميراد لتدقيق أرشيف البلدية قبل إغلاقه. بين السجلات المزوّرة وأشرطة الكاسيت المقطوعة، تكشف حقيقة اختفاء الموظف آدم ريان.'
              : 'Sent to audit the Mirad Municipal Archive before its permanent closure, uncover altered ledgers, spliced tapes, and the truth behind Adam Ryan’s disappearance.'}
          </p>
        </div>

        {/* Navigation Buttons */}
        <div className="flex flex-col gap-2.5 max-w-xs">
          {hasSave && (
            <button
              onClick={onContinue}
              className="flex items-center justify-between px-5 py-3.5 rounded-md bg-[#d4943a] text-[#0e1012] font-semibold text-sm hover:bg-[#e1a54f] transition-colors cursor-pointer"
            >
              <span>{t(lang, 'continueGame')}</span>
              <Play className="w-4 h-4 fill-current" />
            </button>
          )}

          <button
            onClick={onNewGame}
            className={`flex items-center justify-between px-5 py-3.5 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
              hasSave
                ? 'bg-[#171a1e]/95 border border-[#ede6d6]/15 text-[#ede6d6] hover:border-[#d4943a]/70'
                : 'bg-[#d4943a] text-[#0e1012] hover:bg-[#e1a54f]'
            }`}
          >
            <span>{t(lang, 'newGame')}</span>
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenLoad}
            className="flex items-center justify-between px-5 py-3 rounded-md bg-[#171a1e]/90 border border-[#ede6d6]/12 text-sm text-[#ede6d6] hover:border-[#d4943a]/60 transition-colors cursor-pointer"
          >
            <span>{t(lang, 'loadGame')}</span>
            <FolderOpen className="w-4 h-4 text-[#9e9788]" />
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={onOpenSettings}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#171a1e]/90 border border-[#ede6d6]/12 text-xs text-[#ede6d6] hover:border-[#d4943a]/60 transition-colors cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-[#9e9788]" />
              <span>{t(lang, 'settings')}</span>
            </button>
            <button
              onClick={onOpenCredits}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#171a1e]/90 border border-[#ede6d6]/12 text-xs text-[#ede6d6] hover:border-[#d4943a]/60 transition-colors cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 text-[#9e9788]" />
              <span>{t(lang, 'credits')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom single-line control hint */}
      <div className="text-xs text-[#9e9788] flex flex-wrap items-center justify-between gap-2">
        <span>{t(lang, 'controlsHintDesktop')}</span>
      </div>
    </div>
  );
};
