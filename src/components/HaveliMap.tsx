import React, { useEffect, useState } from 'react';
import { Compass, Layers, Lock, Map as MapIcon, X } from 'lucide-react';
import { HAVELI_ROOMS } from '../game/haveliMap';
import { FloorLevel, HudSnapshot, RoomInfo } from '../game/types';

const FLOOR_LABELS: Record<FloorLevel, { title: string; hindi: string }> = {
  2: { title: 'Second Floor', hindi: 'Upar Ki Chhat' },
  1: { title: 'First Floor', hindi: 'Upar Ki Manzil' },
  0: { title: 'Ground Floor', hindi: 'Mukhya Manzil' },
  '-1': { title: 'Basement', hindi: 'Tahkhana' },
};

const ALMIRAH_MARKERS: { floor: FloorLevel; x: number; z: number }[] = [
  { floor: 0, x: -16.8, z: -2.5 },
  { floor: 0, x: -15.5, z: -16.8 },
  { floor: 0, x: -16.8, z: 14.5 },
  { floor: 0, x: 16.8, z: 14.2 },
  { floor: 0, x: 4.8, z: -14.8 },
  { floor: 1, x: -10.8, z: 3.2 },
  { floor: 1, x: 10.8, z: -3.2 },
  { floor: -1, x: 10.8, z: 3.0 },
];

const DOOR_KEY_HINT: Record<string, string> = {
  door_shayan: 'Chamber Key',
  door_sanctum: 'Sanctum Key',
  door_base_kalajadu: 'Tahkhana Key',
};

function toSvgCoordX(val: number): number {
  // World [-24, 24] -> SVG [0, 480] (10px per meter)
  return (val + 24) * 10;
}

function toSvgCoordZ(val: number): number {
  // World [-19, 47] -> SVG [0, 660] (10px per meter)
  return (val + 19) * 10;
}

function toSvgCoord(val: number): number {
  return (val + 24) * 10;
}

const FLOOR_SHORT: Record<FloorLevel, string> = {
  2: '2F',
  1: '1F',
  0: 'GF',
  '-1': 'B1',
};

interface MinimapProps {
  hud: HudSnapshot;
  onOpenFullMap: () => void;
  compact?: boolean;
}

