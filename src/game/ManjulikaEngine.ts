import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HorrorAudioEngine } from './audioEngine';
import {
  AABB,
  buildHaveliWorld,
  DoorObject,
  FLOOR_HEIGHT,
  getFloorFromY,
  getRoomAt,
  getWalkableElevation,
  HaveliWorld,
  WaypointNode,
} from './haveliMap';
import {
  AlmirahRig,
  createCollectibleModel,
  createManjulikaModel,
  createPlayerCharacter,
  ManjulikaRig,
  PlayerRig,
} from './models';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import {
  DEFAULT_GAME_SETTINGS,
  Difficulty,
  GamePhase,
  GameSettings,
  GraphicsQuality,
  HudSnapshot,
  ITEM_CATALOG,
  ItemId,
  LoreNote,
  PlayerPromptTopic,
  SaveSummary,
} from './types';

const SETTINGS_STORAGE_KEY = 'manjulika_settings_v1';
const CHECKPOINT_STORAGE_KEY = 'manjulika_save_v1';

interface CheckpointData {
  difficulty: Difficulty;
  prana: number;
  maxPrana: number;
  playerX: number;
  playerY: number;
  playerZ: number;
  yaw: number;
  pitch: number;
  flashlightOn: boolean;
  inventory: (ItemId | null)[];
  selectedSlot: number;
  placedRelics: ItemId[];
  unlockedDoorIds: string[];
  collectedItemIds: ItemId[];
  elapsedSeconds: number;
  timesHidden: number;
  savedAt: number;
}

function detectRecommendedQuality(isSoftwareGl: boolean): GraphicsQuality {
  if (isSoftwareGl || typeof window === 'undefined') return 'low';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const minDim = Math.min(window.innerWidth || 800, window.innerHeight || 600);
  const maxDim = Math.max(window.innerWidth || 800, window.innerHeight || 600);

  let score = 0;
  if (cores >= 8) score += 2;
  else if (cores >= 4) score += 1;
  if (memory >= 8) score += 2;
  else if (memory >= 4) score += 1;
  if (!isCoarse) score += 2;
  else if (maxDim >= 1024) score += 1; // Tablets generally have stronger GPUs than compact phones
  if (minDim < 420 && memory <= 3) score -= 1;

  if (score >= 5) return 'high';
  if (score >= 2) return 'medium';
  return 'low';
}

function loadSavedSettings(isSoftwareGl: boolean): GameSettings {
  const recommended = detectRecommendedQuality(isSoftwareGl);
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GAME_SETTINGS, quality: recommended };
    const parsed = JSON.parse(raw) as Partial<GameSettings> & { quality?: string };
    let quality: GraphicsQuality = recommended;
    if (parsed.quality === 'low' || parsed.quality === 'medium' || parsed.quality === 'high') {
      quality = parsed.quality;
    } else if (parsed.quality === 'balanced') {
      quality = 'medium';
    }
    return {
      masterVolume:
        typeof parsed.masterVolume === 'number'
          ? THREE.MathUtils.clamp(parsed.masterVolume, 0, 1)
          : DEFAULT_GAME_SETTINGS.masterVolume,
      musicVolume:
        typeof parsed.musicVolume === 'number'
          ? THREE.MathUtils.clamp(parsed.musicVolume, 0, 1)
          : DEFAULT_GAME_SETTINGS.musicVolume,
      voiceVolume:
        typeof parsed.voiceVolume === 'number'
          ? THREE.MathUtils.clamp(parsed.voiceVolume, 0, 1)
          : DEFAULT_GAME_SETTINGS.voiceVolume,
      sfxVolume:
        typeof parsed.sfxVolume === 'number'
          ? THREE.MathUtils.clamp(parsed.sfxVolume, 0, 1)
          : DEFAULT_GAME_SETTINGS.sfxVolume,
      muted: Boolean(parsed.muted),
      mouseSensitivity:
        typeof parsed.mouseSensitivity === 'number'
          ? THREE.MathUtils.clamp(parsed.mouseSensitivity, 0.4, 2.2)
          : DEFAULT_GAME_SETTINGS.mouseSensitivity,
      touchSensitivity:
        typeof parsed.touchSensitivity === 'number'
          ? THREE.MathUtils.clamp(parsed.touchSensitivity, 0.4, 2.2)
          : DEFAULT_GAME_SETTINGS.touchSensitivity,
      joystickSensitivity:
        typeof parsed.joystickSensitivity === 'number'
          ? THREE.MathUtils.clamp(parsed.joystickSensitivity, 0.5, 1.8)
          : DEFAULT_GAME_SETTINGS.joystickSensitivity,
      quality,
    };
  } catch {
    return { ...DEFAULT_GAME_SETTINGS, quality: recommended };
  }
}

