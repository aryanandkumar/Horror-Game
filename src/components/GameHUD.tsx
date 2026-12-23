import React, { useEffect, useState } from 'react';
import {
  Backpack,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Flame,
  Flashlight,
  KeyRound,
  Maximize2,
  MessageSquare,
  Minimize2,
  Pause,
  RotateCcw,
  Save,
  Settings,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FloorLevel, HudSnapshot, ITEM_CATALOG, ItemId, PlayerPromptTopic } from '../game/types';
import { FullHaveliMapModal, Minimap } from './HaveliMap';
import { MobileControls, useIsTouchDevice } from './MobileControls';

interface GameHUDProps {
  hud: HudSnapshot;
  onSelectSlot: (idx: number) => void;
  onToggleMute: () => void;
  onPause: () => void;
  onResume: () => void;
  onQuitToMenu: () => void;
  onCloseNote: () => void;
  onInteractClick: () => void;
  onToggleMap: () => void;
  onCloseMap: () => void;
  onToggleTalkMenu: () => void;
  onTalkToManjulika: (topic: PlayerPromptTopic) => void;
  onTouchMove: (x: number, y: number) => void;
  onTouchLook: (dx: number, dy: number) => void;
  onTouchSprint: (active: boolean) => void;
  onToggleFlashlight: () => void;
  onDropItem: () => void;
  onCycleCamera: () => void;
  onOpenSettings: () => void;
  onRestart: () => void;
  onSaveCheckpoint: () => void;
  isFullscreen: boolean;
  canFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const FLOOR_NAME: Record<FloorLevel, string> = {
  1: 'First Floor',
  0: 'Ground Floor',
  '-1': 'Basement',
};

const FLOOR_SHORT: Record<FloorLevel, string> = {
  1: '1F',
  0: 'GF',
  '-1': 'B1',
};

const TALK_TOPICS: { topic: PlayerPromptTopic; keyNum: string; prompt: string }[] = [
  { topic: 'where', keyNum: '1', prompt: '“Where are you?”' },
  { topic: 'story', keyNum: '2', prompt: '“Why are you crying?”' },
  { topic: 'leave', keyNum: '3', prompt: '“Let me leave this haveli!”' },
  { topic: 'forgive', keyNum: '4', prompt: '“How can I free your soul?”' },
];

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function ItemIcon({ itemId, compact = false }: { itemId: ItemId; compact?: boolean }) {
  const cls = compact ? 'h-4 w-4' : 'h-5 w-5';
  if (itemId === 'chamber_key' || itemId === 'sanctum_key' || itemId === 'tahkhana_key') {
    return <KeyRound className={`${cls} text-amber-400`} />;
  }
  if (itemId === 'granth') {
    return <BookOpen className={`${cls} text-amber-300`} />;
  }
  if (itemId === 'sindoor') {
    return <Flame className={`${cls} text-red-400`} />;
  }
  return <Sparkles className={`${cls} text-orange-300`} />;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  onSelectSlot,
  onToggleMute,
  onPause,
  onResume,
  onQuitToMenu,
  onCloseNote,
  onInteractClick,
  onToggleMap,
  onCloseMap,
  onToggleTalkMenu,
  onTalkToManjulika,
  onTouchMove,
  onTouchLook,
  onTouchSprint,
  onToggleFlashlight,
  onDropItem,
  onCycleCamera,
  onOpenSettings,
  onRestart,
  onSaveCheckpoint,
  isFullscreen,
  canFullscreen,
  onToggleFullscreen,
}) => {
  const isTouchDevice = useIsTouchDevice();
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1280, h: 720 }
  );
  const [bagExpanded, setBagExpanded] = useState(false);

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
    };
  }, []);

  const isPortraitPhone = isTouchDevice && viewport.h > viewport.w && viewport.w < 700;
  const isCompactMobile = isTouchDevice && (viewport.w < 960 || viewport.h < 520);
  const itemCount = hud.inventory.filter(Boolean).length;

  const showVignette = hud.dangerLevel > 0.18 || hud.phase === 'jumpscare';
  const vignetteOpacity =
    hud.phase === 'jumpscare' ? 0.85 : Math.min(0.68, hud.dangerLevel * 0.72);
  const showMobileControls =
    isTouchDevice &&
    !isPortraitPhone &&
    hud.phase === 'playing' &&
    !hud.activeNote &&
    !hud.mapOpen &&
    !hud.talkMenuOpen;

  // Clean Rotate-to-Landscape gate for narrow portrait phones during active play
  if (isPortraitPhone && hud.phase === 'playing') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09070a]/95 p-6 text-center text-[#EAE2D6]">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/40 bg-amber-950/30">
          <Smartphone className="h-8 w-8 rotate-90 text-amber-400" />
        </div>
        <h2 className="font-display mt-5 text-2xl font-bold text-[#F5EFE6]">
          Rotate to Landscape
        </h2>
        <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#B5AAA0]">
          Turn your phone sideways for full-screen survival horror controls and an unobstructed view of Rajgarh Haveli.
        </p>
        <div className="mt-6 flex items-center gap-3">
          {canFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Fullscreen</span>
            </button>
          )}
          <button
            type="button"
            onClick={onPause}
            className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-[#EAE2D6] cursor-pointer"
          >
            <Pause className="h-3.5 w-3.5" />
            <span>Pause</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Proximity Terror & Jumpscare Vignette */}
      {showVignette && (
        <div
          className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-150"
          style={{
            opacity: vignetteOpacity,
            background:
              'radial-gradient(circle at center, transparent 38%, rgba(127, 29, 29, 0.75) 82%, rgba(69, 10, 10, 0.96) 100%)',
          }}
        />
      )}

      {/* Slatted Almirah Peep Mask while Hiding */}
      {hud.isHiding && hud.phase === 'playing' && (
        <div
          className="pointer-events-none fixed inset-0 z-10"
          style={{
            background:
              'linear-gradient(90deg, rgba(8,6,5,0.92) 0%, rgba(8,6,5,0.3) 22%, transparent 35%, transparent 65%, rgba(8,6,5,0.3) 78%, rgba(8,6,5,0.92) 100%)',
          }}
        />
      )}

      {/* Touch-only Controls (landscape phones & tablets) */}
      {showMobileControls && (
        <MobileControls
          hud={hud}
          onMove={onTouchMove}
          onLookDelta={onTouchLook}
          onSprintChange={onTouchSprint}
          onInteract={onInteractClick}
          onToggleFlashlight={onToggleFlashlight}
          onDropItem={onDropItem}
          onCycleCamera={onCycleCamera}
          onToggleMap={onToggleMap}
          onToggleTalkMenu={onToggleTalkMenu}
        />
      )}

      {/* Top HUD Row */}
      {hud.phase === 'playing' && (
        <div
          className={`pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-2 ${
            isCompactMobile ? 'px-2 py-1.5' : 'p-2.5 sm:p-5'
          }`}
          style={{
            paddingTop: isCompactMobile
              ? 'max(8px, env(safe-area-inset-top))'
              : 'max(10px, env(safe-area-inset-top))',
            paddingLeft: 'max(10px, env(safe-area-inset-left))',
            paddingRight: 'max(10px, env(safe-area-inset-right))',
          }}
        >
          {/* Top-Left: Floor, Room Name, Timer, Prana Lives, Exorcism Progress & Objective */}
          {isCompactMobile ? (
            <div className="pointer-events-auto flex max-w-[38vw] flex-col gap-0.5 rounded-lg border border-white/12 bg-[#0d0b0e]/82 px-2.5 py-1.5 shadow-lg">
              <div className="flex items-center gap-1.5 text-[10px]">
                <span className="shrink-0 font-bold tracking-wider text-amber-400">
                  {FLOOR_SHORT[hud.currentFloor]}
                </span>
                <span className="text-white/25" aria-hidden="true">·</span>
                <span className="font-display truncate font-semibold text-[#F3ECE2]">
                  {hud.currentRoomName}
                </span>
                <span className="font-mono-tabular shrink-0 text-[9px] text-[#B8AEA2]">
                  {formatTimer(hud.elapsedSeconds)}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[10px] text-[#C7BDB0]">
                <div
                  className="flex items-center gap-0.5"
                  aria-label={`Prana remaining: ${hud.prana} of ${hud.maxPrana}`}
                >
                  {Array.from({ length: hud.maxPrana }).map((_, idx) => (
                    <Flame
                      key={idx}
                      className={`h-3 w-3 ${
                        idx < hud.prana ? 'text-amber-400 fill-amber-500/40' : 'text-white/15'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-white/20" aria-hidden="true">|</span>
                <span className="font-mono-tabular whitespace-nowrap text-[9px]">
                  Relics{' '}
                  <span className={hud.placedRelics.length === 4 ? 'font-bold text-amber-300' : 'text-[#F3ECE2]'}>
                    {hud.placedRelics.length}/4
                  </span>
                </span>
              </div>

              <p className="truncate text-[9px] text-[#A89E92]" title={hud.objectiveText}>
                {hud.objectiveText}
              </p>
            </div>
          ) : (
            <div className="pointer-events-auto flex max-w-[60vw] flex-col gap-1.5 rounded-lg border border-white/12 bg-[#0d0b0e]/88 px-3 py-2 sm:max-w-none sm:gap-2 sm:px-4 sm:py-3">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                <span className="text-[9px] font-semibold tracking-wider text-amber-400 uppercase sm:text-[10px]">
                  {FLOOR_NAME[hud.currentFloor]}
                </span>
                <span className="text-[10px] text-white/25" aria-hidden="true">
                  ·
                </span>
                <span className="font-display truncate text-xs font-semibold tracking-wide text-[#F3ECE2] sm:text-base">
                  {hud.currentRoomName}
                </span>
                <span className="hidden text-xs text-[#9E9387] sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-tabular hidden text-xs text-[#C7BDB0] sm:inline">
                  {formatTimer(hud.elapsedSeconds)}
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-[11px] text-[#C7BDB0] sm:gap-4 sm:text-xs">
                <div className="flex items-center gap-1" aria-label={`Prana remaining: ${hud.prana} of ${hud.maxPrana}`}>
                  <span className="hidden text-[#9E9387] sm:inline">Prana</span>
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    {Array.from({ length: hud.maxPrana }).map((_, idx) => (
                      <Flame
                        key={idx}
                        className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${
                          idx < hud.prana ? 'text-amber-400 fill-amber-500/40' : 'text-white/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <span className="text-white/15" aria-hidden="true">
                  /
                </span>

                <div className="font-mono-tabular whitespace-nowrap">
                  <span className="text-[#9E9387]">Relics </span>
                  <span className={hud.placedRelics.length === 4 ? 'font-semibold text-amber-300' : 'text-[#F3ECE2]'}>
                    {hud.placedRelics.length}/4
                  </span>
                </div>
              </div>

              <p className="hidden max-w-xs truncate text-[11px] text-[#B8AEA2] sm:block" title={hud.objectiveText}>
                {hud.objectiveText}
              </p>
            </div>
          )}

          {/* Top-Right: Fullscreen, Mute, Pause + Compact Live Minimap */}
          <div className={`pointer-events-auto flex flex-col items-end ${isCompactMobile ? 'gap-1.5' : 'gap-2 sm:gap-2.5'}`}>
            <div className={`flex items-center ${isCompactMobile ? 'gap-1' : 'gap-1.5 sm:gap-2'}`}>
              {!isTouchDevice && (
                <button
                  type="button"
                  onClick={onToggleTalkMenu}
                  aria-label="Talk to Manjulika"
                  className="flex h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-[#0d0b0e]/88 px-3 text-xs font-medium text-[#EAE2D6] transition-colors hover:border-red-500/45 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-red-400" />
                  <span>Talk [V]</span>
                </button>
              )}

              {canFullscreen && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFullscreen();
                  }}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen landscape'}
                  title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                  className={`flex items-center justify-center rounded-lg border border-white/12 bg-[#0d0b0e]/85 text-[#EAE2D6] transition-colors hover:border-amber-500/40 cursor-pointer ${
                    isCompactMobile ? 'h-8 w-8' : 'h-9 w-9 sm:h-10 sm:w-10'
                  }`}
                >
                  {isFullscreen ? (
                    <Minimize2 className={isCompactMobile ? 'h-3.5 w-3.5 text-amber-300' : 'h-4 w-4 text-amber-300'} />
                  ) : (
                    <Maximize2 className={isCompactMobile ? 'h-3.5 w-3.5 text-amber-300' : 'h-4 w-4 text-amber-300'} />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMute();
                }}
                aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
                className={`flex items-center justify-center rounded-lg border border-white/12 bg-[#0d0b0e]/85 text-[#EAE2D6] transition-colors hover:border-amber-500/40 cursor-pointer ${
                  isCompactMobile ? 'h-8 w-8' : 'h-9 w-9 sm:h-10 sm:w-10'
                }`}
              >
                {hud.muted ? (
                  <VolumeX className={isCompactMobile ? 'h-3.5 w-3.5 text-red-400' : 'h-4 w-4 text-red-400'} />
                ) : (
                  <Volume2 className={isCompactMobile ? 'h-3.5 w-3.5 text-amber-400' : 'h-4 w-4 text-amber-400'} />
                )}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPause();
                }}
                aria-label="Pause game"
                className={`flex items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-[#0d0b0e]/85 text-xs font-medium text-[#EAE2D6] transition-colors hover:border-white/30 cursor-pointer whitespace-nowrap shrink-0 ${
                  isCompactMobile ? 'h-8 w-8' : 'h-9 px-2.5 sm:h-10 sm:gap-2 sm:px-3.5'
                }`}
              >
                <Pause className="h-3.5 w-3.5" />
                {!isCompactMobile && <span className="hidden sm:inline">Pause</span>}
              </button>
            </div>

            <Minimap hud={hud} onOpenFullMap={onToggleMap} compact={isCompactMobile} />
          </div>
        </div>
      )}

      {/* Center Reticle & Contextual Interaction Prompt */}
      {hud.phase === 'playing' && !hud.activeNote && !hud.mapOpen && !hud.talkMenuOpen && (
        <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center">
          <div
            className={`h-1.5 w-1.5 rounded-full transition-transform duration-100 ${
              hud.promptText ? 'scale-150 bg-amber-400' : 'bg-white/60'
            }`}
          />

          {hud.promptText && (
            <button
              type="button"
              onClick={onInteractClick}
              className="pointer-events-auto mt-4 max-w-[65vw] rounded-md border border-amber-500/35 bg-[#0d0b0e]/90 px-3 py-1.5 text-center text-[11px] font-medium tracking-wide text-amber-100 shadow-lg cursor-pointer sm:mt-5 sm:max-w-[85vw] sm:px-4 sm:py-2 sm:text-xs"
            >
              {isTouchDevice ? hud.promptText.replace(/\[E\]\s*/g, '') : hud.promptText}
            </button>
          )}

          {!isTouchDevice && !hud.isPointerLocked && !hud.isHiding && (
            <p className="mt-12 rounded-md border border-white/10 bg-[#0d0b0e]/80 px-3 py-1.5 text-[11px] text-[#A89E92]">
              Click viewport to lock mouse look (or drag to look around)
            </p>
          )}
        </div>
      )}

      {/* Toast Notification Banner */}
      {hud.toastText && hud.phase === 'playing' && (
        <div
          className={`pointer-events-none fixed inset-x-0 z-20 flex justify-center px-4 ${
            isCompactMobile ? 'top-12' : 'top-16 sm:top-24'
          }`}
        >
          <div className="max-w-[54vw] rounded-lg border border-amber-500/30 bg-[#140e0d]/90 px-3 py-1.5 text-center text-[11px] font-medium text-amber-100 shadow-xl sm:max-w-md sm:px-5 sm:py-2.5 sm:text-sm">
            {hud.toastText}
          </div>
        </div>
      )}

      {/* Manjulika Chase Alert */}
      {hud.manjulikaChasing && hud.phase === 'playing' && (
        <div
          className={`pointer-events-none fixed inset-x-0 z-20 flex justify-center px-3 ${
            isCompactMobile ? 'top-11' : 'bottom-36'
          }`}
        >
          <p className="font-display max-w-[52vw] text-center text-[10px] font-semibold tracking-[0.12em] text-red-400 uppercase sm:max-w-none sm:text-sm sm:tracking-[0.18em]">
            Manjulika has spotted you — Run or Hide
          </p>
        </div>
      )}

      {/* Manjulika Spoken Voice & Crying Subtitles */}
      {hud.voiceSubtitle && hud.phase === 'playing' && (
        <div
          className={`pointer-events-none fixed inset-x-0 z-20 flex justify-center px-4 ${
            isCompactMobile ? 'bottom-16' : 'bottom-24'
          }`}
        >
          <p className="max-w-[56vw] rounded-lg border border-red-900/45 bg-[#0e080a]/88 px-3 py-1 text-center text-[10px] italic text-red-200 shadow-lg sm:max-w-xl sm:px-4 sm:py-2 sm:text-sm">
            <span className="font-semibold not-italic text-red-400">Manjulika: </span>
            {hud.voiceSubtitle}
          </p>
        </div>
      )}

      {/* Bottom Inventory & Stamina Dock: Collapsible compact bar on touch phones, full dock on desktop */}
      {hud.phase === 'playing' && (
        <div
          className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-2 sm:px-4"
          style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}
        >
          {isCompactMobile ? (
            <div className="pointer-events-auto flex flex-col items-center gap-1 rounded-xl border border-white/12 bg-[#0d0b0e]/84 px-2 py-1.5 shadow-2xl">
              {bagExpanded && (
                <div className="flex items-center gap-1.5 pb-1">
                  {hud.inventory.map((itemId, idx) => {
                    const selected = hud.selectedSlot === idx;
                    const meta = itemId ? ITEM_CATALOG[itemId] : null;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSlot(idx);
                        }}
                        title={meta ? `${meta.name}: ${meta.description}` : `Empty Slot ${idx + 1}`}
                        className={`relative flex h-10 w-12 flex-col items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                          selected
                            ? 'border-amber-500/75 bg-amber-950/40 text-amber-100'
                            : 'border-white/10 bg-[#151216] text-[#9E9387]'
                        }`}
                      >
                        <span className="font-mono-tabular absolute top-0.5 left-1 text-[8px] text-white/40">
                          {idx + 1}
                        </span>
                        {meta ? (
                          <ItemIcon itemId={itemId!} compact />
                        ) : (
                          <span className="text-[8px] text-white/25">—</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setBagExpanded((v) => !v);
                  }}
                  aria-expanded={bagExpanded}
                  aria-label={bagExpanded ? 'Collapse inventory' : 'Expand inventory'}
                  className="flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-[#EAE2D6] cursor-pointer"
                >
                  <Backpack className="h-3 w-3 text-amber-300" />
                  <span className="font-mono-tabular">{itemCount}/3</span>
                  {bagExpanded ? (
                    <ChevronDown className="h-3 w-3 text-[#9E9387]" />
                  ) : (
                    <ChevronUp className="h-3 w-3 text-[#9E9387]" />
                  )}
                </button>

                {/* Thin Stamina Bar */}
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/12" aria-label={`Stamina ${Math.round(hud.stamina)}%`}>
                  <div
                    className={`h-full transition-all duration-100 ${
                      hud.stamina < 25 ? 'bg-red-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.round(hud.stamina)}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-white/12 bg-[#0d0b0e]/90 px-2.5 py-1.5 shadow-2xl sm:gap-4 sm:px-4 sm:py-2.5">
              {/* 3 Inventory Slots */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                {hud.inventory.map((itemId, idx) => {
                  const selected = hud.selectedSlot === idx;
                  const meta = itemId ? ITEM_CATALOG[itemId] : null;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onSelectSlot(idx)}
                      title={meta ? `${meta.name}: ${meta.description}` : `Empty Slot ${idx + 1}`}
                      className={`relative flex h-11 w-16 flex-col items-center justify-center rounded-lg border px-1 transition-colors cursor-pointer sm:h-12 sm:w-24 sm:px-2 ${
                        selected
                          ? 'border-amber-500/70 bg-amber-950/35 text-amber-100'
                          : 'border-white/10 bg-[#151216] text-[#9E9387] hover:border-white/25'
                      }`}
                    >
                      <span className="font-mono-tabular absolute top-0.5 left-1 text-[9px] text-white/40 sm:top-1 sm:left-1.5 sm:text-[10px]">
                        {idx + 1}
                      </span>
                      {meta ? (
                        <>
                          <ItemIcon itemId={itemId!} />
                          <span className="mt-0.5 max-w-full truncate text-[9px] font-medium sm:text-[10px]">
                            {meta.shortName}
                          </span>
                        </>
                      ) : (
                        <span className="text-[9px] text-white/25 sm:text-[10px]">Empty</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="h-7 w-px bg-white/10 sm:h-8" />

              {/* Torch & Stamina */}
              <button
                type="button"
                onClick={onToggleFlashlight}
                className="flex min-w-[72px] flex-col gap-1 text-left cursor-pointer sm:min-w-[115px] sm:gap-1.5"
                aria-label={hud.flashlightOn ? 'Turn torch off' : 'Turn torch on'}
              >
                <div className="flex items-center justify-between text-[10px] sm:text-[11px]">
                  <span className="flex items-center gap-1 text-[#C7BDB0] sm:gap-1.5">
                    <Flashlight className={`h-3.5 w-3.5 ${hud.flashlightOn ? 'text-amber-400' : 'text-white/30'}`} />
                    <span className="hidden sm:inline">
                      {hud.flashlightOn ? 'Torch On [F]' : 'Torch Off [F]'}
                    </span>
                    <span className="sm:hidden">{hud.flashlightOn ? 'On' : 'Off'}</span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-amber-500 transition-all duration-100"
                    style={{ width: `${Math.round(hud.stamina)}%` }}
                  />
                </div>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Talk to Manjulika Quick-Dialogue Modal [V] */}
      {hud.talkMenuOpen && hud.phase === 'playing' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 sm:p-6">
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-xl border border-red-900/50 bg-[#120c0e] p-5 text-[#EAE2D6] shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-widest text-red-400 uppercase">
                  Call Out Into the Dark
                </p>
                <h2 className="font-display mt-1 text-xl font-bold text-[#F5EFE6] sm:text-2xl">
                  Speak to Manjulika
                </h2>
                <p className="mt-1 text-xs text-[#A3988C]">
                  Speaking out loud may reveal clues—or draw her toward your room.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleTalkMenu}
                aria-label="Close talk menu"
                className="rounded-lg border border-white/12 p-2 text-[#A89E92] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:gap-2.5">
              {TALK_TOPICS.map((item) => (
                <button
                  key={item.topic}
                  type="button"
                  onClick={() => onTalkToManjulika(item.topic)}
                  className="flex items-center justify-between rounded-lg border border-white/12 bg-[#1a1114] px-3.5 py-2.5 text-left text-sm text-[#F3ECE2] transition-colors hover:border-red-500/50 hover:bg-red-950/35 cursor-pointer sm:px-4 sm:py-3"
                >
                  <span>{item.prompt}</span>
                  {!isTouchDevice && (
                    <span className="font-mono-tabular text-xs text-red-300">[{item.keyNum}]</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full 3-Floor Blueprint Map Modal [M] */}
      <FullHaveliMapModal hud={hud} onClose={onCloseMap} />

      {/* Lore Note Reader Modal */}
      {hud.activeNote && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 sm:p-6">
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-xl border border-amber-500/30 bg-[#17120e] p-5 text-[#EAE2D6] shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-widest text-amber-400 uppercase">
                  Haveli Manuscript
                </p>
                <h2 className="font-display mt-1 text-xl font-bold text-[#F5EFE6] sm:text-2xl">
                  {hud.activeNote.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseNote}
                aria-label="Close note"
                className="rounded-lg border border-white/12 p-2 text-[#A89E92] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#D4C9BA]">
              {hud.activeNote.body}
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onCloseNote}
                className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-500 cursor-pointer"
              >
                {isTouchDevice ? 'Close' : 'Close [E]'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {hud.phase === 'paused' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 sm:p-6"
          style={{
            paddingTop: 'max(12px, env(safe-area-inset-top))',
            paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-xl border border-white/12 bg-[#110e12] p-6 text-[#EAE2D6] shadow-2xl sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#F5EFE6] sm:text-3xl">Game Paused</h2>
            <p className="mt-2 text-sm text-[#A3988C]">
              Relics offered: {hud.placedRelics.length} of 4 · Prana remaining: {hud.prana}
            </p>

            <div className="mt-5 space-y-1.5 border-y border-white/10 py-4 text-xs text-[#C7BDB0] sm:mt-6 sm:space-y-2">
              {isTouchDevice ? (
                <>
                  <p>Bottom-Left Joystick — Walk, Strafe &amp; Move Diagonally</p>
                  <p>Swipe Screen — Rotate Third-Person Camera</p>
                  <p>Bottom-Right — Use/Pick Up, Run, Torch &amp; Drop</p>
                  <p>Top-Center — Camera Distance, Talk &amp; 3-Floor Map</p>
                  <p>Bottom Bag Pill — Expand / Collapse 3-Slot Inventory</p>
                </>
              ) : (
                <>
                  <p>WASD / Arrow Keys — Move &amp; Turn</p>
                  <p>Mouse / Drag — Look Around</p>
                  <p>Shift — Sprint (Attracts Manjulika)</p>
                  <p>E — Open Doors, Pick Up Relics, Hide in Almirahs, Offer at Havan Kund</p>
                  <p>F — Toggle Torch · M — 3-Floor Haveli Map · V — Talk to Manjulika</p>
                  <p>C / Mouse Scroll — Camera Distance (Close / Normal / Wide)</p>
                  <p>1 / 2 / 3 — Select Inventory Slot · G — Drop Item</p>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-600 cursor-pointer"
              >
                Resume
              </button>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={onSaveCheckpoint}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#EAE2D6] hover:border-amber-500/40 cursor-pointer whitespace-nowrap"
                >
                  <Save className="h-3.5 w-3.5 text-amber-400" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#EAE2D6] hover:border-amber-500/40 cursor-pointer whitespace-nowrap"
                >
                  <Settings className="h-3.5 w-3.5 text-amber-400" />
                  <span>Settings</span>
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#EAE2D6] hover:border-white/30 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restart</span>
                </button>
                <button
                  type="button"
                  onClick={onQuitToMenu}
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#EAE2D6] hover:bg-white/10 cursor-pointer whitespace-nowrap"
                >
                  Menu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
