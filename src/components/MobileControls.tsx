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

const JOY_RADIUS = 46;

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

  const joyTouchIdRef = useRef<number | null>(null);
  const joyOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lookTouchIdRef = useRef<number | null>(null);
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

  // Clean up movement & sprint strictly on unmount
  useEffect(() => {
    return () => {
      onMoveRef.current(0, 0);
      onSprintChangeRef.current(false);
    };
  }, []);

  const handleLookStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    lookTouchIdRef.current = touch.identifier;
    lookLastRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleLookMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === lookTouchIdRef.current) {
        const dx = t.clientX - lookLastRef.current.x;
        const dy = t.clientY - lookLastRef.current.y;
        lookLastRef.current = { x: t.clientX, y: t.clientY };
        onLookDelta(dx * 1.15, dy * 1.05);
        break;
      }
    }
  };

  const handleLookEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookTouchIdRef.current) {
        lookTouchIdRef.current = null;
        break;
      }
    }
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

  const handleJoyStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (joyTouchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    joyOriginRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    joyTouchIdRef.current = touch.identifier;
    setJoyActive(true);
    updateJoystick(touch.clientX, touch.clientY);
  };

  const handleJoyMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (joyTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === joyTouchIdRef.current) {
        updateJoystick(t.clientX, t.clientY);
        break;
      }
    }
  };

  const handleJoyEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (joyTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joyTouchIdRef.current) {
        joyTouchIdRef.current = null;
        setJoyActive(false);
        setKnob({ x: 0, y: 0 });
        onMove(0, 0);
        break;
      }
    }
  };

  const toggleSprint = (e: React.TouchEvent | React.MouseEvent) => {
    e.stopPropagation();
    const next = !sprinting;
    setSprinting(next);
    onSprintChange(next);
  };

  const hasSelectedItem = hud.inventory[hud.selectedSlot] !== null;
  const interactActive = Boolean(hud.promptText) || hud.isHiding;

  return (
    <>
      {/* Full-viewport background touch-drag area for camera look */}
      <div
        className="fixed inset-0 z-10 touch-none"
        onTouchStart={handleLookStart}
        onTouchMove={handleLookMove}
        onTouchEnd={handleLookEnd}
        onTouchCancel={handleLookEnd}
        aria-label="Drag to look around"
      />

      {/* Bottom-Left: Virtual Movement Joystick */}
      <div
        className="fixed z-30 flex items-center justify-center touch-none"
        style={{
          left: 'max(14px, env(safe-area-inset-left))',
          bottom: 'max(86px, calc(env(safe-area-inset-bottom) + 74px))',
        }}
      >
        <div
          onTouchStart={handleJoyStart}
          onTouchMove={handleJoyMove}
          onTouchEnd={handleJoyEnd}
          onTouchCancel={handleJoyEnd}
          className={`relative flex h-28 w-28 items-center justify-center rounded-full border-2 bg-[#0d0b0e]/75 transition-colors ${
            joyActive ? 'border-amber-400/75' : 'border-white/22'
          }`}
          aria-label="Movement Joystick"
        >
          {/* Subtle cross ticks */}
          <span className="pointer-events-none absolute top-2 h-2 w-0.5 rounded bg-white/25" />
          <span className="pointer-events-none absolute bottom-2 h-2 w-0.5 rounded bg-white/25" />
          <span className="pointer-events-none absolute left-2 h-0.5 w-2 rounded bg-white/25" />
          <span className="pointer-events-none absolute right-2 h-0.5 w-2 rounded bg-white/25" />

          {/* Thumb Knob */}
          <div
            className={`pointer-events-none flex h-12 w-12 items-center justify-center rounded-full border shadow-lg ${
              joyActive
                ? 'border-amber-300 bg-amber-600/65'
                : 'border-white/35 bg-[#1b161c]/90'
            }`}
            style={{
              transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
            }}
          >
            <div className="h-3 w-3 rounded-full bg-white/60" />
          </div>
        </div>
      </div>

      {/* Bottom-Right: Thumb Action Buttons Cluster */}
      <div
        className="fixed z-30 flex flex-col items-end gap-2.5 touch-none"
        style={{
          right: 'max(14px, env(safe-area-inset-right))',
          bottom: 'max(86px, calc(env(safe-area-inset-bottom) + 74px))',
        }}
      >
        {/* Top Row: Quick Map, Talk & Drop */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMap();
            }}
            aria-label="Open Map"
            className="flex h-12 w-12 flex-col items-center justify-center rounded-full border border-white/20 bg-[#0d0b0e]/85 text-[#EAE2D6] active:scale-95 active:border-amber-400"
          >
            <MapIcon className="h-4 w-4 text-amber-300" />
            <span className="text-[9px] font-semibold leading-tight">Map</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleTalkMenu();
            }}
            aria-label="Talk to Manjulika"
            className="flex h-12 w-12 flex-col items-center justify-center rounded-full border border-red-500/30 bg-[#140a0c]/85 text-[#EAE2D6] active:scale-95 active:border-red-400"
          >
            <MessageSquare className="h-4 w-4 text-red-400" />
            <span className="text-[9px] font-semibold leading-tight">Talk</span>
          </button>

          <button
            type="button"
            disabled={!hasSelectedItem}
            onClick={(e) => {
              e.stopPropagation();
              onDropItem();
            }}
            aria-label="Drop selected item"
            className={`flex h-12 w-12 flex-col items-center justify-center rounded-full border active:scale-95 ${
              hasSelectedItem
                ? 'border-white/25 bg-[#0d0b0e]/85 text-[#EAE2D6]'
                : 'border-white/10 bg-[#0d0b0e]/50 text-white/30'
            }`}
          >
            <ArrowDownToLine className="h-4 w-4" />
            <span className="text-[9px] font-semibold leading-tight">Drop</span>
          </button>
        </div>

        {/* Main Row: Torch, Sprint, Interact/Hide */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFlashlight();
            }}
            aria-label={hud.flashlightOn ? 'Turn off torch' : 'Turn on torch'}
            className={`flex h-13 w-13 flex-col items-center justify-center rounded-full border active:scale-95 ${
              hud.flashlightOn
                ? 'border-amber-400/65 bg-amber-950/70 text-amber-200'
                : 'border-white/20 bg-[#0d0b0e]/85 text-[#A89E92]'
            }`}
          >
            <Flashlight className="h-4 w-4" />
            <span className="text-[9px] font-semibold leading-tight">Torch</span>
          </button>

          <button
            type="button"
            onClick={toggleSprint}
            aria-label={sprinting ? 'Stop sprinting' : 'Sprint'}
            className={`flex h-13 w-13 flex-col items-center justify-center rounded-full border active:scale-95 ${
              sprinting
                ? 'border-amber-400 bg-amber-600/75 text-white'
                : 'border-white/20 bg-[#0d0b0e]/85 text-[#EAE2D6]'
            }`}
          >
            <Zap className="h-4 w-4" />
            <span className="text-[9px] font-semibold leading-tight">Run</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInteract();
            }}
            aria-label={hud.isHiding ? 'Exit almirah' : 'Interact'}
            className={`flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 shadow-lg active:scale-95 ${
              interactActive
                ? 'border-amber-300 bg-amber-600/90 text-white'
                : 'border-white/28 bg-[#181216]/88 text-[#EAE2D6]'
            }`}
          >
            {hud.isHiding ? <EyeOff className="h-5 w-5" /> : <Hand className="h-5 w-5" />}
            <span className="mt-0.5 text-[10px] font-bold leading-tight">
              {hud.isHiding ? 'Exit' : 'Use'}
            </span>
          </button>
        </div>
      </div>
    </>
  );
};
