import React, { useState } from 'react';
import { Language, PuzzleDefinition } from '../types/game';
import { getLocalized } from '../data/mysteryData';
import { t } from '../localization/strings';
import { AudioManager } from '../systems/AudioManager';
import { ChevronDown, ChevronUp, HelpCircle, Lock, Unlock, X } from 'lucide-react';

interface PuzzleModalProps {
  lang: Language;
  puzzle: PuzzleDefinition;
  alreadySolved: boolean;
  onSolve: (puzzle: PuzzleDefinition) => void;
  onClose: () => void;
}

export const PuzzleModal: React.FC<PuzzleModalProps> = ({
  lang,
  puzzle,
  alreadySolved,
  onSolve,
  onClose,
}) => {
  const isAr = lang === Language.AR;
  const [digits, setDigits] = useState<number[]>(Array(puzzle.digits).fill(0));
  const [hintIndex, setHintIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cycleDigit = (idx: number, delta: number) => {
    AudioManager.playDialClick();
    setErrorMsg(null);
    setDigits((prev) => {
      const next = [...prev];
      next[idx] = (next[idx] + delta + 10) % 10;
      return next;
    });
  };

  const handleAttempt = () => {
    const code = digits.join('');
    if (code === puzzle.solution) {
      AudioManager.playUnlockSuccess();
      onSolve(puzzle);
    } else {
      AudioManager.playDialClick();
      setErrorMsg(t(lang, 'wrongCode'));
    }
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0b0d10]/88 ${
        isAr ? 'font-body-ar' : 'font-body-en'
      }`}
    >
      <div className="w-full max-w-md bg-[#171a1e] border border-[#ede6d6]/15 rounded-lg overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ede6d6]/10">
          <div className="flex items-center gap-2.5">
            {alreadySolved ? (
              <Unlock className="w-5 h-5 text-[#d4943a]" />
            ) : (
              <Lock className="w-5 h-5 text-[#d4943a]" />
            )}
            <h2 className="text-base font-semibold text-[#ede6d6]">
              {getLocalized(puzzle.title, lang)}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded border border-[#ede6d6]/12 flex items-center justify-center text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[#9e9788] leading-relaxed">
            {getLocalized(puzzle.prompt, lang)}
          </p>

          {/* 4-Digit Mechanical Tumblers (Always LTR for numerical orientation) */}
          <div dir="ltr" className="flex items-center justify-center gap-3 py-3">
            {digits.map((val, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center bg-[#111315] border border-[#ede6d6]/15 rounded-md p-1.5 w-16"
              >
                <button
                  onClick={() => cycleDigit(idx, 1)}
                  className="w-full h-9 flex items-center justify-center text-[#9e9788] hover:text-[#d4943a] cursor-pointer"
                  aria-label="Increment digit"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>
                <div className="font-mono-num text-2xl font-bold text-[#ede6d6] py-1">
                  {val}
                </div>
                <button
                  onClick={() => cycleDigit(idx, -1)}
                  className="w-full h-9 flex items-center justify-center text-[#9e9788] hover:text-[#d4943a] cursor-pointer"
                  aria-label="Decrement digit"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          {errorMsg && (
            <div className="text-xs text-[#e07b72] bg-[#a84239]/15 border border-[#a84239]/40 px-3 py-2 rounded">
              {errorMsg}
            </div>
          )}

          {hintIndex > 0 && (
            <div className="space-y-1.5">
              {puzzle.hints.slice(0, hintIndex).map((h, i) => (
                <div
                  key={i}
                  className="text-xs text-[#ede6d6] bg-[#20242a] border border-[#d4943a]/30 p-3 rounded"
                >
                  {getLocalized(h, lang)}
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              onClick={() =>
                setHintIndex((prev) => Math.min(puzzle.hints.length, prev + 1))
              }
              disabled={hintIndex >= puzzle.hints.length}
              className="px-3.5 py-2.5 rounded border border-[#ede6d6]/15 text-xs text-[#9e9788] hover:text-[#ede6d6] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-[#d4943a]" />
              <span>{t(lang, 'hint')}</span>
            </button>

            <button
              onClick={handleAttempt}
              className="px-6 py-2.5 rounded bg-[#d4943a] text-[#0e1012] text-sm font-semibold hover:bg-[#e1a54f] cursor-pointer"
            >
              {t(lang, 'unlock')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
