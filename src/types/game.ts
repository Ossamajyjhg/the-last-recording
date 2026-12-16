export enum Language {
  EN = 'en',
  AR = 'ar',
}

export enum SceneId {
  STATION = 'station',
  ARCHIVE = 'archive',
  BASEMENT = 'basement',
}

export enum ChapterId {
  CHAPTER_1 = 'chapter_1',
  CHAPTER_2 = 'chapter_2',
  CHAPTER_3 = 'chapter_3',
}

export enum EvidenceCategory {
  DOCUMENT = 'document',
  PHOTOGRAPH = 'photograph',
  AUDIO = 'audio',
  OBJECT = 'object',
  TESTIMONY = 'testimony',
  HISTORICAL = 'historical',
}

export enum GraphicsQuality {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export enum EndingId {
  COMPLETE_TRUTH = 'ending_a',
  CLOSED_FILE = 'ending_b',
  WRONG_CONCLUSION = 'ending_c',
}

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface EvidenceItem {
  id: string;
  code: string;
  category: EvidenceCategory;
  name: LocalizedText;
  description: LocalizedText;
  detailText: LocalizedText;
  location: LocalizedText;
  scene: SceneId;
  relatedCharacters: string[];
  relatedEvidence: string[];
  dateStamp?: string;
  isMisleading?: boolean;
  audioTapeId?: string;
}

export interface AudioSegment {
  startSec: number;
  endSec: number;
  speaker: LocalizedText;
  text: LocalizedText;
  isAnomaly?: boolean;
}

export interface AudioTape {
  id: string;
  evidenceId: string;
  title: LocalizedText;
  durationSec: number;
  anomalyRangeSec?: [number, number];
  extractedCode?: string;
  segments: AudioSegment[];
}

export interface PuzzleDefinition {
  id: string;
  scene: SceneId;
  type: 'code' | 'splice';
  title: LocalizedText;
  prompt: LocalizedText;
  solution: string;
  digits: number;
  hints: LocalizedText[];
  rewardEvidenceId?: string;
  unlocksScene?: SceneId;
  unlocksChapter?: ChapterId;
}

export interface BoardConnection {
  id: string;
  evidenceA: string;
  evidenceB: string;
  isContradiction: boolean;
  title: LocalizedText;
  explanation: LocalizedText;
  unlocksTheory?: LocalizedText;
}

export interface TimelineEvent {
  id: string;
  timeLabel: string;
  correctOrder: number;
  title: LocalizedText;
  summary: LocalizedText;
  requiredEvidenceId: string;
}

export interface CharacterProfile {
  id: string;
  name: LocalizedText;
  role: LocalizedText;
  summary: LocalizedText;
  motiveHint: LocalizedText;
}

export interface DialogueChoice {
  id: string;
  label: LocalizedText;
  response: LocalizedText;
  grantsEvidenceId?: string;
  requiresEvidenceId?: string;
}

export interface DialogueEncounter {
  id: string;
  characterId: string;
  scene: SceneId;
  greeting: LocalizedText;
  choices: DialogueChoice[];
}

export interface PlayerTransform {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
}

export interface GameSettings {
  language: Language;
  lookSensitivity: number; // 0.4 to 2.0
  graphicsQuality: GraphicsQuality;
  masterVolume: number; // 0 to 1
  muted: boolean;
  invertY: boolean;
}

export interface GameProgressState {
  chapter: ChapterId;
  scene: SceneId;
  playerTransform: PlayerTransform;
  collectedEvidence: string[];
  solvedPuzzles: string[];
  discoveredConnections: string[];
  timelineOrder: string[];
  timelineSolved: boolean;
  talkedChoices: string[];
  flashlightOn: boolean;
  unlockedScenes: SceneId[];
  endingUnlocked: EndingId | null;
  playtimeSeconds: number;
}

export interface SaveSlotData {
  slotId: string; // 'autosave' | 'slot_1' | 'slot_2' | 'slot_3'
  savedAt: number;
  progress: GameProgressState;
}
