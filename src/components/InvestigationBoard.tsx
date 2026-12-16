import React, { useMemo, useState } from 'react';
import {
  BOARD_CONNECTIONS,
  EVIDENCE_ITEMS,
  getLocalized,
} from '../data/mysteryData';
import { EvidenceItem, Language } from '../types/game';
import { t } from '../localization/strings';
import { AudioManager } from '../systems/AudioManager';
import { AlertTriangle, CheckCircle2, Link2, X } from 'lucide-react';

interface InvestigationBoardProps {
  lang: Language;
  collectedEvidence: string[];
  discoveredConnections: string[];
  onDiscoverConnection: (connectionId: string, isContradiction: boolean) => void;
  onInspectEvidence: (ev: EvidenceItem) => void;
  onClose: () => void;
}

export const InvestigationBoard: React.FC<InvestigationBoardProps> = ({
  lang,
  collectedEvidence,
  discoveredConnections,
  onDiscoverConnection,
  onInspectEvidence,
  onClose,
}) => {
  const isAr = lang === Language.AR;
  const [selected, setSelected] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    text: string;
    tone: 'neutral' | 'success' | 'contradiction';
  } | null>(null);

  const collectedItems = useMemo(
    () => EVIDENCE_ITEMS.filter((e) => collectedEvidence.includes(e.id)),
    [collectedEvidence],
  );

  // Deterministic board pin coordinates (%) for SVG string overlay
  const cardPositions = useMemo(() => {
    const map: Record<string, { x: number; y: number }> = {};
    collectedItems.forEach((item, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      map[item.id] = {
        x: 13 + col * 24.5,
        y: 18 + row * 28,
      };
    });
    return map;
  }, [collectedItems]);

  const handleCardClick = (evId: string) => {
    setFeedback(null);
    if (selected.includes(evId)) {
      setSelected((prev) => prev.filter((id) => id !== evId));
      return;
    }

    const next = [...selected, evId];
    if (next.length < 2) {
      setSelected(next);
      return;
    }

    const [a, b] = next;
    const match = BOARD_CONNECTIONS.find(
      (c) =>
        (c.evidenceA === a && c.evidenceB === b) ||
        (c.evidenceA === b && c.evidenceB === a),
    );

    if (!match) {
      AudioManager.playDialClick();
      setFeedback({ text: t(lang, 'boardNoMatch'), tone: 'neutral' });
      setSelected([]);
      return;
    }

    if (discoveredConnections.includes(match.id)) {
      setFeedback({ text: t(lang, 'boardAlreadyLinked'), tone: 'neutral' });
      setSelected([]);
      return;
    }

    AudioManager.playDeductionChime(match.isContradiction);
    onDiscoverConnection(match.id, match.isContradiction);
    setFeedback({
      text: `${getLocalized(match.title, lang)} — ${getLocalized(match.explanation, lang)}`,
      tone: match.isContradiction ? 'contradiction' : 'success',
    });
    setSelected([]);
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-40 flex items-center justify-center p-3 md:p-6 bg-[#0b0d10]/92 ${
        isAr ? 'font-body-ar' : 'font-body-en'
      }`}
    >
      <div className="w-full max-w-6xl h-[90vh] bg-[#15181c] border border-[#ede6d6]/15 rounded-lg flex flex-col overflow-hidden shadow-2xl">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#ede6d6]/10 bg-[#121417]">
          <div className="space-y-0.5">
            <h2 className="text-lg font-semibold text-[#ede6d6] flex items-center gap-2">
              <Link2 className="w-5 h-5 text-[#d4943a]" />
              <span>{t(lang, 'board')}</span>
              <span className="text-[#9e9788] font-mono-num text-xs">
                · {discoveredConnections.length}/{BOARD_CONNECTIONS.length}
              </span>
            </h2>
            <p className="text-xs text-[#9e9788]">{t(lang, 'boardInstructions')}</p>
          </div>

          <div className="flex items-center gap-2.5">
            {selected.length > 0 && (
              <button
                onClick={() => setSelected([])}
                className="px-3 py-1.5 rounded border border-[#ede6d6]/15 text-xs text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
              >
                {t(lang, 'boardClearSelection')} ({selected.length}/2)
              </button>
            )}
            <button
              onClick={onClose}
              className="w-10 h-10 rounded border border-[#ede6d6]/12 flex items-center justify-center text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`px-5 py-3 text-xs border-b flex items-center gap-2.5 ${
              feedback.tone === 'contradiction'
                ? 'bg-[#a84239]/20 border-[#a84239]/40 text-[#ede6d6]'
                : feedback.tone === 'success'
                  ? 'bg-[#d4943a]/15 border-[#d4943a]/40 text-[#ede6d6]'
                  : 'bg-[#1b1f24] border-[#ede6d6]/10 text-[#9e9788]'
            }`}
          >
            {feedback.tone === 'contradiction' && (
              <AlertTriangle className="w-4 h-4 text-[#d4943a] shrink-0" />
            )}
            {feedback.tone === 'success' && (
              <CheckCircle2 className="w-4 h-4 text-[#d4943a] shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Main Corkboard + Deductions Split */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 overflow-hidden">
          {/* Corkboard Evidence Canvas */}
          <div
            className="lg:col-span-2 relative overflow-y-auto detective-scroll p-5"
            style={{
              backgroundColor: '#1b1815',
              backgroundImage:
                'radial-gradient(rgba(212,148,58,0.06) 1px, transparent 0)',
              backgroundSize: '22px 22px',
            }}
          >
            {collectedItems.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-[#9e9788]">
                {isAr
                  ? 'اجمع الأدلة من مسرح الجريمة أولاً لعرضها على لوحة التحقيق.'
                  : 'Collect evidence in the 3D scene first to pin clues to the board.'}
              </div>
            ) : (
              <div className="relative min-h-[480px]">
                {/* Connection Strings SVG Overlay (Desktop grid alignment) */}
                <svg
                  className="hidden md:block absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  {BOARD_CONNECTIONS.filter((c) =>
                    discoveredConnections.includes(c.id),
                  ).map((conn) => {
                    const pA = cardPositions[conn.evidenceA];
                    const pB = cardPositions[conn.evidenceB];
                    if (!pA || !pB) return null;
                    return (
                      <line
                        key={conn.id}
                        x1={pA.x}
                        y1={pA.y}
                        x2={pB.x}
                        y2={pB.y}
                        stroke={conn.isContradiction ? '#c24c42' : '#d4943a'}
                        strokeWidth="0.45"
                        strokeDasharray={conn.isContradiction ? '1.2 0.8' : undefined}
                        strokeOpacity="0.85"
                      />
                    );
                  })}
                </svg>

                {/* Evidence Cards Grid */}
                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
                  {collectedItems.map((ev) => {
                    const isSel = selected.includes(ev.id);
                    const hasLink = BOARD_CONNECTIONS.some(
                      (c) =>
                        discoveredConnections.includes(c.id) &&
                        (c.evidenceA === ev.id || c.evidenceB === ev.id),
                    );
                    return (
                      <div
                        key={ev.id}
                        onClick={() => handleCardClick(ev.id)}
                        className={`relative rounded p-3.5 border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 min-h-[128px] ${
                          isSel
                            ? 'bg-[#2a241c] border-[#d4943a]'
                            : hasLink
                              ? 'bg-[#211e1a] border-[#d4943a]/40 hover:border-[#d4943a]'
                              : 'bg-[#171a1e] border-[#ede6d6]/12 hover:border-[#ede6d6]/35'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] text-[#9e9788]">
                          <span className="font-mono-num">{ev.code}</span>
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              isSel
                                ? 'bg-[#d4943a]'
                                : hasLink
                                  ? 'bg-[#a84239]'
                                  : 'bg-[#6b655a]'
                            }`}
                          />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-xs font-semibold text-[#ede6d6] leading-snug">
                            {getLocalized(ev.name, lang)}
                          </h3>
                          <p className="text-[11px] text-[#9e9788] line-clamp-2">
                            {getLocalized(ev.description, lang)}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectEvidence(ev);
                          }}
                          className="text-[11px] text-[#d4943a] hover:underline self-start cursor-pointer"
                        >
                          {t(lang, 'inspect')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel: Discovered Deductions & Contradictions */}
          <div className="border-t lg:border-t-0 lg:border-s border-[#ede6d6]/10 bg-[#121417] p-4 overflow-y-auto detective-scroll space-y-3">
            <h3 className="text-xs font-semibold text-[#9e9788]">
              {t(lang, 'tabTheories')}
            </h3>
            {discoveredConnections.length === 0 ? (
              <p className="text-xs text-[#9e9788]/70 leading-relaxed">
                {isAr
                  ? 'لم يتم ربط أي أدلة بعد. اختر بطاقتين مترابطتين على اللوحة لاكتشاف التناقضات.'
                  : 'No deductions established yet. Select two related cards on the board to uncover contradictions.'}
              </p>
            ) : (
              BOARD_CONNECTIONS.filter((c) =>
                discoveredConnections.includes(c.id),
              ).map((conn) => (
                <div
                  key={conn.id}
                  className="p-3.5 rounded border border-[#ede6d6]/12 bg-[#171a1e] space-y-1.5"
                >
                  <div className="text-[11px] font-semibold tracking-wide text-[#d4943a]">
                    {conn.isContradiction
                      ? t(lang, 'boardContradictionLabel')
                      : t(lang, 'boardDeductionLabel')}
                  </div>
                  <div className="text-sm font-semibold text-[#ede6d6]">
                    {getLocalized(conn.title, lang)}
                  </div>
                  <p className="text-xs text-[#9e9788] leading-relaxed">
                    {getLocalized(conn.explanation, lang)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
