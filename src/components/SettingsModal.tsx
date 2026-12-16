import React from 'react';
import { GameSettings, GraphicsQuality, Language } from '../types/game';
import { t } from '../localization/strings';
import { X } from 'lucide-react';

interface SettingsModalProps {
  lang: Language;
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  lang,
  settings,
  onChange,
  onClose,
}) => {
  const isAr = lang === Language.AR;

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b0d10]/88 ${
        isAr ? 'font-body-ar' : 'font-body-en'
      }`}
    >
      <div className="w-full max-w-lg bg-[#171a1e] border border-[#ede6d6]/15 rounded-lg overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ede6d6]/10">
          <h2 className="text-base font-semibold text-[#ede6d6]">
            {t(lang, 'settings')}
          </h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded border border-[#ede6d6]/12 flex items-center justify-center text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Language Selector */}
          <div className="space-y-2">
            <label className="block text-xs text-[#9e9788]">
              {t(lang, 'languageLabel')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onChange({ ...settings, language: Language.EN })}
                className={`py-2.5 rounded border text-xs font-semibold cursor-pointer ${
                  settings.language === Language.EN
                    ? 'bg-[#d4943a] text-[#0e1012] border-[#d4943a]'
                    : 'bg-[#111315] text-[#ede6d6] border-[#ede6d6]/12'
                }`}
              >
                English (LTR)
              </button>
              <button
                onClick={() => onChange({ ...settings, language: Language.AR })}
                className={`py-2.5 rounded border text-xs font-semibold cursor-pointer ${
                  settings.language === Language.AR
                    ? 'bg-[#d4943a] text-[#0e1012] border-[#d4943a]'
                    : 'bg-[#111315] text-[#ede6d6] border-[#ede6d6]/12'
                }`}
              >
                العربية (RTL)
              </button>
            </div>
          </div>

          {/* Look Sensitivity */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-[#9e9788]">{t(lang, 'lookSensitivity')}</span>
              <span className="font-mono-num text-[#ede6d6]">
                {settings.lookSensitivity.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.2}
              step={0.1}
              value={settings.lookSensitivity}
              onChange={(e) =>
                onChange({ ...settings, lookSensitivity: Number(e.target.value) })
              }
              className="w-full accent-[#d4943a] cursor-pointer"
            />
          </div>

          {/* Master Volume */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-[#9e9788]">{t(lang, 'masterVolume')}</span>
              <span className="font-mono-num text-[#ede6d6]">
                {Math.round(settings.masterVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.masterVolume}
              onChange={(e) =>
                onChange({ ...settings, masterVolume: Number(e.target.value) })
              }
              className="w-full accent-[#d4943a] cursor-pointer"
            />
          </div>

          {/* Graphics Quality */}
          <div className="space-y-2">
            <label className="block text-xs text-[#9e9788]">
              {t(lang, 'graphicsQuality')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: GraphicsQuality.LOW, label: t(lang, 'qualityLow') },
                { val: GraphicsQuality.MEDIUM, label: t(lang, 'qualityMedium') },
                { val: GraphicsQuality.HIGH, label: t(lang, 'qualityHigh') },
              ].map((opt) => (
                <button
                  key={opt.val}
                  onClick={() =>
                    onChange({ ...settings, graphicsQuality: opt.val })
                  }
                  className={`py-2 px-2 rounded border text-[11px] font-medium cursor-pointer ${
                    settings.graphicsQuality === opt.val
                      ? 'bg-[#d4943a] text-[#0e1012] border-[#d4943a]'
                      : 'bg-[#111315] text-[#ede6d6] border-[#ede6d6]/12'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Invert Y */}
          <label className="flex items-center justify-between pt-2 border-t border-[#ede6d6]/10 text-xs text-[#ede6d6] cursor-pointer">
            <span>{t(lang, 'invertY')}</span>
            <input
              type="checkbox"
              checked={settings.invertY}
              onChange={(e) =>
                onChange({ ...settings, invertY: e.target.checked })
              }
              className="w-4 h-4 accent-[#d4943a]"
            />
          </label>
        </div>

        <div className="px-5 py-3.5 border-t border-[#ede6d6]/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded bg-[#d4943a] text-[#0e1012] text-sm font-semibold cursor-pointer"
          >
            {t(lang, 'close')}
          </button>
        </div>
      </div>
    </div>
  );
};
