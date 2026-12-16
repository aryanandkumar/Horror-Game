import React from 'react';
import {
  Flame,
  Flashlight,
  KeyRound,
  MessageSquare,
  Pause,
  BookOpen,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FloorLevel, HudSnapshot, ITEM_CATALOG, ItemId, PlayerPromptTopic } from '../game/types';
import { FullHaveliMapModal, Minimap } from './HaveliMap';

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
}

const FLOOR_NAME: Record<FloorLevel, string> = {
  1: 'First Floor',
  0: 'Ground Floor',
  '-1': 'Basement',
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

function ItemIcon({ itemId }: { itemId: ItemId }) {
  if (itemId === 'chamber_key' || itemId === 'sanctum_key' || itemId === 'tahkhana_key') {
    return <KeyRound className="h-5 w-5 text-amber-400" />;
  }
  if (itemId === 'granth') {
    return <BookOpen className="h-5 w-5 text-amber-300" />;
  }
  if (itemId === 'sindoor') {
    return <Flame className="h-5 w-5 text-red-400" />;
  }
  return <Sparkles className="h-5 w-5 text-orange-300" />;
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
}) => {
  const showVignette = hud.dangerLevel > 0.18 || hud.phase === 'jumpscare';
  const vignetteOpacity =
    hud.phase === 'jumpscare' ? 0.85 : Math.min(0.68, hud.dangerLevel * 0.72);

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

      {/* Top HUD Row */}
      {hud.phase === 'playing' && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between p-5">
          {/* Top-Left: Floor, Room Name, Prana Lives, Exorcism Progress */}
          <div className="pointer-events-auto flex flex-col gap-2 rounded-lg border border-white/12 bg-[#0d0b0e]/88 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded border border-amber-500/35 bg-amber-950/40 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-amber-300 uppercase">
                {FLOOR_NAME[hud.currentFloor]}
              </span>
              <span className="font-display text-base font-semibold tracking-wide text-[#F3ECE2]">
                {hud.currentRoomName}
              </span>
              <span className="text-xs text-[#9E9387]" aria-hidden="true">
                ·
              </span>
              <span className="font-mono-tabular text-xs text-[#C7BDB0]">
                {formatTimer(hud.elapsedSeconds)}
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#C7BDB0]">
              <div className="flex items-center gap-1.5" aria-label={`Prana remaining: ${hud.prana} of ${hud.maxPrana}`}>
                <span className="text-[#9E9387]">Prana</span>
                <div className="flex items-center gap-1">
                  {Array.from({ length: hud.maxPrana }).map((_, idx) => (
                    <Flame
                      key={idx}
                      className={`h-4 w-4 ${
                        idx < hud.prana ? 'text-amber-400 fill-amber-500/40' : 'text-white/15'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <span className="text-white/15" aria-hidden="true">
                /
              </span>

              <div className="font-mono-tabular">
                <span className="text-[#9E9387]">Relics </span>
                <span className={hud.placedRelics.length === 4 ? 'font-semibold text-amber-300' : 'text-[#F3ECE2]'}>
                  {hud.placedRelics.length}/4
                </span>
              </div>
            </div>
          </div>

          {/* Top-Right: Live Minimap + Talk, Audio & Pause Controls */}
          <div className="pointer-events-auto flex flex-col items-end gap-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleTalkMenu}
                aria-label="Talk to Manjulika"
                className="flex h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-[#0d0b0e]/88 px-3 text-xs font-medium text-[#EAE2D6] transition-colors hover:border-red-500/45 cursor-pointer whitespace-nowrap shrink-0"
              >
                <MessageSquare className="h-3.5 w-3.5 text-red-400" />
                <span>Talk [V]</span>
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-[#0d0b0e]/88 text-[#EAE2D6] transition-colors hover:border-amber-500/40 cursor-pointer"
              >
                {hud.muted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4 text-amber-400" />}
              </button>
              <button
                type="button"
                onClick={onPause}
                aria-label="Pause game"
                className="flex h-10 items-center gap-2 rounded-lg border border-white/12 bg-[#0d0b0e]/88 px-3.5 text-xs font-medium text-[#EAE2D6] transition-colors hover:border-white/30 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </button>
            </div>

            <Minimap hud={hud} onOpenFullMap={onToggleMap} />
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
              className="pointer-events-auto mt-5 rounded-md border border-amber-500/35 bg-[#0d0b0e]/92 px-4 py-2 text-xs font-medium tracking-wide text-amber-100 shadow-lg cursor-pointer"
            >
              {hud.promptText}
            </button>
          )}

          {!hud.isPointerLocked && !hud.isHiding && (
            <p className="mt-12 rounded-md border border-white/10 bg-[#0d0b0e]/80 px-3 py-1.5 text-[11px] text-[#A89E92]">
              Click viewport to lock mouse look (or drag to look around)
            </p>
          )}
        </div>
      )}

      {/* Toast Notification Banner */}
      {hud.toastText && hud.phase === 'playing' && (
        <div className="pointer-events-none fixed inset-x-0 top-24 z-20 flex justify-center px-4">
          <div className="rounded-lg border border-amber-500/30 bg-[#140e0d]/92 px-5 py-2.5 text-center text-sm font-medium text-amber-100 shadow-xl">
            {hud.toastText}
          </div>
        </div>
      )}

      {/* Manjulika Spoken Voice & Crying Subtitles */}
      {hud.voiceSubtitle && hud.phase === 'playing' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4">
          <p className="max-w-xl rounded-lg border border-red-900/45 bg-[#0e080a]/90 px-4 py-2 text-center text-sm italic text-red-200 shadow-lg">
            <span className="font-semibold not-italic text-red-400">Manjulika: </span>
            {hud.voiceSubtitle}
          </p>
        </div>
      )}

      {/* Manjulika Chase Alert */}
      {hud.manjulikaChasing && hud.phase === 'playing' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-36 z-20 flex justify-center">
          <p className="font-display text-sm font-semibold tracking-[0.18em] text-red-400 uppercase">
            Manjulika has spotted you — Run or Hide
          </p>
        </div>
      )}

      {/* Bottom Compact Inventory & Stamina Dock */}
      {hud.phase === 'playing' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-4 rounded-xl border border-white/12 bg-[#0d0b0e]/90 px-4 py-2.5 shadow-2xl">
            {/* 3 Inventory Slots */}
            <div className="flex items-center gap-2">
              {hud.inventory.map((itemId, idx) => {
                const selected = hud.selectedSlot === idx;
                const meta = itemId ? ITEM_CATALOG[itemId] : null;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSelectSlot(idx)}
                    title={meta ? `${meta.name}: ${meta.description}` : `Empty Slot ${idx + 1}`}
                    className={`relative flex h-12 w-24 flex-col items-center justify-center rounded-lg border px-2 transition-colors cursor-pointer ${
                      selected
                        ? 'border-amber-500/70 bg-amber-950/35 text-amber-100'
                        : 'border-white/10 bg-[#151216] text-[#9E9387] hover:border-white/25'
                    }`}
                  >
                    <span className="font-mono-tabular absolute top-1 left-1.5 text-[10px] text-white/40">
                      {idx + 1}
                    </span>
                    {meta ? (
                      <>
                        <ItemIcon itemId={itemId!} />
                        <span className="mt-0.5 max-w-full truncate text-[10px] font-medium">
                          {meta.shortName}
                        </span>
                      </>
                    ) : (
                      <span className="text-[10px] text-white/25">Empty</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="h-8 w-px bg-white/10" />

            {/* Torch & Stamina */}
            <div className="flex flex-col gap-1.5 min-w-[115px]">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 text-[#C7BDB0]">
                  <Flashlight className={`h-3.5 w-3.5 ${hud.flashlightOn ? 'text-amber-400' : 'text-white/30'}`} />
                  <span>{hud.flashlightOn ? 'Torch On [F]' : 'Torch Off [F]'}</span>
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-amber-500 transition-all duration-100"
                  style={{ width: `${Math.round(hud.stamina)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Talk to Manjulika Quick-Dialogue Modal [V] */}
      {hud.talkMenuOpen && hud.phase === 'playing' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-6">
          <div className="w-full max-w-md rounded-xl border border-red-900/50 bg-[#120c0e] p-6 text-[#EAE2D6] shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-widest text-red-400 uppercase">
                  Call Out Into the Dark
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-[#F5EFE6]">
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

            <div className="mt-5 flex flex-col gap-2.5">
              {TALK_TOPICS.map((item) => (
                <button
                  key={item.topic}
                  type="button"
                  onClick={() => onTalkToManjulika(item.topic)}
                  className="flex items-center justify-between rounded-lg border border-white/12 bg-[#1a1114] px-4 py-3 text-left text-sm text-[#F3ECE2] transition-colors hover:border-red-500/50 hover:bg-red-950/35 cursor-pointer"
                >
                  <span>{item.prompt}</span>
                  <span className="font-mono-tabular text-xs text-red-300">[{item.keyNum}]</span>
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
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-6">
          <div className="w-full max-w-lg rounded-xl border border-amber-500/30 bg-[#17120e] p-7 text-[#EAE2D6] shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-widest text-amber-400 uppercase">
                  Haveli Manuscript
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold text-[#F5EFE6]">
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
                Close [E]
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {hud.phase === 'paused' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-6">
          <div className="w-full max-w-md rounded-xl border border-white/12 bg-[#110e12] p-8 text-[#EAE2D6] shadow-2xl">
            <h2 className="font-display text-3xl font-bold text-[#F5EFE6]">Game Paused</h2>
            <p className="mt-2 text-sm text-[#A3988C]">
              Relics offered: {hud.placedRelics.length} of 4 · Prana remaining: {hud.prana}
            </p>

            <div className="mt-6 space-y-2 border-y border-white/10 py-4 text-xs text-[#C7BDB0]">
              <p>WASD / Arrow Keys — Move & Turn</p>
              <p>Mouse / Drag — Look Around</p>
              <p>Shift — Sprint (Attracts Manjulika)</p>
              <p>E — Open Doors, Pick Up Relics, Hide in Almirahs, Offer at Havan Kund</p>
              <p>F — Toggle Torch · M — 3-Floor Haveli Map · V — Talk to Manjulika</p>
              <p>1 / 2 / 3 — Select Inventory Slot · G — Drop Item</p>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={onResume}
                className="flex-1 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-600 cursor-pointer"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={onQuitToMenu}
                className="rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-[#EAE2D6] hover:bg-white/10 cursor-pointer"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
