import React, { useEffect, useRef, useState } from 'react';
import { AudioTape, Language } from '../types/game';
import { getLocalized } from '../data/mysteryData';
import { t } from '../localization/strings';
import { AudioManager } from '../systems/AudioManager';
import { Pause, Play, RotateCcw, Scissors, X } from 'lucide-react';

interface CassetteModalProps {
  lang: Language;
  tape: AudioTape;
  onClose: () => void;
}

export const CassetteModal: React.FC<CassetteModalProps> = ({
  lang,
  tape,
  onClose,
}) => {
  const isAr = lang === Language.AR;
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [spliceAnalyzed, setSpliceAnalyzed] = useState(false);
  const currentTimeRef = useRef(0);

  currentTimeRef.current = currentTime;

  useEffect(() => {
    if (!playing) {
      AudioManager.stopTapeDeck();
      return;
    }
    AudioManager.startTapeDeck(tape, () => currentTimeRef.current);
    const id = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.25;
        if (next >= tape.durationSec) {
          setPlaying(false);
          return tape.durationSec;
        }
        return next;
      });
    }, 250);
    return () => {
      window.clearInterval(id);
      AudioManager.stopTapeDeck();
    };
  }, [playing, tape]);

  useEffect(() => {
    return () => AudioManager.stopTapeDeck();
  }, []);

  const handleRestart = () => {
    setCurrentTime(0);
    setPlaying(true);
  };

  const handleIsolateSplice = () => {
    if (!tape.anomalyRangeSec) return;
    setCurrentTime(tape.anomalyRangeSec[0]);
    setSpliceAnalyzed(true);
    setPlaying(true);
  };

  const formatSec = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const activeSegment = tape.segments.find(
    (seg) => currentTime >= seg.startSec && currentTime <= seg.endSec,
  );

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0b0d10]/88 ${
        isAr ? 'font-body-ar' : 'font-body-en'
      }`}
    >
      <div className="w-full max-w-2xl bg-[#171a1e] border border-[#ede6d6]/15 rounded-lg overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ede6d6]/10">
          <div>
            <div className="text-xs text-[#d4943a] font-mono-num">
              CASSETTE DECK · {formatSec(currentTime)} / {formatSec(tape.durationSec)}
            </div>
            <h2 className="text-lg font-semibold text-[#ede6d6]">
              {getLocalized(tape.title, lang)}
            </h2>
          </div>
          <button
            onClick={() => {
              AudioManager.stopTapeDeck();
              onClose();
            }}
            className="w-10 h-10 rounded-md border border-[#ede6d6]/12 flex items-center justify-center text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto detective-scroll">
          {/* Cassette Deck Graphic */}
          <div className="rounded-md border border-[#ede6d6]/12 bg-[#111315] p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              {/* Two mechanical tape reels */}
              <div className="flex items-center gap-6 mx-auto">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className={`w-14 h-14 rounded-full border-2 border-[#d4943a]/60 flex items-center justify-center ${
                      playing ? 'animate-spin' : ''
                    }`}
                    style={{ animationDuration: '3.2s' }}
                  >
                    <div className="w-4 h-4 rounded-full border border-[#ede6d6]/40 bg-[#1c2024]" />
                  </div>
                ))}
              </div>
            </div>

            {/* Scrub Bar with Splice Marker */}
            <div className="space-y-1.5">
              <div className="relative">
                <input
                  type="range"
                  min={0}
                  max={tape.durationSec}
                  step={0.5}
                  value={currentTime}
                  onChange={(e) => setCurrentTime(Number(e.target.value))}
                  className="w-full accent-[#d4943a] cursor-pointer"
                />
                {tape.anomalyRangeSec && (
                  <div
                    className="h-1 bg-[#a84239] rounded mt-1"
                    style={{
                      marginLeft: `${(tape.anomalyRangeSec[0] / tape.durationSec) * 100}%`,
                      width: `${
                        ((tape.anomalyRangeSec[1] - tape.anomalyRangeSec[0]) /
                          tape.durationSec) *
                        100
                      }%`,
                    }}
                  />
                )}
              </div>

              {/* Transport Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (currentTime >= tape.durationSec) setCurrentTime(0);
                      setPlaying((p) => !p);
                    }}
                    className="px-4 py-2 rounded bg-[#d4943a] text-[#0e1012] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{playing ? t(lang, 'pause') : t(lang, 'play')}</span>
                  </button>
                  <button
                    onClick={handleRestart}
                    className="px-3 py-2 rounded border border-[#ede6d6]/15 text-xs text-[#ede6d6] hover:border-[#d4943a] flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t(lang, 'replay')}</span>
                  </button>
                </div>

                {tape.anomalyRangeSec && (
                  <button
                    onClick={handleIsolateSplice}
                    className="px-3.5 py-2 rounded border border-[#a84239] bg-[#a84239]/20 text-xs text-[#ede6d6] hover:bg-[#a84239]/35 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Scissors className="w-3.5 h-3.5 text-[#d4943a]" />
                    <span>{t(lang, 'analyzeSplice')}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {spliceAnalyzed && tape.extractedCode && (
            <div className="rounded-md border border-[#d4943a]/60 bg-[#d4943a]/10 p-3.5 text-xs text-[#ede6d6] flex items-center justify-between gap-3">
              <span>{t(lang, 'anomalyDetected')}</span>
              <span className="font-mono-num text-base font-bold text-[#d4943a]">
                {tape.extractedCode}
              </span>
            </div>
          )}

          {/* Synchronized Transcript */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-[#9e9788]">
              {t(lang, 'transcript')}
            </h3>
            <div className="space-y-2">
              {tape.segments.map((seg, i) => {
                const isActive = activeSegment === seg;
                return (
                  <button
                    key={i}
                    onClick={() => {
                      setCurrentTime(seg.startSec);
                      setPlaying(true);
                    }}
                    className={`w-full text-start p-3 rounded border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#20242a] border-[#d4943a]'
                        : 'bg-[#111315] border-[#ede6d6]/10 hover:border-[#ede6d6]/25'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#9e9788] mb-1">
                      <span className={seg.isAnomaly ? 'text-[#d4943a] font-semibold' : ''}>
                        {getLocalized(seg.speaker, lang)}
                      </span>
                      <span className="font-mono-num">
                        {formatSec(seg.startSec)} – {formatSec(seg.endSec)}
                      </span>
                    </div>
                    <p className="text-sm text-[#ede6d6] leading-relaxed">
                      {getLocalized(seg.text, lang)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
