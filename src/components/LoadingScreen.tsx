import React from 'react';
import { Flame } from 'lucide-react';

interface LoadingScreenProps {
  label: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ label }) => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080709] p-6 text-center text-[#EAE2D6]">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-amber-500/30 bg-amber-950/25">
        <Flame className="h-7 w-7 text-amber-400" />
      </div>
      <h1 className="font-display mt-5 text-3xl font-bold tracking-wider text-[#F5EFE6] sm:text-4xl">
        Manjulika
      </h1>
      <p className="mt-2 text-sm text-[#A3988C]">{label}</p>
      <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-red-800 via-amber-500 to-amber-300" />
      </div>
    </div>
  );
};
