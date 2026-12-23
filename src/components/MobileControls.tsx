import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  Backpack,
  Camera,
  EyeOff,
  Flashlight,
  Hand,
  Map as MapIcon,
  MessageSquare,
  RotateCcw,
  X,
  Zap,
} from 'lucide-react';
import { HudSnapshot } from '../game/types';

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const anyCoarse = window.matchMedia?.('(any-pointer: coarse)').matches ?? false;
  const fineHoverDesktop = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
  const hasTouchPoints = (navigator.maxTouchPoints ?? 0) > 0;
  const mobileUA = /Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle/i.test(navigator.userAgent ?? '');

  if (coarsePointer) return true;
  if (mobileUA && (hasTouchPoints || anyCoarse)) return true;
  if (hasTouchPoints && !fineHoverDesktop) return true;
  return false;
}

export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(() => detectTouchDevice());

  useEffect(() => {
    const update = () => setIsTouch(detectTouchDevice());
    const mqCoarse = window.matchMedia?.('(pointer: coarse)');
    const mqHover = window.matchMedia?.('(hover: hover) and (pointer: fine)');

    mqCoarse?.addEventListener?.('change', update);
    mqHover?.addEventListener?.('change', update);
    window.addEventListener('resize', update);
    return () => {
      mqCoarse?.removeEventListener?.('change', update);
      mqHover?.removeEventListener?.('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return isTouch;
}

function getActionLabel(promptText: string | null, isHiding: boolean): string {
  if (isHiding) return 'Exit';
  if (!promptText) return 'Use';
  const lower = promptText.toLowerCase();
  if (lower.includes('take ')) return 'Pick Up';
  if (lower.includes('unlock ')) return 'Unlock';
  if (lower.includes('open ')) return 'Open';
  if (lower.includes('close ')) return 'Close';
  if (lower.includes('hide ')) return 'Hide';
  if (lower.includes('read ')) return 'Read';
  if (lower.includes('offer ')) return 'Offer';
  if (lower.includes('exorcism')) return 'Ritual';
  return 'Use';
}

interface MobileControlsProps {
  hud: HudSnapshot;
  onMove: (x: number, y: number) => void;
  onLookDelta: (dx: number, dy: number) => void;
  onSprintChange: (active: boolean) => void;
  onInteract: () => void;
  onToggleFlashlight: () => void;
  onDropItem: () => void;
  onCycleInventory: () => void;
  onCycleCamera: () => void;
  onToggleMap: () => void;
  onToggleTalkMenu: () => void;
}

const JOY_RADIUS = 46;

export const MobileControls: React.FC<MobileControlsProps> = ({
  hud,
  onMove,
  onLookDelta,
  onSprintChange,
  onInteract,
  onToggleFlashlight,
  onDropItem,
  onCycleInventory,
  onCycleCamera,
  onToggleMap,
  onToggleTalkMenu,
}) => {
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [joyActive, setJoyActive] = useState(false);
  const [sprinting, setSprinting] = useState(false);
  const [isPortraitPhone, setIsPortraitPhone] = useState(false);
  const [rotateBannerDismissed, setRotateBannerDismissed] = useState(false);

  const joyPointerIdRef = useRef<number | null>(null);
  const joyOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lookPointerIdRef = useRef<number | null>(null);
  const lookLastRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const onMoveRef = useRef(onMove);
  const onSprintChangeRef = useRef(onSprintChange);
  onMoveRef.current = onMove;
  onSprintChangeRef.current = onSprintChange;

  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth && window.innerWidth < 640;
      setIsPortraitPhone(portrait);
      if (!portrait) setRotateBannerDismissed(false);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  // Reset sprint when hiding or exhausted
  useEffect(() => {
    if (sprinting && (hud.isHiding || hud.stamina <= 2)) {
      setSprinting(false);
      onSprintChangeRef.current(false);
    }
  }, [hud.isHiding, hud.stamina, sprinting]);

  // Clean up movement & sprint on unmount
  useEffect(() => {
    return () => {
      onMoveRef.current(0, 0);
      onSprintChangeRef.current(false);
    };
  }, []);

  // Pointer-based right-side / upper-viewport camera look (zero interference with joystick)
  const handleLookDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (lookPointerIdRef.current !== null) return;
    lookPointerIdRef.current = e.pointerId;
    lookLastRef.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Fallback safely if browser denies pointer capture
    }
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - lookLastRef.current.x;
    const dy = e.clientY - lookLastRef.current.y;
    lookLastRef.current = { x: e.clientX, y: e.clientY };
    onLookDelta(dx * 1.15, dy * 1.05);
  };

  const handleLookUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerIdRef.current !== e.pointerId) return;
    lookPointerIdRef.current = null;
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    let dx = clientX - joyOriginRef.current.x;
    let dy = clientY - joyOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > JOY_RADIUS) {
      dx = (dx / dist) * JOY_RADIUS;
      dy = (dy / dist) * JOY_RADIUS;
    }
    setKnob({ x: dx, y: dy });
    // Screen up (-dy) maps to forward (+1)
    onMove(dx / JOY_RADIUS, -dy / JOY_RADIUS);
  };

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (joyPointerIdRef.current !== null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    joyOriginRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    joyPointerIdRef.current = e.pointerId;
    setJoyActive(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture error
    }
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (joyPointerIdRef.current !== e.pointerId) return;
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (joyPointerIdRef.current !== e.pointerId) return;
    joyPointerIdRef.current = null;
    setJoyActive(false);
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const toggleSprint = (e: React.PointerEvent | React.MouseEvent) => {
    e.stopPropagation();
    const next = !sprinting;
    setSprinting(next);
    onSprintChange(next);
  };

  const hasSelectedItem = hud.inventory[hud.selectedSlot] !== null;
  const hasAnyItem = hud.inventory.some((item) => item !== null);
  const interactActive = Boolean(hud.promptText) || hud.isHiding;
  const actionLabel = getActionLabel(hud.promptText, hud.isHiding);

  return (
    <>
      {/* Gentle Dismissible Landscape Tip on Portrait Phones */}
      {isPortraitPhone && !rotateBannerDismissed && (
        <div
          className="fixed left-1/2 z-30 flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-lg border border-amber-500/35 bg-[#120e12]/92 px-3 py-1.5 text-[11px] text-amber-100 shadow-lg"
          style={{ top: 'max(68px, calc(env(safe-area-inset-top) + 58px))' }}
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span className="truncate">Rotate to landscape for best view</span>
          <button
            type="button"
            onClick={() => setRotateBannerDismissed(true)}
            aria-label="Dismiss rotate suggestion"
            className="ml-1 rounded p-0.5 text-[#A89E92] hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Full-viewport Camera Look Swipe Zone (lowest z-index behind buttons & joystick) */}
      <div
        className="fixed inset-0 z-10 touch-none"
        onPointerDown={handleLookDown}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookUp}
        onPointerCancel={handleLookUp}
        aria-label="Swipe to rotate camera"
      />

      {/* Bottom-Left: Virtual Movement Joystick (hidden when hiding inside Almirah) */}
      {!hud.isHiding && (
        <div
          className="fixed z-30 flex items-center justify-center touch-none"
          style={{
            left: 'max(14px, env(safe-area-inset-left))',
            bottom: 'max(86px, calc(env(safe-area-inset-bottom) + 74px))',
          }}
        >
          <div
            onPointerDown={handleJoyDown}
            onPointerMove={handleJoyMove}
            onPointerUp={handleJoyUp}
            onPointerCancel={handleJoyUp}
            className={`relative flex h-28 w-28 items-center justify-center rounded-full border-2 bg-[#0d0b0e]/75 transition-colors sm:h-32 sm:w-32 ${
              joyActive ? 'border-amber-400/80' : 'border-white/24'
            }`}
            aria-label="Movement Joystick"
          >
            {/* Subtle directional ticks */}
            <span className="pointer-events-none absolute top-2 h-2 w-0.5 rounded bg-white/30" />
            <span className="pointer-events-none absolute bottom-2 h-2 w-0.5 rounded bg-white/30" />
            <span className="pointer-events-none absolute left-2 h-0.5 w-2 rounded bg-white/30" />
            <span className="pointer-events-none absolute right-2 h-0.5 w-2 rounded bg-white/30" />

            {/* Thumb Knob */}
            <div
              className={`pointer-events-none flex h-12 w-12 items-center justify-center rounded-full border shadow-lg sm:h-14 sm:w-14 ${
                joyActive
                  ? 'border-amber-300 bg-amber-600/70'
                  : 'border-white/35 bg-[#1b161c]/90'
              }`}
              style={{
                transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
              }}
            >
              <div className="h-3 w-3 rounded-full bg-white/65" />
            </div>
          </div>
        </div>
      )}

      {/* Bottom-Right: Contextual Thumb Action Buttons Cluster */}
      <div
        className="fixed z-30 flex flex-col items-end gap-2 touch-none sm:gap-2.5"
        style={{
          right: 'max(14px, env(safe-area-inset-right))',
          bottom: 'max(86px, calc(env(safe-area-inset-bottom) + 74px))',
        }}
      >
        {/* Secondary Utility Row: Camera, Map, Talk, Inventory */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {!hud.isHiding && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCycleCamera();
              }}
              aria-label="Switch camera distance"
              className="flex h-11 w-11 flex-col items-center justify-center rounded-full border border-white/20 bg-[#0d0b0e]/85 text-[#EAE2D6] active:scale-95 active:border-amber-400 sm:h-12 sm:w-12"
            >
              <Camera className="h-4 w-4 text-amber-300" />
              <span className="text-[8px] font-semibold leading-tight sm:text-[9px]">Cam</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMap();
            }}
            aria-label="Open Map"
            className="flex h-11 w-11 flex-col items-center justify-center rounded-full border border-white/20 bg-[#0d0b0e]/85 text-[#EAE2D6] active:scale-95 active:border-amber-400 sm:h-12 sm:w-12"
          >
            <MapIcon className="h-4 w-4 text-amber-300" />
            <span className="text-[8px] font-semibold leading-tight sm:text-[9px]">Map</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleTalkMenu();
            }}
            aria-label="Talk to Manjulika"
            className="flex h-11 w-11 flex-col items-center justify-center rounded-full border border-red-500/35 bg-[#140a0c]/88 text-[#EAE2D6] active:scale-95 active:border-red-400 sm:h-12 sm:w-12"
          >
            <MessageSquare className="h-4 w-4 text-red-400" />
            <span className="text-[8px] font-semibold leading-tight sm:text-[9px]">Talk</span>
          </button>

          {!hud.isHiding && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCycleInventory();
              }}
              aria-label="Cycle inventory slot"
              className={`flex h-11 w-11 flex-col items-center justify-center rounded-full border active:scale-95 sm:h-12 sm:w-12 ${
                hasAnyItem
                  ? 'border-amber-400/45 bg-[#120e12]/90 text-amber-200'
                  : 'border-white/15 bg-[#0d0b0e]/75 text-[#9E9387]'
              }`}
            >
              <Backpack className="h-4 w-4" />
              <span className="text-[8px] font-semibold leading-tight sm:text-[9px]">Bag</span>
            </button>
          )}
        </div>

        {/* Primary Action Row: Drop (if holding), Torch, Run, Interact/Pick Up/Exit */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {!hud.isHiding && hasSelectedItem && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDropItem();
              }}
              aria-label="Drop selected item"
              className="flex h-12 w-12 flex-col items-center justify-center rounded-full border border-white/25 bg-[#0d0b0e]/85 text-[#EAE2D6] active:scale-95 active:border-amber-400 sm:h-13 sm:w-13"
            >
              <ArrowDownToLine className="h-4 w-4" />
              <span className="text-[8px] font-semibold leading-tight sm:text-[9px]">Drop</span>
            </button>
          )}

          {!hud.isHiding && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFlashlight();
              }}
              aria-label={hud.flashlightOn ? 'Turn off torch' : 'Turn on torch'}
              className={`flex h-12 w-12 flex-col items-center justify-center rounded-full border active:scale-95 sm:h-14 sm:w-14 ${
                hud.flashlightOn
                  ? 'border-amber-400/70 bg-amber-950/75 text-amber-200'
                  : 'border-white/20 bg-[#0d0b0e]/85 text-[#A89E92]'
              }`}
            >
              <Flashlight className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-[8px] font-semibold leading-tight sm:text-[9px]">Torch</span>
            </button>
          )}

          {!hud.isHiding && (
            <button
              type="button"
              onClick={toggleSprint}
              aria-label={sprinting ? 'Stop sprinting' : 'Sprint'}
              className={`flex h-12 w-12 flex-col items-center justify-center rounded-full border active:scale-95 sm:h-14 sm:w-14 ${
                sprinting
                  ? 'border-amber-300 bg-amber-600/80 text-white shadow-md'
                  : 'border-white/22 bg-[#0d0b0e]/85 text-[#EAE2D6]'
              }`}
            >
              <Zap className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="text-[8px] font-semibold leading-tight sm:text-[9px]">Run</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInteract();
            }}
            aria-label={hud.isHiding ? 'Exit almirah' : actionLabel}
            className={`flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 shadow-xl active:scale-95 sm:h-18 sm:w-18 ${
              interactActive
                ? 'border-amber-300 bg-amber-600/92 text-white'
                : 'border-white/28 bg-[#181216]/90 text-[#EAE2D6]'
            }`}
          >
            {hud.isHiding ? (
              <EyeOff className="h-5 w-5 sm:h-6 sm:w-6" />
            ) : (
              <Hand className="h-5 w-5 sm:h-6 sm:w-6" />
            )}
            <span className="mt-0.5 text-[10px] font-bold leading-tight sm:text-[11px]">
              {actionLabel}
            </span>
          </button>
        </div>
      </div>
    </>
  );
};