export const Minimap: React.FC<MinimapProps> = ({ hud, onOpenFullMap, compact = false }) => {
  const floorRooms = HAVELI_ROOMS.filter((r) => r.floor === hud.currentFloor);
  const floorDoors = hud.mapDoors.filter((d) => d.floor === hud.currentFloor);
  const px = toSvgCoord(hud.playerX);
  const pz = toSvgCoord(hud.playerZ);
  const rotDeg = -(hud.playerYaw * 180) / Math.PI;
  const floorMeta = FLOOR_LABELS[hud.currentFloor];

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpenFullMap();
      }}
      title="Open full 3-floor Haveli Map [M]"
      aria-label={`Open full Haveli Map (${floorMeta.title})`}
      className={`pointer-events-auto group relative flex flex-col items-stretch rounded-lg border border-white/15 bg-[#0d0b0e]/85 text-left shadow-xl transition-colors hover:border-amber-500/45 cursor-pointer ${
        compact ? 'p-1' : 'p-1.5 sm:p-2'
      }`}
    >
      {compact ? (
        <span className="pointer-events-none absolute top-1.5 left-1.5 z-10 rounded bg-black/75 px-1 py-0.5 text-[8px] font-bold tracking-wider text-amber-300 leading-none">
          {FLOOR_SHORT[hud.currentFloor]}
        </span>
      ) : (
        <div className="mb-1 flex items-center justify-between gap-1.5 px-0.5 sm:mb-1.5 sm:gap-2">
          <span className="flex items-center gap-1 text-[9px] font-semibold tracking-wider text-amber-300 uppercase sm:gap-1.5 sm:text-[10px]">
            <Compass className="h-3 w-3 shrink-0" />
            <span className="truncate">{floorMeta.title}</span>
          </span>
          <span className="font-mono-tabular hidden text-[10px] text-[#9E9387] group-hover:text-amber-200 sm:inline">
            [M] Map
          </span>
        </div>
      )}

      <svg
        viewBox="0 0 480 660"
        className={`rounded border border-white/10 bg-[#08070a] ${
          compact ? 'h-16 w-12' : 'h-24 w-20 sm:h-32 sm:w-24 lg:h-36 lg:w-28'
        }`}
        aria-label="Haveli Minimap"
      >
        {/* Rooms on active floor */}
        {floorRooms.map((r) => {
          const x = toSvgCoordX(r.minX);
          const y = toSvgCoordZ(r.minZ);
          const w = (r.maxX - r.minX) * 10;
          const h = (r.maxZ - r.minZ) * 10;
          const isCurrent =
            hud.playerX >= r.minX &&
            hud.playerX <= r.maxX &&
            hud.playerZ >= r.minZ &&
            hud.playerZ <= r.maxZ;
          return (
            <rect
              key={r.id}
              x={x}
              y={y}
              width={w}
              height={h}
              fill={isCurrent ? 'rgba(217, 155, 38, 0.14)' : 'rgba(28, 22, 26, 0.85)'}
              stroke="#5b4d42"
              strokeWidth={3}
            />
          );
        })}

        {/* Stairs */}
        {hud.currentFloor === 0 && (
          <>
            <rect x={toSvgCoordX(-5.4)} y={toSvgCoordZ(7.2)} width={24} height={86} fill="rgba(245, 158, 11, 0.22)" stroke="#d97706" strokeWidth={2} />
            <text x={toSvgCoordX(-4.2)} y={toSvgCoordZ(12)} textAnchor="middle" fill="#fbbf24" fontSize="14" fontWeight="bold">↑1F</text>
            <rect x={toSvgCoordX(3.0)} y={toSvgCoordZ(7.2)} width={24} height={86} fill="rgba(148, 163, 184, 0.22)" stroke="#94a3b8" strokeWidth={2} />
            <text x={toSvgCoordX(4.2)} y={toSvgCoordZ(12)} textAnchor="middle" fill="#cbd5e1" fontSize="14" fontWeight="bold">↓B1</text>
          </>
        )}
        {hud.currentFloor === 1 && (
          <>
            <rect x={toSvgCoordX(-5.4)} y={toSvgCoordZ(7.2)} width={24} height={86} fill="rgba(245, 158, 11, 0.22)" stroke="#d97706" strokeWidth={2} />
            <text x={toSvgCoordX(-4.2)} y={toSvgCoordZ(12)} textAnchor="middle" fill="#fbbf24" fontSize="14" fontWeight="bold">↓GF</text>
            <rect x={toSvgCoordX(3.0)} y={toSvgCoordZ(7.2)} width={24} height={86} fill="rgba(245, 158, 11, 0.22)" stroke="#d97706" strokeWidth={2} />
            <text x={toSvgCoordX(4.2)} y={toSvgCoordZ(12)} textAnchor="middle" fill="#fbbf24" fontSize="14" fontWeight="bold">↑2F</text>
          </>
        )}
        {hud.currentFloor === 2 && (
          <>
            <rect x={toSvgCoordX(3.0)} y={toSvgCoordZ(7.2)} width={24} height={86} fill="rgba(245, 158, 11, 0.22)" stroke="#d97706" strokeWidth={2} />
            <text x={toSvgCoordX(4.2)} y={toSvgCoordZ(12)} textAnchor="middle" fill="#fbbf24" fontSize="14" fontWeight="bold">↓1F</text>
          </>
        )}
        {hud.currentFloor === -1 && (
          <>
            <rect x={toSvgCoordX(3.0)} y={toSvgCoordZ(7.2)} width={24} height={86} fill="rgba(148, 163, 184, 0.22)" stroke="#94a3b8" strokeWidth={2} />
            <text x={toSvgCoordX(4.2)} y={toSvgCoordZ(12)} textAnchor="middle" fill="#cbd5e1" fontSize="14" fontWeight="bold">↑GF</text>
          </>
        )}

        {/* Havan Kund */}
        {hud.currentFloor === 0 && (
          <circle
            cx={toSvgCoordX(0)}
            cy={toSvgCoordZ(0)}
            r={12}
            fill="rgba(234, 88, 12, 0.45)"
            stroke="#fb923c"
            strokeWidth={2.5}
          />
        )}

        {/* Doors */}
        {floorDoors.map((d) => {
          const dx = toSvgCoordX(d.x);
          const dz = toSvgCoordZ(d.z);
          const color = d.locked ? '#ef4444' : d.isOpen ? '#22c55e' : d.secret ? '#a855f7' : '#eab308';
          return d.axis === 'z' ? (
            <line key={d.id} x1={dx - 11} y1={dz} x2={dx + 11} y2={dz} stroke={color} strokeWidth={5} />
          ) : (
            <line key={d.id} x1={dx} y1={dz - 11} x2={dx} y2={dz + 11} stroke={color} strokeWidth={5} />
          );
        })}

        {/* Player Direction Arrow */}
        <g transform={`translate(${toSvgCoordX(hud.playerX)}, ${toSvgCoordZ(hud.playerZ)}) rotate(${rotDeg})`}>
          <polygon points="0,-28 16,12 0,4 -16,12" fill="rgba(251, 191, 36, 0.2)" />
          <polygon points="0,-13 9,9 0,4 -9,9" fill="#fbbf24" stroke="#08070a" strokeWidth={2} />
        </g>
      </svg>
    </button>
  );
};

