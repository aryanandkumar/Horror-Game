import React from 'react';
import { Maximize, Minimize, Volume2, VolumeX, X } from 'lucide-react';
import { GameSettings, GraphicsQuality } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  isFullscreen: boolean;
  canFullscreen: boolean;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onToggleFullscreen: () => void;
  onClose: () => void;
}

const QUALITY_OPTIONS: { id: GraphicsQuality; label: string; hint: string }[] = [
  { id: 'low', label: 'Low', hint: 'Best battery & smooth FPS on older phones' },
  { id: 'medium', label: 'Medium', hint: 'Balanced lighting & resolution for most devices' },
  { id: 'high', label: 'High', hint: 'Dynamic torch shadows & full atmospheric detail' },
];

function SliderRow({
  label,
  value,
  min = 0,
  max = 1,
  step = 0.05,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  display: string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#EAE2D6]">{label}</span>
        <span className="font-mono-tabular text-[#B8AEA2]">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-amber-500"
      />
    </div>
  );
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  isFullscreen,
  canFullscreen,
  onUpdateSettings,
  onToggleFullscreen,
  onClose,
}) => {
  if (!open) return null;

  const activeHint = QUALITY_OPTIONS.find((q) => q.id === settings.quality)?.hint ?? '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-6"
      style={{
        paddingTop: 'max(12px, env(safe-area-inset-top))',
        paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-xl border border-white/15 bg-[#110e12] p-5 text-[#EAE2D6] shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F5EFE6]">Settings</h2>
            <p className="mt-0.5 text-xs text-[#9E9387]">
              Adjust audio channels, touch/mouse controls, and graphics quality.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg border border-white/12 p-2 text-[#A89E92] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Audio Section */}
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-amber-300 uppercase">
              Audio
            </span>
            <button
              type="button"
              onClick={() => onUpdateSettings({ muted: !settings.muted })}
              className="flex items-center gap-1.5 rounded-md border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#EAE2D6] hover:border-amber-500/40 cursor-pointer whitespace-nowrap"
            >
              {settings.muted ? (
                <VolumeX className="h-3.5 w-3.5 text-red-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-amber-400" />
              )}
              <span>{settings.muted ? 'Muted' : 'Sound On'}</span>
            </button>
          </div>

          <SliderRow
            label="Master Volume"
            value={settings.masterVolume}
            display={`${Math.round(settings.masterVolume * 100)}%`}
            onChange={(masterVolume) => onUpdateSettings({ masterVolume })}
          />
          <div className="h-px bg-white/8" />
          <SliderRow
            label="Background Music & Ambience"
            value={settings.musicVolume}
            display={`${Math.round(settings.musicVolume * 100)}%`}
            onChange={(musicVolume) => onUpdateSettings({ musicVolume })}
          />
          <SliderRow
            label="Manjulika Voice & Crying"
            value={settings.voiceVolume}
            display={`${Math.round(settings.voiceVolume * 100)}%`}
            onChange={(voiceVolume) => onUpdateSettings({ voiceVolume })}
          />
          <SliderRow
            label="Sound Effects (Steps, Doors, Bells)"
            value={settings.sfxVolume}
            display={`${Math.round(settings.sfxVolume * 100)}%`}
            onChange={(sfxVolume) => onUpdateSettings({ sfxVolume })}
          />
        </div>

        {/* Controls Section */}
        <div className="mt-6 space-y-4 border-t border-white/10 pt-5">
          <span className="block text-xs font-semibold tracking-wider text-amber-300 uppercase">
            Controls
          </span>

          <SliderRow
            label="Mouse Look Sensitivity"
            value={settings.mouseSensitivity}
            min={0.4}
            max={2.2}
            step={0.1}
            display={`${settings.mouseSensitivity.toFixed(1)}x`}
            onChange={(mouseSensitivity) => onUpdateSettings({ mouseSensitivity })}
          />

          <SliderRow
            label="Touch Camera Sensitivity"
            value={settings.touchSensitivity}
            min={0.4}
            max={2.2}
            step={0.1}
            display={`${settings.touchSensitivity.toFixed(1)}x`}
            onChange={(touchSensitivity) => onUpdateSettings({ touchSensitivity })}
          />

          <SliderRow
            label="Joystick Sensitivity"
            value={settings.joystickSensitivity}
            min={0.5}
            max={1.8}
            step={0.1}
            display={`${settings.joystickSensitivity.toFixed(1)}x`}
            onChange={(joystickSensitivity) => onUpdateSettings({ joystickSensitivity })}
          />
        </div>

        {/* Display & Graphics Quality */}
        <div className="mt-6 space-y-4 border-t border-white/10 pt-5">
          <span className="block text-xs font-semibold tracking-wider text-amber-300 uppercase">
            Graphics &amp; Display
          </span>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#EAE2D6]">Graphics Quality</span>
              <div className="flex items-center rounded-lg border border-white/12 bg-[#09080b] p-0.5">
                {QUALITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ quality: opt.id })}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      settings.quality === opt.id
                        ? 'bg-amber-600/25 text-amber-200 border border-amber-500/45'
                        : 'text-[#A3988C] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-[#9E9387]">{activeHint}</p>
          </div>

          {canFullscreen && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-[#EAE2D6]">Display Mode</span>
              <button
                type="button"
                onClick={onToggleFullscreen}
                className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#EAE2D6] hover:border-amber-500/40 cursor-pointer whitespace-nowrap"
              >
                {isFullscreen ? (
                  <Minimize className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Maximize className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-lg bg-amber-600 px-5 py-2 text-xs font-semibold text-white hover:bg-amber-500 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
