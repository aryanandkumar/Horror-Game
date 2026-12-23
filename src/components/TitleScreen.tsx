import React, { useState } from 'react';
import { Flame, KeyRound, EyeOff, Settings, Volume2, VolumeX } from 'lucide-react';
import { Difficulty, FloorLevel, SaveSummary } from '../game/types';

interface TitleScreenProps {
  difficulty: Difficulty;
  onSelectDifficulty: (diff: Difficulty) => void;
  onStart: () => void;
  onContinue: () => void;
  saveSummary: SaveSummary | null;
  muted: boolean;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

const SAVE_FLOOR_LABEL: Record<FloorLevel, string> = {
  1: 'First Floor',
  0: 'Ground Floor',
  '-1': 'Basement',
};

function formatSaveTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  difficulty,
  onSelectDifficulty,
  onStart,
  onContinue,
  saveSummary,
  muted,
  onToggleMute,
  onOpenSettings,
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-between bg-[#080709] text-[#EAE2D6]">
      {/* Background Key Art with graceful fallback */}
      <div className="absolute inset-0 overflow-hidden">
        {!imgError ? (
          <img
            src="/src/assets/images/manjulika_haveli_hero_1797437433456.jpg"
            alt="Rajgarh Haveli courtyard at midnight with flickering oil diya and Manjulika silhouette"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center opacity-75"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background:
                'radial-gradient(circle at 70% 45%, rgba(153, 27, 27, 0.25) 0%, rgba(20, 14, 14, 0.92) 45%, #080709 100%)',
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#080709] via-[#080709]/82 to-[#080709]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080709] via-transparent to-[#080709]/60" />
      </div>

      {/* Top-Right Utility Actions: Settings & Mute */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2 sm:top-6 sm:right-6">
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open settings"
          className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#120f12]/90 px-3 py-2 text-xs font-medium text-[#EAE2D6] transition-colors hover:border-amber-500/40 hover:text-amber-200 whitespace-nowrap shrink-0 cursor-pointer sm:px-4 sm:text-sm"
        >
          <Settings className="h-4 w-4 text-amber-400" />
          <span className="hidden sm:inline">Settings</span>
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#120f12]/90 px-3 py-2 text-xs font-medium text-[#EAE2D6] transition-colors hover:border-amber-500/40 hover:text-amber-200 whitespace-nowrap shrink-0 cursor-pointer sm:px-4 sm:text-sm"
        >
          {muted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4 text-amber-400" />}
          <span className="hidden sm:inline">{muted ? 'Audio Muted' : 'Audio On'}</span>
        </button>
      </div>

      {/* Main Left Editorial Column */}
      <div className="relative z-10 flex h-full w-full max-w-2xl flex-col justify-start overflow-y-auto px-5 py-16 sm:justify-center sm:px-14 sm:py-12 lg:px-20">
        <p className="mb-3 text-xs font-medium tracking-[0.22em] text-amber-400/90 uppercase">
          Rajgarh Haveli · Third-Person Survival Horror
        </p>

        <h1 className="font-display text-5xl font-bold tracking-wide text-[#F6EFE6] sm:text-6xl lg:text-7xl text-balance">
          Manjulika
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-[#C7BDB0]">
          Trapped inside the cursed ancestral haveli on Amavasya night, you must find four sacred relics hidden across locked chambers, offer them to the Havan Kund, and banish Manjulika before her ghungroo bells find you.
        </p>

        {/* Core Mechanics Summary */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-y border-white/10 py-5 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <p className="text-sm font-semibold text-[#F2EAE0]">Unlock & Gather</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#A3988C]">
                Find keys and the 4 sacred exorcism relics.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <div>
              <p className="text-sm font-semibold text-[#F2EAE0]">Hide in Almirahs</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#A3988C]">
                Slip inside wooden wardrobes before she sees you.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Flame className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div>
              <p className="text-sm font-semibold text-[#F2EAE0]">Ignite the Havan</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#A3988C]">
                Offer all 4 relics at the courtyard altar to escape.
              </p>
            </div>
          </div>
        </div>

        {/* Difficulty Selector + Primary CTAs */}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <div className="flex items-center rounded-lg border border-white/12 bg-[#141114]/90 p-1">
            <button
              type="button"
              onClick={() => onSelectDifficulty('normal')}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                difficulty === 'normal'
                  ? 'bg-amber-600/25 text-amber-200 border border-amber-500/40'
                  : 'text-[#A3988C] hover:text-[#EAE2D6]'
              }`}
            >
              Normal (3 Prana)
            </button>
            <button
              type="button"
              onClick={() => onSelectDifficulty('nightmare')}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                difficulty === 'nightmare'
                  ? 'bg-red-900/45 text-red-200 border border-red-500/45'
                  : 'text-[#A3988C] hover:text-[#EAE2D6]'
              }`}
            >
              Nightmare (2 Prana)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {saveSummary && (
              <button
                type="button"
                onClick={onContinue}
                className="rounded-lg bg-amber-600 px-7 py-3 text-sm font-semibold tracking-wide text-white shadow-lg transition-colors hover:bg-amber-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Continue
              </button>
            )}
            <button
              type="button"
              onClick={onStart}
              className={`rounded-lg px-8 py-3 text-sm font-semibold tracking-wide shadow-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer ${
                saveSummary
                  ? 'border border-white/20 bg-[#181316]/90 text-[#F2EAE0] hover:border-red-500/50 hover:bg-red-950/50'
                  : 'bg-red-700 text-white hover:bg-red-600'
              }`}
            >
              {saveSummary ? 'New Game' : 'Start Game'}
            </button>
          </div>
        </div>

        {saveSummary && (
          <p className="mt-3 text-xs text-[#B5A99B]">
            Saved checkpoint: {SAVE_FLOOR_LABEL[saveSummary.floor]} · {saveSummary.roomName} ·{' '}
            <span className="font-mono-tabular text-amber-300/90">
              {saveSummary.placedRelicsCount}/4 relics
            </span>{' '}
            · <span className="font-mono-tabular">{formatSaveTime(saveSummary.elapsedSeconds)}</span>
          </p>
        )}

        {/* Controls Strip */}
        <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#9B9084]">
          <span>WASD / Arrows — Move</span>
          <span aria-hidden="true">·</span>
          <span>Mouse / Drag — Look</span>
          <span aria-hidden="true">·</span>
          <span>Shift — Sprint</span>
          <span aria-hidden="true">·</span>
          <span>E — Interact / Hide</span>
          <span aria-hidden="true">·</span>
          <span>F — Torch</span>
          <span aria-hidden="true">·</span>
          <span>M — Map</span>
          <span aria-hidden="true">·</span>
          <span>C / Scroll — Camera</span>
          <span aria-hidden="true">·</span>
          <span>V — Talk to Manjulika</span>
        </div>
      </div>
    </div>
  );
};
