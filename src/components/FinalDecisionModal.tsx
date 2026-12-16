import React, { useState } from 'react';
import { EndingId, Language } from '../types/game';
import { t } from '../localization/strings';
import { FileCheck2, RotateCcw, X } from 'lucide-react';

interface FinalDecisionModalProps {
  lang: Language;
  collectedEvidence: string[];
  discoveredConnections: string[];
  timelineSolved: boolean;
  onSubmitEnding: (ending: EndingId) => void;
  onClose: () => void;
}

export const FinalDecisionModal: React.FC<FinalDecisionModalProps> = ({
  lang,
  collectedEvidence,
  discoveredConnections,
  timelineSolved,
  onSubmitEnding,
  onClose,
}) => {
  const isAr = lang === Language.AR;
  const [culprit, setCulprit] = useState('layla_samer');
  const [fate, setFate] = useState('sedated_transfer');
  const [proof, setProof] = useState('r17_master');

  const evaluateConclusion = () => {
    const hasTruthProof =
      collectedEvidence.includes('ev_file_r17') &&
      collectedEvidence.includes('ev_cassette_03') &&
      discoveredConnections.length >= 3;

    // Ending C: Wrong conclusion (blames Youssef alone or believes 00:15 departure)
    if (
      culprit === 'youssef_alone' ||
      culprit === 'adam_fled' ||
      fate === 'boarded_train' ||
      proof === 'ticket_0015'
    ) {
      onSubmitEnding(EndingId.WRONG_CONCLUSION);
      return;
    }

    // Ending A: Complete Truth
    if (
      culprit === 'layla_samer' &&
      fate === 'sedated_transfer' &&
      proof === 'r17_master' &&
      hasTruthProof &&
      timelineSolved
    ) {
      onSubmitEnding(EndingId.COMPLETE_TRUTH);
      return;
    }

    // Ending B: Plausible but incomplete conclusion
    onSubmitEnding(EndingId.CLOSED_FILE);
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0b0d10]/92 ${
        isAr ? 'font-body-ar' : 'font-body-en'
      }`}
    >
      <div className="w-full max-w-2xl bg-[#171a1e] border border-[#ede6d6]/15 rounded-lg overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ede6d6]/10">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-[#d4943a]" />
            <div>
              <h2 className="text-base font-semibold text-[#ede6d6]">
                {t(lang, 'finalCaseTitle')}
              </h2>
              <p className="text-xs text-[#9e9788]">
                {t(lang, 'finalCaseSubtitle')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded border border-[#ede6d6]/12 flex items-center justify-center text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto detective-scroll">
          {/* Q1 */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#d4943a]">
              {t(lang, 'questionCulprit')}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {[
                {
                  id: 'layla_samer',
                  en: 'Layla Mansour (orchestrated) & Dr. Samer (medical cover-up)',
                  ar: 'ليلى منصور (المدبرة) والدكتور سامر (التغطية الطبية)',
                },
                {
                  id: 'youssef_alone',
                  en: 'Youssef Haddad acted alone to cover up a station theft',
                  ar: 'يوسف حداد تصرف بمفرده للتغطية على سرقة في المحطة',
                },
                {
                  id: 'adam_fled',
                  en: 'No conspiracy — Adam Ryan altered his own records and left',
                  ar: 'لا توجد مؤامرة — آدم ريان عدّل سجلاته وغادر طوعاً',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setCulprit(opt.id)}
                  className={`p-3 rounded border text-start text-xs cursor-pointer ${
                    culprit === opt.id
                      ? 'bg-[#2a241c] border-[#d4943a] text-[#ede6d6]'
                      : 'bg-[#111315] border-[#ede6d6]/12 text-[#9e9788]'
                  }`}
                >
                  {isAr ? opt.ar : opt.en}
                </button>
              ))}
            </div>
          </div>

          {/* Q2 */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#d4943a]">
              {t(lang, 'questionFate')}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {[
                {
                  id: 'sedated_transfer',
                  en: 'Intercepted at 02:14, sedated by Dr. Samer, and transferred at 02:30 to silence File R-17',
                  ar: 'اعترضوه الساعة ٠٢:١٤، خدّره د. سامر ونقله عند ٠٢:٣٠ لإسكات ملف R-17',
                },
                {
                  id: 'boarded_train',
                  en: 'Resigned and boarded Train #04 at 00:15 midnight',
                  ar: 'استقال وصعد القطار رقم ٠٤ عند منتصف الليل ٠٠:١٥',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setFate(opt.id)}
                  className={`p-3 rounded border text-start text-xs cursor-pointer ${
                    fate === opt.id
                      ? 'bg-[#2a241c] border-[#d4943a] text-[#ede6d6]'
                      : 'bg-[#111315] border-[#ede6d6]/12 text-[#9e9788]'
                  }`}
                >
                  {isAr ? opt.ar : opt.en}
                </button>
              ))}
            </div>
          </div>

          {/* Q3 */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#d4943a]">
              {t(lang, 'questionProof')}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {[
                {
                  id: 'r17_master',
                  en: 'File R-17 (1974 Toxicology) + The Last Recording Master Reel (02:14 AM)',
                  ar: 'ملف R-17 (سموم ١٩٧٤) + الشريط الرئيسي «آخر تسجيل» (٠٢:١٤ فجراً)',
                },
                {
                  id: 'ticket_0015',
                  en: 'Torn Train Ticket Stub #0015 from the wastebasket',
                  ar: 'قسيمة تذكرة القطار الممزقة #0015 من سلة المهملات',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setProof(opt.id)}
                  className={`p-3 rounded border text-start text-xs cursor-pointer ${
                    proof === opt.id
                      ? 'bg-[#2a241c] border-[#d4943a] text-[#ede6d6]'
                      : 'bg-[#111315] border-[#ede6d6]/12 text-[#9e9788]'
                  }`}
                >
                  {isAr ? opt.ar : opt.en}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-[#ede6d6]/10 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded border border-[#ede6d6]/15 text-xs text-[#9e9788] cursor-pointer"
          >
            {t(lang, 'back')}
          </button>
          <button
            onClick={evaluateConclusion}
            className="px-6 py-2.5 rounded bg-[#d4943a] text-[#0e1012] text-sm font-semibold hover:bg-[#e1a54f] cursor-pointer"
          >
            {t(lang, 'submitConclusion')}
          </button>
        </div>
      </div>
    </div>
  );
};

interface EndingModalProps {
  lang: Language;
  ending: EndingId;
  evidenceCount: number;
  connectionsCount: number;
  onRestart: () => void;
  onMainMenu: () => void;
}

export const EndingModal: React.FC<EndingModalProps> = ({
  lang,
  ending,
  evidenceCount,
  connectionsCount,
  onRestart,
  onMainMenu,
}) => {
  const isAr = lang === Language.AR;

  const content = {
    [EndingId.COMPLETE_TRUTH]: {
      tag: { en: 'ENDING A · THE COMPLETE TRUTH', ar: 'النهاية أ · الحقيقة الكاملة' },
      title: { en: 'File R-17 Unsealed', ar: 'كشف ملف R-17 بالكامل' },
      body: {
        en: 'Armed with the unedited Master Reel, File R-17, and the reconstructed 02:14–02:30 timeline, your report triggers a regional inquiry. Layla Mansour and Dr. Samer are arrested for falsifying municipal records and unlawful confinement. Adam Ryan is located alive at North Ridge Sanatorium and Mirad’s contaminated wells are finally remediated.',
        ar: 'بفضل الشريط الرئيسي غير المعدّل وملف R-17 وإعادة بناء الخط الزمني الدقيق، يفتح تقريرك تحقيقاً إقليمياً فورياً. يُقبض على ليلى منصور والدكتور سامر بتهمة تزوير السجلات والاحتجاز غير القانوني، ويُعثر على آدم ريان حياً في مصحة التل الشمالي لتبدأ معالجة آبار ميراد.',
      },
    },
    [EndingId.CLOSED_FILE]: {
      tag: { en: 'ENDING B · THE CLOSED FILE', ar: 'النهاية ب · الملف المغلق' },
      title: { en: 'An Incomplete Reckoning', ar: 'حقيقة منقوصة' },
      body: {
        en: 'Your audit confirms foul play around Adam Ryan’s disappearance, leading to administrative sanctions against the archive office. Yet without the full timeline and cross-referenced contradictions, the 1974 quarry cover-up remains sealed behind bureaucracy as the archive shutters permanently.',
        ar: 'يثبت تقريرك وجود تلاعب في اختفاء آدم ريان مما يؤدي لمساءلة إدارية في البلدية، لكن دون اكتمال الخط الزمني وربط التناقضات، يبقى تستر عام ١٩٧٤ مدفوناً في الأدراج مع إغلاق الأرشيف نهائياً.',
      },
    },
    [EndingId.WRONG_CONCLUSION]: {
      tag: { en: 'ENDING C · THE WRONG CONCLUSION', ar: 'النهاية ج · الاستنتاج الخاطئ' },
      title: { en: 'The Cover-Up Succeeds', ar: 'نجاح التضليل' },
      body: {
        en: 'Relying on misleading fragments and altered logs, your report closes the case as a voluntary midnight departure or isolated guard negligence. Layla Mansour personally locks the Mirad Archive forever, leaving Adam Ryan’s fate and File R-17 buried in silence.',
        ar: 'اعتماداً على أدلة مضللة وسجلات مزوّرة، يُغلق التقرير القضية باعتبارها مغادرة طوعية أو إهمالاً فردياً. تُغلق ليلى منصور أبواب أرشيف ميراد إلى الأبد بينما يظل مصير آدم وملف R-17 طي الكتمان.',
      },
    },
  }[ending];

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080a0c]/95 ${
        isAr ? 'font-body-ar' : 'font-body-en'
      }`}
    >
      <div className="w-full max-w-xl bg-[#171a1e] border border-[#d4943a]/40 rounded-lg p-7 space-y-6 shadow-2xl">
        <div className="space-y-2">
          <div className="text-xs font-mono-num text-[#d4943a]">
            {isAr ? content.tag.ar : content.tag.en}
          </div>
          <h2
            className={`text-3xl font-bold text-[#ede6d6] ${
              isAr ? 'font-display-ar' : 'font-display-en'
            }`}
          >
            {isAr ? content.title.ar : content.title.en}
          </h2>
        </div>

        <p className="text-sm text-[#ede6d6]/90 leading-relaxed">
          {isAr ? content.body.ar : content.body.en}
        </p>

        <div className="pt-3 border-t border-[#ede6d6]/10 flex items-center justify-between text-xs text-[#9e9788]">
          <span>{t(lang, 'endingSummaryLabel')}</span>
          <span className="font-mono-num text-[#ede6d6]">
            {evidenceCount}/13 {t(lang, 'tabEvidence')} · {connectionsCount}/5 {t(lang, 'tabTheories')}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            onClick={onMainMenu}
            className="px-4 py-2.5 rounded border border-[#ede6d6]/15 text-xs text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
          >
            {t(lang, 'mainMenu')}
          </button>
          <button
            onClick={onRestart}
            className="px-5 py-2.5 rounded bg-[#d4943a] text-[#0e1012] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t(lang, 'playAgain')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
