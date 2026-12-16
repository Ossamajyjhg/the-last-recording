import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AUDIO_TAPES,
  DIALOGUE_ENCOUNTERS,
  EVIDENCE_ITEMS,
  INITIAL_PROGRESS_STATE,
  PUZZLES,
  TIMELINE_EVENTS,
  getLocalized,
} from './data/mysteryData';
import {
  ChapterId,
  DialogueChoice,
  EndingId,
  EvidenceItem,
  GameProgressState,
  GameSettings,
  Language,
  PlayerTransform,
  PuzzleDefinition,
  SaveSlotData,
  SceneId,
} from './types/game';
import { t } from './localization/strings';
import { SaveManager } from './systems/SaveManager';
import { AudioManager } from './systems/AudioManager';
import { GameViewport, VirtualInputState } from './engine/GameViewport';
import { InteractableTarget } from './engine/scenes';
import { TitleScreen } from './components/TitleScreen';
import { GameHUD } from './components/GameHUD';
import { DocumentModal } from './components/DocumentModal';
import { CassetteModal } from './components/CassetteModal';
import { PuzzleModal } from './components/PuzzleModal';
import { DialogueModal } from './components/DialogueModal';
import { InvestigationBoard } from './components/InvestigationBoard';
import { JournalModal } from './components/JournalModal';
import { SettingsModal } from './components/SettingsModal';
import { SaveLoadModal } from './components/SaveLoadModal';
import { EndingModal, FinalDecisionModal } from './components/FinalDecisionModal';
import { X } from 'lucide-react';

type ActiveModal =
  | null
  | { type: 'document'; evidence: EvidenceItem }
  | { type: 'cassette'; tapeId: string }
  | { type: 'puzzle'; puzzle: PuzzleDefinition }
  | { type: 'dialogue'; encounterId: string }
  | { type: 'board' }
  | { type: 'journal' }
  | { type: 'pause' }
  | { type: 'save' }
  | { type: 'load' }
  | { type: 'settings' }
  | { type: 'credits' }
  | { type: 'final_decision' }
  | { type: 'ending'; ending: EndingId };

