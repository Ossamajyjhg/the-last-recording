import React, { useState } from 'react';
import {
  BOARD_CONNECTIONS,
  CHARACTERS,
  EVIDENCE_ITEMS,
  TIMELINE_EVENTS,
  getLocalized,
} from '../data/mysteryData';
import {
  ChapterId,
  EvidenceItem,
  Language,
} from '../types/game';
import { StringKey, t } from '../localization/strings';
import { ArrowDown, ArrowUp, BookOpen, CheckCircle2, X } from 'lucide-react';

interface JournalModalProps {
  lang: Language;
  chapter: ChapterId;
  collectedEvidence: string[];
  discoveredConnections: string[];
  solvedPuzzles: string[];
  timelineOrder: string[];
  timelineSolved: boolean;
  onUpdateTimelineOrder: (newOrder: string[]) => void;
  onVerifyTimeline: () => { ok: boolean; reason: 'incomplete' | 'wrong' | 'ok' };
  onInspectEvidence: (ev: EvidenceItem) => void;
  onClose: () => void;
}

type TabKey = 'evidence' | 'characters' | 'timeline' | 'objectives' | 'theories';

export const JournalModal: React.FC<JournalModalProps> = ({
  lang,
  chapter,
  collectedEvidence,
  discoveredConnections,
  solvedPuzzles,
  timelineOrder,
  timelineSolved,
  onUpdateTimelineOrder,
  onVerifyTimeline,
  onInspectEvidence,
  onClose,
}) => {
  const isAr = lang === Language.AR;
  const [tab, setTab] = useState<TabKey>('evidence');
  const [timelineMsg, setTimelineMsg] = useState<string | null>(null);

  const collectedList = EVIDENCE_ITEMS.filter((e) =>
    collectedEvidence.includes(e.id),
  );

  const moveTimelineItem = (idx: number, delta: -1 | 1) => {
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= timelineOrder.length) return;
    const copy = [...timelineOrder];
    const tmp = copy[idx];
    copy[idx] = copy[targetIdx];
    copy[targetIdx] = tmp;
    setTimelineMsg(null);
    onUpdateTimelineOrder(copy);
  };

  const handleVerify = () => {
    const res = onVerifyTimeline();
    if (res.reason === 'incomplete') setTimelineMsg(t(lang, 'timelineIncomplete'));
    else if (res.reason === 'wrong') setTimelineMsg(t(lang, 'timelineWrong'));
    else setTimelineMsg(t(lang, 'timelineCorrect'));
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'evidence', label: t(lang, 'tabEvidence') },
    { key: 'characters', label: t(lang, 'tabCharacters') },
    { key: 'timeline', label: t(lang, 'tabTimeline') },
    { key: 'objectives', label: t(lang, 'tabObjectives') },
    { key: 'theories', label: t(lang, 'tabTheories') },
  ];

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-40 flex items-center justify-center p-3 md:p-6 bg-[#0b0d10]/90 ${
        isAr ? 'font-body-ar' : 'font-body-en'
      }`}
    >
      <div className="w-full max-w-5xl h-[88vh] bg-[#15181c] border border-[#ede6d6]/15 rounded-lg flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ede6d6]/10 bg-[#121417]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#d4943a]" />
            <h2 className="text-lg font-semibold text-[#ede6d6]">
              {t(lang, 'journal')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded border border-[#ede6d6]/12 flex items-center justify-center text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-[#ede6d6]/10 overflow-x-auto bg-[#13161a]">
          {tabs.map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`px-3.5 py-2 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tab === item.key
                  ? 'bg-[#d4943a] text-[#0e1012]'
                  : 'text-[#9e9788] hover:text-[#ede6d6] bg-[#1c2026]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto detective-scroll p-5">
          {tab === 'evidence' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {collectedList.length === 0 ? (
                <p className="text-sm text-[#9e9788]">
                  {isAr ? 'لم يتم جمع أي أدلة بعد.' : 'No evidence collected yet.'}
                </p>
              ) : (
                collectedList.map((ev) => {
                  const catKey = `cat_${ev.category}` as StringKey;
                  return (
                    <button
                      key={ev.id}
                      onClick={() => onInspectEvidence(ev)}
                      className="text-start p-4 rounded border border-[#ede6d6]/12 bg-[#171a1e] hover:border-[#d4943a]/70 transition-colors space-y-2 cursor-pointer"
                    >
                      <div className="text-[11px] text-[#9e9788] flex items-center gap-2">
                        <span className="font-mono-num text-[#d4943a]">{ev.code}</span>
                        <span>·</span>
                        <span>{t(lang, catKey)}</span>
                        <span>·</span>
                        <span>{getLocalized(ev.location, lang)}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-[#ede6d6]">
                        {getLocalized(ev.name, lang)}
                      </h3>
                      <p className="text-xs text-[#9e9788] leading-relaxed">
                        {getLocalized(ev.description, lang)}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          )}

          {tab === 'characters' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {CHARACTERS.map((char) => (
                <div
                  key={char.id}
                  className="p-4 rounded border border-[#ede6d6]/12 bg-[#171a1e] space-y-2"
                >
                  <div className="text-xs text-[#d4943a]">
                    {getLocalized(char.role, lang)}
                  </div>
                  <h3 className="text-base font-semibold text-[#ede6d6]">
                    {getLocalized(char.name, lang)}
                  </h3>
                  <p className="text-xs text-[#9e9788] leading-relaxed">
                    {getLocalized(char.summary, lang)}
                  </p>
                  <p className="text-xs text-[#ede6d6]/80 pt-1 border-t border-[#ede6d6]/8">
                    {getLocalized(char.motiveHint, lang)}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === 'timeline' && (
            <div className="space-y-4 max-w-3xl">
              <p className="text-xs text-[#9e9788] leading-relaxed">
                {t(lang, 'timelineInstructions')}
              </p>

              <div className="space-y-2.5">
                {timelineOrder.map((tlId, idx) => {
                  const ev = TIMELINE_EVENTS.find((e) => e.id === tlId);
                  if (!ev) return null;
                  const unlocked = collectedEvidence.includes(ev.requiredEvidenceId);
                  return (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded border border-[#ede6d6]/12 bg-[#171a1e]"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs font-mono-num text-[#d4943a]">
                          {unlocked ? ev.timeLabel : '??:??'}
                        </div>
                        <div className="text-sm font-semibold text-[#ede6d6]">
                          {unlocked
                            ? getLocalized(ev.title, lang)
                            : isAr
                              ? 'حدث غير مكتشف بعد'
                              : 'Undiscovered Event'}
                        </div>
                        {unlocked && (
                          <p className="text-xs text-[#9e9788]">
                            {getLocalized(ev.summary, lang)}
                          </p>
                        )}
                      </div>

                      {!timelineSolved && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => moveTimelineItem(idx, -1)}
                            disabled={idx === 0}
                            className="w-9 h-9 rounded border border-[#ede6d6]/15 flex items-center justify-center text-[#ede6d6] disabled:opacity-30 hover:border-[#d4943a] cursor-pointer"
                            title={t(lang, 'moveEarlier')}
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => moveTimelineItem(idx, 1)}
                            disabled={idx === timelineOrder.length - 1}
                            className="w-9 h-9 rounded border border-[#ede6d6]/15 flex items-center justify-center text-[#ede6d6] disabled:opacity-30 hover:border-[#d4943a] cursor-pointer"
                            title={t(lang, 'moveLater')}
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {timelineMsg && (
                <div className="p-3 rounded border border-[#d4943a]/50 bg-[#d4943a]/10 text-xs text-[#ede6d6]">
                  {timelineMsg}
                </div>
              )}

              {!timelineSolved ? (
                <button
                  onClick={handleVerify}
                  className="px-5 py-2.5 rounded bg-[#d4943a] text-[#0e1012] text-sm font-semibold cursor-pointer"
                >
                  {t(lang, 'verifyTimeline')}
                </button>
              ) : (
                <div className="flex items-center gap-2 text-xs text-[#d4943a] font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t(lang, 'timelineCorrect')}</span>
                </div>
              )}
            </div>
          )}

          {tab === 'objectives' && (
            <div className="space-y-3 max-w-2xl">
              {[
                {
                  done: collectedEvidence.includes('ev_station_ledger') &&
                    collectedEvidence.includes('ev_station_photo') &&
                    collectedEvidence.includes('ev_cassette_01'),
                  text: {
                    en: 'Chapter 1: Search the Old Railway Station for three initial clues (Dispatch Log, Platform Photo, Cassette #01).',
                    ar: 'الفصل ١: فتّش محطة القطار القديمة عن الأدلة الثلاثة الأولى (سجل القطارات، صورة الرصيف، كاسيت ٠١).',
                  },
                },
                {
                  done: solvedPuzzles.includes('puz_station_drawer'),
                  text: {
                    en: 'Chapter 1: Unlock the Station Master’s drawer using the frozen clock timestamp and enter the Municipal Archive.',
                    ar: 'الفصل ١: افتح درج ناظر المحطة باستخدام وقت الساعة المتوقفة وادخل الأرشيف البلدي.',
                  },
                },
                {
                  done: solvedPuzzles.includes('puz_archive_safe'),
                  text: {
                    en: 'Chapter 2: Analyze Cassette #01’s tape splice, question Youssef & Layla, and open Adam’s office safe (4819).',
                    ar: 'الفصل ٢: حلّل وصلة كاسيت ٠١، استجوب يوسف وليلى، وافتح خزنة مكتب آدم (٤٨١٩).',
                  },
                },
                {
                  done: timelineSolved,
                  text: {
                    en: 'Chapter 2: Reconstruct the November 14 timeline in your Journal and link contradictions on the Investigation Board.',
                    ar: 'الفصل ٢: أعد بناء الخط الزمني لليلة ١٤ نوفمبر في الدفتر واربط التناقضات على لوحة التحقيق.',
                  },
                },
                {
                  done: solvedPuzzles.includes('puz_basement_vault') &&
                    collectedEvidence.includes('ev_file_r17') &&
                    collectedEvidence.includes('ev_cassette_03'),
                  text: {
                    en: 'Chapter 3: Unlock Sub-Vault R-17 in the Restricted Basement, inspect File R-17 and the Master Reel, and file your Final Report.',
                    ar: 'الفصل ٣: افتح خزانة القبو R-17، افحص ملف R-17 والشريط الأصلي، وقدّم تقريرك النهائي.',
                  },
                },
              ].map((obj, i) => (
                <div
                  key={i}
                  className={`p-4 rounded border flex items-start gap-3 ${
                    obj.done
                      ? 'bg-[#1a1f1c] border-[#d4943a]/50 text-[#ede6d6]'
                      : 'bg-[#171a1e] border-[#ede6d6]/10 text-[#9e9788]'
                  }`}
                >
                  <CheckCircle2
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      obj.done ? 'text-[#d4943a]' : 'text-[#9e9788]/40'
                    }`}
                  />
                  <div className="space-y-1">
                    <div className="text-sm">{getLocalized(obj.text, lang)}</div>
                    <div className="text-[11px] text-[#9e9788]">
                      {chapter === ChapterId.CHAPTER_1 && i === 0
                        ? isAr
                          ? 'المهمة الحالية'
                          : 'Active Objective'
                        : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'theories' && (
            <div className="space-y-3 max-w-2xl">
              {discoveredConnections.length === 0 ? (
                <p className="text-sm text-[#9e9788]">
                  {isAr
                    ? 'افتح لوحة التحقيق لربط الأدلة وإثبات الاستنتاجات.'
                    : 'Open the Investigation Board to link clues and log deductions.'}
                </p>
              ) : (
                BOARD_CONNECTIONS.filter((c) =>
                  discoveredConnections.includes(c.id),
                ).map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded border border-[#ede6d6]/12 bg-[#171a1e] space-y-1.5"
                  >
                    <div className="text-xs text-[#d4943a] font-semibold">
                      {c.isContradiction
                        ? t(lang, 'boardContradictionLabel')
                        : t(lang, 'boardDeductionLabel')}
                    </div>
                    <div className="text-base font-semibold text-[#ede6d6]">
                      {getLocalized(c.title, lang)}
                    </div>
                    <p className="text-xs text-[#9e9788] leading-relaxed">
                      {getLocalized(c.explanation, lang)}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
