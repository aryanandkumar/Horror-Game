import { useCallback, useEffect, useRef, useState } from 'react';
import { EndScreens } from './components/EndScreens';
import { GameHUD } from './components/GameHUD';
import { TitleScreen } from './components/TitleScreen';
import { ManjulikaEngine } from './game/ManjulikaEngine';
import { Difficulty, HudSnapshot } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  phase: 'menu',
  prana: 3,
  maxPrana: 3,
  stamina: 100,
  flashlightOn: true,
  isHiding: false,
  isPointerLocked: false,
  currentFloor: 0,
  currentRoomName: 'Central Aangan',
  currentRoomSubtitle: 'Sacred Havan Courtyard',
  playerX: 0,
  playerZ: 4.4,
  playerYaw: 0,
  mapDoors: [],
  mapOpen: false,
  talkMenuOpen: false,
  inventory: [null, null, null],
  selectedSlot: 0,
  placedRelics: [],
  promptText: null,
  toastText: null,
  voiceSubtitle: null,
  activeNote: null,
  dangerLevel: 0,
  manjulikaChasing: false,
  elapsedSeconds: 0,
  timesHidden: 0,
  muted: false,
  difficulty: 'normal',
};

export function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ManjulikaEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    try {
      const engine = new ManjulikaEngine(mount, (snapshot) => {
        setHud(snapshot);
      });
      engineRef.current = engine;

      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    } catch {
      setWebglError('WebGL 3D rendering is unavailable in this browser.');
    }
  }, []);

  const handleStart = useCallback(() => {
    engineRef.current?.startNewGame(difficulty);
  }, [difficulty]);

  const handleTouchMove = useCallback((x: number, y: number) => {
    engineRef.current?.setTouchMove(x, y);
  }, []);

  const handleTouchLook = useCallback((dx: number, dy: number) => {
    engineRef.current?.addLookDelta(dx, dy);
  }, []);

  const handleTouchSprint = useCallback((active: boolean) => {
    engineRef.current?.setTouchSprint(active);
  }, []);

  const handleToggleFlashlight = useCallback(() => {
    engineRef.current?.toggleFlashlight();
  }, []);

  const handleDropItem = useCallback(() => {
    engineRef.current?.dropSelectedItem();
  }, []);

  if (webglError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#080709] p-8 text-center text-[#EAE2D6]">
        <h1 className="font-display text-4xl font-bold text-[#F5EFE6]">Manjulika</h1>
        <p className="mt-4 max-w-md text-sm text-[#B5AAA0]">{webglError}</p>
      </div>
    );
  }

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#080709] select-none">
      {/* Dedicated isolated WebGL mount container */}
      <div ref={canvasMountRef} className="absolute inset-0 h-full w-full" />

      {hud.phase === 'menu' && (
        <TitleScreen
          difficulty={difficulty}
          onSelectDifficulty={setDifficulty}
          onStart={handleStart}
          muted={hud.muted}
          onToggleMute={() => engineRef.current?.toggleMute()}
        />
      )}

      {(hud.phase === 'playing' || hud.phase === 'paused' || hud.phase === 'jumpscare') && (
        <GameHUD
          hud={hud}
          onSelectSlot={(idx) => engineRef.current?.selectSlot(idx)}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onPause={() => engineRef.current?.pauseGame()}
          onResume={() => engineRef.current?.resumeGame()}
          onQuitToMenu={() => engineRef.current?.returnToMenu()}
          onCloseNote={() => engineRef.current?.closeActiveNote()}
          onInteractClick={() => engineRef.current?.triggerInteract()}
          onToggleMap={() => engineRef.current?.toggleMap()}
          onCloseMap={() => engineRef.current?.setMapOpen(false)}
          onToggleTalkMenu={() => engineRef.current?.toggleTalkMenu()}
          onTalkToManjulika={(topic) => engineRef.current?.talkToManjulika(topic)}
          onTouchMove={handleTouchMove}
          onTouchLook={handleTouchLook}
          onTouchSprint={handleTouchSprint}
          onToggleFlashlight={handleToggleFlashlight}
          onDropItem={handleDropItem}
        />
      )}

      <EndScreens
        hud={hud}
        onPlayAgain={() => engineRef.current?.startNewGame(difficulty)}
        onMainMenu={() => engineRef.current?.returnToMenu()}
      />
    </div>
  );
}

export default App;
