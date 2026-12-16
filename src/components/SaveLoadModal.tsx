import React from 'react';
import { ChapterId, Language, SaveSlotData } from '../types/game';
import { SaveManager } from '../systems/SaveManager';
import { t } from '../localization/strings';
import { Save, Upload, X } from 'lucide-react';

interface SaveLoadModalProps {
  lang: Language;
  mode: 'save' | 'load';
  onSaveSlot?: (slotId: string) => void;
  onLoadSlot: (slot: SaveSlotData) => void;
  onClose: () => void;
}

export const SaveLoadModal: React.FC<SaveLoadModalProps> = ({
  lang,
  mode,
  onSaveSlot,
  onLoadSlot,
  onClose,
}) => {
  const isAr = lang === Language.AR;
  const slots = SaveManager.listAllSlots();

  const entries: { id: string; label: string; allowSave: boolean }[] = [
    { id: 'autosave', label: t(lang, 'slotAuto'), allowSave: false },
    { id: 'slot_1', label: t(lang, 'slot1'), allowSave: true },
    { id: 'slot_2', label: t(lang, 'slot2'), allowSave: true },
    { id: 'slot_3', label: t(lang, 'slot3'), allowSave: true },
  ];

  const getChapterLabel = (ch: ChapterId) => {
    if (ch === ChapterId.CHAPTER_1) return t(lang, 'chapter1Name');
    if (ch === ChapterId.CHAPTER_2) return t(lang, 'chapter2Name');
    return t(lang, 'chapter3Name');
  };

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
            {mode === 'save' ? t(lang, 'saveGame') : t(lang, 'loadGame')}
          </h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded border border-[#ede6d6]/12 flex items-center justify-center text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          {entries.map((entry) => {
            const data = slots[entry.id];
            if (mode === 'save' && !entry.allowSave) return null;

            return (
              <div
                key={entry.id}
                className="p-4 rounded border border-[#ede6d6]/12 bg-[#111315] flex items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-sm font-semibold text-[#ede6d6]">
                    {entry.label}
                  </div>
                  {data ? (
                    <div className="text-xs text-[#9e9788] flex flex-wrap items-center gap-2">
                      <span>{getChapterLabel(data.progress.chapter)}</span>
                      <span>·</span>
                      <span className="font-mono-num">
                        {data.progress.collectedEvidence.length}/13
                      </span>
                      <span>·</span>
                      <span className="font-mono-num">
                        {new Date(data.savedAt).toLocaleString()}
                      </span>
                    </div>
                  ) : (
                    <div className="text-xs text-[#9e9788]/60">
                      {t(lang, 'emptySlot')}
                    </div>
                  )}
                </div>

                <div className="shrink-0">
                  {mode === 'save' ? (
                    <button
                      onClick={() => onSaveSlot?.(entry.id)}
                      className="px-3.5 py-2 rounded bg-[#d4943a] text-[#0e1012] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{t(lang, 'saveHere')}</span>
                    </button>
                  ) : (
                    <button
                      disabled={!data}
                      onClick={() => data && onLoadSlot(data)}
                      className="px-3.5 py-2 rounded bg-[#d4943a] text-[#0e1012] text-xs font-semibold disabled:opacity-30 flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{t(lang, 'loadHere')}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
