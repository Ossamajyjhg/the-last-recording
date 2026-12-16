import {
  GameProgressState,
  GameSettings,
  GraphicsQuality,
  Language,
  SaveSlotData,
} from '../types/game';
import { INITIAL_PROGRESS_STATE } from '../data/mysteryData';

const SETTINGS_KEY = 'tlr_settings_v1';
const SAVE_PREFIX = 'tlr_save_v1_';

export const DEFAULT_SETTINGS: GameSettings = {
  language: Language.EN,
  lookSensitivity: 1.0,
  graphicsQuality: GraphicsQuality.MEDIUM,
  masterVolume: 0.75,
  muted: false,
  invertY: false,
};

export class SaveManager {
  static loadSettings(): GameSettings {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw) as Partial<GameSettings>;
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  static saveSettings(settings: GameSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota failures gracefully
    }
  }

  static saveSlot(slotId: string, progress: GameProgressState): SaveSlotData {
    const payload: SaveSlotData = {
      slotId,
      savedAt: Date.now(),
      progress: {
        ...progress,
        playerTransform: { ...progress.playerTransform },
        collectedEvidence: [...progress.collectedEvidence],
        solvedPuzzles: [...progress.solvedPuzzles],
        discoveredConnections: [...progress.discoveredConnections],
        timelineOrder: [...progress.timelineOrder],
        talkedChoices: [...progress.talkedChoices],
        unlockedScenes: [...progress.unlockedScenes],
      },
    };
    try {
      localStorage.setItem(`${SAVE_PREFIX}${slotId}`, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
    return payload;
  }

  static loadSlot(slotId: string): SaveSlotData | null {
    try {
      const raw = localStorage.getItem(`${SAVE_PREFIX}${slotId}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SaveSlotData;
      if (!parsed || !parsed.progress) return null;
      return {
        ...parsed,
        progress: {
          ...INITIAL_PROGRESS_STATE,
          ...parsed.progress,
        },
      };
    } catch {
      return null;
    }
  }

  static listAllSlots(): Record<string, SaveSlotData | null> {
    const ids = ['autosave', 'slot_1', 'slot_2', 'slot_3'];
    const result: Record<string, SaveSlotData | null> = {};
    for (const id of ids) {
      result[id] = this.loadSlot(id);
    }
    return result;
  }

  static hasAnySave(): boolean {
    const slots = this.listAllSlots();
    return Object.values(slots).some(Boolean);
  }

  static getMostRecentSave(): SaveSlotData | null {
    const slots = Object.values(this.listAllSlots()).filter(
      (s): s is SaveSlotData => s !== null,
    );
    if (slots.length === 0) return null;
    slots.sort((a, b) => b.savedAt - a.savedAt);
    return slots[0];
  }
}
