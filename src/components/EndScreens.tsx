import React from 'react';
import { Flame, Skull } from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface EndScreensProps {
  hud: HudSnapshot;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export const EndScreens: React.FC<EndScreensProps> = ({
  hud,
  onPlayAgain,
  onMainMenu,
}) => {
  if (hud.phase !== 'gameover' && hud.phase !== 'victory') return null;

  const isVictory = hud.phase === 'victory';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-6">
      <div className="w-full max-w-lg rounded-xl border border-white/15 bg-[#120e11] p-8 text-center text-[#EAE2D6] shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/12 bg-black/40">
          {isVictory ? (
            <Flame className="h-7 w-7 text-amber-400" />
          ) : (
            <Skull className="h-7 w-7 text-red-500" />
          )}
        </div>

        <p
          className={`mt-5 text-xs font-medium tracking-[0.2em] uppercase ${
            isVictory ? 'text-amber-400' : 'text-red-400'
          }`}
        >
          {isVictory ? 'Exorcism Complete' : 'Claimed by the Haveli'}
        </p>

        <h2 className="font-display mt-2 text-3xl font-bold text-[#F5EFE6] sm:text-4xl">
          {isVictory ? 'Manjulika Banished' : 'You Were Caught'}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-[#B5AAA0]">
          {isVictory
            ? 'The sacred Havan flame consumed the curse of Rajgarh Haveli. As dawn breaks over the courtyard, Manjulika’s ghungroo bells fall silent forever.'
            : 'The echoing anklets closed in around the dark corridor. Your Prana extinguished before the ritual could be completed.'}
        </p>

        <div className="mt-7 grid grid-cols-3 gap-4 border-y border-white/10 py-4 text-center">
          <div>
            <p className="text-xs text-[#8F8478]">Time Survived</p>
            <p className="font-mono-tabular mt-1 text-lg font-semibold text-[#F5EFE6]">
              {formatDuration(hud.elapsedSeconds)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8F8478]">Relics Offered</p>
            <p className="font-mono-tabular mt-1 text-lg font-semibold text-amber-300">
              {hud.placedRelics.length}/4
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8F8478]">Times Hidden</p>
            <p className="font-mono-tabular mt-1 text-lg font-semibold text-[#F5EFE6]">
              {hud.timesHidden}
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className={`rounded-lg px-6 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap cursor-pointer ${
              isVictory
                ? 'bg-amber-600 hover:bg-amber-500'
                : 'bg-red-700 hover:bg-red-600'
            }`}
          >
            Play Again
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="rounded-lg border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-medium text-[#EAE2D6] transition-colors hover:bg-white/10 whitespace-nowrap cursor-pointer"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
