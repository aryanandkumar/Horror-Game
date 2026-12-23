import React from 'react';
import { Flame } from 'lucide-react';

interface LoadingScreenProps {
  label: string;
  progress: number;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ label, progress }) => {
  const pct = Math.max(4, Math.min(100, Math.round(progress)));
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080709] p-6 text-center text-[#EAE2D6]">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-500/30 bg-amber-950/25">
        <Flame className="h-7 w-7 text-amber-400" />
      </div>
      <h1 className="font-display mt-5 text-3xl font-bold tracking-wider text-[#F5EFE6] sm:text-4xl">
        Manjulika
      </h1>
      <p className="mt-2 text-sm text-[#A3988C]">{label}</p>
      <div className="mt-6 h-1 w-56 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-red-800 via-amber-500 to-amber-300 transition-[width] duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="font-mono-tabular mt-2.5 text-[11px] tracking-wider text-[#8C8175]">
        {pct}%
      </p>
    </div>
  );
};
