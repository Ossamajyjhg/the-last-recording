import React, { useState } from 'react';
import { DialogueChoice, DialogueEncounter, Language } from '../types/game';
import { CHARACTERS, getLocalized } from '../data/mysteryData';
import { t } from '../localization/strings';
import { MessageSquare, X } from 'lucide-react';

interface DialogueModalProps {
  lang: Language;
  encounter: DialogueEncounter;
  collectedEvidence: string[];
  talkedChoices: string[];
  onSelectChoice: (choice: DialogueChoice) => void;
  onClose: () => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({
  lang,
  encounter,
  collectedEvidence,
  talkedChoices,
  onSelectChoice,
  onClose,
}) => {
  const isAr = lang === Language.AR;
  const character = CHARACTERS.find((c) => c.id === encounter.characterId);
  const [activeResponse, setActiveResponse] = useState<string>(
    getLocalized(encounter.greeting, lang),
  );

  const handlePick = (choice: DialogueChoice) => {
    setActiveResponse(getLocalized(choice.response, lang));
    onSelectChoice(choice);
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0b0d10]/88 ${
        isAr ? 'font-body-ar' : 'font-body-en'
      }`}
    >
      <div className="w-full max-w-xl bg-[#171a1e] border border-[#ede6d6]/15 rounded-lg overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ede6d6]/10">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-5 h-5 text-[#d4943a]" />
            <div>
              <h2 className="text-base font-semibold text-[#ede6d6]">
                {character ? getLocalized(character.name, lang) : ''}
              </h2>
              <div className="text-xs text-[#9e9788]">
                {character ? getLocalized(character.role, lang) : ''}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded border border-[#ede6d6]/12 flex items-center justify-center text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="bg-[#111315] border border-[#ede6d6]/12 rounded-md p-4 text-sm text-[#ede6d6] leading-relaxed">
            {activeResponse}
          </div>

          <div className="space-y-2">
            {encounter.choices.map((choice) => {
              const locked =
                choice.requiresEvidenceId &&
                !collectedEvidence.includes(choice.requiresEvidenceId);
              const asked = talkedChoices.includes(choice.id);

              return (
                <button
                  key={choice.id}
                  disabled={Boolean(locked)}
                  onClick={() => handlePick(choice)}
                  className={`w-full text-start p-3.5 rounded-md border text-sm transition-colors ${
                    locked
                      ? 'bg-[#111315]/50 border-[#ede6d6]/8 text-[#9e9788]/50 cursor-not-allowed'
                      : asked
                        ? 'bg-[#20242a] border-[#ede6d6]/20 text-[#9e9788] hover:border-[#d4943a]/60 cursor-pointer'
                        : 'bg-[#1c2025] border-[#d4943a]/40 text-[#ede6d6] hover:border-[#d4943a] cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span>{getLocalized(choice.label, lang)}</span>
                    {locked && (
                      <span className="text-[11px] text-[#9e9788]">
                        {isAr ? 'يتطلب دليلاً' : 'Requires clue'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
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