function saveSettings(settings: GameSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function loadCheckpointData(): CheckpointData | null {
  try {
    const raw = window.localStorage.getItem(CHECKPOINT_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<CheckpointData>;
    if (
      typeof data.playerX !== 'number' ||
      typeof data.playerY !== 'number' ||
      typeof data.playerZ !== 'number' ||
      !Array.isArray(data.inventory) ||
      !Array.isArray(data.placedRelics)
    ) {
      return null;
    }
    return {
      difficulty: data.difficulty === 'nightmare' ? 'nightmare' : 'normal',
      prana: typeof data.prana === 'number' ? Math.max(1, data.prana) : 3,
      maxPrana: typeof data.maxPrana === 'number' ? Math.max(2, data.maxPrana) : 3,
      playerX: data.playerX,
      playerY: data.playerY,
      playerZ: data.playerZ,
      yaw: typeof data.yaw === 'number' ? data.yaw : 0,
      pitch: typeof data.pitch === 'number' ? THREE.MathUtils.clamp(data.pitch, -1.35, 1.35) : 0,
      flashlightOn: typeof data.flashlightOn === 'boolean' ? data.flashlightOn : true,
      inventory: [
        (data.inventory[0] as ItemId | null) ?? null,
        (data.inventory[1] as ItemId | null) ?? null,
        (data.inventory[2] as ItemId | null) ?? null,
      ],
      selectedSlot: typeof data.selectedSlot === 'number' ? THREE.MathUtils.clamp(data.selectedSlot, 0, 2) : 0,
      placedRelics: data.placedRelics as ItemId[],
      unlockedDoorIds: Array.isArray(data.unlockedDoorIds) ? data.unlockedDoorIds : [],
      collectedItemIds: Array.isArray(data.collectedItemIds) ? (data.collectedItemIds as ItemId[]) : [],
      elapsedSeconds: typeof data.elapsedSeconds === 'number' ? Math.max(0, data.elapsedSeconds) : 0,
      timesHidden: typeof data.timesHidden === 'number' ? Math.max(0, data.timesHidden) : 0,
      savedAt: typeof data.savedAt === 'number' ? data.savedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

function summarizeCheckpoint(data: CheckpointData | null): SaveSummary | null {
  if (!data) return null;
  const floor = getFloorFromY(data.playerY - PLAYER_EYE_Y);
  const room = getRoomAt(data.playerX, data.playerZ, floor);
  return {
    difficulty: data.difficulty,
    floor,
    roomName: room.name,
    placedRelicsCount: data.placedRelics.length,
    elapsedSeconds: data.elapsedSeconds,
    savedAt: data.savedAt,
  };
}

function writeCheckpointData(data: CheckpointData): void {
  try {
    window.localStorage.setItem(CHECKPOINT_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function clearCheckpointData(): void {
  try {
    window.localStorage.removeItem(CHECKPOINT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

const PLAYER_EYE_Y = 1.68;
const PLAYER_RADIUS = 0.38;
const WALK_SPEED = 3.25;
const SPRINT_SPEED = 5.35;
const GRAVITY = 18.5;
const FIXED_DT = 1 / 60;
const MAX_PHYSICS_STEPS = 4;
const CAMERA_MIN_DIST = 1.45;
const CAMERA_MAX_DIST = 3.85;
const CAMERA_PRESETS: Record<'close' | 'normal' | 'wide', number> = {
  close: 1.85,
  normal: 2.55,
  wide: 3.45,
};

// Pre-allocated math helpers (zero GC inside frame loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _rayOrigin = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _camPivot = new THREE.Vector3();
const _shoulderPivot = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _torchPos = new THREE.Vector3();
const _torchAim = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class ManjulikaEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private textures: ProceduralTextureSet;
  private audio: HorrorAudioEngine;

  private world!: HaveliWorld;
  private manjulika!: ManjulikaRig;
  private playerRig!: PlayerRig;
  private flashlight!: THREE.SpotLight;
  private flashlightBounce!: THREE.PointLight;
  private flashlightTarget!: THREE.Object3D;
  private flashlightSwayX = 0;
  private flashlightSwayY = 0;
  private moonFill!: THREE.HemisphereLight;
  private occluderMeshes: THREE.Object3D[] = [];
  private interactableMeshes: THREE.Object3D[] = [];

  private frameId = 0;
  private disposed = false;
  private webglLost = false;
  private isPageHidden = false;
  private physicsAccumulator = 0;
  private orientationTimer: number | null = null;
  private dustTotalCount = 0;
  private emberTotalCount = 0;
  private activeDustCount = 0;
  private activeEmberCount = 0;
  private diyaLightsEnabled = true;
  private clock = new THREE.Clock();

  // Game State
  private phase: GamePhase = 'loading';
  private loadingLabel = 'Preparing Rajgarh Haveli...';
  private loadingProgress = 12;
  private saveSummary: SaveSummary | null = null;
  private difficulty: Difficulty = 'normal';
  private settings: GameSettings = { ...DEFAULT_GAME_SETTINGS };
  private prana = 3;
  private maxPrana = 3;
  private stamina = 100;
  private flashlightOn = true;
  private isHiding = false;
  private currentAlmirah: AlmirahRig | null = null;
  private sawPlayerHide = false;

  private inventory: (ItemId | null)[] = [null, null, null];
  private selectedSlot = 0;
  private placedRelics: ItemId[] = [];
  private activeNote: LoreNote | null = null;
  private mapOpen = false;
  private talkMenuOpen = false;
  private toastText: string | null = null;
  private toastTimer = 0;
  private voiceSubtitle: string | null = null;
  private voiceSubtitleTimer = 0;
  private promptText: string | null = null;
  private elapsedSeconds = 0;
  private timesHidden = 0;
  private graceTimer = 0;
  private jumpscareTimer = 0;
  private victoryTimer = 0;

  // Player kinematics & third-person camera state
  private playerPos = new THREE.Vector3(0, PLAYER_EYE_Y, 4.4);
  private playerVelX = 0;
  private playerVelY = 0;
  private playerVelZ = 0;
  private bodyYaw = 0;
  private walkCycle = 0;
  private lastStrideSign = 1;
  private bobAmp = 0;
  private yaw = 0;
  private pitch = -0.06;
  private headBobPhase = 0;
  private cameraPreset: 'close' | 'normal' | 'wide' = 'normal';
  private targetCamDist = CAMERA_PRESETS.normal;
  private currentCamDist = CAMERA_PRESETS.normal;
  private smoothPivot = new THREE.Vector3(0, 1.48, 4.4);
  private smoothCamPos = new THREE.Vector3(0.4, 2.0, 6.9);
  private camInitialized = false;
  private isPointerLocked = false;
  private isDraggingLook = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Input state
  private keys: Record<string, boolean> = {};
  private touchMoveX = 0;
  private touchMoveY = 0;
  private touchSprint = false;
  private isTouchDevice = false;
  private raycaster = new THREE.Raycaster();
  private centerNDC = new THREE.Vector2(0, 0);
  private currentTarget: { type: string; id?: string; label: string } | null = null;

  // Manjulika AI State
  private aiState: 'patrol' | 'investigate' | 'chase' = 'patrol';
  private manjulikaPos = new THREE.Vector3(-12, 0, -12);
  private manjulikaYaw = 0;
  private currentWaypointId = 8;
  private targetWaypointId = 6;
  private investigatePos = new THREE.Vector3();
  private chaseLoseTimer = 0;
  private dangerLevel = 0;
  private lastHudEmit = 0;

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);
    this.settings = loadSavedSettings(this.isSoftwareGl);
    this.saveSummary = summarizeCheckpoint(loadCheckpointData());
    this.audio = new HorrorAudioEngine();
    this.audio.setVolumes({
      master: this.settings.masterVolume,
      music: this.settings.musicVolume,
      voice: this.settings.voiceVolume,
      sfx: this.settings.sfxVolume,
      muted: this.settings.muted,
    });

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && this.settings.quality === 'high',
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // Scene & Environment
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060508);
    this.scene.fog = new THREE.FogExp2(0x060508, 0.056);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Camera
    const aspect = (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(68, aspect, 0.1, 60);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    // Textures & Warm/Cool Cinematic Lighting Rig
    this.loadingLabel = 'Crafting stone & carved teak surfaces...';
    this.loadingProgress = 32;
    this.textures = createProceduralTextures(this.renderer);
    this.moonFill = new THREE.HemisphereLight(0x415075, 0x1c120d, 0.56);
    this.scene.add(this.moonFill);

    const moonKey = new THREE.DirectionalLight(0x7c93c4, 0.48);
    moonKey.position.set(-4, 14, 6);
    this.scene.add(moonKey);

    // Player Flashlight / Brass Torch + Soft Bounce Fill (world-space so it emits from 3D character's torch!)
    this.flashlight = new THREE.SpotLight(0xffe4b8, 5.2, 24, Math.PI / 4.8, 0.56, 1.25);
    this.flashlight.castShadow = !this.isSoftwareGl && this.settings.quality === 'high';
    this.flashlight.shadow.mapSize.width = 512;
    this.flashlight.shadow.mapSize.height = 512;
    this.flashlight.shadow.bias = -0.0008;
    this.flashlight.shadow.normalBias = 0.02;
    this.flashlightTarget = new THREE.Object3D();
    this.flashlightTarget.position.set(0, 1.4, -2);
    this.flashlightBounce = new THREE.PointLight(0xffdfb0, 0.85, 5.6, 1.9);
    this.flashlightBounce.position.set(0, 1.4, 4.0);
    this.scene.add(this.flashlight);
    this.scene.add(this.flashlightTarget);
    this.scene.add(this.flashlightBounce);
    this.flashlight.target = this.flashlightTarget;

    // Build initial world
    this.loadingLabel = 'Constructing Rajgarh Haveli...';
    this.loadingProgress = 68;
    this.rebuildWorld();
    this.applyQualitySettings(this.settings.quality);

    this.loadingLabel = 'Lighting diyas and sacred havan...';
    this.loadingProgress = 90;
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.loadingProgress = 100;
    this.bindEvents();
    this.phase = 'menu';
    this.emitHud(true);
    this.clock.start();
    this.tick();
  }

  private disposeObject3D(root: THREE.Object3D): void {
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) {
        mesh.geometry.dispose();
      }
      if (mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    });
  }

  private rebuildWorld(): void {
    if (this.world) {
      this.scene.remove(this.world.root);
      this.disposeObject3D(this.world.root);
    }
    if (this.manjulika) {
      this.scene.remove(this.manjulika.group);
      this.disposeObject3D(this.manjulika.group);
    }
    if (this.playerRig) {
      this.scene.remove(this.playerRig.group);
      this.disposeObject3D(this.playerRig.group);
    }

    this.world = buildHaveliWorld(this.textures);
    this.scene.add(this.world.root);

    const dustAttr = this.world.dustPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    const emberAttr = this.world.emberPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    this.dustTotalCount = dustAttr.count;
    this.emberTotalCount = emberAttr.count;
    this.activeDustCount = this.dustTotalCount;
    this.activeEmberCount = this.emberTotalCount;

    this.manjulika = createManjulikaModel(this.textures);
    this.scene.add(this.manjulika.group);

    this.playerRig = createPlayerCharacter(this.textures);
    this.playerRig.group.position.set(
      this.playerPos.x,
      this.playerPos.y - PLAYER_EYE_Y,
      this.playerPos.z
    );
    this.playerRig.group.rotation.y = this.bodyYaw;
    this.scene.add(this.playerRig.group);

    // Collect occluder meshes (solid walls, slabs, closed doors — excluding player & decals)
    this.occluderMeshes = [];
    this.world.root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && mesh.material instanceof THREE.MeshStandardMaterial) {
        this.occluderMeshes.push(obj);
      }
    });

    this.refreshInteractables();
  }

  private refreshInteractables(): void {
    this.interactableMeshes = [];
    this.world.doors.forEach((d) => this.interactableMeshes.push(d.interactMesh));
    this.world.almirahs.forEach((a) => this.interactableMeshes.push(a.interactMesh));
    this.world.collectibles.forEach((c) => {
      if (!c.collected) this.interactableMeshes.push(c.interactMesh);
    });
    this.world.notes.forEach((n) => this.interactableMeshes.push(n.interactMesh));
    this.interactableMeshes.push(this.world.havanInteractMesh);
  }

  private applyQualitySettings(quality: GraphicsQuality): void {
    const dustMat = this.world?.dustPoints.material as THREE.PointsMaterial | undefined;
    const emberMat = this.world?.emberPoints.material as THREE.PointsMaterial | undefined;

    if (this.isSoftwareGl || quality === 'low') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.renderer.toneMappingExposure = 1.28;
      if (this.flashlight) this.flashlight.castShadow = false;
      if (this.moonFill) this.moonFill.intensity = 0.68;
      this.diyaLightsEnabled = false;
      this.activeDustCount = Math.floor(this.dustTotalCount * 0.25);
      this.activeEmberCount = Math.floor(this.emberTotalCount * 0.45);
      if (dustMat) dustMat.opacity = 0.28;
      if (emberMat) emberMat.opacity = 0.65;
    } else if (quality === 'medium') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
      this.renderer.shadowMap.enabled = false;
      this.renderer.toneMappingExposure = 1.24;
      if (this.flashlight) this.flashlight.castShadow = false;
      if (this.moonFill) this.moonFill.intensity = 0.60;
      this.diyaLightsEnabled = true;
      this.activeDustCount = Math.floor(this.dustTotalCount * 0.65);
      this.activeEmberCount = Math.floor(this.emberTotalCount * 0.78);
      if (dustMat) dustMat.opacity = 0.44;
      if (emberMat) emberMat.opacity = 0.85;
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.toneMappingExposure = 1.22;
      if (this.flashlight) this.flashlight.castShadow = true;
      if (this.moonFill) this.moonFill.intensity = 0.56;
      this.diyaLightsEnabled = true;
      this.activeDustCount = this.dustTotalCount;
      this.activeEmberCount = this.emberTotalCount;
      if (dustMat) dustMat.opacity = 0.58;
      if (emberMat) emberMat.opacity = 0.95;
    }

    if (this.world) {
      this.world.dustPoints.geometry.setDrawRange(0, this.activeDustCount);
      this.world.emberPoints.geometry.setDrawRange(0, this.activeEmberCount);
      for (const d of this.world.diyaFlames) {
        if (d.light) d.light.visible = this.diyaLightsEnabled;
      }
    }
    if (this.camera) {
      this.onResize();
    }
  }

  public updateSettings(partial: Partial<GameSettings>): void {
    this.settings = { ...this.settings, ...partial };
    saveSettings(this.settings);
    this.audio.setVolumes({
      master: this.settings.masterVolume,
      music: this.settings.musicVolume,
      voice: this.settings.voiceVolume,
      sfx: this.settings.sfxVolume,
      muted: this.settings.muted,
    });
    if (partial.quality) {
      this.applyQualitySettings(partial.quality);
    }
    this.emitHud(true);
  }

  private saveCheckpoint(): void {
    if (!this.world) return;
    if (this.phase === 'gameover' || this.phase === 'victory') return;
    const unlockedDoorIds = this.world.doors
      .filter((d) => !d.lockedBy && !d.sealed && (d.id === 'door_shayan' || d.id === 'door_sanctum' || d.id === 'door_base_kalajadu'))
      .map((d) => d.id);
    const collectedItemIds = this.world.collectibles
      .filter((c) => c.collected)
      .map((c) => c.itemId);

    const data: CheckpointData = {
      difficulty: this.difficulty,
      prana: this.prana,
      maxPrana: this.maxPrana,
      playerX: this.playerPos.x,
      playerY: this.playerPos.y,
      playerZ: this.playerPos.z,
      yaw: this.yaw,
      pitch: this.pitch,
      flashlightOn: this.flashlightOn,
      inventory: [...this.inventory],
      selectedSlot: this.selectedSlot,
      placedRelics: [...this.placedRelics],
      unlockedDoorIds,
      collectedItemIds,
      elapsedSeconds: this.elapsedSeconds,
      timesHidden: this.timesHidden,
      savedAt: Date.now(),
    };
    writeCheckpointData(data);
    this.saveSummary = summarizeCheckpoint(data);
  }

  public manualSaveCheckpoint(): void {
    if (this.phase !== 'playing' && this.phase !== 'paused') return;
    this.saveCheckpoint();
    this.showToast('Checkpoint saved.', 2.2);
    this.emitHud(true);
  }

  private clearCheckpoint(): void {
    clearCheckpointData();
    this.saveSummary = null;
  }

  public startNewGame(difficulty: Difficulty): void {
    void this.audio.unlock();
    this.audio.resetForNewGame();
    this.clearCheckpoint();
    this.difficulty = difficulty;
    this.prana = difficulty === 'nightmare' ? 2 : 3;
    this.maxPrana = this.prana;
    this.stamina = 100;
    this.flashlightOn = true;
    this.flashlight.intensity = 4.4;
    if (this.flashlightBounce) this.flashlightBounce.intensity = 0.65;
    this.isHiding = false;
    this.currentAlmirah = null;
    this.sawPlayerHide = false;
    this.inventory = [null, null, null];
    this.selectedSlot = 0;
    this.placedRelics = [];
    this.activeNote = null;
    this.mapOpen = false;
    this.talkMenuOpen = false;
    this.elapsedSeconds = 0;
    this.timesHidden = 0;
    this.graceTimer = 2.0;
    this.jumpscareTimer = 0;
    this.victoryTimer = 0;
    this.dangerLevel = 0;
    this.playerVelX = 0;
    this.playerVelY = 0;
    this.playerVelZ = 0;
    this.bobAmp = 0;
    this.walkCycle = 0;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchSprint = false;

    this.playerPos.set(0, PLAYER_EYE_Y, 4.4);
    this.yaw = 0;
    this.bodyYaw = 0;
    this.pitch = -0.06;
    this.currentCamDist = this.targetCamDist;
    this.camInitialized = false;
    this.camera.fov = 70;
    this.camera.updateProjectionMatrix();

    this.rebuildWorld();
    this.applyQualitySettings(this.settings.quality);

    // Reset Manjulika far away in Bhandar Ghar / Natya
    this.aiState = 'patrol';
    this.currentWaypointId = 8;
    this.targetWaypointId = 6;
    this.manjulikaPos.copy(this.world.waypoints[8].pos);
    this.manjulika.group.position.copy(this.manjulikaPos);
    this.manjulika.group.scale.set(1, 1, 1);
    this.manjulika.group.visible = true;

    this.phase = 'playing';
    this.showToast('Explore all 3 floors, find the 4 Sacred Relics, and offer them at the Havan Kund.', 4.5);
    this.requestPointerLockSafe();
    this.emitHud(true);
  }

  public continueGame(): void {
    const saved = loadCheckpointData();
    if (!saved) {
      this.startNewGame(this.difficulty);
      return;
    }

    void this.audio.unlock();
    this.audio.resetForNewGame();

    this.difficulty = saved.difficulty;
    this.prana = Math.min(saved.prana, saved.maxPrana);
    this.maxPrana = saved.maxPrana;
    this.stamina = 100;
    this.flashlightOn = saved.flashlightOn;
    this.flashlight.intensity = saved.flashlightOn ? 4.4 : 0;
    if (this.flashlightBounce) this.flashlightBounce.intensity = saved.flashlightOn ? 0.65 : 0;
    this.isHiding = false;
    this.currentAlmirah = null;
    this.sawPlayerHide = false;
    this.inventory = [...saved.inventory];
    this.selectedSlot = saved.selectedSlot;
    this.placedRelics = [...saved.placedRelics];
    this.activeNote = null;
    this.mapOpen = false;
    this.talkMenuOpen = false;
    this.elapsedSeconds = saved.elapsedSeconds;
    this.timesHidden = saved.timesHidden;
    this.graceTimer = 2.5;
    this.jumpscareTimer = 0;
    this.victoryTimer = 0;
    this.dangerLevel = 0;
    this.playerVelX = 0;
    this.playerVelY = 0;
    this.playerVelZ = 0;
    this.bobAmp = 0;
    this.walkCycle = 0;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchSprint = false;

    this.playerPos.set(saved.playerX, saved.playerY, saved.playerZ);
    this.yaw = saved.yaw;
    this.bodyYaw = saved.yaw;
    this.pitch = THREE.MathUtils.clamp(saved.pitch, -0.78, 0.92);
    this.currentCamDist = this.targetCamDist;
    this.camInitialized = false;
    this.camera.fov = 70;
    this.camera.updateProjectionMatrix();

    this.rebuildWorld();
    this.applyQualitySettings(this.settings.quality);

    // Restore unlocked doors
    for (const doorId of saved.unlockedDoorIds) {
      const door = this.world.doors.find((d) => d.id === doorId);
      if (door) {
        door.lockedBy = null;
        if (door.padlockMesh) door.padlockMesh.visible = false;
      }
    }

    // Restore collected items
    for (const itemId of saved.collectedItemIds) {
      const col = this.world.collectibles.find((c) => c.itemId === itemId && !c.collected);
      if (col) {
        col.collected = true;
        col.group.visible = false;
        this.world.root.remove(col.interactMesh);
      }
    }
    this.refreshInteractables();

    // Restore offered relic meshes on Havan Kund corner pedestals
    saved.placedRelics.forEach((relicId, slotIdx) => {
      const ped = this.world.havanKund.pedestalMeshes[slotIdx];
      if (ped) {
        const displayMesh = createCollectibleModel(relicId, this.textures);
        displayMesh.position.set(0, 0.6, 0);
        displayMesh.scale.setScalar(0.85);
        ped.add(displayMesh);
      }
    });

    // Place Manjulika at a safe distant waypoint
    this.aiState = 'patrol';
    let bestWp = this.world.waypoints[8];
    let bestDist = -1;
    for (const wp of this.world.waypoints) {
      const d = wp.pos.distanceToSquared(this.playerPos);
      if (d > bestDist && !this.isWaypointDoorLocked(wp)) {
        bestDist = d;
        bestWp = wp;
      }
    }
    this.currentWaypointId = bestWp.id;
    this.targetWaypointId = bestWp.neighbors[0] ?? bestWp.id;
    this.manjulikaPos.copy(bestWp.pos);
    this.manjulika.group.position.copy(this.manjulikaPos);
    this.manjulika.group.scale.set(1, 1, 1);
    this.manjulika.group.visible = true;

    this.phase = 'playing';
    this.showToast(`Resumed at ${getRoomAt(this.playerPos.x, this.playerPos.z, getFloorFromY(this.playerPos.y - PLAYER_EYE_Y)).name}.`, 3.2);
    this.requestPointerLockSafe();
    this.emitHud(true);
  }

  public resumeGame(): void {
    if (this.phase !== 'paused') return;
    void this.audio.unlock();
    this.audio.setPaused(false);
    this.phase = 'playing';
    this.requestPointerLockSafe();
    this.emitHud(true);
  }

  public pauseGame(): void {
    if (this.phase !== 'playing') return;
    this.saveCheckpoint();
    this.phase = 'paused';
    this.audio.setPaused(true);
    this.mapOpen = false;
    this.talkMenuOpen = false;
    this.keys = {};
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchSprint = false;
    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock();
    }
    this.emitHud(true);
  }

  public returnToMenu(): void {
    this.phase = 'menu';
    this.audio.setPaused(false);
    this.audio.stopActiveVoice();
    this.keys = {};
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchSprint = false;
    this.activeNote = null;
    this.mapOpen = false;
    this.talkMenuOpen = false;
    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock();
    }
    this.emitHud(true);
  }

  public toggleMute(): void {
    void this.audio.unlock();
    const nextMuted = !this.audio.isMuted();
    this.settings = { ...this.settings, muted: nextMuted };
    saveSettings(this.settings);
    this.audio.setMuted(nextMuted);
    this.emitHud(true);
  }

  public selectSlot(index: number): void {
    if (index >= 0 && index < 3) {
      this.selectedSlot = index;
      this.emitHud(true);
    }
  }

  public closeActiveNote(): void {
    if (!this.activeNote) return;
    this.activeNote = null;
    this.requestPointerLockSafe();
    this.emitHud(true);
  }

  public setMapOpen(open: boolean): void {
    if (this.phase !== 'playing') return;
    this.mapOpen = open;
    if (open) {
      this.talkMenuOpen = false;
      this.keys = {};
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock();
      }
    } else {
      this.requestPointerLockSafe();
    }
    this.emitHud(true);
  }

  public toggleMap(): void {
    this.setMapOpen(!this.mapOpen);
  }

  public setTalkMenuOpen(open: boolean): void {
    if (this.phase !== 'playing') return;
    this.talkMenuOpen = open;
    if (open) {
      this.mapOpen = false;
      this.keys = {};
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock();
      }
    } else {
      this.requestPointerLockSafe();
    }
    this.emitHud(true);
  }

  public toggleTalkMenu(): void {
    this.setTalkMenuOpen(!this.talkMenuOpen);
  }

  public talkToManjulika(topic: PlayerPromptTopic): void {
    if (this.phase !== 'playing') return;
    void this.audio.unlock();
    this.talkMenuOpen = false;
    const dist = this.manjulikaPos.distanceTo(this.playerPos);
    const prox = THREE.MathUtils.clamp(1 - dist / 22, 0, 1);
    const reply = this.audio.respondToPlayer(topic, prox);
    this.showVoiceSubtitle(reply, 5.2);

    const playerHiddenSafe = this.isHiding && !this.sawPlayerHide;
    if (!playerHiddenSafe && this.aiState !== 'chase') {
      this.aiState = 'investigate';
      this.investigatePos.set(
        this.playerPos.x,
        this.playerPos.y - PLAYER_EYE_Y,
        this.playerPos.z
      );
    }
    this.requestPointerLockSafe();
    this.emitHud(true);
  }

  public setTouchMove(x: number, y: number): void {
    this.touchMoveX = THREE.MathUtils.clamp(x, -1, 1);
    this.touchMoveY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public setTouchSprint(active: boolean): void {
    this.touchSprint = active;
  }

  public toggleFlashlight(): void {
    if (this.phase !== 'playing') return;
    this.flashlightOn = !this.flashlightOn;
    this.audio.playFlashlightClick();
    this.emitHud(true);
  }

  public addLookDelta(dx: number, dy: number): void {
    if (this.phase !== 'playing' || this.activeNote || this.mapOpen || this.talkMenuOpen) return;
    const baseSens = this.isTouchDevice ? 0.0052 : 0.0022;
    const userSens = this.isTouchDevice
      ? this.settings.touchSensitivity
      : this.settings.mouseSensitivity;
    const sensitivity = baseSens * userSens;
    this.yaw -= dx * sensitivity;
    this.pitch -= dy * sensitivity;

    if (this.isHiding && this.currentAlmirah) {
      const base = this.currentAlmirah.lookAngle;
      const diff = Math.atan2(Math.sin(this.yaw - base), Math.cos(this.yaw - base));
      const clamped = THREE.MathUtils.clamp(diff, -0.58, 0.58);
      this.yaw = base + clamped;
      this.pitch = THREE.MathUtils.clamp(this.pitch, -0.45, 0.45);
    } else {
      this.pitch = THREE.MathUtils.clamp(this.pitch, -0.78, 0.92);
    }
  }

  public requestPointerLockSafe(): void {
    if (this.isTouchDevice) return;
    try {
      const el = this.renderer.domElement;
      if (document.pointerLockElement !== el && el.requestPointerLock) {
        const res = el.requestPointerLock() as unknown as Promise<void> | undefined;
        if (res && typeof res.catch === 'function') {
          res.catch(() => {
            // Iframe fallback: drag-to-look + arrow keys remain active
          });
        }
      }
    } catch {
      // Ignore pointer lock rejection in sandboxed environments
    }
  }

  private showToast(msg: string, duration = 3.0): void {
    this.toastText = msg;
    this.toastTimer = duration;
    this.emitHud(true);
  }

  private showVoiceSubtitle(sub: string | null, duration = 4.2): void {
    if (!sub) return;
    this.voiceSubtitle = sub;
    this.voiceSubtitleTimer = duration;
    this.emitHud(true);
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('orientationchange', this.onOrientationChange);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('pagehide', this.onPageHide);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('touchstart', this.onTouchWakeAudio, { passive: true });

    const canvas = this.renderer.domElement;
    canvas.addEventListener('mousedown', this.onCanvasMouseDown);
    canvas.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('mouseup', this.onMouseUp);
    canvas.addEventListener('webglcontextlost', this.onContextLost);
    canvas.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private unbindEvents(): void {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('orientationchange', this.onOrientationChange);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('pagehide', this.onPageHide);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('touchstart', this.onTouchWakeAudio);

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('mousedown', this.onCanvasMouseDown);
    canvas.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('mouseup', this.onMouseUp);
    canvas.removeEventListener('webglcontextlost', this.onContextLost);
    canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
  }

  private onTouchWakeAudio = () => {
    if (this.phase === 'playing') {
      this.audio.resumeFromBackground();
    }
  };

  private onWindowBlur = () => {
    // Prevent stuck keys or movement when switching apps/windows
    this.keys = {};
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchSprint = false;
  };

  private onPageHide = () => {
    if (this.phase === 'playing') {
      this.saveCheckpoint();
    }
    this.audio.suspendForBackground();
  };

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.isPageHidden = true;
      this.onWindowBlur();
      if (this.phase === 'playing') {
        this.saveCheckpoint();
      }
      this.audio.suspendForBackground();
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
    } else {
      this.isPageHidden = false;
      this.clock.getDelta(); // Flush huge background delta spike
      this.physicsAccumulator = 0;
      this.onResize();
      if (this.phase === 'playing' || this.phase === 'menu') {
        this.audio.resumeFromBackground();
      }
      if (!this.disposed && !this.webglLost) {
        this.tick();
      }
    }
  };

  private onOrientationChange = () => {
    this.onResize();
    if (this.orientationTimer !== null) {
      window.clearTimeout(this.orientationTimer);
    }
    // Re-measure after mobile browser chrome settles post-rotation
    this.orientationTimer = window.setTimeout(() => {
      this.orientationTimer = null;
      if (!this.disposed) this.onResize();
    }, 220);
  };

  private onWheel = (e: WheelEvent) => {
    if (this.phase !== 'playing' || this.isHiding || this.activeNote || this.mapOpen || this.talkMenuOpen) {
      return;
    }
    this.targetCamDist = THREE.MathUtils.clamp(
      this.targetCamDist + e.deltaY * 0.0022,
      CAMERA_MIN_DIST,
      CAMERA_MAX_DIST
    );
  };

  public cycleCameraPreset(): void {
    if (this.phase !== 'playing') return;
    if (this.cameraPreset === 'normal') {
      this.cameraPreset = 'close';
    } else if (this.cameraPreset === 'close') {
      this.cameraPreset = 'wide';
    } else {
      this.cameraPreset = 'normal';
    }
    this.targetCamDist = CAMERA_PRESETS[this.cameraPreset];
    const label =
      this.cameraPreset === 'close'
        ? 'Camera: Close Shoulder'
        : this.cameraPreset === 'wide'
          ? 'Camera: Wide Third-Person'
          : 'Camera: Standard Third-Person';
    this.showToast(label, 1.8);
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.webglLost = true;
    this.onWindowBlur();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.emitHud(true);
  };

  private onContextRestored = () => {
    this.webglLost = false;
    this.rebuildWorld();
    this.applyQualitySettings(this.settings.quality);
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
    this.clock.getDelta();
    this.physicsAccumulator = 0;
    this.emitHud(true);
    if (!this.disposed && !this.isPageHidden) {
      this.tick();
    }
  };

  private onResize = () => {
    if (!this.camera || !this.renderer) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onPointerLockChange = () => {
    this.isPointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.emitHud(true);
  };

  private onCanvasMouseDown = (e: MouseEvent) => {
    if (this.phase !== 'playing' || this.activeNote || this.mapOpen || this.talkMenuOpen) return;
    void this.audio.unlock();
    if (!this.isPointerLocked) {
      this.requestPointerLockSafe();
      this.isDraggingLook = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    } else if (e.button === 0) {
      this.triggerInteract();
    }
  };

  private onMouseUp = () => {
    this.isDraggingLook = false;
  };

  private onMouseMove = (e: MouseEvent) => {
    if (this.phase !== 'playing' || this.activeNote || this.mapOpen || this.talkMenuOpen) return;

    let dx = 0;
    let dy = 0;
    if (this.isPointerLocked) {
      dx = e.movementX;
      dy = e.movementY;
    } else if (this.isDraggingLook) {
      dx = e.clientX - this.lastPointerX;
      dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    } else {
      return;
    }

    const sensitivity = 0.0022 * this.settings.mouseSensitivity;
    this.yaw -= dx * sensitivity;
    this.pitch -= dy * sensitivity;

    if (this.isHiding && this.currentAlmirah) {
      // Constrain peek angle inside Almirah
      const base = this.currentAlmirah.lookAngle;
      const diff = Math.atan2(Math.sin(this.yaw - base), Math.cos(this.yaw - base));
      const clamped = THREE.MathUtils.clamp(diff, -0.58, 0.58);
      this.yaw = base + clamped;
      this.pitch = THREE.MathUtils.clamp(this.pitch, -0.45, 0.45);
    } else {
      this.pitch = THREE.MathUtils.clamp(this.pitch, -0.78, 0.92);
    }
  };

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;

    if (this.activeNote) {
      if (e.code === 'Escape' || e.code === 'KeyE') {
        e.preventDefault();
        this.closeActiveNote();
      }
      return;
    }

    if (this.mapOpen) {
      if (e.code === 'Escape' || e.code === 'KeyM') {
        e.preventDefault();
        this.setMapOpen(false);
      }
      return;
    }

    if (this.talkMenuOpen) {
      if (e.code === 'Escape' || e.code === 'KeyV') {
        e.preventDefault();
        this.setTalkMenuOpen(false);
      } else if (e.code === 'Digit1') {
        this.talkToManjulika('where');
      } else if (e.code === 'Digit2') {
        this.talkToManjulika('story');
      } else if (e.code === 'Digit3') {
        this.talkToManjulika('leave');
      } else if (e.code === 'Digit4') {
        this.talkToManjulika('forgive');
      }
      return;
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (this.phase === 'playing') {
        this.pauseGame();
      } else if (this.phase === 'paused') {
        this.resumeGame();
      }
      return;
    }

    if (this.phase !== 'playing') return;

    if (e.code === 'KeyF') {
      this.toggleFlashlight();
    } else if (e.code === 'KeyC') {
      this.cycleCameraPreset();
    } else if (e.code === 'KeyE') {
      this.triggerInteract();
    } else if (e.code === 'KeyG') {
      this.dropSelectedItem();
    } else if (e.code === 'KeyM') {
      e.preventDefault();
      this.toggleMap();
    } else if (e.code === 'KeyV') {
      e.preventDefault();
      this.toggleTalkMenu();
    } else if (e.code === 'Digit1') {
      this.selectSlot(0);
    } else if (e.code === 'Digit2') {
      this.selectSlot(1);
    } else if (e.code === 'Digit3') {
      this.selectSlot(2);
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  public dropSelectedItem(): void {
    if (this.phase !== 'playing' || this.isHiding) return;
    const itemId = this.inventory[this.selectedSlot];
    if (!itemId) return;

    this.inventory[this.selectedSlot] = null;
    const dropPos = this.playerPos.clone();
    dropPos.y = this.playerPos.y - PLAYER_EYE_Y + 0.08;
    _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    // Step forward safely against walls so dropped items never clip outside a room
    let safeDist = 0;
    for (let d = 0.15; d <= 0.78; d += 0.12) {
      const tx = this.playerPos.x + _forward.x * d;
      const tz = this.playerPos.z + _forward.z * d;
      if (this.collidesAt(tx, tz, 0.22)) break;
      safeDist = d;
    }
    dropPos.x = this.playerPos.x + _forward.x * safeDist;
    dropPos.z = this.playerPos.z + _forward.z * safeDist;

    const model = createCollectibleModel(itemId, this.textures);
    model.position.copy(dropPos);
    this.world.root.add(model);

    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.55, 0.55),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.copy(dropPos).add(new THREE.Vector3(0, 0.2, 0));
    hit.userData = { interactType: 'item', itemId };
    this.world.root.add(hit);

    this.world.collectibles.push({
      itemId,
      group: model,
      interactMesh: hit,
      collected: false,
      baseY: dropPos.y,
    });
    this.refreshInteractables();
    this.showToast(`Dropped ${ITEM_CATALOG[itemId].name}`);
    this.emitHud(true);
  }

  public triggerInteract(): void {
    if (this.phase !== 'playing') return;

    // Exit Almirah if currently hiding
    if (this.isHiding && this.currentAlmirah) {
      this.isHiding = false;
      this.playerPos.copy(this.currentAlmirah.exitPosition);
      this.currentAlmirah.openAmount = 1;
      this.currentAlmirah = null;
      this.sawPlayerHide = false;
      this.audio.playDoorCreak();
      this.emitHud(true);
      return;
    }

    if (!this.currentTarget) return;

    const { type, id } = this.currentTarget;

    if (type === 'door' && id) {
      const door = this.world.doors.find((d) => d.id === id);
      if (door) this.interactWithDoor(door);
    } else if (type === 'almirah' && id) {
      const alm = this.world.almirahs.find((a) => a.id === id);
      if (alm) this.enterAlmirah(alm);
    } else if (type === 'item' && id) {
      this.collectItem(id as ItemId);
    } else if (type === 'note' && id) {
      const noteObj = this.world.notes.find((n) => n.note.id === id);
      if (noteObj) {
        this.activeNote = noteObj.note;
        if (document.pointerLockElement === this.renderer.domElement) {
          document.exitPointerLock();
        }
        this.emitHud(true);
      }
    } else if (type === 'havan') {
      this.interactWithHavan();
    }
  }

  private interactWithDoor(door: DoorObject): void {
    if (door.sealed) {
      this.audio.playLockedRattle();
      this.showToast('The Mukhya Dwar is sealed shut by dark tantra. Complete the Havan ritual first.', 3.2);
      return;
    }

    if (door.lockedBy) {
      const keyIdx = this.inventory.indexOf(door.lockedBy);
      if (keyIdx !== -1) {
        const keyName = ITEM_CATALOG[door.lockedBy].name;
        this.inventory[keyIdx] = null;
        door.lockedBy = null;
        if (door.padlockMesh) door.padlockMesh.visible = false;
        door.isOpen = true;
        door.targetAngle = door.swingDir * (Math.PI / 2.1);
        this.audio.playUnlockChime();
        this.audio.playDoorCreak();
        this.showToast(`Unlocked ${door.label} (${keyName} used)`, 3.2);
        const line = this.audio.speakManjulika('door_unlocked', 0.85, true);
        this.showVoiceSubtitle(line, 4.4);
        this.saveCheckpoint();
        this.emitHud(true);
      } else {
        this.audio.playLockedRattle();
        this.showToast(`Locked — Requires ${ITEM_CATALOG[door.lockedBy].name}`, 2.5);
      }
      return;
    }

    // Prevent closing a door directly onto the player (no wall/door clipping)
    if (door.isOpen) {
      const box = door.closedCollider;
      const cx = THREE.MathUtils.clamp(this.playerPos.x, box.minX, box.maxX);
      const cz = THREE.MathUtils.clamp(this.playerPos.z, box.minZ, box.maxZ);
      const distSq = (this.playerPos.x - cx) ** 2 + (this.playerPos.z - cz) ** 2;
      if (distSq < (PLAYER_RADIUS + 0.08) ** 2) {
        this.showToast('Step clear of the doorway to close it.', 1.8);
        return;
      }
    }

    door.isOpen = !door.isOpen;
    door.targetAngle = door.isOpen ? door.swingDir * (Math.PI / 2.1) : 0;
    if (door.isOpen) {
      this.audio.playDoorCreak();
    } else {
      this.audio.playDoorClose();
    }
  }

  private enterAlmirah(alm: AlmirahRig): void {
    this.isHiding = true;
    this.currentAlmirah = alm;
    this.timesHidden += 1;
    this.flashlightOn = false;
    this.sawPlayerHide = this.aiState === 'chase' && this.canManjulikaSeePlayer();
    this.playerPos.copy(alm.hidePosition);
    this.yaw = alm.lookAngle;
    this.pitch = 0;
    alm.openAmount = 0.08;
    this.audio.playDoorCreak();
    if (this.sawPlayerHide) {
      this.showToast('She saw you enter the Almirah!', 2.5);
    } else {
      this.showToast('Hidden inside Almirah — Press [E] to exit', 2.5);
    }
    this.emitHud(true);
  }

  private collectItem(itemId: ItemId): void {
    const emptyIdx = this.inventory.indexOf(null);
    if (emptyIdx === -1) {
      this.showToast('Inventory full! Press [G] to drop an item or place relics at Havan Kund.', 3.2);
      return;
    }

    const col = this.world.collectibles.find((c) => c.itemId === itemId && !c.collected);
    if (!col) return;

    col.collected = true;
    col.group.visible = false;
    this.world.root.remove(col.interactMesh);
    this.refreshInteractables();

    this.inventory[emptyIdx] = itemId;
    this.selectedSlot = emptyIdx;

    const meta = ITEM_CATALOG[itemId];
    this.audio.playPickup(meta.kind === 'relic');
    this.showToast(`Collected ${meta.name}`, 2.8);
    if (meta.kind === 'relic') {
      const line = this.audio.speakManjulika('relic_taken', 0.8, true);
      this.showVoiceSubtitle(line, 4.2);
    }
    this.saveCheckpoint();
    this.emitHud(true);
  }

  private interactWithHavan(): void {
    if (this.placedRelics.length >= 4) {
      // Final Exorcism Ignition!
      this.clearCheckpoint();
      this.audio.playTempleBell();
      this.audio.playExorcismVictory();
      const line = this.audio.speakManjulika('exorcism', 1.0, true);
      this.showVoiceSubtitle(line, 4.5);
      this.phase = 'victory';
      this.victoryTimer = 0;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock();
      }
      this.emitHud(true);
      return;
    }

    // Check selected slot first, otherwise any relic in inventory
    let offerSlot = -1;
    const sel = this.inventory[this.selectedSlot];
    if (sel && ITEM_CATALOG[sel].kind === 'relic') {
      offerSlot = this.selectedSlot;
    } else {
      offerSlot = this.inventory.findIndex((id) => id !== null && ITEM_CATALOG[id].kind === 'relic');
    }

    if (offerSlot === -1) {
      this.showToast(
        `Offer all 4 Sacred Relics here (${this.placedRelics.length}/4 placed).`,
        3.0
      );
      return;
    }

    const relicId = this.inventory[offerSlot]!;
    this.inventory[offerSlot] = null;
    const slotIdx = this.placedRelics.length;
    this.placedRelics.push(relicId);

    // Place 3D relic model onto corresponding Havan Kund corner pedestal
    const ped = this.world.havanKund.pedestalMeshes[slotIdx];
    if (ped) {
      const displayMesh = createCollectibleModel(relicId, this.textures);
      displayMesh.position.set(0, 0.6, 0);
      displayMesh.scale.setScalar(0.85);
      ped.add(displayMesh);
    }

    this.audio.playTempleBell();

    if (this.placedRelics.length >= 4) {
      this.showToast('All 4 Relics placed! Interact with the Havan Kund to banish Manjulika!', 4.5);
    } else {
      this.showToast(
        `Offered ${ITEM_CATALOG[relicId].name} (${this.placedRelics.length}/4)`,
        3.0
      );
    }
    this.saveCheckpoint();
    this.emitHud(true);
  }

  private tick = () => {
    if (this.disposed || this.webglLost || this.isPageHidden) return;

    const dt = Math.min(this.clock.getDelta(), 0.08);
    const elapsed = this.clock.getElapsedTime();

    if (this.phase === 'playing' && !this.activeNote && !this.mapOpen && !this.talkMenuOpen) {
      this.elapsedSeconds += dt;
      if (this.graceTimer > 0) this.graceTimer = Math.max(0, this.graceTimer - dt);
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) this.toastText = null;
      }
      if (this.voiceSubtitleTimer > 0) {
        this.voiceSubtitleTimer -= dt;
        if (this.voiceSubtitleTimer <= 0) this.voiceSubtitle = null;
      }

      // Fixed 60Hz physics accumulator for deterministic movement & collisions across 30/60/90/120Hz devices
      this.physicsAccumulator = Math.min(this.physicsAccumulator + dt, FIXED_DT * MAX_PHYSICS_STEPS);
      while (this.physicsAccumulator >= FIXED_DT) {
        this.updatePlayer(FIXED_DT, elapsed);
        this.updateManjulikaAI(FIXED_DT, elapsed);
        this.physicsAccumulator -= FIXED_DT;
      }
      this.updateInteractionRaycast();
      const currFloor = getFloorFromY(this.playerPos.y - PLAYER_EYE_Y);
      this.audio.updateAmbience(elapsed, this.dangerLevel, currFloor);
    } else if (this.phase === 'jumpscare') {
      this.updateJumpscare(dt, elapsed);
    } else if (this.phase === 'victory') {
      this.updateVictory(dt, elapsed);
    } else if (this.phase === 'menu') {
      // Gentle atmospheric flyover showcasing both the Havan Kund and the playable character
      if (this.playerRig) {
        this.playerRig.group.visible = true;
        this.playerRig.group.position.set(0.9, 0, 3.1);
        this.playerRig.group.rotation.y = 0.25;
        this.playerRig.torso.rotation.x = 0;
        this.playerRig.torso.rotation.y = Math.sin(elapsed * 0.65) * 0.04;
        this.playerRig.rightArm.rotation.x = 0.65;
        this.playerRig.rightForearm.rotation.x = 0.45;
        this.playerRig.leftArm.rotation.x = -0.05 + Math.sin(elapsed * 1.1) * 0.03;
        this.playerRig.leftLeg.rotation.x = 0;
        this.playerRig.rightLeg.rotation.x = 0;
        this.playerRig.leftKnee.rotation.x = 0;
        this.playerRig.rightKnee.rotation.x = 0;
        this.playerRig.torchLensNode.getWorldPosition(_torchPos);
        this.flashlight.position.copy(_torchPos);
        this.flashlightTarget.position.set(0, 1.0, 0);
        this.flashlight.intensity = 3.8;
        this.flashlightBounce.position.set(0.75, 1.35, 2.75);
        this.flashlightBounce.intensity = 0.65;
      }
      const angle = elapsed * 0.14;
      this.camera.position.set(Math.sin(angle) * 4.9, 2.15, Math.cos(angle) * 4.9);
      this.camera.lookAt(0.2, 1.05, 0.8);
    }

    this.updateWorldAnimations(dt, elapsed);
    this.renderer.render(this.scene, this.camera);

    const now = performance.now();
    if (now - this.lastHudEmit > 90) {
      this.emitHud(false);
      this.lastHudEmit = now;
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private computeSafeCameraBoom(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): number {
    this.raycaster.set(origin, dir);
    this.raycaster.far = maxDist + 0.25;
    const hits = this.raycaster.intersectObjects(this.occluderMeshes, false);

    let safe = maxDist;
    for (const h of hits) {
      // Skip open door leaves so camera glides smoothly through open doorways
      if (h.object.userData?.interactType === 'door') {
        const door = this.world.doors.find((d) => d.id === h.object.userData.doorId);
        if (door && door.isOpen) continue;
      }
      safe = Math.min(safe, Math.max(0.45, h.distance - 0.26));
      break;
    }

    // Fast AABB corridor safety sweep to prevent clipping thin edges/frames
    const sampleSteps = 6;
    for (let i = 1; i <= sampleSteps; i++) {
      const d = (safe * i) / sampleSteps;
      const sx = origin.x + dir.x * d;
      const sy = origin.y + dir.y * d;
      const sz = origin.z + dir.z * d;
      if (this.cameraCollidesAt(sx, sy, sz, 0.22)) {
        safe = Math.max(0.48, ((i - 1) / sampleSteps) * safe);
        break;
      }
    }

    return safe;
  }

  private cameraCollidesAt(x: number, y: number, z: number, r: number): boolean {
    for (const box of this.world.colliders) {
      if (y <= box.minY || y >= box.maxY) continue;
      if (box.id) {
        const door = this.world.doors.find((d) => d.id === box.id);
        if (door && door.isOpen) continue;
      }
      const cx = THREE.MathUtils.clamp(x, box.minX, box.maxX);
      const cz = THREE.MathUtils.clamp(z, box.minZ, box.maxZ);
      const distSq = (x - cx) ** 2 + (z - cz) ** 2;
      if (distSq < r * r) return true;
    }
    return false;
  }

  private updatePlayer(dt: number, elapsed: number): void {
    // Keyboard look fallback (ArrowLeft / ArrowRight)
    const turnSpeed = 2.1 * this.settings.mouseSensitivity;
    if (this.keys['ArrowLeft']) this.yaw += turnSpeed * dt;
    if (this.keys['ArrowRight']) this.yaw -= turnSpeed * dt;

    if (this.isHiding && this.currentAlmirah) {
      // Intimate first-person peep inside the wooden wardrobe; hide character rig cleanly
      if (this.playerRig) this.playerRig.group.visible = false;
      this.playerVelX = 0;
      this.playerVelY = 0;
      this.playerVelZ = 0;
      this.camera.position.lerp(this.currentAlmirah.hidePosition, 1 - Math.exp(-10 * dt));
      this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
      this.flashlight.intensity = THREE.MathUtils.damp(this.flashlight.intensity, 0, 12, dt);
      if (this.flashlightBounce) {
        this.flashlightBounce.intensity = THREE.MathUtils.damp(this.flashlightBounce.intensity, 0, 12, dt);
      }
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 62, 8, dt);
      this.camera.updateProjectionMatrix();
      this.stamina = Math.min(100, this.stamina + 20 * dt);
      return;
    }

    if (this.playerRig) this.playerRig.group.visible = true;

    const keyMoveF =
      (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) -
      (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0);
    const keyMoveR = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0);

    const joyScale = this.settings.joystickSensitivity;
    const moveF = THREE.MathUtils.clamp(keyMoveF + this.touchMoveY * joyScale, -1, 1);
    const moveR = THREE.MathUtils.clamp(keyMoveR + this.touchMoveX * joyScale, -1, 1);
    const isMovingInput = Math.abs(moveF) > 0.08 || Math.abs(moveR) > 0.08;

    const wantsSprint =
      (this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.touchSprint) &&
      isMovingInput &&
      this.stamina > 2;

    if (wantsSprint) {
      this.stamina = Math.max(0, this.stamina - 24 * dt);
    } else {
      this.stamina = Math.min(100, this.stamina + 16 * dt);
    }

    const maxSpeed = wantsSprint ? SPRINT_SPEED : WALK_SPEED;

    let targetVx = 0;
    let targetVz = 0;
    if (isMovingInput) {
      _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
      _v1.set(0, 0, 0)
        .addScaledVector(_forward, moveF)
        .addScaledVector(_right, moveR);
      const mag = Math.min(1, _v1.length());
      if (mag > 0.001) {
        _v1.normalize().multiplyScalar(maxSpeed * mag);
        targetVx = _v1.x;
        targetVz = _v1.z;
      }
    }

    // Smooth acceleration & deceleration for realistic weight and inertia
    const accelLambda = isMovingInput ? 11.5 : 13.5;
    this.playerVelX = THREE.MathUtils.damp(this.playerVelX, targetVx, accelLambda, dt);
    this.playerVelZ = THREE.MathUtils.damp(this.playerVelZ, targetVz, accelLambda, dt);

    const currentSpeed = Math.hypot(this.playerVelX, this.playerVelZ);
    if (currentSpeed > 0.02) {
      this.moveWithCollision(this.playerVelX * dt, this.playerVelZ * dt);
    }

    // Character naturally turns to face actual movement direction (or gently tracks camera aim when idle)
    let targetBodyYaw = this.bodyYaw;
    if (currentSpeed > 0.25) {
      targetBodyYaw = Math.atan2(-this.playerVelX, -this.playerVelZ);
    } else {
      const aimDiff = Math.atan2(Math.sin(this.yaw - this.bodyYaw), Math.cos(this.yaw - this.bodyYaw));
      if (Math.abs(aimDiff) > 0.72) {
        targetBodyYaw = this.yaw - Math.sign(aimDiff) * 0.72;
      } else if (this.flashlightOn) {
        targetBodyYaw = this.yaw;
      }
    }
    const yawDelta = Math.atan2(Math.sin(targetBodyYaw - this.bodyYaw), Math.cos(targetBodyYaw - this.bodyYaw));
    this.bodyYaw += yawDelta * (1 - Math.exp(-12 * dt));

    // Real gravity & walkable floor/staircase ground detection
    const currentFeetY = this.playerPos.y - PLAYER_EYE_Y;
    const targetFeetY = getWalkableElevation(this.playerPos.x, this.playerPos.z, currentFeetY);
    this.playerVelY -= GRAVITY * dt;
    let nextFeetY = currentFeetY + this.playerVelY * dt;
    if (nextFeetY <= targetFeetY + 0.06 && this.playerVelY <= 0) {
      nextFeetY = THREE.MathUtils.damp(currentFeetY, targetFeetY, 22, dt);
      this.playerVelY = 0;
    } else if (targetFeetY > currentFeetY + 0.01) {
      // Climbing stairs smoothly
      nextFeetY = THREE.MathUtils.damp(currentFeetY, targetFeetY, 22, dt);
      this.playerVelY = 0;
    }
    this.playerPos.y = nextFeetY + PLAYER_EYE_Y;

    // Update procedural third-person character animation (Idle / Walk / Sprint / Torch Aim)
    const speedNorm = Math.min(1, currentSpeed / WALK_SPEED);
    const sprintBlend = THREE.MathUtils.clamp((currentSpeed - WALK_SPEED) / (SPRINT_SPEED - WALK_SPEED), 0, 1);

    if (currentSpeed > 0.12) {
      const strideFreq = THREE.MathUtils.lerp(7.8, 12.6, sprintBlend);
      this.walkCycle += dt * strideFreq * Math.max(0.4, speedNorm);
      this.headBobPhase = this.walkCycle;
      this.bobAmp = THREE.MathUtils.damp(this.bobAmp, 0.032 * speedNorm, 10, dt);

      // Footstep SFX synchronized strictly with stride zero-crossing!
      const s = Math.sin(this.walkCycle);
      if ((this.lastStrideSign < 0 && s >= 0) || (this.lastStrideSign > 0 && s <= 0)) {
        if (currentSpeed > 0.85) {
          this.audio.playFootstep(wantsSprint);
        }
      }
      this.lastStrideSign = s >= 0 ? 1 : -1;
    } else {
      this.bobAmp = THREE.MathUtils.damp(this.bobAmp, 0, 10, dt);
    }

    if (this.playerRig) {
      const rig = this.playerRig;
      rig.group.position.set(this.playerPos.x, nextFeetY, this.playerPos.z);
      rig.group.rotation.y = this.bodyYaw;

      const strideSin = Math.sin(this.walkCycle);
      const strideCos = Math.cos(this.walkCycle);
      const legAmp = (0.48 + sprintBlend * 0.28) * speedNorm;
      const armAmp = (0.42 + sprintBlend * 0.26) * speedNorm;

      // Hip bounce & pelvic rotation
      const idleBreath = Math.sin(elapsed * 2.1) * 0.012;
      rig.hips.position.y = THREE.MathUtils.damp(
        rig.hips.position.y,
        0.90 + (Math.abs(strideCos) * 0.042 * speedNorm) + idleBreath * 0.35,
        16,
        dt
      );
      rig.hips.rotation.y = THREE.MathUtils.damp(rig.hips.rotation.y, -strideSin * 0.09 * speedNorm, 14, dt);

      // Legs & Knees (forward swing = +X, knee bend back = -X)
      const lSwing = strideSin * legAmp;
      const rSwing = -strideSin * legAmp;
      rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, lSwing, 16, dt);
      rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, rSwing, 16, dt);
      rig.leftKnee.rotation.x = THREE.MathUtils.damp(
        rig.leftKnee.rotation.x,
        -Math.max(0, Math.sin(this.walkCycle - 0.55)) * (0.62 + sprintBlend * 0.38) * speedNorm,
        16,
        dt
      );
      rig.rightKnee.rotation.x = THREE.MathUtils.damp(
        rig.rightKnee.rotation.x,
        -Math.max(0, Math.sin(this.walkCycle + Math.PI - 0.55)) * (0.62 + sprintBlend * 0.38) * speedNorm,
        16,
        dt
      );

      // Torso forward lean when sprinting + subtle counter-twist + breathing
      const torsoLean = -(0.04 * speedNorm + sprintBlend * 0.2);
      rig.torso.rotation.x = THREE.MathUtils.damp(rig.torso.rotation.x, torsoLean + idleBreath * 0.5, 10, dt);
      rig.torso.rotation.y = THREE.MathUtils.damp(rig.torso.rotation.y, strideSin * 0.11 * speedNorm, 14, dt);

      // Head tracks subtle camera pitch + relative aim yaw
      const relYaw = THREE.MathUtils.clamp(
        Math.atan2(Math.sin(this.yaw - this.bodyYaw), Math.cos(this.yaw - this.bodyYaw)),
        -0.75,
        0.75
      );
      rig.head.rotation.y = THREE.MathUtils.damp(rig.head.rotation.y, relYaw * 0.65, 12, dt);
      rig.head.rotation.x = THREE.MathUtils.damp(rig.head.rotation.x, this.pitch * 0.45, 12, dt);

      // Left arm swings opposite to left leg
      rig.leftArm.rotation.x = THREE.MathUtils.damp(rig.leftArm.rotation.x, -strideSin * armAmp, 15, dt);
      rig.leftForearm.rotation.x = THREE.MathUtils.damp(
        rig.leftForearm.rotation.x,
        0.18 + Math.max(0, -strideSin) * 0.35 * speedNorm + sprintBlend * 0.45,
        14,
        dt
      );

      // Right arm holds the Brass Torch steadily aimed forward toward camera pitch
      const torchArmPitch = this.flashlightOn ? 0.52 + this.pitch * 0.42 : 0.12;
      const torchForePitch = this.flashlightOn ? 0.88 + this.pitch * 0.4 : 0.22;
      const torchBob = strideCos * 0.045 * speedNorm;
      rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, torchArmPitch + torchBob, 14, dt);
      rig.rightForearm.rotation.x = THREE.MathUtils.damp(rig.rightForearm.rotation.x, torchForePitch, 14, dt);

      // Torch glowing glass feedback
      rig.torchLensMat.color.setHex(this.flashlightOn ? 0xfff0cc : 0x2c2a2e);

      // Ensure transforms update before reading world-space torch lens position
      rig.group.updateMatrixWorld(true);
    }

    // Over-the-shoulder Third-Person Camera with Raycast + AABB Wall/Corridor Collision
    _camForward.set(
      -Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * Math.cos(this.pitch)
    ).normalize();
    _camRight.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    // Smooth camera follow pivot at player's upper-shoulder level
    _camPivot.set(this.playerPos.x, nextFeetY + 1.48, this.playerPos.z);
    if (!this.camInitialized) {
      this.smoothPivot.copy(_camPivot);
    } else {
      this.smoothPivot.x = THREE.MathUtils.damp(this.smoothPivot.x, _camPivot.x, 14, dt);
      this.smoothPivot.y = THREE.MathUtils.damp(this.smoothPivot.y, _camPivot.y, 14, dt);
      this.smoothPivot.z = THREE.MathUtils.damp(this.smoothPivot.z, _camPivot.z, 14, dt);
    }

    // Collapse shoulder offset safely if player hugs a right-side wall
    const desiredShoulder = 0.44;
    const safeShoulder = this.computeSafeCameraBoom(this.smoothPivot, _camRight, desiredShoulder);
    _shoulderPivot.copy(this.smoothPivot).addScaledVector(_camRight, Math.min(desiredShoulder, safeShoulder));

    // Cast backward boom vector to keep camera strictly inside walls & corridors
    _rayDir.copy(_camForward).negate();
    const safeDist = this.computeSafeCameraBoom(_shoulderPivot, _rayDir, this.targetCamDist);

    // Pull IN instantly when hitting a wall; ease OUT smoothly when space opens up
    if (safeDist < this.currentCamDist) {
      this.currentCamDist = safeDist;
    } else {
      this.currentCamDist = THREE.MathUtils.damp(this.currentCamDist, safeDist, 6.5, dt);
    }

    _camDesired.copy(_shoulderPivot).addScaledVector(_rayDir, this.currentCamDist);

    // Keep camera vertically clamped strictly inside current floor envelope
    const floorBaseY = getFloorFromY(nextFeetY) * FLOOR_HEIGHT;
    _camDesired.y = THREE.MathUtils.clamp(_camDesired.y, nextFeetY + 0.36, floorBaseY + 3.9);

    if (!this.camInitialized) {
      this.smoothCamPos.copy(_camDesired);
      this.camInitialized = true;
    } else {
      const followRate = safeDist < this.currentCamDist + 0.05 ? 28 : 16;
      this.smoothCamPos.x = THREE.MathUtils.damp(this.smoothCamPos.x, _camDesired.x, followRate, dt);
      this.smoothCamPos.y = THREE.MathUtils.damp(this.smoothCamPos.y, _camDesired.y, followRate, dt);
      this.smoothCamPos.z = THREE.MathUtils.damp(this.smoothCamPos.z, _camDesired.z, followRate, dt);
    }

    // Subtle terror camera tremble when Manjulika is very close
    const shake = this.dangerLevel > 0.6 ? (this.dangerLevel - 0.6) * 0.012 : 0;
    this.camera.position.set(
      this.smoothCamPos.x,
      this.smoothCamPos.y + Math.sin(this.headBobPhase) * this.bobAmp * 0.35,
      this.smoothCamPos.z
    );
    this.camera.rotation.set(
      this.pitch + Math.sin(elapsed * 29) * shake,
      this.yaw + Math.cos(elapsed * 23) * shake,
      0,
      'YXZ'
    );

    // Dynamic sprint FOV widen
    const targetFov = wantsSprint ? 75 : 70;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    // World-space Brass Torch light positioned right at character's hand & aimed along reticle direction
    if (this.playerRig) {
      this.playerRig.torchLensNode.getWorldPosition(_torchPos);
    } else {
      _torchPos.copy(_shoulderPivot);
    }
    const targetSwayX = Math.cos(this.headBobPhase * 0.5) * 0.06 * (this.bobAmp / 0.032);
    const targetSwayY = Math.sin(this.headBobPhase) * 0.045 * (this.bobAmp / 0.032);
    this.flashlightSwayX = THREE.MathUtils.damp(this.flashlightSwayX, targetSwayX, 11, dt);
    this.flashlightSwayY = THREE.MathUtils.damp(this.flashlightSwayY, targetSwayY, 11, dt);

    _torchAim
      .copy(_shoulderPivot)
      .addScaledVector(_camForward, 12)
      .addScaledVector(_camRight, this.flashlightSwayX);
    _torchAim.y += this.flashlightSwayY;

    this.flashlight.position.copy(_torchPos);
    this.flashlightTarget.position.copy(_torchAim);

    this.flashlightBounce.position.copy(_torchPos).addScaledVector(_camForward, 0.45);

    // Flashlight intensity, bounce fill & eerie flicker near Manjulika
    let targetFlash = this.flashlightOn ? 5.2 : 0;
    let targetBounce = this.flashlightOn ? 0.85 : 0;
    if (this.flashlightOn && this.dangerLevel > 0.45) {
      const flicker = Math.sin(elapsed * 37) * Math.cos(elapsed * 19);
      if (flicker > 0.35) {
        targetFlash = 0.65;
        targetBounce = 0.14;
      }
    }
    this.flashlight.intensity = THREE.MathUtils.damp(this.flashlight.intensity, targetFlash, 18, dt);
    if (this.flashlightBounce) {
      this.flashlightBounce.intensity = THREE.MathUtils.damp(this.flashlightBounce.intensity, targetBounce, 18, dt);
    }
  }

  private moveWithCollision(dx: number, dz: number): void {
    // Sub-step movement so high speeds or lag spikes can never tunnel through thin walls
    const total = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(total / 0.14));
    const sx = dx / steps;
    const sz = dz / steps;

    for (let i = 0; i < steps; i++) {
      const nextX = this.playerPos.x + sx;
      if (!this.collidesAt(nextX, this.playerPos.z)) {
        this.playerPos.x = nextX;
      } else {
        this.playerVelX = 0;
      }
      const nextZ = this.playerPos.z + sz;
      if (!this.collidesAt(this.playerPos.x, nextZ)) {
        this.playerPos.z = nextZ;
      } else {
        this.playerVelZ = 0;
      }
    }
  }

  private collidesAt(x: number, z: number, radiusOverride?: number): boolean {
    const r = radiusOverride ?? PLAYER_RADIUS;
    const feetY = this.playerPos.y - PLAYER_EYE_Y;
    for (const box of this.world.colliders) {
      // Only test colliders overlapping the player's current floor/elevation band
      if (feetY + 1.65 <= box.minY || feetY + 0.35 >= box.maxY) continue;

      // Skip open door colliders
      if (box.id) {
        const door = this.world.doors.find((d) => d.id === box.id);
        if (door && door.isOpen) continue;
      }
      const closestX = THREE.MathUtils.clamp(x, box.minX, box.maxX);
      const closestZ = THREE.MathUtils.clamp(z, box.minZ, box.maxZ);
      const distSq = (x - closestX) ** 2 + (z - closestZ) ** 2;
      if (distSq < r * r) return true;
    }
    return false;
  }

  private updateInteractionRaycast(): void {
    if (this.isHiding) {
      this.currentTarget = { type: 'almirah_exit', label: '[E] Exit Almirah' };
      this.promptText = '[E] Exit Almirah';
      return;
    }

    // Third-person interaction raycast along reticle, constrained to character reach
    this.raycaster.setFromCamera(this.centerNDC, this.camera);
    this.raycaster.far = this.currentCamDist + 3.4;
    const rawHits = this.raycaster.intersectObjects(this.interactableMeshes, false);

    const feetY = this.playerPos.y - PLAYER_EYE_Y;
    _v2.set(this.playerPos.x, feetY + 1.0, this.playerPos.z);
    const hits = rawHits.filter((h) => h.point.distanceTo(_v2) <= 3.55);

    if (hits.length === 0) {
      this.currentTarget = null;
      this.promptText = null;
      return;
    }

    const data = hits[0].object.userData;
    if (data.interactType === 'door') {
      const door = this.world.doors.find((d) => d.id === data.doorId);
      if (door) {
        let label = door.isOpen ? `[E] Close ${door.label}` : `[E] Open ${door.label}`;
        if (door.sealed) {
          label = `Sealed — Complete the Havan Exorcism to Escape`;
        } else if (door.lockedBy) {
          const hasKey = this.inventory.includes(door.lockedBy);
          label = hasKey
            ? `[E] Unlock ${door.label} (${ITEM_CATALOG[door.lockedBy].name})`
            : `Locked — Needs ${ITEM_CATALOG[door.lockedBy].name}`;
        }
        this.currentTarget = { type: 'door', id: door.id, label };
        this.promptText = label;
        return;
      }
    } else if (data.interactType === 'almirah') {
      const label = '[E] Hide in Almirah';
      this.currentTarget = { type: 'almirah', id: data.almirahId, label };
      this.promptText = label;
      return;
    } else if (data.interactType === 'item') {
      const meta = ITEM_CATALOG[data.itemId as ItemId];
      const label = `[E] Take ${meta.name}`;
      this.currentTarget = { type: 'item', id: data.itemId, label };
      this.promptText = label;
      return;
    } else if (data.interactType === 'note') {
      const note = this.world.notes.find((n) => n.note.id === data.noteId)?.note;
      const label = `[E] Read ${note?.title ?? 'Note'}`;
      this.currentTarget = { type: 'note', id: data.noteId, label };
      this.promptText = label;
      return;
    } else if (data.interactType === 'havan') {
      let label = `Havan Kund (${this.placedRelics.length}/4 Relics Offered)`;
      if (this.placedRelics.length >= 4) {
        label = '[E] Perform Exorcism Ritual';
      } else {
        const hasRelic = this.inventory.some((id) => id !== null && ITEM_CATALOG[id].kind === 'relic');
        if (hasRelic) label = '[E] Offer Sacred Relic to Havan Kund';
      }
      this.currentTarget = { type: 'havan', label };
      this.promptText = label;
      return;
    }

    this.currentTarget = null;
    this.promptText = null;
  }

  private canManjulikaSeePlayer(): boolean {
    const playerFeetY = this.playerPos.y - PLAYER_EYE_Y;
    if (Math.abs(this.manjulikaPos.y - playerFeetY) > 2.3) return false;

    _rayOrigin.set(this.manjulikaPos.x, this.manjulikaPos.y + 1.55, this.manjulikaPos.z);
    _v1.set(this.playerPos.x, this.playerPos.y - 0.12, this.playerPos.z);
    const dist = _rayOrigin.distanceTo(_v1);
    const maxSight = this.flashlightOn ? 14.5 : 8.2;
    if (dist > maxSight) return false;

    _rayDir.copy(_v1).sub(_rayOrigin).normalize();
    this.raycaster.set(_rayOrigin, _rayDir);
    this.raycaster.far = dist - 0.25;
    const hits = this.raycaster.intersectObjects(this.occluderMeshes, false);

    // Check if any hit belongs to an open door (ignore open doors)
    for (const h of hits) {
      if (h.object.userData?.interactType === 'door') {
        const door = this.world.doors.find((d) => d.id === h.object.userData.doorId);
        if (door && door.isOpen) continue;
      }
      return false;
    }
    return true;
  }

  private findNextWaypointTowards(goalPos: THREE.Vector3): number {
    // Find nearest waypoint to Manjulika & nearest to goal (3D distance across floors)
    const wps = this.world.waypoints;
    let startId = this.currentWaypointId;
    let bestStartDist = Infinity;
    let goalId = 0;
    let bestGoalDist = Infinity;

    for (const wp of wps) {
      const ds = wp.pos.distanceToSquared(this.manjulikaPos);
      if (ds < bestStartDist) {
        bestStartDist = ds;
        startId = wp.id;
      }
      const dg = wp.pos.distanceToSquared(goalPos);
      if (dg < bestGoalDist) {
        bestGoalDist = dg;
        goalId = wp.id;
      }
    }

    if (startId === goalId) return goalId;

    // BFS shortest path across Ground Floor, First Floor, and Basement
    const queue: number[][] = [[startId]];
    const visited = new Set<number>([startId]);

    while (queue.length > 0) {
      const path = queue.shift()!;
      const curr = path[path.length - 1];
      if (curr === goalId) {
        return path[1] ?? goalId;
      }
      for (const next of wps[curr].neighbors) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push([...path, next]);
        }
      }
    }
    return startId;
  }

  private isWaypointDoorLocked(wp: WaypointNode): boolean {
    if (wp.room === 'shayan') {
      const d = this.world.doors.find((door) => door.id === 'door_shayan');
      return Boolean(d?.lockedBy);
    }
    if (wp.room === 'sanctum') {
      const d = this.world.doors.find((door) => door.id === 'door_sanctum');
      return Boolean(d?.lockedBy);
    }
    if (wp.room === 'kala_jadu') {
      const d = this.world.doors.find((door) => door.id === 'door_base_kalajadu');
      return Boolean(d?.lockedBy);
    }
    return false;
  }

  private updateManjulikaAI(dt: number, elapsed: number): void {
    const playerFeetY = this.playerPos.y - PLAYER_EYE_Y;
    const horizDist = Math.hypot(
      this.manjulikaPos.x - this.playerPos.x,
      this.manjulikaPos.z - this.playerPos.z
    );
    const vertDist = Math.abs(this.manjulikaPos.y - playerFeetY);
    const distToPlayer = Math.hypot(horizDist, vertDist);

    const playerHiddenSafe = this.isHiding && !this.sawPlayerHide;
    const canSee = !playerHiddenSafe && this.graceTimer <= 0 && this.canManjulikaSeePlayer();

    const isSprinting =
      !this.isHiding &&
      Math.hypot(this.playerVelX, this.playerVelZ) > WALK_SPEED + 0.4;

    const prevState = this.aiState;
    if (canSee) {
      this.aiState = 'chase';
      this.chaseLoseTimer = 4.2;
      this.investigatePos.set(this.playerPos.x, playerFeetY, this.playerPos.z);
    } else if (this.aiState === 'chase') {
      this.chaseLoseTimer -= dt;
      if (this.chaseLoseTimer <= 0 || playerHiddenSafe) {
        this.aiState = 'patrol';
      }
    } else if (isSprinting && distToPlayer < 11.5 && !playerHiddenSafe && this.graceTimer <= 0) {
      this.aiState = 'investigate';
      this.investigatePos.set(this.playerPos.x, playerFeetY, this.playerPos.z);
    }

    // Proximity, Directional 3D Voice Panning, Crying & Spoken Dialogue cues
    const prox = THREE.MathUtils.clamp(1 - distToPlayer / 20, 0, 1);
    const dxToGhost = this.manjulikaPos.x - this.playerPos.x;
    const dzToGhost = this.manjulikaPos.z - this.playerPos.z;
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);
    const pan = horizDist > 0.2 ? (dxToGhost * rightX + dzToGhost * rightZ) / horizDist : 0;
    this.audio.setSpatialListener(pan, prox);

    this.dangerLevel = this.aiState === 'chase' ? Math.max(0.65, prox) : prox * 0.85;
    this.audio.playGhungroo(prox, this.aiState === 'chase');
    this.audio.playHeartbeat(this.dangerLevel);

    if (prevState !== 'chase' && this.aiState === 'chase') {
      const chaseLine = this.audio.speakManjulika('chase', prox, true);
      this.showVoiceSubtitle(chaseLine, 4.2);
    } else if (this.isHiding && distToPlayer < 6.5 && Math.random() < 0.025) {
      const hideLine = this.audio.speakManjulika('hiding_near', prox, false);
      this.showVoiceSubtitle(hideLine, 4.4);
    } else {
      const crySub = this.audio.maybePlayCrying(prox, this.aiState === 'chase');
      if (crySub && !this.voiceSubtitle) {
        this.showVoiceSubtitle(crySub, 3.4);
      }
      if (prox > 0.16 && Math.random() < 0.008) {
        const patrolLine = this.audio.speakManjulika('patrol', prox, false);
        this.showVoiceSubtitle(patrolLine, 4.4);
      }
    }

    // Steering target
    const patrolSpeed = this.difficulty === 'nightmare' ? 2.65 : 2.15;
    const chaseSpeed = this.difficulty === 'nightmare' ? 4.25 : 3.65;
    let moveSpeed = patrolSpeed;
    let targetPos = this.world.waypoints[this.targetWaypointId].pos;

    if (this.aiState === 'chase') {
      moveSpeed = chaseSpeed;
      if (canSee) {
        targetPos = _v2.set(this.playerPos.x, playerFeetY, this.playerPos.z);
      } else {
        const nextId = this.findNextWaypointTowards(this.investigatePos);
        targetPos = this.world.waypoints[nextId].pos;
      }
    } else if (this.aiState === 'investigate') {
      moveSpeed = patrolSpeed * 1.25;
      const nextId = this.findNextWaypointTowards(this.investigatePos);
      targetPos = this.world.waypoints[nextId].pos;
      if (this.manjulikaPos.distanceTo(this.investigatePos) < 1.8) {
        this.aiState = 'patrol';
      }
    } else {
      // Patrol along connected unlocked waypoints across all 3 floors
      const targetWp = this.world.waypoints[this.targetWaypointId];
      if (this.manjulikaPos.distanceTo(targetWp.pos) < 0.8) {
        this.currentWaypointId = this.targetWaypointId;
        const currWp = this.world.waypoints[this.currentWaypointId];
        const unlockedNeighbors = currWp.neighbors.filter(
          (nid) => !this.isWaypointDoorLocked(this.world.waypoints[nid])
        );
        const pool = unlockedNeighbors.length > 0 ? unlockedNeighbors : currWp.neighbors;
        this.targetWaypointId = pool[Math.floor(Math.random() * pool.length)];
      }
    }

    // Move Manjulika horizontally toward targetPos and follow stairs/floor elevation
    const dx = targetPos.x - this.manjulikaPos.x;
    const dz = targetPos.z - this.manjulikaPos.z;
    const horizStep = Math.hypot(dx, dz);
    if (horizStep > 0.05) {
      const step = Math.min(horizStep, moveSpeed * dt);
      this.manjulikaPos.x += (dx / horizStep) * step;
      this.manjulikaPos.z += (dz / horizStep) * step;
      const desiredYaw = Math.atan2(dx, dz);
      const diff = Math.atan2(Math.sin(desiredYaw - this.manjulikaYaw), Math.cos(desiredYaw - this.manjulikaYaw));
      this.manjulikaYaw += diff * Math.min(1, 7 * dt);
    }

    const stairElevation = getWalkableElevation(
      this.manjulikaPos.x,
      this.manjulikaPos.z,
      this.manjulikaPos.y
    );
    const desiredY =
      Math.abs(stairElevation - this.manjulikaPos.y) > 0.05 ? stairElevation : targetPos.y;
    this.manjulikaPos.y = THREE.MathUtils.damp(this.manjulikaPos.y, desiredY, 10, dt);

    // Gently deflect Manjulika around the central Havan Kund so she never clips through the stone altar
    if (Math.abs(this.manjulikaPos.y) < 1.2) {
      const hDist = Math.hypot(this.manjulikaPos.x, this.manjulikaPos.z);
      const minAltarRadius = 1.62;
      if (hDist > 0.001 && hDist < minAltarRadius) {
        const push = minAltarRadius / hDist;
        this.manjulikaPos.x *= push;
        this.manjulikaPos.z *= push;
      }
    }

    // Auto-open unlocked closed doors on Manjulika's current floor (check door center, not hinge pivot)
    for (const door of this.world.doors) {
      if (!door.isOpen && !door.lockedBy && !door.sealed) {
        const doorFloorY = door.floor * FLOOR_HEIGHT;
        if (Math.abs(this.manjulikaPos.y - doorFloorY) < 1.8) {
          if (Math.hypot(this.manjulikaPos.x - door.x, this.manjulikaPos.z - door.z) < 1.65) {
            door.isOpen = true;
            door.targetAngle = door.swingDir * (Math.PI / 2.1);
            this.audio.playDoorCreak();
          }
        }
      }
    }

    // Animate Manjulika rig (ghostly float, head twitch, blinking lids, speaking jaw, outstretched claws)
    const chaseIntensity = this.aiState === 'chase' ? 1 : 0.35;
    this.manjulika.group.position.set(
      this.manjulikaPos.x,
      this.manjulikaPos.y + 0.04 + Math.sin(elapsed * 4.5) * 0.035,
      this.manjulikaPos.z
    );
    this.manjulika.group.rotation.y = this.manjulikaYaw;
    this.manjulika.head.rotation.z =
      Math.sin(elapsed * 7.2) * 0.14 * chaseIntensity + Math.sin(elapsed * 1.9) * 0.1;
    this.manjulika.head.rotation.x = Math.sin(elapsed * 2.1) * 0.05;

    // Jaw opens eerily when speaking/weeping or chasing
    const isTalking = this.audio.isSpeaking();
    const targetJawY =
      this.aiState === 'chase'
        ? 1.15 + Math.abs(Math.sin(elapsed * 12)) * 0.85
        : isTalking
          ? 0.72 + Math.abs(Math.sin(elapsed * 10.5)) * 0.68
          : 0.48 + Math.sin(elapsed * 1.8) * 0.08;
    this.manjulika.jaw.scale.y = THREE.MathUtils.damp(this.manjulika.jaw.scale.y, targetJawY, 16, dt);

    // Subtle natural blinking (wider staring eyes while chasing)
    const blinkCycle = elapsed % 3.6;
    const isBlinking = this.aiState !== 'chase' && blinkCycle > 3.44;
    const targetLidRot = this.aiState === 'chase' ? -1.12 : isBlinking ? 0.05 : -0.78;
    for (const lid of this.manjulika.eyelids) {
      lid.rotation.x = THREE.MathUtils.damp(lid.rotation.x, targetLidRot, 24, dt);
    }

    this.manjulika.leftArm.rotation.x = -0.55 - Math.sin(elapsed * 6) * 0.18 * chaseIntensity;
    this.manjulika.rightArm.rotation.x = -0.55 + Math.sin(elapsed * 6) * 0.18 * chaseIntensity;
    this.manjulika.auraLight.intensity = this.aiState === 'chase' ? 2.4 : 1.1;

    // Catch check (must be on same floor / elevation band)
    if (horizDist < 1.15 && vertDist < 1.5 && !playerHiddenSafe && this.graceTimer <= 0) {
      this.triggerJumpscare();
    }
  }

  private triggerJumpscare(): void {
    this.phase = 'jumpscare';
    this.jumpscareTimer = 1.45;
    this.keys = {};
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchSprint = false;
    this.mapOpen = false;
    this.talkMenuOpen = false;
    this.isHiding = false;
    this.currentAlmirah = null;
    this.sawPlayerHide = false;
    this.audio.playJumpscare();
    this.audio.setSpatialListener(0, 1.0);

    // Hide player character during close-up jumpscare so Manjulika's face fills the frame cleanly
    if (this.playerRig) this.playerRig.group.visible = false;

    // Place Manjulika directly in front of camera so her detailed face fills the frame
    _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    this.manjulika.group.position.copy(this.camera.position).addScaledVector(_forward, 0.78);
    this.manjulika.group.position.y = this.camera.position.y - 1.56;
    this.manjulika.group.lookAt(this.camera.position.x, this.manjulika.group.position.y, this.camera.position.z);
    this.manjulika.auraLight.intensity = 6.2;
    this.manjulika.jaw.scale.y = 2.4;
    for (const lid of this.manjulika.eyelids) {
      lid.rotation.x = -1.25;
    }
    this.emitHud(true);
  }

  private updateJumpscare(dt: number, elapsed: number): void {
    this.jumpscareTimer -= dt;
    this.camera.rotation.z = Math.sin(elapsed * 55) * 0.12;
    this.manjulika.head.rotation.z = Math.sin(elapsed * 40) * 0.35;
    this.manjulika.jaw.scale.y = 2.1 + Math.sin(elapsed * 32) * 0.45;

    if (this.jumpscareTimer <= 0) {
      this.camera.rotation.z = 0;
      this.prana -= 1;

      if (this.prana <= 0) {
        this.clearCheckpoint();
        this.phase = 'gameover';
        if (document.pointerLockElement === this.renderer.domElement) {
          document.exitPointerLock();
        }
        this.emitHud(true);
      } else {
        // Respawn safely at Aangan with grace period & push Manjulika to distant room
        this.phase = 'playing';
        this.graceTimer = 4.0;
        this.playerPos.set(0, PLAYER_EYE_Y, 4.4);
        this.playerVelX = 0;
        this.playerVelY = 0;
        this.playerVelZ = 0;
        this.yaw = 0;
        this.bodyYaw = 0;
        this.pitch = -0.06;
        this.currentCamDist = this.targetCamDist;
        this.camInitialized = false;
        if (this.playerRig) this.playerRig.group.visible = true;
        this.aiState = 'patrol';
        this.currentWaypointId = 8;
        this.targetWaypointId = 6;
        this.manjulikaPos.copy(this.world.waypoints[8].pos);
        this.showToast(`You barely escaped! ${this.prana} Prana remaining.`, 3.5);
        this.emitHud(true);
      }
    }
  }

  private updateVictory(dt: number, elapsed: number): void {
    this.victoryTimer += dt;
    // Sacred golden fire erupts and Manjulika dissolves into ash
    this.world.havanKund.fireLight.intensity = 10 + Math.sin(elapsed * 18) * 2.5;
    this.world.havanKund.flames.forEach((f) => {
      f.scale.set(2.2, 3.5 + Math.sin(elapsed * 15) * 0.6, 2.2);
    });
    this.manjulika.group.position.y += dt * 0.8;
    this.manjulika.group.rotation.y += dt * 4.5;
    this.manjulika.group.scale.multiplyScalar(Math.max(0.01, 1 - dt * 0.65));
    if (this.victoryTimer > 1.8) {
      this.manjulika.group.visible = false;
    }
  }

  private getCurrentObjectiveText(): string {
    if (this.placedRelics.length >= 4) {
      return 'Return to Central Aangan and ignite the Havan Kund';
    }
    const carryingRelic = this.inventory.some(
      (id) => id !== null && ITEM_CATALOG[id].kind === 'relic'
    );
    if (carryingRelic) {
      return `Bring the relic to the Havan Kund (${this.placedRelics.length}/4 offered)`;
    }
    if (this.placedRelics.length === 0) {
      return 'Find keys & gather 4 Sacred Relics across all 3 floors';
    }
    return `Gather remaining relics (${this.placedRelics.length}/4 offered)`;
  }

  private updateWorldAnimations(dt: number, elapsed: number): void {
    // Animate swinging doors
    for (const door of this.world.doors) {
      door.currentAngle = THREE.MathUtils.damp(door.currentAngle, door.targetAngle, 9, dt);
      door.pivot.rotation.y = door.currentAngle;
    }

    // Animate Hiding Almirah doors
    for (const alm of this.world.almirahs) {
      const target = this.currentAlmirah === alm ? 0.14 : 0;
      alm.openAmount = THREE.MathUtils.damp(alm.openAmount, target, 10, dt);
      alm.leftDoorPivot.rotation.y = -alm.openAmount;
      alm.rightDoorPivot.rotation.y = alm.openAmount;
    }

    // Animate collectibles gentle hover
    for (const c of this.world.collectibles) {
      if (!c.collected) {
        c.group.position.y = c.baseY + Math.sin(elapsed * 2.4) * 0.04;
        c.group.rotation.y = elapsed * 0.9;
      }
    }

    // Sway curtains softly in night draft (stronger near Manjulika!)
    const draftBoost = 1 + this.dangerLevel * 2.4;
    for (const curtain of this.world.curtains) {
      curtain.mesh.rotation.x = Math.sin(elapsed * 1.35 + curtain.phase) * 0.045 * draftBoost;
      curtain.mesh.rotation.z = Math.cos(elapsed * 0.9 + curtain.phase) * 0.018 * draftBoost;
    }

    // Gently sway hanging brass bells
    for (const bell of this.world.hangingBells) {
      bell.pivot.rotation.z = Math.sin(elapsed * 1.1 + bell.phase) * 0.03 * draftBoost;
      bell.pivot.rotation.x = Math.cos(elapsed * 0.8 + bell.phase) * 0.02 * draftBoost;
    }

    // Gently drift only the active particle slice (scales CPU cost cleanly on Low/Medium/High quality)
    const dustAttr = this.world.dustPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    const dustLimit = Math.min(this.activeDustCount, dustAttr.count);
    for (let i = 0; i < dustLimit; i++) {
      let y = dustAttr.getY(i) + dt * 0.035;
      const baseFloor = i % 5 === 0 ? FLOOR_HEIGHT : i % 5 === 1 ? -FLOOR_HEIGHT : 0;
      if (y > baseFloor + 3.85) y = baseFloor + 0.35;
      dustAttr.setY(i, y);
    }
    dustAttr.needsUpdate = dustLimit > 0;

    const emberAttr = this.world.emberPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    const emberLimit = Math.min(this.activeEmberCount, emberAttr.count);
    const emberSpeed = this.phase === 'victory' ? 2.4 : 0.65 + this.placedRelics.length * 0.25;
    for (let i = 0; i < emberLimit; i++) {
      let y = emberAttr.getY(i) + dt * emberSpeed;
      if (y > 3.6) y = 0.45;
      const x = emberAttr.getX(i) + Math.sin(elapsed * 2 + i) * dt * 0.14;
      const z = emberAttr.getZ(i) + Math.cos(elapsed * 1.8 + i) * dt * 0.14;
      emberAttr.setXYZ(i, x, y, z);
    }
    emberAttr.needsUpdate = emberLimit > 0;

    // Eerie subtle fog thickening & crimson tint when Manjulika draws near
    const fog = this.scene.fog as THREE.FogExp2 | null;
    if (fog && this.phase === 'playing') {
      const targetDensity = 0.056 + this.dangerLevel * 0.028;
      fog.density = THREE.MathUtils.damp(fog.density, targetDensity, 3.5, dt);
      const r = 0.024 + this.dangerLevel * 0.065;
      const g = 0.020 - this.dangerLevel * 0.008;
      const b = 0.031 - this.dangerLevel * 0.012;
      fog.color.setRGB(r, g, b);
    }

    // Flicker Oil Diyas & Havan Fire (skip point light intensity updates when lights are off on Low tier)
    for (const d of this.world.diyaFlames) {
      const flicker =
        0.88 + Math.sin(elapsed * 11 + d.phase) * 0.14 + Math.cos(elapsed * 19 + d.phase) * 0.08;
      d.flame.scale.set(1, flicker, 1);
      if (d.light && this.diyaLightsEnabled) d.light.intensity = 1.65 * flicker;
    }

    if (this.phase !== 'victory') {
      const relicBoost = 1 + this.placedRelics.length * 0.55;
      const fireFlicker = 0.9 + Math.sin(elapsed * 13) * 0.15;
      this.world.havanKund.fireLight.intensity = 2.8 * relicBoost * fireFlicker;
      this.world.havanKund.flames.forEach((f, idx) => {
        const s =
          (0.7 + this.placedRelics.length * 0.35) * (0.85 + Math.sin(elapsed * 12 + idx) * 0.2);
        f.scale.set(
          0.9 + this.placedRelics.length * 0.18,
          s,
          0.9 + this.placedRelics.length * 0.18
        );
      });
    }
  }

  private emitHud(force: boolean): void {
    if (!force && this.disposed) return;
    const floor = getFloorFromY(this.playerPos.y - PLAYER_EYE_Y);
    const room = getRoomAt(this.playerPos.x, this.playerPos.z, floor);
    this.onHudUpdate({
      phase: this.phase,
      loadingLabel: this.loadingLabel,
      loadingProgress: this.loadingProgress,
      prana: this.prana,
      maxPrana: this.maxPrana,
      stamina: this.stamina,
      flashlightOn: this.flashlightOn,
      isHiding: this.isHiding,
      isPointerLocked: this.isPointerLocked,
      currentFloor: floor,
      currentRoomName: room.name,
      currentRoomSubtitle: room.subtitle,
      objectiveText: this.getCurrentObjectiveText(),
      playerX: this.playerPos.x,
      playerZ: this.playerPos.z,
      playerYaw: this.yaw,
      mapDoors: this.world.getMapDoors(),
      mapOpen: this.mapOpen,
      talkMenuOpen: this.talkMenuOpen,
      inventory: [...this.inventory],
      selectedSlot: this.selectedSlot,
      placedRelics: [...this.placedRelics],
      promptText: this.promptText,
      toastText: this.toastText,
      voiceSubtitle: this.voiceSubtitle,
      activeNote: this.activeNote,
      dangerLevel: this.dangerLevel,
      manjulikaChasing: this.aiState === 'chase',
      elapsedSeconds: this.elapsedSeconds,
      timesHidden: this.timesHidden,
      muted: this.audio.isMuted(),
      voiceStatus: this.audio.getVoiceStatus(),
      settings: { ...this.settings },
      difficulty: this.difficulty,
      saveSummary: this.saveSummary,
      webglLost: this.webglLost,
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    if (this.orientationTimer !== null) {
      window.clearTimeout(this.orientationTimer);
      this.orientationTimer = null;
    }
    this.unbindEvents();
    if (this.world) this.disposeObject3D(this.world.root);
    if (this.manjulika) this.disposeObject3D(this.manjulika.group);
    if (this.playerRig) this.disposeObject3D(this.playerRig.group);
    this.audio.dispose();
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
