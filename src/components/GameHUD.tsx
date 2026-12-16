import React, { useRef, useState } from 'react';
import {
  BookOpen,
  Eye,
  Flashlight,
  LayoutGrid,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ChapterId, Language, SceneId } from '../types/game';
import { InteractableTarget } from '../engine/scenes';
import { VirtualInputState } from '../engine/GameViewport';
import { t } from '../localization/strings';
import { getLocalized } from '../data/mysteryData';

interface GameHUDProps {
  lang: Language;
  chapter: ChapterId;
  scene: SceneId;
  flashlightOn: boolean;
  muted: boolean;
  evidenceCount: number;
  target: InteractableTarget | null;
  toastMessage: string | null;
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
  lookDeltaQueueRef: React.MutableRefObject<{ dx: number; dy: number }>;
  onInteract: (target: InteractableTarget) => void;
  onToggleFlashlight: () => void;
  onToggleMute: () => void;
  onOpenJournal: () => void;
  onOpenBoard: () => void;
  onOpenPause: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  lang,
  chapter,
  scene,
  flashlightOn,
  muted,
  evidenceCount,
  target,
  toastMessage,
  virtualInputRef,
  lookDeltaQueueRef,
  onInteract,
  onToggleFlashlight,
  onToggleMute,
  onOpenJournal,
  onOpenBoard,
  onOpenPause,
}) => {
  const isAr = lang === Language.AR;
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [sprinting, setSprinting] = useState(false);

  const joyPointerId = useRef<number | null>(null);
  const joyOrigin = useRef({ x: 0, y: 0 });
  const lookPointerId = useRef<number | null>(null);
  const lookLast = useRef({ x: 0, y: 0 });

  const chapterLabel =
    chapter === ChapterId.CHAPTER_1
      ? t(lang, 'chapter1Name')
      : chapter === ChapterId.CHAPTER_2
        ? t(lang, 'chapter2Name')
        : t(lang, 'chapter3Name');

  const sceneLabel =
    scene === SceneId.STATION
      ? t(lang, 'sceneStation')
      : scene === SceneId.ARCHIVE
        ? t(lang, 'sceneArchive')
        : t(lang, 'sceneBasement');

  // Virtual Joystick Handlers
  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    joyPointerId.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    joyOrigin.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    joyPointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    virtualInputRef.current.moveX = 0;
    virtualInputRef.current.moveY = 0;
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    const maxR = 42;
    let dx = clientX - joyOrigin.current.x;
    let dy = clientY - joyOrigin.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnobOffset({ x: dx, y: dy });
    virtualInputRef.current.moveX = dx / maxR;
    virtualInputRef.current.moveY = -dy / maxR;
  };

  const lookStart = useRef({ x: 0, y: 0 });

  // Right-side Touch / Drag Look Zone
  const handleLookDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    lookPointerId.current = e.pointerId;
    lookStart.current = { x: e.clientX, y: e.clientY };
    lookLast.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    const dx = e.clientX - lookLast.current.x;
    const dy = e.clientY - lookLast.current.y;
    lookLast.current = { x: e.clientX, y: e.clientY };
    lookDeltaQueueRef.current.dx += dx * 1.65;
    lookDeltaQueueRef.current.dy += dy * 1.65;
  };

  const handleLookUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current === e.pointerId) {
      lookPointerId.current = null;
      const moved = Math.hypot(
        e.clientX - lookStart.current.x,
        e.clientY - lookStart.current.y,
      );
      if (e.pointerType === 'mouse' && moved < 5) {
        const canvas = document.querySelector('canvas');
        if (canvas && document.pointerLockElement !== canvas) {
          try {
            canvas.requestPointerLock?.();
          } catch {
            // Optional pointer lock
          }
        }
      }
    }
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`fixed inset-0 z-10 pointer-events-none ${isAr ? 'font-body-ar' : 'font-body-en'}`}
    >
      {/* Right-half touch camera drag surface (kept behind buttons) */}
      <div
        onPointerDown={handleLookDown}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookUp}
        onPointerCancel={handleLookUp}
        className="fixed inset-y-0 right-0 w-1/2 pointer-events-auto"
        style={{ touchAction: 'none' }}
      />

      {/* Top HUD Perimeter Cluster */}
      <div className="relative z-20 flex items-start justify-between p-4 md:p-5 gap-4">
        {/* Top-Left Location & Case Readout (no pills, quiet typography) */}
        <div className="bg-[#111315]/85 border border-[#ede6d6]/12 rounded-md px-3.5 py-2 space-y-0.5">
          <div className="text-[11px] text-[#d4943a] font-medium tracking-wide">
            {chapterLabel}
          </div>
          <div className="text-sm font-semibold text-[#ede6d6] flex items-center gap-2">
            <span>{sceneLabel}</span>
            <span className="text-[#9e9788]" aria-hidden="true">·</span>
            <span className="font-mono-num text-xs text-[#9e9788]">
              {evidenceCount}/13
            </span>
          </div>
        </div>

        {/* Top-Right Compact Action Cluster */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={onToggleFlashlight}
            title={t(lang, 'flashlight')}
            className={`min-w-[44px] h-11 px-3 rounded-md border flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
              flashlightOn
                ? 'bg-[#d4943a]/20 border-[#d4943a]/60 text-[#ede6d6]'
                : 'bg-[#111315]/85 border-[#ede6d6]/12 text-[#9e9788]'
            }`}
          >
            <Flashlight className="w-4 h-4" />
            <span className="hidden md:inline">{t(lang, 'flashlight')}</span>
          </button>

          <button
            onClick={onOpenJournal}
            title={t(lang, 'journal')}
            className="min-w-[44px] h-11 px-3 rounded-md border border-[#ede6d6]/12 bg-[#111315]/85 text-xs font-medium text-[#ede6d6] hover:border-[#d4943a]/60 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#d4943a]" />
            <span className="hidden md:inline">{t(lang, 'journal')}</span>
          </button>

          <button
            onClick={onOpenBoard}
            title={t(lang, 'board')}
            className="min-w-[44px] h-11 px-3 rounded-md border border-[#ede6d6]/12 bg-[#111315]/85 text-xs font-medium text-[#ede6d6] hover:border-[#d4943a]/60 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4 text-[#d4943a]" />
            <span className="hidden md:inline">{t(lang, 'board')}</span>
          </button>

          <button
            onClick={onToggleMute}
            title={muted ? t(lang, 'unmute') : t(lang, 'mute')}
            className="w-11 h-11 rounded-md border border-[#ede6d6]/12 bg-[#111315]/85 text-[#ede6d6] hover:border-[#d4943a]/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-[#a84239]" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onOpenPause}
            title={t(lang, 'menu')}
            className="w-11 h-11 rounded-md border border-[#ede6d6]/12 bg-[#111315]/85 text-[#ede6d6] hover:border-[#d4943a]/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Toast Notification (Evidence / Deduction / Save) */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 bg-[#171a1e]/95 border border-[#d4943a]/60 text-[#ede6d6] px-4 py-2 rounded-md text-xs font-medium shadow-lg">
          {toastMessage}
        </div>
      )}

      {/* Center Crosshair & Contextual Target Readout */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative flex flex-col items-center">
          <div
            className={`rounded-full transition-all duration-150 ${
              target
                ? 'w-3 h-3 border-2 border-[#d4943a] bg-[#d4943a]/30 scale-110'
                : 'w-1.5 h-1.5 bg-[#ede6d6]/65'
            }`}
          />
          {target && (
            <div className="mt-4 flex flex-col items-center gap-1.5 pointer-events-auto">
              <div className="bg-[#111315]/90 border border-[#d4943a]/45 px-3 py-1.5 rounded text-xs text-[#ede6d6] whitespace-nowrap">
                {getLocalized(target.label, lang)}
              </div>
              <button
                onClick={() => onInteract(target)}
                className="px-3.5 py-1.5 rounded bg-[#d4943a] text-[#0e1012] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#e1a54f] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>[E] {t(lang, 'inspect')}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Touch Controls: Left Virtual Joystick + Right Sprint/Inspect */}
      <div className="fixed bottom-5 inset-x-5 z-20 flex items-end justify-between pointer-events-none">
        {/* Virtual Joystick (Bottom-Left) */}
        <div
          onPointerDown={handleJoyDown}
          onPointerMove={handleJoyMove}
          onPointerUp={handleJoyUp}
          onPointerCancel={handleJoyUp}
          className="relative w-28 h-28 rounded-full border border-[#ede6d6]/20 bg-[#111315]/60 flex items-center justify-center pointer-events-auto cursor-grab active:cursor-grabbing"
          style={{ touchAction: 'none' }}
          aria-label="Movement Joystick"
        >
          <div className="w-20 h-20 rounded-full border border-[#ede6d6]/10 pointer-events-none" />
          <div
            className="absolute w-11 h-11 rounded-full bg-[#ede6d6]/20 border border-[#d4943a]/70 pointer-events-none"
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
          />
        </div>

        {/* Bottom-Center Subtle Hint (Desktop/Mobile) */}
        <div className="hidden lg:block text-[11px] text-[#9e9788] bg-[#111315]/75 px-3 py-1 rounded border border-[#ede6d6]/10">
          {t(lang, 'controlsHintDesktop')}
        </div>

        {/* Bottom-Right Mobile Action Buttons */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          <button
            onPointerDown={() => {
              setSprinting(true);
              virtualInputRef.current.sprint = true;
            }}
            onPointerUp={() => {
              setSprinting(false);
              virtualInputRef.current.sprint = false;
            }}
            onPointerLeave={() => {
              setSprinting(false);
              virtualInputRef.current.sprint = false;
            }}
            className={`min-w-[60px] h-12 px-3 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
              sprinting
                ? 'bg-[#d4943a] text-[#0e1012] border-[#d4943a]'
                : 'bg-[#111315]/80 text-[#ede6d6] border-[#ede6d6]/20'
            }`}
          >
            {t(lang, 'sprint')}
          </button>

          {target && (
            <button
              onClick={() => onInteract(target)}
              className="min-w-[72px] h-12 px-4 rounded-md bg-[#d4943a] text-[#0e1012] text-xs font-bold shadow-md cursor-pointer"
            >
              {t(lang, 'inspect')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
