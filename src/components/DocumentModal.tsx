import React from 'react';
import { EvidenceItem, Language } from '../types/game';
import { getLocalized } from '../data/mysteryData';
import { t } from '../localization/strings';
import { Camera, FileText, X } from 'lucide-react';

interface DocumentModalProps {
  lang: Language;
  evidence: EvidenceItem;
  onClose: () => void;
}

export const DocumentModal: React.FC<DocumentModalProps> = ({
  lang,
  evidence,
  onClose,
}) => {
  const isAr = lang === Language.AR;
  const isPhoto = evidence.category === 'photograph';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0b0d10]/85 ${
        isAr ? 'font-body-ar' : 'font-body-en'
      }`}
    >
      <div className="w-full max-w-2xl bg-[#171a1e] border border-[#ede6d6]/15 rounded-lg overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#ede6d6]/10">
          <div className="flex items-center gap-3 min-w-0">
            {isPhoto ? (
              <Camera className="w-5 h-5 text-[#d4943a] shrink-0" />
            ) : (
              <FileText className="w-5 h-5 text-[#d4943a] shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-xs text-[#9e9788] flex items-center gap-2">
                <span className="font-mono-num">{evidence.code}</span>
                <span>·</span>
                <span>{getLocalized(evidence.location, lang)}</span>
                {evidence.dateStamp && (
                  <>
                    <span>·</span>
                    <span className="font-mono-num">{evidence.dateStamp}</span>
                  </>
                )}
              </div>
              <h2 className="text-lg font-semibold text-[#ede6d6] truncate">
                {getLocalized(evidence.name, lang)}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-md border border-[#ede6d6]/12 flex items-center justify-center text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
            aria-label={t(lang, 'close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Inspection Surface */}
        <div className="p-6 max-h-[75vh] overflow-y-auto detective-scroll space-y-5">
          {isPhoto && (
            <div className="relative rounded border border-[#ede6d6]/15 bg-[#111315] p-4 flex flex-col items-center">
              {/* Custom stylized forensic SVG reconstruction of the 02:17 station photograph */}
              <svg viewBox="0 0 420 200" className="w-full max-w-md rounded bg-[#181c20] border border-[#ede6d6]/10">
                <rect x="0" y="150" width="420" height="50" fill="#101316" />
                <line x1="0" y1="150" x2="420" y2="150" stroke="#5e594d" strokeWidth="2" />
                {/* Platform pillar & frozen clock */}
                <rect x="52" y="25" width="14" height="125" fill="#2b3036" />
                <circle cx="118" cy="46" r="24" fill="#d9cfb8" stroke="#222" strokeWidth="3" />
                <line x1="118" y1="46" x2="128" y2="38" stroke="#111" strokeWidth="2.5" />
                <line x1="118" y1="46" x2="129" y2="56" stroke="#111" strokeWidth="1.8" />
                <text x="118" y="64" textAnchor="middle" fontSize="8" fill="#222" fontFamily="monospace">
                  02:17
                </text>
                {/* Silhouette 1: Adam Ryan with dossier */}
                <circle cx="215" cy="86" r="10" fill="#9e9788" fillOpacity="0.8" />
                <path d="M198 150 L203 98 L227 98 L232 150 Z" fill="#6b6860" />
                <rect x="224" y="114" width="16" height="12" fill="#d4943a" fillOpacity="0.7" />
                {/* Silhouette 2: Dr. Samer with medical valise */}
                <circle cx="292" cy="82" r="10" fill="#525860" />
                <path d="M273 150 L279 94 L305 94 L311 150 Z" fill="#2d3238" />
                <rect x="262" y="126" width="22" height="16" rx="2" fill="#181a1d" stroke="#d4943a" strokeWidth="1" />
                <text x="273" y="137" textAnchor="middle" fontSize="6" fill="#ede6d6" fontFamily="monospace">
                  DR.S
                </text>
                <text x="360" y="185" textAnchor="middle" fontSize="9" fill="#d4943a" fontFamily="monospace">
                  1994-11-14
                </text>
              </svg>
            </div>
          )}

          {/* Archival Document Sheet */}
          <div className="rounded bg-[#e6dcc6] text-[#1d1a16] p-5 md:p-6 shadow-inner border border-[#b9ab8d]">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
              {getLocalized(evidence.detailText, lang)}
            </pre>
          </div>

          <p className="text-sm text-[#9e9788] leading-relaxed">
            {getLocalized(evidence.description, lang)}
          </p>
        </div>

        <div className="px-5 py-3.5 border-t border-[#ede6d6]/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-md bg-[#d4943a] text-[#0e1012] text-sm font-semibold hover:bg-[#e1a54f] cursor-pointer"
          >
            {t(lang, 'close')}
          </button>
        </div>
      </div>
    </div>
  );
};