interface FullHaveliMapModalProps {
  hud: HudSnapshot;
  onClose: () => void;
}

export const FullHaveliMapModal: React.FC<FullHaveliMapModalProps> = ({ hud, onClose }) => {
  const [selectedFloor, setSelectedFloor] = useState<FloorLevel>(hud.currentFloor);

  useEffect(() => {
    setSelectedFloor(hud.currentFloor);
  }, [hud.currentFloor, hud.mapOpen]);

  if (!hud.mapOpen) return null;

  const rooms: RoomInfo[] = HAVELI_ROOMS.filter((r) => r.floor === selectedFloor);
  const doors = hud.mapDoors.filter((d) => d.floor === selectedFloor);
  const almirahs = ALMIRAH_MARKERS.filter((a) => a.floor === selectedFloor);
  const px = toSvgCoordX(hud.playerX);
  const pz = toSvgCoordZ(hud.playerZ);
  const rotDeg = -(hud.playerYaw * 180) / Math.PI;
  const floors: FloorLevel[] = [2, 1, 0, -1];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-6">
      <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-y-auto rounded-xl border border-amber-500/30 bg-[#110e12] p-4 text-[#EAE2D6] shadow-2xl sm:p-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 sm:pb-4">
          <div className="flex items-center gap-3">
            <MapIcon className="h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#F5EFE6] sm:text-2xl">
                Rajgarh Haveli Blueprint
              </h2>
              <p className="text-xs text-[#9E9387]">
                You are currently on {FLOOR_LABELS[hud.currentFloor].title} — {hud.currentRoomName}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Floor Switcher Tabs */}
            <div className="flex flex-wrap items-center rounded-lg border border-white/12 bg-[#09080b] p-1">
              {floors.map((fl) => {
                const active = selectedFloor === fl;
                const isHere = hud.currentFloor === fl;
                return (
                  <button
                    key={fl}
                    type="button"
                    onClick={() => setSelectedFloor(fl)}
                    className={`flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap sm:gap-1.5 sm:px-3 sm:text-xs ${
                      active
                        ? 'bg-amber-600/25 text-amber-200 border border-amber-500/45'
                        : 'text-[#A3988C] hover:text-white'
                    }`}
                  >
                    <Layers className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    <span>{FLOOR_LABELS[fl].title}</span>
                    {isHere && <span className="text-[10px] text-amber-400">(Here)</span>}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close map"
              className="rounded-lg border border-white/12 bg-white/5 p-2 text-[#A89E92] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Blueprint SVG + Floor Guide */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_240px] lg:gap-5">
          <div className="flex items-center justify-center rounded-lg border border-white/10 bg-[#09080b] p-2 sm:p-3">
            <svg viewBox="0 0 480 660" className="h-[260px] w-[190px] sm:h-[380px] sm:w-[276px] lg:h-[420px] lg:w-[305px]">
              {/* Subtle Architectural Grid */}
              <defs>
                <pattern id="haveliGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="480" height="660" fill="url(#haveliGrid)" />

              {/* Rooms */}
              {rooms.map((r) => {
                const x = toSvgCoordX(r.minX);
                const y = toSvgCoordZ(r.minZ);
                const w = (r.maxX - r.minX) * 10;
                const h = (r.maxZ - r.minZ) * 10;
                const isPlayerRoom =
                  hud.currentFloor === selectedFloor &&
                  hud.playerX >= r.minX &&
                  hud.playerX <= r.maxX &&
                  hud.playerZ >= r.minZ &&
                  hud.playerZ <= r.maxZ;
                return (
                  <g key={r.id}>
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      fill={isPlayerRoom ? 'rgba(217, 155, 38, 0.14)' : 'rgba(26, 20, 24, 0.88)'}
                      stroke="#786352"
                      strokeWidth={2.5}
                    />
                    <text
                      x={x + w / 2}
                      y={y + h / 2 - 2}
                      textAnchor="middle"
                      fill="#EAE2D6"
                      fontSize="9.5"
                      fontWeight="600"
                    >
                      {r.name}
                    </text>
                  </g>
                );
              })}

              {/* Stairways */}
              {(selectedFloor === 0 || selectedFloor === 1) && (
                <g>
                  <rect
                    x={toSvgCoordX(-5.4)}
                    y={toSvgCoordZ(7.2)}
                    width={24}
                    height={86}
                    fill="rgba(245, 158, 11, 0.18)"
                    stroke="#d97706"
                    strokeWidth={1.8}
                  />
                  <text x={toSvgCoordX(-4.2)} y={toSvgCoordZ(11.5)} textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="bold">
                    {selectedFloor === 0 ? '↑ TO 1F' : '↓ TO GF'}
                  </text>
                </g>
              )}
              {(selectedFloor === 1 || selectedFloor === 2) && (
                <g>
                  <rect
                    x={toSvgCoordX(3.0)}
                    y={toSvgCoordZ(7.2)}
                    width={24}
                    height={86}
                    fill="rgba(245, 158, 11, 0.18)"
                    stroke="#d97706"
                    strokeWidth={1.8}
                  />
                  <text x={toSvgCoordX(4.2)} y={toSvgCoordZ(11.5)} textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="bold">
                    {selectedFloor === 1 ? '↑ TO 2F' : '↓ TO 1F'}
                  </text>
                </g>
              )}
              {(selectedFloor === 0 || selectedFloor === -1) && (
                <g>
                  <rect
                    x={toSvgCoordX(3.0)}
                    y={toSvgCoordZ(7.2)}
                    width={24}
                    height={86}
                    fill="rgba(148, 163, 184, 0.18)"
                    stroke="#94a3b8"
                    strokeWidth={1.8}
                  />
                  <text x={toSvgCoordX(4.2)} y={toSvgCoordZ(11.5)} textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="bold">
                    {selectedFloor === 0 ? '↓ TO B1' : '↑ TO GF'}
                  </text>
                </g>
              )}

              {/* Havan Kund */}
              {selectedFloor === 0 && (
                <g>
                  <circle cx={toSvgCoordX(0)} cy={toSvgCoordZ(0)} r={12} fill="rgba(234, 88, 12, 0.4)" stroke="#fb923c" strokeWidth={2} />
                  <text x={toSvgCoordX(0)} y={toSvgCoordZ(1.8)} textAnchor="middle" fill="#fed7aa" fontSize="8">
                    Havan Kund
                  </text>
                </g>
              )}

              {/* Almirahs */}
              {almirahs.map((a, idx) => (
                <rect
                  key={idx}
                  x={toSvgCoordX(a.x) - 5}
                  y={toSvgCoordZ(a.z) - 5}
                  width={10}
                  height={10}
                  fill="#6b4226"
                  stroke="#d99b26"
                  strokeWidth={1.2}
                />
              ))}

              {/* Doors */}
              {doors.map((d) => {
                const dx = toSvgCoordX(d.x);
                const dz = toSvgCoordZ(d.z);
                const color = d.locked ? '#ef4444' : d.isOpen ? '#22c55e' : d.secret ? '#a855f7' : '#eab308';
                return d.axis === 'z' ? (
                  <line key={d.id} x1={dx - 11} y1={dz} x2={dx + 11} y2={dz} stroke={color} strokeWidth={4.5} />
                ) : (
                  <line key={d.id} x1={dx} y1={dz - 11} x2={dx} y2={dz + 11} stroke={color} strokeWidth={4.5} />
                );
              })}

              {/* Player Marker (only on player's active floor) */}
              {selectedFloor === hud.currentFloor && (
                <g transform={`translate(${px}, ${pz}) rotate(${rotDeg})`}>
                  <polygon points="0,-32 18,12 0,4 -18,12" fill="rgba(251, 191, 36, 0.22)" />
                  <polygon points="0,-11 8,8 0,3 -8,8" fill="#fbbf24" stroke="#08070a" strokeWidth={1.8} />
                </g>
              )}
            </svg>
          </div>

          {/* Right Legend & Locked Doors Checklist */}
          <div className="flex flex-col justify-between gap-4 rounded-lg border border-white/10 bg-[#0d0b0e] p-4 text-xs">
            <div>
              <p className="font-semibold tracking-wider text-amber-300 uppercase">
                {FLOOR_LABELS[selectedFloor].title} · {FLOOR_LABELS[selectedFloor].hindi}
              </p>
              <p className="mt-1 text-[#9E9387]">
                {selectedFloor === 1 &&
                  'Reached via the West wooden staircase in Mukhya Dwar. Holds Purani Chhat Loft and Rani Ka Kaksha.'}
                {selectedFloor === 0 &&
                  'Main courtyard level with Central Aangan Havan Kund, 9 rooms, and staircases to both levels.'}
                {selectedFloor === -1 &&
                  'Reached via the East stone staircase in Mukhya Dwar. Beware the dark ritual vault.'}
              </p>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                <p className="font-semibold text-[#EAE2D6]">Map Legend</p>
                <div className="flex items-center gap-2 text-[#C7BDB0]">
                  <span className="inline-block h-2.5 w-2.5 bg-[#fbbf24]" />
                  <span>Your Position &amp; Facing</span>
                </div>
                <div className="flex items-center gap-2 text-[#C7BDB0]">
                  <span className="inline-block h-1.5 w-4 bg-[#22c55e]" />
                  <span>Open Door</span>
                </div>
                <div className="flex items-center gap-2 text-[#C7BDB0]">
                  <span className="inline-block h-1.5 w-4 bg-[#eab308]" />
                  <span>Unlocked Closed Door</span>
                </div>
                <div className="flex items-center gap-2 text-[#C7BDB0]">
                  <span className="inline-block h-1.5 w-4 bg-[#ef4444]" />
                  <span>Locked Door (Key Required)</span>
                </div>
                <div className="flex items-center gap-2 text-[#C7BDB0]">
                  <span className="inline-block h-2.5 w-2.5 border border-[#d99b26] bg-[#6b4226]" />
                  <span>Wooden Almirah (Hide)</span>
                </div>
              </div>

              {doors.some((d) => d.locked) && (
                <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3">
                  <p className="font-semibold text-red-300">Locked on This Floor</p>
                  {doors
                    .filter((d) => d.locked)
                    .map((d) => (
                      <div key={d.id} className="flex items-center gap-1.5 text-[#C7BDB0]">
                        <Lock className="h-3 w-3 text-red-400" />
                        <span>{DOOR_KEY_HINT[d.id] ?? 'Key Required'}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500 cursor-pointer"
            >
              Close Map [M]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