const SPAWN_TRANSFORMS: Record<SceneId, PlayerTransform> = {
  [SceneId.STATION]: { x: -1.5, y: 1.68, z: 9.2, yaw: -0.35, pitch: -0.03 },
  [SceneId.ARCHIVE]: { x: 0, y: 1.68, z: 7.8, yaw: 0, pitch: -0.03 },
  [SceneId.BASEMENT]: { x: 0, y: 1.68, z: 7.8, yaw: 0, pitch: -0.04 },
};

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() =>
    SaveManager.loadSettings(),
  );
  const [mode, setMode] = useState<'title' | 'playing'>('title');
  const [progress, setProgress] = useState<GameProgressState>(() => ({
    ...INITIAL_PROGRESS_STATE,
  }));
  const [hasSave, setHasSave] = useState<boolean>(() => SaveManager.hasAnySave());
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [target, setTarget] = useState<InteractableTarget | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const virtualInputRef = useRef<VirtualInputState>({
    moveX: 0,
    moveY: 0,
    sprint: false,
  });
  const lookDeltaQueueRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const latestTransformRef = useRef<PlayerTransform>({
    ...INITIAL_PROGRESS_STATE.playerTransform,
  });
  const toastTimerRef = useRef<number | null>(null);

  const lang = settings.language;
  const isAr = lang === Language.AR;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  // Sync HTML dir/lang & Audio volume
  useEffect(() => {
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.documentElement.lang = isAr ? 'ar' : 'en';
    SaveManager.saveSettings(settings);
    AudioManager.setVolume(settings.masterVolume, settings.muted);
  }, [settings, isAr]);

  // Release pointer lock whenever any modal opens
  useEffect(() => {
    if (activeModal !== null && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }, [activeModal]);

  const performAutosave = useCallback((nextState: GameProgressState) => {
    SaveManager.saveSlot('autosave', {
      ...nextState,
      playerTransform: { ...latestTransformRef.current },
    });
    setHasSave(true);
  }, []);

  const handleNewGame = useCallback(() => {
    AudioManager.initAmbience();
    AudioManager.setSceneAmbience(SceneId.STATION, false);
    const fresh: GameProgressState = {
      ...INITIAL_PROGRESS_STATE,
      playerTransform: { ...SPAWN_TRANSFORMS[SceneId.STATION] },
    };
    latestTransformRef.current = { ...fresh.playerTransform };
    setProgress(fresh);
    SaveManager.saveSlot('autosave', fresh);
    setHasSave(true);
    setActiveModal(null);
    setMode('playing');
  }, []);

  const handleContinue = useCallback(() => {
    const recent = SaveManager.getMostRecentSave();
    if (!recent) {
      handleNewGame();
      return;
    }
    AudioManager.initAmbience();
    AudioManager.setSceneAmbience(recent.progress.scene, false);
    latestTransformRef.current = { ...recent.progress.playerTransform };
    setProgress(recent.progress);
    setActiveModal(null);
    setMode('playing');
  }, [handleNewGame]);

  const handleLoadSlot = useCallback((slot: SaveSlotData) => {
    AudioManager.initAmbience();
    AudioManager.setSceneAmbience(slot.progress.scene, false);
    latestTransformRef.current = { ...slot.progress.playerTransform };
    setProgress(slot.progress);
    setActiveModal(null);
    setMode('playing');
  }, []);

  const handleSaveSlot = useCallback(
    (slotId: string) => {
      const snapshot: GameProgressState = {
        ...progress,
        playerTransform: { ...latestTransformRef.current },
      };
      SaveManager.saveSlot(slotId, snapshot);
      setHasSave(true);
      showToast(t(lang, 'savedToast'));
      setActiveModal(null);
    },
    [progress, lang, showToast],
  );

  const collectEvidence = useCallback(
    (evidenceId: string) => {
      setProgress((prev) => {
        if (prev.collectedEvidence.includes(evidenceId)) return prev;
        const next: GameProgressState = {
          ...prev,
          collectedEvidence: [...prev.collectedEvidence, evidenceId],
        };
        performAutosave(next);
        return next;
      });
    },
    [performAutosave],
  );

  const handleInspectEvidence = useCallback(
    (ev: EvidenceItem) => {
      const isNew = !progress.collectedEvidence.includes(ev.id);
      if (isNew) {
        collectEvidence(ev.id);
        showToast(`${t(lang, 'evidenceCollectedToast')}: ${getLocalized(ev.name, lang)}`);
      }
      if (ev.audioTapeId && AUDIO_TAPES[ev.audioTapeId]) {
        setActiveModal({ type: 'cassette', tapeId: ev.audioTapeId });
      } else {
        AudioManager.playPaperRustle();
        setActiveModal({ type: 'document', evidence: ev });
      }
    },
    [progress.collectedEvidence, collectEvidence, lang, showToast],
  );

  const handleInteract = useCallback(
    (hit: InteractableTarget) => {
      AudioManager.initAmbience();
      const act = hit.action;
      if (act.type === 'evidence') {
        const ev = EVIDENCE_ITEMS.find((e) => e.id === act.evidenceId);
        if (ev) handleInspectEvidence(ev);
      } else if (act.type === 'puzzle') {
        const puz = PUZZLES[act.puzzleId];
        if (puz) {
          AudioManager.playDialClick();
          setActiveModal({ type: 'puzzle', puzzle: puz });
        }
      } else if (act.type === 'dialogue') {
        AudioManager.playDialClick();
        setActiveModal({ type: 'dialogue', encounterId: act.encounterId });
      } else if (act.type === 'transition') {
        if (
          act.requiredPuzzleId &&
          !progress.solvedPuzzles.includes(act.requiredPuzzleId)
        ) {
          AudioManager.playDialClick();
          showToast(t(lang, 'lockedDoor'));
          return;
        }
        AudioManager.playDoorCreak();
        const spawn = { ...SPAWN_TRANSFORMS[act.targetScene] };
        latestTransformRef.current = spawn;
        setProgress((prev) => {
          const nextChapter =
            act.targetScene === SceneId.BASEMENT
              ? ChapterId.CHAPTER_3
              : act.targetScene === SceneId.ARCHIVE &&
                  prev.chapter === ChapterId.CHAPTER_1
                ? ChapterId.CHAPTER_2
                : prev.chapter;
          const next: GameProgressState = {
            ...prev,
            scene: act.targetScene,
            chapter: nextChapter,
            playerTransform: spawn,
          };
          performAutosave(next);
          return next;
        });
        AudioManager.setSceneAmbience(
          act.targetScene,
          act.targetScene !== SceneId.STATION,
        );
      } else if (act.type === 'final_decision') {
        AudioManager.playPaperRustle();
        setActiveModal({ type: 'final_decision' });
      }
    },
    [progress.solvedPuzzles, handleInspectEvidence, lang, showToast, performAutosave],
  );

  const handleSolvePuzzle = useCallback(
    (puzzle: PuzzleDefinition) => {
      setProgress((prev) => {
        const solved = prev.solvedPuzzles.includes(puzzle.id)
          ? prev.solvedPuzzles
          : [...prev.solvedPuzzles, puzzle.id];
        const collected =
          puzzle.rewardEvidenceId &&
          !prev.collectedEvidence.includes(puzzle.rewardEvidenceId)
            ? [...prev.collectedEvidence, puzzle.rewardEvidenceId]
            : prev.collectedEvidence;
        const unlocked =
          puzzle.unlocksScene && !prev.unlockedScenes.includes(puzzle.unlocksScene)
            ? [...prev.unlockedScenes, puzzle.unlocksScene]
            : prev.unlockedScenes;
        const next: GameProgressState = {
          ...prev,
          solvedPuzzles: solved,
          collectedEvidence: collected,
          unlockedScenes: unlocked,
          chapter: puzzle.unlocksChapter ?? prev.chapter,
        };
        performAutosave(next);
        return next;
      });
      showToast(t(lang, 'puzzleSolvedToast'));

      if (puzzle.rewardEvidenceId) {
        const rewardEv = EVIDENCE_ITEMS.find((e) => e.id === puzzle.rewardEvidenceId);
        if (rewardEv) {
          if (rewardEv.audioTapeId) {
            setActiveModal({ type: 'cassette', tapeId: rewardEv.audioTapeId });
          } else {
            setActiveModal({ type: 'document', evidence: rewardEv });
          }
          return;
        }
      }
      setActiveModal(null);
    },
    [lang, performAutosave, showToast],
  );

  const handleDialogueChoice = useCallback(
    (choice: DialogueChoice) => {
      setProgress((prev) => {
        const talked = prev.talkedChoices.includes(choice.id)
          ? prev.talkedChoices
          : [...prev.talkedChoices, choice.id];
        const collected =
          choice.grantsEvidenceId &&
          !prev.collectedEvidence.includes(choice.grantsEvidenceId)
            ? [...prev.collectedEvidence, choice.grantsEvidenceId]
            : prev.collectedEvidence;
        const next: GameProgressState = {
          ...prev,
          talkedChoices: talked,
          collectedEvidence: collected,
        };
        performAutosave(next);
        return next;
      });
      if (choice.grantsEvidenceId) {
        const ev = EVIDENCE_ITEMS.find((e) => e.id === choice.grantsEvidenceId);
        if (ev) {
          showToast(`${t(lang, 'evidenceCollectedToast')}: ${getLocalized(ev.name, lang)}`);
        }
      }
    },
    [lang, performAutosave, showToast],
  );

  const handleDiscoverConnection = useCallback(
    (connectionId: string, isContradiction: boolean) => {
      setProgress((prev) => {
        if (prev.discoveredConnections.includes(connectionId)) return prev;
        const next: GameProgressState = {
          ...prev,
          discoveredConnections: [...prev.discoveredConnections, connectionId],
        };
        performAutosave(next);
        return next;
      });
      showToast(
        isContradiction
          ? t(lang, 'contradictionFoundToast')
          : t(lang, 'connectionFoundToast'),
      );
    },
    [lang, performAutosave, showToast],
  );

  const handleVerifyTimeline = useCallback(() => {
    const allCollected = TIMELINE_EVENTS.every((e) =>
      progress.collectedEvidence.includes(e.requiredEvidenceId),
    );
    if (!allCollected) {
      return { ok: false, reason: 'incomplete' as const };
    }
    const isCorrect = progress.timelineOrder.every((id, index) => {
      const ev = TIMELINE_EVENTS.find((tItem) => tItem.id === id);
      return ev && ev.correctOrder === index + 1;
    });
    if (!isCorrect) {
      AudioManager.playDialClick();
      return { ok: false, reason: 'wrong' as const };
    }
    AudioManager.playUnlockSuccess();
    setProgress((prev) => {
      const next: GameProgressState = { ...prev, timelineSolved: true };
      performAutosave(next);
      return next;
    });
    return { ok: true, reason: 'ok' as const };
  }, [progress.collectedEvidence, progress.timelineOrder, performAutosave]);

  const handleSubmitEnding = useCallback(
    (ending: EndingId) => {
      AudioManager.playUnlockSuccess();
      setProgress((prev) => {
        const next: GameProgressState = { ...prev, endingUnlocked: ending };
        performAutosave(next);
        return next;
      });
      setActiveModal({ type: 'ending', ending });
    },
    [performAutosave],
  );

  const toggleFlashlight = useCallback(() => {
    AudioManager.playFlashlightClick();
    setProgress((prev) => ({ ...prev, flashlightOn: !prev.flashlightOn }));
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0e1012]">
      {/* Isolated 3D WebGL Viewport */}
      <GameViewport
        mode={mode}
        sceneId={progress.scene}
        initialTransform={progress.playerTransform}
        quality={settings.graphicsQuality}
        lookSensitivity={settings.lookSensitivity}
        invertY={settings.invertY}
        flashlightOn={progress.flashlightOn}
        solvedPuzzles={progress.solvedPuzzles}
        modalOpen={activeModal !== null}
        virtualInputRef={virtualInputRef}
        lookDeltaQueueRef={lookDeltaQueueRef}
        onTargetChange={setTarget}
        onInteract={handleInteract}
        onTransformSample={(tr) => {
          latestTransformRef.current = tr;
        }}
        onToggleFlashlight={toggleFlashlight}
        onToggleBoard={() => setActiveModal({ type: 'board' })}
        onToggleJournal={() => setActiveModal({ type: 'journal' })}
        onTogglePause={() => setActiveModal({ type: 'pause' })}
      />

      {/* Title Screen */}
      {mode === 'title' && (
        <TitleScreen
          lang={lang}
          hasSave={hasSave}
          onNewGame={handleNewGame}
          onContinue={handleContinue}
          onOpenLoad={() => setActiveModal({ type: 'load' })}
          onOpenSettings={() => setActiveModal({ type: 'settings' })}
          onToggleLanguage={() =>
            setSettings((s) => ({
              ...s,
              language: s.language === Language.EN ? Language.AR : Language.EN,
            }))
          }
          onOpenCredits={() => setActiveModal({ type: 'credits' })}
        />
      )}

      {/* Active Gameplay HUD */}
      {mode === 'playing' && (
        <GameHUD
          lang={lang}
          chapter={progress.chapter}
          scene={progress.scene}
          flashlightOn={progress.flashlightOn}
          muted={settings.muted}
          evidenceCount={progress.collectedEvidence.length}
          target={target}
          toastMessage={toast}
          virtualInputRef={virtualInputRef}
          lookDeltaQueueRef={lookDeltaQueueRef}
          onInteract={handleInteract}
          onToggleFlashlight={toggleFlashlight}
          onToggleMute={() =>
            setSettings((s) => ({ ...s, muted: !s.muted }))
          }
          onOpenJournal={() => setActiveModal({ type: 'journal' })}
          onOpenBoard={() => setActiveModal({ type: 'board' })}
          onOpenPause={() => setActiveModal({ type: 'pause' })}
        />
      )}

      {/* Modals */}
      {activeModal?.type === 'document' && (
        <DocumentModal
          lang={lang}
          evidence={activeModal.evidence}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'cassette' && AUDIO_TAPES[activeModal.tapeId] && (
        <CassetteModal
          lang={lang}
          tape={AUDIO_TAPES[activeModal.tapeId]}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'puzzle' && (
        <PuzzleModal
          lang={lang}
          puzzle={activeModal.puzzle}
          alreadySolved={progress.solvedPuzzles.includes(activeModal.puzzle.id)}
          onSolve={handleSolvePuzzle}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'dialogue' &&
        DIALOGUE_ENCOUNTERS[activeModal.encounterId] && (
          <DialogueModal
            lang={lang}
            encounter={DIALOGUE_ENCOUNTERS[activeModal.encounterId]}
            collectedEvidence={progress.collectedEvidence}
            talkedChoices={progress.talkedChoices}
            onSelectChoice={handleDialogueChoice}
            onClose={() => setActiveModal(null)}
          />
        )}

      {activeModal?.type === 'board' && (
        <InvestigationBoard
          lang={lang}
          collectedEvidence={progress.collectedEvidence}
          discoveredConnections={progress.discoveredConnections}
          onDiscoverConnection={handleDiscoverConnection}
          onInspectEvidence={handleInspectEvidence}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'journal' && (
        <JournalModal
          lang={lang}
          chapter={progress.chapter}
          collectedEvidence={progress.collectedEvidence}
          discoveredConnections={progress.discoveredConnections}
          solvedPuzzles={progress.solvedPuzzles}
          timelineOrder={progress.timelineOrder}
          timelineSolved={progress.timelineSolved}
          onUpdateTimelineOrder={(newOrder) =>
            setProgress((prev) => ({ ...prev, timelineOrder: newOrder }))
          }
          onVerifyTimeline={handleVerifyTimeline}
          onInspectEvidence={handleInspectEvidence}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'settings' && (
        <SettingsModal
          lang={lang}
          settings={settings}
          onChange={setSettings}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'save' && (
        <SaveLoadModal
          lang={lang}
          mode="save"
          onSaveSlot={handleSaveSlot}
          onLoadSlot={handleLoadSlot}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'load' && (
        <SaveLoadModal
          lang={lang}
          mode="load"
          onLoadSlot={handleLoadSlot}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'final_decision' && (
        <FinalDecisionModal
          lang={lang}
          collectedEvidence={progress.collectedEvidence}
          discoveredConnections={progress.discoveredConnections}
          timelineSolved={progress.timelineSolved}
          onSubmitEnding={handleSubmitEnding}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'ending' && (
        <EndingModal
          lang={lang}
          ending={activeModal.ending}
          evidenceCount={progress.collectedEvidence.length}
          connectionsCount={progress.discoveredConnections.length}
          onRestart={handleNewGame}
          onMainMenu={() => {
            setActiveModal(null);
            setMode('title');
          }}
        />
      )}

      {/* Pause Menu Overlay */}
      {activeModal?.type === 'pause' && (
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          className={`fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0b0d10]/88 ${
            isAr ? 'font-body-ar' : 'font-body-en'
          }`}
        >
          <div className="w-full max-w-sm bg-[#171a1e] border border-[#ede6d6]/15 rounded-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-[#ede6d6]/10">
              <h2 className="text-lg font-semibold text-[#ede6d6]">
                {t(lang, 'menu')}
              </h2>
              <button
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded border border-[#ede6d6]/12 flex items-center justify-center text-[#ede6d6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => setActiveModal(null)}
                className="py-2.5 rounded bg-[#d4943a] text-[#0e1012] text-sm font-semibold cursor-pointer"
              >
                {t(lang, 'resume')}
              </button>
              <button
                onClick={() => setActiveModal({ type: 'save' })}
                className="py-2.5 rounded border border-[#ede6d6]/15 bg-[#111315] text-sm text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
              >
                {t(lang, 'saveGame')}
              </button>
              <button
                onClick={() => setActiveModal({ type: 'load' })}
                className="py-2.5 rounded border border-[#ede6d6]/15 bg-[#111315] text-sm text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
              >
                {t(lang, 'loadGame')}
              </button>
              <button
                onClick={() => setActiveModal({ type: 'settings' })}
                className="py-2.5 rounded border border-[#ede6d6]/15 bg-[#111315] text-sm text-[#ede6d6] hover:border-[#d4943a] cursor-pointer"
              >
                {t(lang, 'settings')}
              </button>
              <button
                onClick={() => {
                  performAutosave(progress);
                  setActiveModal(null);
                  setMode('title');
                }}
                className="py-2.5 rounded border border-[#ede6d6]/15 bg-[#111315] text-sm text-[#9e9788] hover:text-[#ede6d6] cursor-pointer"
              >
                {t(lang, 'mainMenu')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Credits Modal */}
      {activeModal?.type === 'credits' && (
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b0d10]/88 ${
            isAr ? 'font-body-ar' : 'font-body-en'
          }`}
        >
          <div className="w-full max-w-md bg-[#171a1e] border border-[#ede6d6]/15 rounded-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-[#ede6d6]/10">
              <h2 className="text-base font-semibold text-[#ede6d6]">
                {t(lang, 'creditsTitle')}
              </h2>
              <button
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded border border-[#ede6d6]/12 flex items-center justify-center text-[#ede6d6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#9e9788] leading-relaxed">
              {t(lang, 'creditsBody')}
            </p>
            <div className="text-xs text-[#9e9788] pt-2 border-t border-[#ede6d6]/10">
              {t(lang, 'controlsHintMobile')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
