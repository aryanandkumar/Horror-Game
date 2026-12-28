export type GamePhase =
  | 'loading'
  | 'menu'
  | 'playing'
  | 'paused'
  | 'jumpscare'
  | 'gameover'
  | 'victory';

export type Difficulty = 'normal' | 'nightmare';

export type FloorLevel = -1 | 0 | 1 | 2;

export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface GameSettings {
  masterVolume: number;
  musicVolume: number;
  voiceVolume: number;
  sfxVolume: number;
  muted: boolean;
  mouseSensitivity: number;
  touchSensitivity: number;
  joystickSensitivity: number;
  quality: GraphicsQuality;
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  masterVolume: 0.9,
  musicVolume: 0.72,
  voiceVolume: 1.0,
  sfxVolume: 0.85,
  muted: false,
  mouseSensitivity: 1.0,
  touchSensitivity: 1.0,
  joystickSensitivity: 1.0,
  quality: 'medium',
};

export interface SaveSummary {
  difficulty: Difficulty;
  floor: FloorLevel;
  roomName: string;
  placedRelicsCount: number;
  elapsedSeconds: number;
  savedAt: number;
}

export type ItemId =
  | 'chamber_key'
  | 'sanctum_key'
  | 'tahkhana_key'
  | 'kalash'
  | 'sindoor'
  | 'rudraksha'
  | 'granth';

export interface ItemMeta {
  id: ItemId;
  name: string;
  shortName: string;
  kind: 'key' | 'relic';
  description: string;
  accentColor: string;
}

export const ITEM_CATALOG: Record<ItemId, ItemMeta> = {
  chamber_key: {
    id: 'chamber_key',
    name: 'Chamber Key',
    shortName: 'Chamber Key',
    kind: 'key',
    description: 'Heavy brass key etched with a crescent moon. Unlocks Shayan Kaksha on the Ground Floor.',
    accentColor: '#eab308',
  },
  sanctum_key: {
    id: 'sanctum_key',
    name: 'Sanctum Key',
    shortName: 'Sanctum Key',
    kind: 'key',
    description: 'Blackened iron temple key. Unlocks Gupt Puja Kaksha on the Ground Floor.',
    accentColor: '#94a3b8',
  },
  tahkhana_key: {
    id: 'tahkhana_key',
    name: 'Tahkhana Key',
    shortName: 'Tahkhana Key',
    kind: 'key',
    description: 'Rusted dungeon key. Unlocks Kala Jadu Kaksha in the Basement.',
    accentColor: '#fb923c',
  },
  kalash: {
    id: 'kalash',
    name: 'Ganga Jal Kalash',
    shortName: 'Kalash',
    kind: 'relic',
    description: 'Sacred copper vessel filled with purifying river water.',
    accentColor: '#f59e0b',
  },
  sindoor: {
    id: 'sindoor',
    name: 'Lal Sindoor Bowl',
    shortName: 'Sindoor',
    kind: 'relic',
    description: 'Brass bowl of consecrated vermilion and turmeric.',
    accentColor: '#ef4444',
  },
  rudraksha: {
    id: 'rudraksha',
    name: 'Rudraksha Mala',
    shortName: 'Rudraksha',
    kind: 'relic',
    description: 'Ancient 108-bead rosary blessed against vengeful spirits.',
    accentColor: '#d97706',
  },
  granth: {
    id: 'granth',
    name: 'Tantra Granth',
    shortName: 'Granth',
    kind: 'relic',
    description: 'Palm-leaf exorcism scripture containing the final banishing mantra.',
    accentColor: '#fbbf24',
  },
};

export type RoomId =
  | 'exterior_road'
  | 'exterior_courtyard'
  | 'aangan'
  | 'shayan'
  | 'darbar'
  | 'rasoi'
  | 'foyer'
  | 'bhandar'
  | 'natya'
  | 'pustakalaya'
  | 'sanctum'
  | 'secret_library_alcove'
  | 'secret_west_passage'
  | 'upper_gallery'
  | 'rani_kaksha'
  | 'sangeet_sabha'
  | 'purani_chhat'
  | 'second_terrace'
  | 'second_library'
  | 'second_secret_chamber'
  | 'tahkhana_hall'
  | 'kala_jadu'
  | 'purana_cell'
  | 'secret_crypt';

export interface RoomInfo {
  id: RoomId;
  floor: FloorLevel;
  name: string;
  subtitle: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface MapDoorInfo {
  id: string;
  x: number;
  z: number;
  axis: 'x' | 'z';
  floor: FloorLevel;
  locked: boolean;
  sealed?: boolean;
  secret?: boolean;
  isOpen: boolean;
}

export interface LoreNote {
  id: string;
  title: string;
  body: string;
}

export type PlayerPromptTopic = 'where' | 'story' | 'leave' | 'forgive';

export interface HudSnapshot {
  phase: GamePhase;
  loadingLabel: string;
  loadingProgress: number;
  prana: number;
  maxPrana: number;
  stamina: number;
  flashlightOn: boolean;
  isHiding: boolean;
  isPointerLocked: boolean;
  currentFloor: FloorLevel;
  currentRoomName: string;
  currentRoomSubtitle: string;
  objectiveText: string;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  mapDoors: MapDoorInfo[];
  mapOpen: boolean;
  talkMenuOpen: boolean;
  inventory: (ItemId | null)[];
  selectedSlot: number;
  placedRelics: ItemId[];
  promptText: string | null;
  toastText: string | null;
  voiceSubtitle: string | null;
  activeNote: LoreNote | null;
  dangerLevel: number;
  manjulikaChasing: boolean;
  elapsedSeconds: number;
  timesHidden: number;
  muted: boolean;
  voiceStatus: 'ready' | 'fallback' | 'loading' | 'unavailable';
  settings: GameSettings;
  difficulty: Difficulty;
  saveSummary: SaveSummary | null;
  webglLost?: boolean;
}
