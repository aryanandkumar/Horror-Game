import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  EyeOff,
  Flashlight,
  Hand,
  Map as MapIcon,
  MessageSquare,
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
  onToggleMap: () => void;
  onToggleTalkMenu: () => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  hud,
  onMove,
  onLookDelta,
  onSprintChange,
  onInteract,
  onToggleFlashlight,
  onDropItem,
  onToggleMap,
  onToggleTalkMenu,
}) => {
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [joyActive, setJoyActive] = useState(false);
  const [sprinting, setSprinting] = useState(false);

  const joyPointerIdRef = useRef<number | null>(null);
  const joyOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyRadiusRef = useRef<number>(36);
  const lookPointerIdRef = useRef<number | null>(null);
  const lookLastRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const onMoveRef = useRef(onMove);
  const onSprintChangeRef = useRef(onSprintChange);
  onMoveRef.current = onMove;
  onSprintChangeRef.current = onSprintChange;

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

  // Pointer-based full-viewport camera look (lowest z-index, isolated per pointerId)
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
    const rawDx = e.clientX - lookLastRef.current.x;
    const rawDy = e.clientY - lookLastRef.current.y;
    lookLastRef.current = { x: e.clientX, y: e.clientY };
    // Clamp extreme jumps (e.g. pointer resume across edges)
    const dx = Math.max(-140, Math.min(140, rawDx));
    const dy = Math.max(-140, Math.min(140, rawDy));
    onLookDelta(dx * 1.15, dy * 1.05);
  };

  const handleLookUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerIdRef.current !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
    lookPointerIdRef.current = null;
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    const radius = joyRadiusRef.current;
    let dx = clientX - joyOriginRef.current.x;
    let dy = clientY - joyOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > radius) {
      dx = (dx / dist) * radius;
      dy = (dy / dist) * radius;
    }
    setKnob({ x: dx, y: dy });
    // Screen up (-dy) maps to forward (+1)
    onMove(dx / radius, -dy / radius);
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
    joyRadiusRef.current = Math.max(28, rect.width * 0.36);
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
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
    joyPointerIdRef.current = null;
    setJoyActive(false);
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const stopProp = (e: React.PointerEvent | React.MouseEvent) => {
    e.stopPropagation();
  };

  const toggleSprint = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const next = !sprinting;
    setSprinting(next);
    onSprintChange(next);
  };

  const hasSelectedItem = hud.inventory[hud.selectedSlot] !== null;
  const interactActive = Boolean(hud.promptText) || hud.isHiding;
  const actionLabel = getActionLabel(hud.promptText, hud.isHiding);

  return (
    <>
      {/* Full-viewport Camera Look Swipe Zone (isolated behind HUD controls) */}
      <div
        className="fixed inset-0 z-10 touch-none"
        onPointerDown={handleLookDown}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookUp}
        onPointerCancel={handleLookUp}
        onLostPointerCapture={handleLookUp}
        aria-label="Swipe to rotate camera"
      />

      {/* Utility Controls: Talk & Map stacked cleanly below top-right controls area so center stays clear */}
      <div
        className="fixed z-30 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0d0b0e]/84 px-1.5 py-1 shadow-lg touch-none"
        style={{
          top: 'max(8px, env(safe-area-inset-top))',
          left: '50%',
          transform: 'translateX(-50%)',
        }}
        onPointerDown={stopProp}
      >
        <button
          type="button"
          onPointerDown={stopProp}
          onClick={(e) => {
            e.stopPropagation();
            onToggleTalkMenu();
          }}
          aria-label="Talk to Manjulika"
          className="flex h-7 items-center gap-1 rounded-full border border-red-500/30 bg-[#180b0e]/90 px-2.5 text-[10px] font-medium text-red-100 active:scale-95 active:border-red-400"
        >
          <MessageSquare className="h-3 w-3 text-red-400" />
          <span>Talk</span>
        </button>

        <button
          type="button"
          onPointerDown={stopProp}
          onClick={(e) => {
            e.stopPropagation();
            onToggleMap();
          }}
          aria-label="Open Map"
          className="flex h-7 items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 text-[10px] font-medium text-[#EAE2D6] active:scale-95 active:border-amber-400"
        >
          <MapIcon className="h-3 w-3 text-amber-300" />
          <span>Map</span>
        </button>
      </div>

      {/* Bottom-Left: Responsive Virtual Movement Joystick (safe-area anchored) */}
      {!hud.isHiding && (
        <div
          className="fixed z-30 flex items-center justify-center touch-none"
          style={{
            left: 'max(14px, env(safe-area-inset-left))',
            bottom: 'max(14px, env(safe-area-inset-bottom))',
          }}
        >
          <div
            onPointerDown={handleJoyDown}
            onPointerMove={handleJoyMove}
            onPointerUp={handleJoyUp}
            onPointerCancel={handleJoyUp}
            onLostPointerCapture={handleJoyUp}
            className={`relative flex items-center justify-center rounded-full border-2 bg-[#0d0b0e]/68 transition-colors ${
              joyActive ? 'border-amber-400/80' : 'border-white/22'
            }`}
            style={{
              width: 'clamp(76px, 21vh, 112px)',
              height: 'clamp(76px, 21vh, 112px)',
            }}
            aria-label="Movement Joystick"
          >
            {/* Subtle directional ticks */}
            <span className="pointer-events-none absolute top-1.5 h-1.5 w-0.5 rounded bg-white/30" />
            <span className="pointer-events-none absolute bottom-1.5 h-1.5 w-0.5 rounded bg-white/30" />
            <span className="pointer-events-none absolute left-1.5 h-0.5 w-1.5 rounded bg-white/30" />
            <span className="pointer-events-none absolute right-1.5 h-0.5 w-1.5 rounded bg-white/30" />

            {/* Thumb Knob */}
            <div
              className={`pointer-events-none flex h-10 w-10 items-center justify-center rounded-full border shadow-lg md:h-12 md:w-12 ${
                joyActive
                  ? 'border-amber-300 bg-amber-600/75'
                  : 'border-white/35 bg-[#1b161c]/88'
              }`}
              style={{
                transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
              }}
            >
              <div className="h-2.5 w-2.5 rounded-full bg-white/65" />
            </div>
          </div>
        </div>
      )}

      {/* Bottom-Right: Ergonomic Primary Action Cluster (Torch/Run separated from Use/Drop) */}
      <div
        className="fixed z-30 flex items-end gap-2.5 touch-none"
        style={{
          right: 'max(14px, env(safe-area-inset-right))',
          bottom: 'max(12px, env(safe-area-inset-bottom))',
        }}
        onPointerDown={stopProp}
      >
        {/* Left Column: Torch (above) & Run (below) */}
        {!hud.isHiding && (
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onPointerDown={stopProp}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFlashlight();
              }}
              aria-label={hud.flashlightOn ? 'Turn off torch' : 'Turn on torch'}
              className={`flex h-11 w-11 flex-col items-center justify-center rounded-full border active:scale-95 md:h-12 md:w-12 ${
                hud.flashlightOn
                  ? 'border-amber-400/70 bg-amber-950/78 text-amber-200'
                  : 'border-white/20 bg-[#0d0b0e]/82 text-[#A89E92]'
              }`}
            >
              <Flashlight className="h-4 w-4" />
              <span className="text-[8px] font-semibold leading-none mt-0.5">Torch</span>
            </button>

            <button
              type="button"
              onPointerDown={stopProp}
              onClick={toggleSprint}
              aria-label={sprinting ? 'Stop sprinting' : 'Sprint'}
              className={`flex h-11 w-11 flex-col items-center justify-center rounded-full border active:scale-95 md:h-12 md:w-12 ${
                sprinting
                  ? 'border-amber-300 bg-amber-600/85 text-white shadow-md'
                  : 'border-white/22 bg-[#0d0b0e]/82 text-[#EAE2D6]'
              }`}
            >
              <Zap className="h-4 w-4" />
              <span className="text-[8px] font-semibold leading-none mt-0.5">Run</span>
            </button>
          </div>
        )}

        {/* Right Column: Conditional Drop (above) & Primary Contextual Use/Exit */}
        <div className="flex flex-col items-center gap-2">
          {!hud.isHiding && hasSelectedItem && (
            <button
              type="button"
              onPointerDown={stopProp}
              onClick={(e) => {
                e.stopPropagation();
                onDropItem();
              }}
              aria-label="Drop selected item"
              className="flex h-10 w-10 flex-col items-center justify-center rounded-full border border-white/22 bg-[#0d0b0e]/82 text-[#EAE2D6] active:scale-95 active:border-amber-400"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" />
              <span className="text-[8px] font-semibold leading-none mt-0.5">Drop</span>
            </button>
          )}

          <button
            type="button"
            onPointerDown={stopProp}
            onClick={(e) => {
              e.stopPropagation();
              onInteract();
            }}
            aria-label={hud.isHiding ? 'Exit almirah' : actionLabel}
            className={`flex h-[60px] w-[60px] flex-col items-center justify-center rounded-full border-2 shadow-xl active:scale-95 md:h-16 md:w-16 ${
              interactActive
                ? 'border-amber-300 bg-amber-600/92 text-white'
                : 'border-white/28 bg-[#181216]/86 text-[#EAE2D6]'
            }`}
          >
            {hud.isHiding ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Hand className="h-5 w-5" />
            )}
            <span className="mt-0.5 text-[10px] font-bold leading-tight">
              {actionLabel}
            </span>
          </button>
        </div>
      </div>
    </>
  );
};
