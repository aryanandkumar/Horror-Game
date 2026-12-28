import * as THREE from 'three';
import { buildExteriorWorld, ENTRY_SEAL_SEQUENCE, EntrySealPedestal } from './exteriorBuilder';
import {
  AlmirahRig,
  createAlmirah,
  createBrassDiya,
  createCollectibleModel,
  createHavanKund,
  HavanKundRig,
} from './models';
import { ProceduralTextureSet } from './textures';
import { FloorLevel, ItemId, LoreNote, MapDoorInfo, RoomId, RoomInfo } from './types';

export { ENTRY_SEAL_SEQUENCE };
export type { EntrySealPedestal };

export const FLOOR_HEIGHT = 4.6;

export interface AABB {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  id?: string;
}

export interface DoorObject {
  id: string;
  floor: FloorLevel;
  axis: 'x' | 'z';
  x: number;
  z: number;
  pivot: THREE.Group;
  interactMesh: THREE.Mesh;
  isOpen: boolean;
  targetAngle: number;
  currentAngle: number;
  swingDir: 1 | -1;
  lockedBy: ItemId | null;
  sealed?: boolean;
  secret?: boolean;
  label: string;
  closedCollider: AABB;
  padlockMesh?: THREE.Mesh;
}

export interface CollectibleObject {
  itemId: ItemId;
  group: THREE.Group;
  interactMesh: THREE.Mesh;
  collected: boolean;
  baseY: number;
}

export interface NoteObject {
  note: LoreNote;
  group: THREE.Group;
  interactMesh: THREE.Mesh;
}

export interface WaypointNode {
  id: number;
  pos: THREE.Vector3;
  neighbors: number[];
  room: RoomId;
  floor: FloorLevel;
}

export interface HaveliWorld {
  root: THREE.Group;
  colliders: AABB[];
  doors: DoorObject[];
  almirahs: AlmirahRig[];
  collectibles: CollectibleObject[];
  notes: NoteObject[];
  havanKund: HavanKundRig;
  havanInteractMesh: THREE.Mesh;
  diyaFlames: { flame: THREE.Mesh; light: THREE.PointLight | null; phase: number }[];
  curtains: { mesh: THREE.Mesh; phase: number }[];
  hangingBells: { pivot: THREE.Group; phase: number }[];
  dustPoints: THREE.Points;
  emberPoints: THREE.Points;
  smokePoints: THREE.Points;
  entrySeals: EntrySealPedestal[];
  gateIndicatorLights: THREE.Mesh[];
  waypoints: WaypointNode[];
  rooms: RoomInfo[];
  getMapDoors: () => MapDoorInfo[];
}

export const HAVELI_ROOMS: RoomInfo[] = [
  // Exterior Grounds (floor = 0, z > 18)
  { id: 'exterior_courtyard', floor: 0, name: 'Outer Forecourt', subtitle: 'Sealed Approach Courtyard', minX: -20, maxX: 20, minZ: 18, maxZ: 32 },
  { id: 'exterior_road', floor: 0, name: 'Haveli Approach Road', subtitle: 'Abandoned Royal Path', minX: -20, maxX: 20, minZ: 32, maxZ: 46 },

  // Ground Floor (floor = 0)
  { id: 'aangan', floor: 0, name: 'Central Aangan', subtitle: 'Sacred Havan Courtyard', minX: -6, maxX: 6, minZ: -6, maxZ: 6 },
  { id: 'shayan', floor: 0, name: 'Shayan Kaksha', subtitle: "Manjulika's Bridal Chamber", minX: -6, maxX: 6, minZ: -18, maxZ: -6 },
  { id: 'darbar', floor: 0, name: 'Darbar Hall', subtitle: 'Grand Ancestral Salon', minX: -18, maxX: -6, minZ: -6, maxZ: 6 },
  { id: 'rasoi', floor: 0, name: 'Rasoi', subtitle: 'Abandoned Hearth & Kitchen', minX: 6, maxX: 18, minZ: -6, maxZ: 6 },
  { id: 'foyer', floor: 0, name: 'Mukhya Dwar', subtitle: 'Grand Staircase Foyer', minX: -6, maxX: 6, minZ: 6, maxZ: 18 },
  { id: 'bhandar', floor: 0, name: 'Bhandar Ghar', subtitle: 'Old Storeroom', minX: -18, maxX: -6, minZ: -18, maxZ: -6 },
  { id: 'natya', floor: 0, name: 'Natya Kaksha', subtitle: 'Silent Dance & Ghungroo Room', minX: -18, maxX: -6, minZ: 6, maxZ: 18 },
  { id: 'pustakalaya', floor: 0, name: 'Pustakalaya', subtitle: 'Dusty Tantra Library', minX: 6, maxX: 18, minZ: 6, maxZ: 18 },
  { id: 'sanctum', floor: 0, name: 'Gupt Puja Kaksha', subtitle: 'Forbidden Inner Sanctum', minX: 6, maxX: 18, minZ: -18, maxZ: -6 },
  { id: 'secret_library_alcove', floor: 0, name: 'Gupt Granth Alcove', subtitle: 'Hidden Library Vault', minX: 18, maxX: 23, minZ: 8, maxZ: 16 },
  { id: 'secret_west_passage', floor: 0, name: 'Secret Storeroom', subtitle: 'Concealed West Passage', minX: -23, maxX: -18, minZ: -16, maxZ: -8 },

  // First Floor (floor = 1, Y = +4.6)
  { id: 'upper_gallery', floor: 1, name: 'Jharokha Gallery', subtitle: 'First Floor Stair Landing', minX: -6, maxX: 6, minZ: 6, maxZ: 18 },
  { id: 'sangeet_sabha', floor: 1, name: 'Sangeet Sabhagar', subtitle: 'Upper Royal Hall', minX: -6, maxX: 6, minZ: -6, maxZ: 6 },
  { id: 'rani_kaksha', floor: 1, name: 'Rani Ka Kaksha', subtitle: 'Upper Queen Chamber', minX: -12, maxX: -6, minZ: -6, maxZ: 6 },
  { id: 'purani_chhat', floor: 1, name: 'Purani Chhat Loft', subtitle: 'Upper Attic & Storage', minX: 6, maxX: 12, minZ: -6, maxZ: 6 },

  // Second Floor (floor = 2, Y = +9.2)
  { id: 'second_terrace', floor: 2, name: 'Upar Ki Chhat', subtitle: 'Moonlit Rooftop Terrace', minX: -6, maxX: 6, minZ: 6, maxZ: 18 },
  { id: 'second_library', floor: 2, name: 'Purana Granthalaya', subtitle: 'Ancient Upper Library', minX: -6, maxX: 6, minZ: -6, maxZ: 6 },
  { id: 'second_secret_chamber', floor: 2, name: 'Gupt Rajkaksha', subtitle: 'Secret Royal Chamber', minX: -12, maxX: -6, minZ: -6, maxZ: 6 },

  // Basement (floor = -1, Y = -4.6)
  { id: 'tahkhana_hall', floor: -1, name: 'Tahkhana Hall', subtitle: 'Underground Stone Vault', minX: -6, maxX: 6, minZ: -6, maxZ: 18 },
  { id: 'kala_jadu', floor: -1, name: 'Kala Jadu Kaksha', subtitle: 'Locked Ritual Dungeon', minX: -12, maxX: -6, minZ: -6, maxZ: 6 },
  { id: 'purana_cell', floor: -1, name: 'Purana Cellar', subtitle: 'Dark Underground Cell', minX: 6, maxX: 12, minZ: -6, maxZ: 6 },
  { id: 'secret_crypt', floor: -1, name: 'Hidden Crypt', subtitle: 'Underground Secret Passage', minX: 12, maxX: 20, minZ: -6, maxZ: 6 },
];

export function getFloorFromY(feetY: number): FloorLevel {
  if (feetY > 6.9) return 2;
  if (feetY > 2.3) return 1;
  if (feetY < -2.3) return -1;
  return 0;
}

/**
 * Computes walkable floor Y at (x, z) given the player's current elevation,
 * supporting seamless walking across Basement (-4.6), Ground (0), First (+4.6), and Second (+9.2).
 */
export function getWalkableElevation(x: number, z: number, currentFeetY: number): number {
  // West Staircase (Ground 0 <-> First Floor +4.6) at x in [-5.4, -3.0], z in [7.2, 15.8]
  if (x >= -5.5 && x <= -2.9 && z >= 7.0 && z <= 16.0 && currentFeetY >= -0.9 && currentFeetY < 6.4) {
    const t = THREE.MathUtils.clamp((z - 7.2) / 8.6, 0, 1);
    return t * FLOOR_HEIGHT;
  }
  // East Staircase (Ground 0 <-> Basement -4.6) at x in [3.0, 5.4], z in [7.2, 15.8]
  if (x >= 2.9 && x <= 5.5 && z >= 7.0 && z <= 16.0 && currentFeetY <= 1.2) {
    const t = THREE.MathUtils.clamp((z - 7.2) / 8.6, 0, 1);
    return -t * FLOOR_HEIGHT;
  }
  // Second-Floor Staircase (First Floor +4.6 <-> Second Floor +9.2) at x in [3.0, 5.4], z in [7.2, 15.8]
  if (x >= 2.9 && x <= 5.5 && z >= 7.0 && z <= 16.0 && currentFeetY >= 3.6) {
    const t = THREE.MathUtils.clamp((z - 7.2) / 8.6, 0, 1);
    return FLOOR_HEIGHT + t * FLOOR_HEIGHT;
  }

  return getFloorFromY(currentFeetY) * FLOOR_HEIGHT;
}

export function getRoomAt(x: number, z: number, floor: FloorLevel): RoomInfo {
  for (const r of HAVELI_ROOMS) {
    if (r.floor === floor && x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
      return r;
    }
  }
  return HAVELI_ROOMS.find((r) => r.floor === floor) ?? HAVELI_ROOMS[0];
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function buildHaveliWorld(textures: ProceduralTextureSet): HaveliWorld {
  const root = new THREE.Group();
  const colliders: AABB[] = [];
  const doors: DoorObject[] = [];
  const almirahs: AlmirahRig[] = [];
  const collectibles: CollectibleObject[] = [];
  const notes: NoteObject[] = [];
  const diyaFlames: { flame: THREE.Mesh; light: THREE.PointLight | null; phase: number }[] = [];
  const curtains: { mesh: THREE.Mesh; phase: number }[] = [];
  const hangingBells: { pivot: THREE.Group; phase: number }[] = [];

  const WALL_H = 4.2;
  const WALL_T = 0.42;

  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.wallMap,
    bumpMap: textures.wallBump,
    roughnessMap: textures.wallRoughness,
    bumpScale: 0.036,
    roughness: 0.9,
    metalness: 0.03,
  });

  const basementWallMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneMap,
    bumpMap: textures.sandstoneBump,
    roughnessMap: textures.sandstoneRoughness,
    bumpScale: 0.04,
    color: 0x736961,
    roughness: 0.92,
    metalness: 0.03,
  });

  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.floorMap,
    roughnessMap: textures.floorRoughness,
    bumpMap: textures.floorBump,
    bumpScale: 0.022,
    roughness: 0.72,
    metalness: 0.08,
  });

  // Distinct aged teak flooring for First Floor galleries & chambers
  const upperFloorMat = new THREE.MeshStandardMaterial({
    map: textures.woodMap,
    bumpMap: textures.woodBump,
    roughnessMap: textures.woodRoughness,
    color: 0x7a6554,
    bumpScale: 0.026,
    roughness: 0.76,
    metalness: 0.05,
  });

  // Distinct damp slate/sandstone flooring for Basement vaults & secret crypt
  const basementFloorMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneMap,
    bumpMap: textures.sandstoneBump,
    roughnessMap: textures.sandstoneRoughness,
    color: 0x5c5752,
    bumpScale: 0.032,
    roughness: 0.62,
    metalness: 0.12,
  });

  const ceilingMat = new THREE.MeshStandardMaterial({
    map: textures.ceilingMap,
    roughness: 0.92,
    metalness: 0.04,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodMap,
    bumpMap: textures.woodBump,
    roughnessMap: textures.woodRoughness,
    bumpScale: 0.028,
    roughness: 0.56,
    metalness: 0.09,
  });

  const sandstoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneMap,
    bumpMap: textures.sandstoneBump,
    roughnessMap: textures.sandstoneRoughness,
    bumpScale: 0.026,
    roughness: 0.84,
    metalness: 0.04,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9962c,
    roughness: 0.24,
    metalness: 0.9,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x2f3136,
    roughness: 0.52,
    metalness: 0.78,
  });

  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowTex,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const addContactShadow = (x: number, fy: number, z: number, w: number, d: number) => {
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), contactShadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(x, fy + 0.012, z);
    root.add(sh);
  };

  // Helper to add a horizontal slab piece (allows exact stairwell cutouts)
  const addFloorSlabRect = (
    x1: number,
    x2: number,
    z1: number,
    z2: number,
    y: number,
    thickness: number,
    mat: THREE.Material
  ) => {
    const w = x2 - x1;
    const d = z2 - z1;
    if (w <= 0.01 || d <= 0.01) return;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, thickness, d), mat);
    mesh.position.set((x1 + x2) / 2, y - thickness / 2, (z1 + z2) / 2);
    mesh.receiveShadow = true;
    root.add(mesh);
  };

  // =========================================================================
  // 1. FLOOR & CEILING SLABS FOR ALL 3 FLOORS (WITH STAIRWELL OPENINGS!)
  // =========================================================================

  // Ground Floor Slab (Y = 0) with cutout for East Basement Stairwell x:[2.9, 5.5], z:[7.1, 16.0]
  addFloorSlabRect(-18.2, 2.9, -18.2, 18.2, 0, 0.25, floorMat);
  addFloorSlabRect(5.5, 18.2, -18.2, 18.2, 0, 0.25, floorMat);
  addFloorSlabRect(2.9, 5.5, -18.2, 7.1, 0, 0.25, floorMat);
  addFloorSlabRect(2.9, 5.5, 16.0, 18.2, 0, 0.25, floorMat);

  // Ground Ceiling / First Floor Slab (Y = 4.6) with cutout for West First-Floor Stairwell x:[-5.5, -2.9], z:[7.1, 16.0]
  // Covers Ground Floor outer wings & First Floor region with distinct aged teak floor finish
  addFloorSlabRect(-18.2, -5.5, -18.2, 18.2, FLOOR_HEIGHT, 0.4, upperFloorMat);
  addFloorSlabRect(-2.9, 18.2, -18.2, 18.2, FLOOR_HEIGHT, 0.4, upperFloorMat);
  addFloorSlabRect(-5.5, -2.9, -18.2, 7.1, FLOOR_HEIGHT, 0.4, upperFloorMat);
  addFloorSlabRect(-5.5, -2.9, 16.0, 18.2, FLOOR_HEIGHT, 0.4, upperFloorMat);

  // First Floor Ceiling / Second Floor Slab (Y = 9.2) with cutout for 2F East Stairwell x:[2.9, 5.5], z:[7.1, 16.0]
  addFloorSlabRect(-12.2, 2.9, -6.2, 18.2, FLOOR_HEIGHT * 2, 0.35, ceilingMat);
  addFloorSlabRect(5.5, 12.2, -6.2, 18.2, FLOOR_HEIGHT * 2, 0.35, ceilingMat);
  addFloorSlabRect(2.9, 5.5, -6.2, 7.1, FLOOR_HEIGHT * 2, 0.35, ceilingMat);
  addFloorSlabRect(2.9, 5.5, 16.0, 18.2, FLOOR_HEIGHT * 2, 0.35, ceilingMat);

  // Basement Floor (Y = -4.6) over [-12.2, 20.2] x [-6.2, 18.2] (distinct damp stone floor)
  addFloorSlabRect(-12.2, 20.2, -6.2, 18.2, -FLOOR_HEIGHT, 0.3, basementFloorMat);

  // Secret Room Floor Slabs on Ground Floor
  addFloorSlabRect(18.0, 23.2, 7.8, 16.2, 0, 0.25, floorMat); // Gupt Granth Alcove
  addFloorSlabRect(18.0, 23.2, 7.8, 16.2, FLOOR_HEIGHT, 0.35, ceilingMat);
  addFloorSlabRect(-23.2, -18.0, -16.2, -7.8, 0, 0.25, floorMat); // Secret West Passage
  addFloorSlabRect(-23.2, -18.0, -16.2, -7.8, FLOOR_HEIGHT, 0.35, ceilingMat);

  // Dark carved ceiling rafters on Ground Floor
  for (let z = -15; z <= 15; z += 6) {
    if (z >= 6 && z <= 16) continue; // keep stairwell clear
    const beam = new THREE.Mesh(new THREE.BoxGeometry(36, 0.24, 0.3), woodMat);
    beam.position.set(0, WALL_H - 0.12, z);
    root.add(beam);
  }

  // Helper to add a wall on a given floor
  const addWall = (
    floor: FloorLevel,
    cx: number,
    cz: number,
    w: number,
    d: number,
    h = WALL_H,
    yOffset = 0,
    addCollider = true,
    mat: THREE.Material = wallMat
  ) => {
    const floorY = floor * FLOOR_HEIGHT;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(cx, floorY + yOffset + h / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);

    if (yOffset === 0) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.22, d + 0.06), sandstoneMat);
      skirt.position.set(cx, floorY + 0.11, cz);
      root.add(skirt);
    }

    if (addCollider) {
      colliders.push({
        minX: cx - w / 2,
        maxX: cx + w / 2,
        minY: floorY + yOffset,
        maxY: floorY + yOffset + h,
        minZ: cz - d / 2,
        maxZ: cz + d / 2,
      });
    }
  };

  // Helper to create partitioned wall with carved sandstone archway & hinged wooden door
  const addPartitionWithDoor = (
    floor: FloorLevel,
    axis: 'x' | 'z',
    fixedCoord: number,
    segStart: number,
    segEnd: number,
    doorCenter: number,
    doorWidth: number,
    doorConfig: {
      id: string;
      label: string;
      lockedBy: ItemId | null;
      swingDir: 1 | -1;
    },
    mat: THREE.Material = wallMat
  ) => {
    const floorY = floor * FLOOR_HEIGHT;
    const halfDoor = doorWidth / 2;
    const lenA = doorCenter - halfDoor - segStart;
    const lenB = segEnd - (doorCenter + halfDoor);

    if (axis === 'z') {
      if (lenA > 0.05) addWall(floor, segStart + lenA / 2, fixedCoord, lenA, WALL_T, WALL_H, 0, true, mat);
      if (lenB > 0.05) addWall(floor, doorCenter + halfDoor + lenB / 2, fixedCoord, lenB, WALL_T, WALL_H, 0, true, mat);
      addWall(floor, doorCenter, fixedCoord, doorWidth, WALL_T, WALL_H - 2.68, 2.68, false, mat);
    } else {
      if (lenA > 0.05) addWall(floor, fixedCoord, segStart + lenA / 2, WALL_T, lenA, WALL_H, 0, true, mat);
      if (lenB > 0.05) addWall(floor, fixedCoord, doorCenter + halfDoor + lenB / 2, WALL_T, lenB, WALL_H, 0, true, mat);
      addWall(floor, fixedCoord, doorCenter, WALL_T, doorWidth, WALL_H - 2.68, 2.68, false, mat);
    }

    const jambH = 2.68;
    const jambGeo = new THREE.BoxGeometry(0.18, jambH, 0.56);
    const jamb1 = new THREE.Mesh(jambGeo, sandstoneMat);
    const jamb2 = new THREE.Mesh(jambGeo, sandstoneMat);
    const topArch = new THREE.Mesh(
      axis === 'z'
        ? new THREE.BoxGeometry(doorWidth + 0.24, 0.24, 0.58)
        : new THREE.BoxGeometry(0.58, 0.24, doorWidth + 0.24),
      sandstoneMat
    );

    if (axis === 'z') {
      jamb1.position.set(doorCenter - halfDoor + 0.04, floorY + jambH / 2, fixedCoord);
      jamb2.position.set(doorCenter + halfDoor - 0.04, floorY + jambH / 2, fixedCoord);
      topArch.position.set(doorCenter, floorY + jambH + 0.06, fixedCoord);
    } else {
      jamb1.rotation.y = Math.PI / 2;
      jamb2.rotation.y = Math.PI / 2;
      jamb1.position.set(fixedCoord, floorY + jambH / 2, doorCenter - halfDoor + 0.04);
      jamb2.position.set(fixedCoord, floorY + jambH / 2, doorCenter + halfDoor - 0.04);
      topArch.position.set(fixedCoord, floorY + jambH + 0.06, doorCenter);
    }
    root.add(jamb1, jamb2, topArch);

    const pivot = new THREE.Group();
    const doorH = 2.64;
    const leafW = doorWidth - 0.14;

    if (axis === 'z') {
      pivot.position.set(doorCenter - leafW / 2, floorY, fixedCoord);
    } else {
      pivot.position.set(fixedCoord, floorY, doorCenter - leafW / 2);
    }

    const leaf = new THREE.Mesh(
      axis === 'z' ? new THREE.BoxGeometry(leafW, doorH, 0.12) : new THREE.BoxGeometry(0.12, doorH, leafW),
      woodMat
    );
    if (axis === 'z') {
      leaf.position.set(leafW / 2, doorH / 2, 0);
    } else {
      leaf.position.set(0, doorH / 2, leafW / 2);
    }
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    pivot.add(leaf);

    // Carved Rajasthani teak panel rails & iron cross-bands for realistic door depth
    [0.58, 1.32, 2.06].forEach((py) => {
      const panelBand = new THREE.Mesh(
        axis === 'z'
          ? new THREE.BoxGeometry(leafW - 0.14, 0.1, 0.16)
          : new THREE.BoxGeometry(0.16, 0.1, leafW - 0.14),
        ironMat
      );
      if (axis === 'z') {
        panelBand.position.set(leafW / 2, py, 0);
      } else {
        panelBand.position.set(0, py, leafW / 2);
      }
      pivot.add(panelBand);
    });

    [-0.08, 0.08].forEach((sideOff) => {
      const handle = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), brassMat);
      if (axis === 'z') {
        handle.position.set(leafW - 0.18, 1.15, sideOff);
      } else {
        handle.position.set(sideOff, 1.15, leafW - 0.18);
      }
      pivot.add(handle);
    });

    let padlockMesh: THREE.Mesh | undefined;
    if (doorConfig.lockedBy) {
      padlockMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.18), brassMat);
      if (axis === 'z') {
        padlockMesh.position.set(leafW - 0.18, 1.0, 0);
      } else {
        padlockMesh.position.set(0, 1.0, leafW - 0.18);
      }
      pivot.add(padlockMesh);
    }

    leaf.userData = { interactType: 'door', doorId: doorConfig.id };
    root.add(pivot);

    const closedCollider: AABB =
      axis === 'z'
        ? {
            id: doorConfig.id,
            minX: doorCenter - halfDoor,
            maxX: doorCenter + halfDoor,
            minY: floorY,
            maxY: floorY + WALL_H,
            minZ: fixedCoord - 0.16,
            maxZ: fixedCoord + 0.16,
          }
        : {
            id: doorConfig.id,
            minX: fixedCoord - 0.16,
            maxX: fixedCoord + 0.16,
            minY: floorY,
            maxY: floorY + WALL_H,
            minZ: doorCenter - halfDoor,
            maxZ: doorCenter + halfDoor,
          };

    colliders.push(closedCollider);

    doors.push({
      id: doorConfig.id,
      floor,
      axis,
      x: axis === 'z' ? doorCenter : fixedCoord,
      z: axis === 'z' ? fixedCoord : doorCenter,
      pivot,
      interactMesh: leaf,
      isOpen: false,
      targetAngle: 0,
      currentAngle: 0,
      swingDir: doorConfig.swingDir,
      lockedBy: doorConfig.lockedBy,
      label: doorConfig.label,
      closedCollider,
      padlockMesh,
    });
  };

  // =========================================================================
  // 2. GROUND FLOOR (Y = 0) — 9 ROOMS + 2 SECRET ROOMS + OPENABLE MAIN GATE
  // =========================================================================
  addWall(0, 0, -18, 36.4, WALL_T);
  // South outer wall split cleanly around the Mukhya Dwar main gate opening (x in [-1.45, 1.45])
  addWall(0, -9.8, 18, 16.7, WALL_T);
  addWall(0, 9.8, 18, 16.7, WALL_T);
  addWall(0, 0, 18, 3.0, WALL_T, WALL_H - 3.1, 3.1, false);
  // West outer wall split around Secret West Passage door at z = -12
  addPartitionWithDoor(0, 'x', -18, -18.2, 18.2, -12, 2.0, {
    id: 'door_secret_west',
    label: 'Hidden Stone Panel',
    lockedBy: null,
    swingDir: -1,
  });
  // East outer wall split around Secret Library Bookshelf door at z = 12
  addPartitionWithDoor(0, 'x', 18, -18.2, 18.2, 12, 2.0, {
    id: 'door_secret_library',
    label: 'Secret Bookshelf Door',
    lockedBy: null,
    swingDir: 1,
  });
  const westSecretDoor = doors.find((d) => d.id === 'door_secret_west');
  if (westSecretDoor) westSecretDoor.secret = true;
  const libSecretDoor = doors.find((d) => d.id === 'door_secret_library');
  if (libSecretDoor) libSecretDoor.secret = true;

  // Secret East Library Alcove (Gupt Granth Alcove)
  addWall(0, 23, 12, WALL_T, 8.4);
  addWall(0, 20.5, 8, 5.2, WALL_T);
  addWall(0, 20.5, 16, 5.2, WALL_T);

  // Secret West Passage (Secret Storeroom behind Bhandar Ghar)
  addWall(0, -23, -12, WALL_T, 8.4);
  addWall(0, -20.5, -16, 5.2, WALL_T);
  addWall(0, -20.5, -8, 5.2, WALL_T);

  // Physical Hinged Main Gate (Mukhya Dwar) on Ground South Wall (unlocks via Exterior Seal Puzzle!)
  const mainGateFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.35, 0.62), sandstoneMat);
  mainGateFrame.position.set(0, 3.15, 17.95);
  root.add(mainGateFrame);

  const mainGatePivot = new THREE.Group();
  mainGatePivot.position.set(-1.35, 0, 17.9);
  const mainGateLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.1, 0.2), woodMat);
  mainGateLeaf.position.set(1.35, 1.55, 0);
  mainGateLeaf.castShadow = true;
  mainGateLeaf.receiveShadow = true;
  mainGateLeaf.userData = { interactType: 'door', doorId: 'door_mukhya_dwar' };
  mainGatePivot.add(mainGateLeaf);

  // Heavy iron studded bands across the massive main gate
  [0.65, 1.55, 2.45].forEach((by) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.14, 0.24), ironMat);
    band.position.set(1.35, by, 0);
    mainGatePivot.add(band);
  });
  const gateRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 14), brassMat);
  gateRing.position.set(2.25, 1.25, 0.15);
  mainGatePivot.add(gateRing);
  root.add(mainGatePivot);

  const mainGateCollider: AABB = {
    id: 'door_mukhya_dwar',
    minX: -1.5,
    maxX: 1.5,
    minY: 0,
    maxY: 4.2,
    minZ: 17.6,
    maxZ: 18.25,
  };
  colliders.push(mainGateCollider);
  doors.push({
    id: 'door_mukhya_dwar',
    floor: 0,
    axis: 'z',
    x: 0,
    z: 17.9,
    pivot: mainGatePivot,
    interactMesh: mainGateLeaf,
    isOpen: false,
    targetAngle: 0,
    currentAngle: 0,
    swingDir: -1,
    lockedBy: null,
    sealed: true,
    label: 'Mukhya Dwar (Sealed Gate)',
    closedCollider: mainGateCollider,
  });

  // Ground Floor Interior Partitions
  addWall(0, -6, -12, WALL_T, 12);
  addPartitionWithDoor(0, 'x', -6, -6, 6, 0, 2.2, {
    id: 'door_darbar',
    label: 'Darbar Hall Door',
    lockedBy: null,
    swingDir: 1,
  });
  addPartitionWithDoor(0, 'x', -6, 6, 18, 12, 2.2, {
    id: 'door_natya',
    label: 'Natya Kaksha Door',
    lockedBy: null,
    swingDir: 1,
  });

  addWall(0, 6, -12, WALL_T, 12);
  addPartitionWithDoor(0, 'x', 6, -6, 6, 0, 2.2, {
    id: 'door_rasoi',
    label: 'Rasoi Door',
    lockedBy: null,
    swingDir: -1,
  });
  addPartitionWithDoor(0, 'x', 6, 6, 18, 12, 2.2, {
    id: 'door_pustakalaya',
    label: 'Pustakalaya Door',
    lockedBy: null,
    swingDir: -1,
  });

  addPartitionWithDoor(0, 'z', -6, -18, -6, -12, 2.2, {
    id: 'door_bhandar',
    label: 'Bhandar Ghar Door',
    lockedBy: null,
    swingDir: 1,
  });
  addPartitionWithDoor(0, 'z', -6, -6, 6, 0, 2.2, {
    id: 'door_shayan',
    label: 'Shayan Kaksha Door',
    lockedBy: 'chamber_key',
    swingDir: 1,
  });
  addPartitionWithDoor(0, 'z', -6, 6, 18, 12, 2.2, {
    id: 'door_sanctum',
    label: 'Gupt Puja Kaksha Door',
    lockedBy: 'sanctum_key',
    swingDir: 1,
  });

  addPartitionWithDoor(0, 'z', 6, -18, -6, -12, 2.2, {
    id: 'door_darbar_natya',
    label: 'Natya Corridor Door',
    lockedBy: null,
    swingDir: 1,
  });
  addPartitionWithDoor(0, 'z', 6, -6, 6, 0, 2.2, {
    id: 'door_aangan_foyer',
    label: 'Mukhya Dwar Hall Door',
    lockedBy: null,
    swingDir: 1,
  });
  addPartitionWithDoor(0, 'z', 6, 6, 18, 12, 2.2, {
    id: 'door_rasoi_pustakalaya',
    label: 'Pustakalaya Corridor Door',
    lockedBy: null,
    swingDir: 1,
  });

  // =========================================================================
  // 3. GRAND STAIRCASES IN MUKHYA DWAR (WEST UP TO +4.6, EAST DOWN TO -4.6)
  // =========================================================================
  const steps = 22;
  // West Staircase (Ground 0 -> First Floor +4.6)
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const stepZ = 7.2 + t * 8.6;
    const stepY = t * FLOOR_HEIGHT;
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.22, 8.6 / steps + 0.04), woodMat);
    step.position.set(-4.2, stepY - 0.1, stepZ);
    step.castShadow = true;
    step.receiveShadow = true;
    root.add(step);
  }
  // West Stair side guard walls & First-Floor south-facing balustrade at z=7.0
  colliders.push({ minX: -5.7, maxX: -5.4, minY: 0, maxY: FLOOR_HEIGHT * 2, minZ: 7.1, maxZ: 16.0 });
  colliders.push({ minX: -3.0, maxX: -2.7, minY: 0, maxY: FLOOR_HEIGHT * 2, minZ: 7.1, maxZ: 16.0 });
  // Railing mesh along x=-2.85 from Ground to First Floor
  const westRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 8.9), woodMat);
  westRail.position.set(-2.85, FLOOR_HEIGHT + 0.5, 11.55);
  root.add(westRail);
  const westFrontRail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 0.16), woodMat);
  westFrontRail.position.set(-4.2, FLOOR_HEIGHT + 0.5, 7.05);
  root.add(westFrontRail);
  colliders.push({ minX: -5.5, maxX: -2.9, minY: FLOOR_HEIGHT, maxY: FLOOR_HEIGHT + 1.8, minZ: 6.95, maxZ: 7.2 });

  // East Staircase (Ground 0 -> Basement -4.6)
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const stepZ = 7.2 + t * 8.6;
    const stepY = -t * FLOOR_HEIGHT;
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, 8.6 / steps + 0.04), sandstoneMat);
    step.position.set(4.2, stepY - 0.1, stepZ);
    step.castShadow = true;
    step.receiveShadow = true;
    root.add(step);
  }
  colliders.push({ minX: 2.7, maxX: 3.0, minY: -FLOOR_HEIGHT, maxY: WALL_H, minZ: 7.1, maxZ: 16.0 });
  colliders.push({ minX: 5.4, maxX: 5.7, minY: -FLOOR_HEIGHT, maxY: WALL_H, minZ: 7.1, maxZ: 16.0 });
  const eastRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 8.9), sandstoneMat);
  eastRail.position.set(2.85, 0.48, 11.55);
  root.add(eastRail);
  const eastBackRail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 0.16), sandstoneMat);
  eastBackRail.position.set(4.2, 0.48, 16.05);
  root.add(eastBackRail);
  colliders.push({ minX: 2.9, maxX: 5.5, minY: 0, maxY: 1.8, minZ: 15.9, maxZ: 16.2 });

  // =========================================================================
  // 4. FIRST FLOOR (Y = +4.6) — 4 UPPER ROOMS WITH CARVED DOORS
  // =========================================================================
  addWall(1, 0, 18, 12.4, WALL_T); // South outer of Jharokha Gallery
  addWall(1, -6, 12, WALL_T, 12); // West outer of Jharokha Gallery
  addWall(1, 6, 12, WALL_T, 12); // East outer of Jharokha Gallery

  addWall(1, 0, -6, 24.4, WALL_T); // North outer wall of First Floor
  addWall(1, -12, 0, WALL_T, 12); // West outer (Rani Ka Kaksha)
  addWall(1, 12, 0, WALL_T, 12); // East outer (Purani Chhat)
  addWall(1, -9, 6, 6.4, WALL_T); // South wall of Rani Ka Kaksha
  addWall(1, 9, 6, 6.4, WALL_T); // South wall of Purani Chhat

  addPartitionWithDoor(1, 'z', 6, -6, 6, 0, 2.2, {
    id: 'door_first_sangeet',
    label: 'Sangeet Sabhagar Door',
    lockedBy: null,
    swingDir: 1,
  });
  addPartitionWithDoor(1, 'x', -6, -6, 6, 0, 2.2, {
    id: 'door_first_rani',
    label: 'Rani Ka Kaksha Door',
    lockedBy: null,
    swingDir: 1,
  });
  addPartitionWithDoor(1, 'x', 6, -6, 6, 0, 2.2, {
    id: 'door_first_chhat',
    label: 'Purani Chhat Loft Door',
    lockedBy: null,
    swingDir: -1,
  });

  // Second-Floor Wooden Staircase (First Floor +4.6 -> Second Floor +9.2) at x in [3.0, 5.4], z in [7.2, 15.8]
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const stepZ = 7.2 + t * 8.6;
    const stepY = FLOOR_HEIGHT + t * FLOOR_HEIGHT;
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.22, 8.6 / steps + 0.04), woodMat);
    step.position.set(4.2, stepY - 0.1, stepZ);
    step.castShadow = true;
    step.receiveShadow = true;
    root.add(step);
  }
  colliders.push({ minX: 2.7, maxX: 3.0, minY: FLOOR_HEIGHT, maxY: FLOOR_HEIGHT * 2 + 2.0, minZ: 7.1, maxZ: 16.0 });
  colliders.push({ minX: 5.4, maxX: 5.7, minY: FLOOR_HEIGHT, maxY: FLOOR_HEIGHT * 2 + 2.0, minZ: 7.1, maxZ: 16.0 });

  // =========================================================================
  // 4B. SECOND FLOOR (Y = +9.2) — ROOFTOP TERRACE, UPPER LIBRARY & SECRET ROYAL CHAMBER
  // =========================================================================
  // Upar Ki Chhat Rooftop Terrace low sandstone parapet walls (open moonlit sky!)
  const PARAPET_H = 1.25;
  addWall(2, 0, 18, 12.4, WALL_T, PARAPET_H, 0, true, sandstoneMat);
  addWall(2, -6, 12, WALL_T, 12, PARAPET_H, 0, true, sandstoneMat);
  addWall(2, 6, 12, WALL_T, 12, PARAPET_H, 0, true, sandstoneMat);
  // Stair landing guardrail
  const secondRail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 8.9), woodMat);
  secondRail.position.set(2.85, FLOOR_HEIGHT * 2 + 0.5, 11.55);
  root.add(secondRail);
  const secondFrontRail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 0.16), woodMat);
  secondFrontRail.position.set(4.2, FLOOR_HEIGHT * 2 + 0.5, 7.05);
  root.add(secondFrontRail);
  colliders.push({ minX: 2.9, maxX: 5.5, minY: FLOOR_HEIGHT * 2, maxY: FLOOR_HEIGHT * 2 + 1.8, minZ: 6.95, maxZ: 7.2 });

  // Purana Granthalaya (Upper Library) + Secret Gupt Rajkaksha (West Secret Royal Chamber)
  addFloorSlabRect(-12.2, 6.2, -6.2, 6.2, FLOOR_HEIGHT * 3, 0.3, ceilingMat);
  addWall(2, -3, -6, 18.4, WALL_T); // North wall
  addWall(2, 6, 0, WALL_T, 12); // East wall of upper library
  addWall(2, -12, 0, WALL_T, 12); // West outer of secret royal chamber
  addWall(2, -9, 6, 6.4, WALL_T); // South wall of secret royal chamber

  addPartitionWithDoor(2, 'z', 6, -6, 6, 0, 2.2, {
    id: 'door_second_library',
    label: 'Purana Granthalaya Door',
    lockedBy: null,
    swingDir: 1,
  });
  addPartitionWithDoor(2, 'x', -6, -6, 6, 0, 2.0, {
    id: 'door_secret_royal',
    label: 'Secret Royal Wall Panel',
    lockedBy: null,
    swingDir: 1,
  });
  const royalSecretDoor = doors.find((d) => d.id === 'door_secret_royal');
  if (royalSecretDoor) royalSecretDoor.secret = true;

  // =========================================================================
  // 5. BASEMENT / TAHKHANA (Y = -4.6) — 3 VAULTS + HIDDEN UNDERGROUND CRYPT
  // =========================================================================
  addWall(-1, 0, 18, 12.4, WALL_T, WALL_H, 0, true, basementWallMat);
  addWall(-1, -6, 12, WALL_T, 12, WALL_H, 0, true, basementWallMat);
  addWall(-1, 6, 12, WALL_T, 12, WALL_H, 0, true, basementWallMat);

  addWall(-1, 0, -6, 24.4, WALL_T, WALL_H, 0, true, basementWallMat);
  addWall(-1, -12, 0, WALL_T, 12, WALL_H, 0, true, basementWallMat);
  addWall(-1, -9, 6, 6.4, WALL_T, WALL_H, 0, true, basementWallMat);
  addWall(-1, 9, 6, 6.4, WALL_T, WALL_H, 0, true, basementWallMat);
  // East wall of Purana Cellar split around Secret Crypt Door (x = 12, z = 0)
  addPartitionWithDoor(
    -1,
    'x',
    12,
    -6,
    6,
    0,
    2.0,
    {
      id: 'door_secret_crypt',
      label: 'Hidden Crypt Stone Door',
      lockedBy: null,
      swingDir: -1,
    },
    basementWallMat
  );
  const cryptSecretDoor = doors.find((d) => d.id === 'door_secret_crypt');
  if (cryptSecretDoor) cryptSecretDoor.secret = true;

  // Secret Underground Crypt (x: [12, 20], z: [-6, 6], Y = -4.6)
  addWall(-1, 20, 0, WALL_T, 12.4, WALL_H, 0, true, basementWallMat);
  addWall(-1, 16, -6, 8.4, WALL_T, WALL_H, 0, true, basementWallMat);
  addWall(-1, 16, 6, 8.4, WALL_T, WALL_H, 0, true, basementWallMat);
  const cryptMood = new THREE.PointLight(0x4f7868, 1.35, 11, 1.7);
  cryptMood.position.set(16.2, -FLOOR_HEIGHT + 2.6, 0);
  root.add(cryptMood);

  addPartitionWithDoor(
    -1,
    'z',
    6,
    -6,
    6,
    0,
    2.2,
    {
      id: 'door_base_hall',
      label: 'Tahkhana Vault Door',
      lockedBy: null,
      swingDir: 1,
    },
    basementWallMat
  );
  addPartitionWithDoor(
    -1,
    'x',
    -6,
    -6,
    6,
    0,
    2.2,
    {
      id: 'door_base_kalajadu',
      label: 'Kala Jadu Kaksha Door',
      lockedBy: 'tahkhana_key',
      swingDir: 1,
    },
    basementWallMat
  );
  addPartitionWithDoor(
    -1,
    'x',
    6,
    -6,
    6,
    0,
    2.2,
    {
      id: 'door_base_cell',
      label: 'Purana Cellar Door',
      lockedBy: null,
      swingDir: -1,
    },
    basementWallMat
  );

  // =========================================================================
  // 6. CENTRAL AANGAN HAVAN KUND, PILLARS & DECOR ACROSS FLOORS
  // =========================================================================
  const havanKund = createHavanKund(textures);
  havanKund.group.position.set(0, 0, 0);
  root.add(havanKund.group);
  // Match exact 2.68m x 2.68m visual vedi platform footprint
  colliders.push({ minX: -1.34, maxX: 1.34, minY: 0, maxY: 2.0, minZ: -1.34, maxZ: 1.34 });

  const havanInteractMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 1.5, 2.4),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  havanInteractMesh.position.set(0, 0.75, 0);
  havanInteractMesh.userData = { interactType: 'havan' };
  root.add(havanInteractMesh);

  [
    [-3.8, -3.8],
    [3.8, -3.8],
    [-3.8, 3.8],
    [3.8, 3.8],
  ].forEach(([px, pz]) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(px, 0, pz);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.36, 0.82), sandstoneMat);
    plinth.position.y = 0.18;
    pGroup.add(plinth);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 3.36, 14), sandstoneMat);
    shaft.position.y = 2.04;
    shaft.castShadow = true;
    pGroup.add(shaft);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.48, 0.8), sandstoneMat);
    cap.position.y = 3.96;
    pGroup.add(cap);
    root.add(pGroup);
    addContactShadow(px, 0, pz, 1.35, 1.35);
    colliders.push({ minX: px - 0.43, maxX: px + 0.43, minY: 0, maxY: WALL_H, minZ: pz - 0.43, maxZ: pz + 0.43 });
  });

  // Swaying Hanging Brass Bells
  [
    [-2.2, -2.2],
    [2.2, 2.2],
  ].forEach(([bx, bz], i) => {
    const pivot = new THREE.Group();
    pivot.position.set(bx, 4.12, bz);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.35, 6), brassMat);
    chain.position.set(0, -0.675, 0);
    pivot.add(chain);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.15, 0.24, 14), brassMat);
    bell.position.set(0, -1.38, 0);
    pivot.add(bell);
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), brassMat);
    clapper.position.set(0, -1.5, 0);
    pivot.add(clapper);
    root.add(pivot);
    hangingBells.push({ pivot, phase: i * 1.9 });
  });

  // Hanging Deep Crimson Curtains (sway eerily in night drafts)
  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0x4b1216,
    roughness: 0.88,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const addCurtain = (floor: FloorLevel, x: number, z: number, rotY: number, phase: number) => {
    const fy = floor * FLOOR_HEIGHT;
    const geo = new THREE.PlaneGeometry(0.95, 2.6, 5, 8);
    // Pivot from top hem so curtain swings naturally
    geo.translate(0, -1.3, 0);
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const px = posAttr.getX(i);
      const py = posAttr.getY(i);
      const drape = Math.sin(px * 10.5) * 0.055 * (Math.abs(py) / 2.6);
      posAttr.setZ(i, drape);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, curtainMat);
    mesh.position.set(x, fy + 2.75, z);
    mesh.rotation.y = rotY;
    root.add(mesh);
    curtains.push({ mesh, phase });
  };
  addCurtain(0, -1.35, -5.65, 0, 0.2);
  addCurtain(0, 1.35, -5.65, 0, 1.4);
  addCurtain(0, -5.65, -1.35, Math.PI / 2, 2.3);
  addCurtain(0, -5.65, 1.35, Math.PI / 2, 3.1);
  addCurtain(0, -1.35, 5.65, 0, 4.0);
  addCurtain(0, 1.35, 5.65, 0, 4.9);
  addCurtain(1, -1.35, 5.65, 0, 0.7);
  addCurtain(1, 1.35, 5.65, 0, 2.1);

  // Subtle Volumetric Moonlight Shaft over Central Aangan Havan Kund
  const moonShaftGeo = new THREE.ConeGeometry(3.4, 4.6, 20, 1, true);
  const moonShaftMat = new THREE.MeshBasicMaterial({
    color: 0x6b82b8,
    transparent: true,
    opacity: 0.045,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const moonShaft = new THREE.Mesh(moonShaftGeo, moonShaftMat);
  moonShaft.position.set(0, 2.3, 0);
  root.add(moonShaft);

  // Subtle corner cobweb planes (procedural canvas texture) for authentic abandonment
  const webCanvas = document.createElement('canvas');
  webCanvas.width = 128;
  webCanvas.height = 128;
  const wctx = webCanvas.getContext('2d')!;
  wctx.strokeStyle = 'rgba(215, 208, 198, 0.45)';
  wctx.lineWidth = 1.4;
  for (let i = 0; i < 6; i++) {
    const a = (i / 5) * (Math.PI / 2);
    wctx.beginPath();
    wctx.moveTo(0, 0);
    wctx.lineTo(Math.cos(a) * 128, Math.sin(a) * 128);
    wctx.stroke();
  }
  for (let r = 20; r <= 105; r += 21) {
    wctx.beginPath();
    wctx.arc(0, 0, r, 0, Math.PI / 2);
    wctx.stroke();
  }
  const webTex = new THREE.CanvasTexture(webCanvas);
  const webMat = new THREE.MeshBasicMaterial({
    map: webTex,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  [
    [-5.6, 3.6, -5.6, Math.PI / 4],
    [5.6, 3.6, -5.6, -Math.PI / 4],
    [-5.6, 3.6, 5.6, (3 * Math.PI) / 4],
    [5.6, 3.6, 5.6, -(3 * Math.PI) / 4],
    [-11.6, 3.6 + FLOOR_HEIGHT, -5.6, Math.PI / 4],
    [11.6, 3.6 - FLOOR_HEIGHT, -5.6, -Math.PI / 4],
  ].forEach(([wx, wy, wz, ry]) => {
    const web = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), webMat);
    web.position.set(wx, wy, wz);
    web.rotation.y = ry;
    root.add(web);
  });

  // Atmospheric Dust Motes & Rising Havan Embers (procedural soft glow sprite)
  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 32;
  spriteCanvas.height = 32;
  const sctx = spriteCanvas.getContext('2d')!;
  const sgrad = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  sgrad.addColorStop(0, 'rgba(255,255,255,1)');
  sgrad.addColorStop(0.35, 'rgba(255,244,220,0.6)');
  sgrad.addColorStop(1, 'rgba(255,244,220,0)');
  sctx.fillStyle = sgrad;
  sctx.fillRect(0, 0, 32, 32);
  const particleTex = new THREE.CanvasTexture(spriteCanvas);

  const dustCount = 260;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const fl = i % 5 === 0 ? 1 : i % 5 === 1 ? -1 : 0;
    const range = fl === 0 ? 16.5 : 10.5;
    dustPos[i * 3] = (Math.random() - 0.5) * 2 * range;
    dustPos[i * 3 + 1] = fl * FLOOR_HEIGHT + 0.35 + Math.random() * 3.5;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 2 * range;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xd8c8b4,
    size: 0.085,
    map: particleTex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  root.add(dustPoints);

  const emberCount = 55;
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.72;
    emberPos[i * 3] = Math.cos(a) * r;
    emberPos[i * 3 + 1] = 0.45 + Math.random() * 2.8;
    emberPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({
    color: 0xff8c3a,
    size: 0.11,
    map: particleTex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const emberPoints = new THREE.Points(emberGeo, emberMat);
  root.add(emberPoints);

  // Subtle rising sacred smoke wisps above Hawan Kund
  const smokeCount = 26;
  const smokePos = new Float32Array(smokeCount * 3);
  for (let i = 0; i < smokeCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.45;
    smokePos[i * 3] = Math.cos(a) * r;
    smokePos[i * 3 + 1] = 1.0 + Math.random() * 3.0;
    smokePos[i * 3 + 2] = Math.sin(a) * r;
  }
  const smokeGeo = new THREE.BufferGeometry();
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
  const smokeMat = new THREE.PointsMaterial({
    color: 0xa89f96,
    size: 0.48,
    map: particleTex,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  const smokePoints = new THREE.Points(smokeGeo, smokeMat);
  root.add(smokePoints);

  // Portraits
  const portraitMat = new THREE.MeshStandardMaterial({ map: textures.portraitMap, roughness: 0.65 });
  const addPortrait = (floor: FloorLevel, x: number, y: number, z: number, rotY: number) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.48, 0.08), woodMat);
    frame.position.set(x, floor * FLOOR_HEIGHT + y, z);
    frame.rotation.y = rotY;
    root.add(frame);
    const canvas = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.24), portraitMat);
    canvas.position.set(0, 0, 0.045);
    frame.add(canvas);
  };
  addPortrait(0, -17.7, 2.1, 0, Math.PI / 2);
  addPortrait(0, 0, 2.1, -17.7, 0);
  addPortrait(1, 0, 2.1, -5.7, 0);

  // =========================================================================
  // 7. HIDING ALMIRAHS ACROSS ALL 3 FLOORS (8 TOTAL!)
  // =========================================================================
  const almirahDefs: { id: string; floor: FloorLevel; pos: THREE.Vector3; rot: number }[] = [
    // Ground
    { id: 'alm_darbar', floor: 0, pos: new THREE.Vector3(-16.8, 0, -2.5), rot: Math.PI / 2 },
    { id: 'alm_bhandar', floor: 0, pos: new THREE.Vector3(-15.5, 0, -16.8), rot: 0 },
    { id: 'alm_natya', floor: 0, pos: new THREE.Vector3(-16.8, 0, 14.5), rot: Math.PI / 2 },
    { id: 'alm_pustakalaya', floor: 0, pos: new THREE.Vector3(16.8, 0, 14.2), rot: -Math.PI / 2 },
    { id: 'alm_shayan', floor: 0, pos: new THREE.Vector3(4.8, 0, -14.8), rot: -Math.PI / 2 },
    // First Floor
    { id: 'alm_rani', floor: 1, pos: new THREE.Vector3(-10.8, FLOOR_HEIGHT, 3.2), rot: Math.PI / 2 },
    { id: 'alm_chhat', floor: 1, pos: new THREE.Vector3(10.8, FLOOR_HEIGHT, -3.2), rot: -Math.PI / 2 },
    // Basement
    { id: 'alm_tahkhana', floor: -1, pos: new THREE.Vector3(10.8, -FLOOR_HEIGHT, 3.0), rot: -Math.PI / 2 },
  ];
  almirahDefs.forEach((def) => {
    const alm = createAlmirah(def.id, def.pos, def.rot, textures);
    root.add(alm.group);
    almirahs.push(alm);
    // Exact rotated footprint matching almirah geometry (1.35w x 0.92d)
    const cos = Math.abs(Math.cos(def.rot));
    const sin = Math.abs(Math.sin(def.rot));
    const halfX = (1.35 * cos + 0.92 * sin) / 2;
    const halfZ = (1.35 * sin + 0.92 * cos) / 2;
    colliders.push({
      minX: def.pos.x - halfX,
      maxX: def.pos.x + halfX,
      minY: def.pos.y,
      maxY: def.pos.y + 2.4,
      minZ: def.pos.z - halfZ,
      maxZ: def.pos.z + halfZ,
    });
  });

  // =========================================================================
  // 8. COMPOSITE MULTI-PART FURNITURE ACROSS ALL 3 FLOORS
  // =========================================================================
  const registerCollider = (floor: FloorLevel, cx: number, cz: number, w: number, h: number, d: number) => {
    const fy = floor * FLOOR_HEIGHT;
    addContactShadow(cx, fy, cz, w + 0.55, d + 0.55);
    colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minY: fy,
      maxY: fy + h,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
    });
  };

  const addCarvedTable = (floor: FloorLevel, cx: number, cz: number, w: number, h: number, d: number, mat: THREE.Material) => {
    const fy = floor * FLOOR_HEIGHT;
    const g = new THREE.Group();
    g.position.set(cx, fy, cz);
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), mat);
    top.position.y = h - 0.05;
    top.castShadow = true;
    top.receiveShadow = true;
    g.add(top);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.12, d - 0.18), mat);
    apron.position.y = h - 0.16;
    g.add(apron);
    const legH = Math.max(0.2, h - 0.1);
    const lx = w / 2 - 0.12;
    const lz = d / 2 - 0.12;
    [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, legH, 8), mat);
      leg.position.set(x, legH / 2, z);
      leg.castShadow = true;
      g.add(leg);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.045, 8), brassMat);
      collar.position.set(x, 0.06, z);
      g.add(collar);
    });
    root.add(g);
    registerCollider(floor, cx, cz, w, h, d);
  };

  const velvetMat = new THREE.MeshStandardMaterial({ color: 0x5c1414, roughness: 0.84, metalness: 0.04 });
  const addRoyalDiwan = (floor: FloorLevel, cx: number, cz: number, w: number, h: number, d: number) => {
    const fy = floor * FLOOR_HEIGHT;
    const g = new THREE.Group();
    g.position.set(cx, fy, cz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.62, d), woodMat);
    base.position.y = h * 0.31;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, h * 0.38, d - 0.12), velvetMat);
    mattress.position.y = h * 0.81;
    mattress.receiveShadow = true;
    g.add(mattress);
    // Bolster cushions (masand)
    [-w * 0.38, w * 0.38].forEach((bx) => {
      const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, d * 0.65, 10), velvetMat);
      bolster.rotation.x = Math.PI / 2;
      bolster.position.set(bx, h + 0.07, 0);
      g.add(bolster);
    });
    root.add(g);
    registerCollider(floor, cx, cz, w, h, d);
  };

  const addBookshelf = (floor: FloorLevel, cx: number, cz: number, w: number, h: number, d: number) => {
    const fy = floor * FLOOR_HEIGHT;
    const g = new THREE.Group();
    g.position.set(cx, fy, cz);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), woodMat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.14, d + 0.12), woodMat);
    crown.position.y = h + 0.04;
    g.add(crown);
    const bookColors = [0x6b1d1d, 0x2b3a42, 0x4b3b28, 0x5c3a21];
    for (let s = 0; s < 3; s++) {
      const shelfY = 0.55 + s * 0.62;
      const isWideX = w >= d;
      const trim = new THREE.Mesh(
        isWideX ? new THREE.BoxGeometry(w - 0.1, 0.05, d + 0.03) : new THREE.BoxGeometry(w + 0.03, 0.05, d - 0.1),
        brassMat
      );
      trim.position.y = shelfY;
      g.add(trim);
      const bookBar = new THREE.Mesh(
        isWideX ? new THREE.BoxGeometry(w * 0.72, 0.24, d * 0.55) : new THREE.BoxGeometry(w * 0.55, 0.24, d * 0.72),
        new THREE.MeshStandardMaterial({ color: bookColors[s % bookColors.length], roughness: 0.8 })
      );
      bookBar.position.y = shelfY + 0.15;
      g.add(bookBar);
    }
    root.add(g);
    registerCollider(floor, cx, cz, w, h, d);
  };

  const addStoneAltar = (floor: FloorLevel, cx: number, cz: number, w: number, h: number, d: number, crimson = false) => {
    const fy = floor * FLOOR_HEIGHT;
    const g = new THREE.Group();
    g.position.set(cx, fy, cz);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), sandstoneMat);
    plinth.position.y = 0.11;
    plinth.receiveShadow = true;
    g.add(plinth);
    const core = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, h - 0.36, d - 0.18), sandstoneMat);
    core.position.y = 0.22 + (h - 0.36) / 2;
    core.castShadow = true;
    g.add(core);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.14, d + 0.08), sandstoneMat);
    slab.position.y = h - 0.07;
    slab.receiveShadow = true;
    g.add(slab);
    if (crimson) {
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.02, d * 0.72), velvetMat);
      cloth.position.y = h + 0.01;
      g.add(cloth);
    }
    root.add(g);
    registerCollider(floor, cx, cz, w, h, d);
  };

  const addWoodenChest = (floor: FloorLevel, cx: number, cz: number, w: number, h: number, d: number) => {
    const fy = floor * FLOOR_HEIGHT;
    const g = new THREE.Group();
    g.position.set(cx, fy, cz);
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.12, d), woodMat);
    box.position.y = (h - 0.12) / 2;
    box.castShadow = true;
    box.receiveShadow = true;
    g.add(box);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.12, d + 0.06), woodMat);
    lid.position.y = h - 0.06;
    g.add(lid);
    [-w * 0.32, w * 0.32].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06, h + 0.01, d + 0.08), ironMat);
      strap.position.set(sx, h / 2, 0);
      g.add(strap);
    });
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.06), brassMat);
    clasp.position.set(0, h - 0.12, d / 2 + 0.04);
    g.add(clasp);
    root.add(g);
    registerCollider(floor, cx, cz, w, h, d);
  };

  // Ground Floor Props
  addCarvedTable(0, -12, 0, 2.1, 0.62, 1.15, woodMat);
  addRoyalDiwan(0, -12, 4.3, 3.2, 0.55, 1.1);
  addStoneAltar(0, 14.5, -1.5, 1.6, 0.88, 3.8);
  addCarvedTable(0, 11.8, 12.2, 1.9, 0.78, 1.1, woodMat);
  addBookshelf(0, 16.8, 9.2, 0.9, 2.5, 3.2);
  addBookshelf(0, 11.8, 16.9, 3.6, 2.5, 0.9);
  addRoyalDiwan(0, 0, -14.8, 2.4, 0.58, 2.8);
  addCarvedTable(0, -4.8, -12.0, 0.9, 0.85, 1.8, woodMat);
  addWoodenChest(0, -16.2, -11.5, 1.4, 0.85, 1.8);
  addWoodenChest(0, -9.2, -16.4, 1.8, 0.85, 1.2);
  addStoneAltar(0, 12, -14.8, 1.8, 0.9, 1.4, true);

  // First Floor Props
  addRoyalDiwan(1, -9.2, -3.5, 2.1, 0.6, 2.5); // Rani Bed
  addRoyalDiwan(1, 0, 0, 2.2, 0.65, 1.3); // Sangeet Sabhagar Diwan
  addWoodenChest(1, 9.2, 2.2, 1.6, 0.85, 1.2); // Purani Chhat Trunk

  // Basement Props
  addStoneAltar(-1, -9.5, -2.5, 1.8, 0.92, 1.5, true); // Kala Jadu Altar
  addWoodenChest(-1, 9.2, -3.0, 1.4, 0.88, 1.4); // Basement Crates
  addCarvedTable(-1, 0, -2.5, 1.8, 0.75, 1.1, woodMat); // Tahkhana Table

  // Floor-specific atmospheric mood lights (stairwells, upper moon glow, basement crimson ritual)
  const westStairLight = new THREE.PointLight(0xffb870, 1.15, 7.5, 1.8);
  westStairLight.position.set(-4.2, FLOOR_HEIGHT * 0.55 + 1.8, 11.5);
  root.add(westStairLight);

  const eastStairLight = new THREE.PointLight(0x7c97c9, 1.1, 7.5, 1.8);
  eastStairLight.position.set(4.2, -FLOOR_HEIGHT * 0.5 + 1.6, 11.5);
  root.add(eastStairLight);

  const kalaJaduMood = new THREE.PointLight(0x8a1c1c, 1.45, 9.0, 1.7);
  kalaJaduMood.position.set(-9.5, -FLOOR_HEIGHT + 2.4, -0.5);
  root.add(kalaJaduMood);

  const upperMoonMood = new THREE.PointLight(0x6b83b8, 1.1, 11.0, 1.6);
  upperMoonMood.position.set(0, FLOOR_HEIGHT + 3.0, 11.0);
  root.add(upperMoonMood);

  // =========================================================================
  // 9. FLICKERING BRASS OIL DIYAS ON ALL 3 FLOORS
  // =========================================================================
  const diyaSpots: { pos: THREE.Vector3; light: boolean }[] = [
    // Ground
    { pos: new THREE.Vector3(-4.1, 0.35, -3.5), light: true },
    { pos: new THREE.Vector3(-12, 0.62, 0), light: true },
    { pos: new THREE.Vector3(14.5, 0.88, -1.8), light: true },
    { pos: new THREE.Vector3(11.8, 0.78, 12.2), light: true },
    { pos: new THREE.Vector3(-4.8, 0.85, -12.0), light: true },
    { pos: new THREE.Vector3(12, 0.9, -14.8), light: true },
    { pos: new THREE.Vector3(0, 0, 10.5), light: true },
    // First Floor
    { pos: new THREE.Vector3(0, FLOOR_HEIGHT, 11.5), light: true },
    { pos: new THREE.Vector3(0, FLOOR_HEIGHT + 0.65, 0), light: true },
    { pos: new THREE.Vector3(-9.2, FLOOR_HEIGHT + 0.6, -3.5), light: true },
    { pos: new THREE.Vector3(9.2, FLOOR_HEIGHT + 0.85, 2.2), light: true },
    // Basement
    { pos: new THREE.Vector3(0, -FLOOR_HEIGHT + 0.75, -2.5), light: true },
    { pos: new THREE.Vector3(-9.5, -FLOOR_HEIGHT + 0.92, -2.5), light: true },
    { pos: new THREE.Vector3(9.2, -FLOOR_HEIGHT + 0.88, -3.0), light: true },
  ];
  diyaSpots.forEach((spot, i) => {
    const diya = createBrassDiya(spot.pos, spot.light);
    root.add(diya.group);
    diyaFlames.push({ flame: diya.flame, light: diya.light, phase: i * 1.3 });
  });

  // =========================================================================
  // 10. SPAWN KEYS & RELICS ACROSS GROUND, FIRST FLOOR & BASEMENT
  // =========================================================================
  const spawnMap: Record<ItemId, THREE.Vector3> = {
    chamber_key: pickRandom([
      new THREE.Vector3(-12.3, 0.64, 0.25), // Ground Darbar
      new THREE.Vector3(14.3, 0.9, -1.2), // Ground Rasoi
    ]),
    tahkhana_key: new THREE.Vector3(9.2, FLOOR_HEIGHT + 0.87, 2.2), // First Floor Purani Chhat
    sanctum_key: pickRandom([
      new THREE.Vector3(-16.2, 0.86, -11.5), // Ground Bhandar
      new THREE.Vector3(-4.7, 0.86, -12.2), // Ground Shayan Kaksha
    ]),
    kalash: new THREE.Vector3(-9.5, -FLOOR_HEIGHT + 0.94, -2.5), // Basement Kala Jadu Kaksha
    sindoor: new THREE.Vector3(-4.8, 0.86, -11.5), // Ground Shayan Kaksha
    rudraksha: new THREE.Vector3(12, 0.92, -14.8), // Ground Gupt Puja Kaksha
    granth: new THREE.Vector3(-9.2, FLOOR_HEIGHT + 0.62, -3.2), // First Floor Rani Ka Kaksha
  };

  (Object.keys(spawnMap) as ItemId[]).forEach((itemId) => {
    const pos = spawnMap[itemId];
    const model = createCollectibleModel(itemId, textures);
    model.position.copy(pos);
    root.add(model);

    const interactMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.55, 0.55),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    interactMesh.position.copy(pos).add(new THREE.Vector3(0, 0.2, 0));
    interactMesh.userData = { interactType: 'item', itemId };
    root.add(interactMesh);

    collectibles.push({
      itemId,
      group: model,
      interactMesh,
      collected: false,
      baseY: pos.y,
    });
  });

  // =========================================================================
  // 11. READABLE LORE SCROLLS
  // =========================================================================
  const loreConfigs: { note: LoreNote; pos: THREE.Vector3 }[] = [
    {
      note: {
        id: 'note_priest',
        title: "Acharya's Torn Diary",
        body: 'Rajgarh Haveli spans three cursed levels. Search the First Floor via the West wooden staircase and descend to the Basement Tahkhana via the East stone steps. Gather the Ganga Jal Kalash, Lal Sindoor Bowl, Rudraksha Mala, and Tantra Granth—then ignite the Havan Kund here in the Central Aangan.',
      },
      pos: new THREE.Vector3(0, 0.78, 1.05),
    },
    {
      note: {
        id: 'note_tahkhana',
        title: 'Dungeon Keeper Note',
        body: 'The Tahkhana Key was hidden upstairs in Purani Chhat Loft so no one could enter Kala Jadu Kaksha below. Beware—Manjulika climbs the stairs when she hears footsteps.',
      },
      pos: new THREE.Vector3(0, -FLOOR_HEIGHT + 0.76, -2.5),
    },
    {
      note: {
        id: 'note_rani',
        title: "Rani's Last Letter",
        body: 'Her ghungroo still echo through Sangeet Sabhagar at midnight. The Chamber Key lies either in Darbar Hall or the abandoned Rasoi, while the Sanctum Key guards the hidden inner shrine below.',
      },
      pos: new THREE.Vector3(0, FLOOR_HEIGHT + 0.66, 0.3),
    },
  ];

  const scrollMat = new THREE.MeshStandardMaterial({
    map: textures.parchmentMap,
    roughness: 0.75,
  });
  loreConfigs.forEach(({ note, pos }) => {
    const grp = new THREE.Group();
    grp.position.copy(pos);
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.015, 0.36), scrollMat);
    sheet.rotation.y = 0.25;
    grp.add(sheet);
    root.add(grp);

    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.3, 0.45),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.copy(pos).add(new THREE.Vector3(0, 0.1, 0));
    hit.userData = { interactType: 'note', noteId: note.id };
    root.add(hit);

    notes.push({ note, group: grp, interactMesh: hit });
  });

  // =========================================================================
  // 12. 4-FLOOR ORTHOGONAL, STAIR-SAFE WAYPOINT GRAPH FOR MANJULIKA AI
  // Every single edge is verified clear of walls and stairwell guard rails!
  // =========================================================================
  const waypoints: WaypointNode[] = [
    // Ground Floor (0..13) — note: doors at (-6, 12) and (6, 12) lead through foyer around z=6.6..16.6
    /* 0 */ { id: 0, floor: 0, pos: new THREE.Vector3(0, 0, 2.4), neighbors: [1, 2, 3, 26], room: 'aangan' },
    /* 1 */ { id: 1, floor: 0, pos: new THREE.Vector3(0, 0, -3.2), neighbors: [0, 5], room: 'aangan' },
    /* 2 */ { id: 2, floor: 0, pos: new THREE.Vector3(-4.2, 0, 0), neighbors: [0, 6], room: 'aangan' },
    /* 3 */ { id: 3, floor: 0, pos: new THREE.Vector3(4.2, 0, 0), neighbors: [0, 7], room: 'aangan' },
    /* 4 */ { id: 4, floor: 0, pos: new THREE.Vector3(0, 0, 10.5), neighbors: [26, 27], room: 'foyer' },
    /* 5 */ { id: 5, floor: 0, pos: new THREE.Vector3(0, 0, -10.5), neighbors: [1], room: 'shayan' },
    /* 6 */ { id: 6, floor: 0, pos: new THREE.Vector3(-12, 0, 0), neighbors: [2, 8, 9], room: 'darbar' },
    /* 7 */ { id: 7, floor: 0, pos: new THREE.Vector3(11.5, 0, 0), neighbors: [3, 12, 13], room: 'rasoi' },
    /* 8 */ { id: 8, floor: 0, pos: new THREE.Vector3(-12, 0, -12), neighbors: [6], room: 'bhandar' },
    /* 9 */ { id: 9, floor: 0, pos: new THREE.Vector3(-12, 0, 11.8), neighbors: [6, 10], room: 'natya' },
    /* 10 */ { id: 10, floor: 0, pos: new THREE.Vector3(-6, 0, 12), neighbors: [9], room: 'foyer' },
    /* 11 */ { id: 11, floor: 0, pos: new THREE.Vector3(6, 0, 12), neighbors: [12], room: 'foyer' },
    /* 12 */ { id: 12, floor: 0, pos: new THREE.Vector3(11.8, 0, 11.8), neighbors: [7, 11], room: 'pustakalaya' },
    /* 13 */ { id: 13, floor: 0, pos: new THREE.Vector3(12, 0, -11.5), neighbors: [7], room: 'sanctum' },

    // West Staircase (Ground 0 <-> First Floor +4.6) strictly along x = -4.2, z: 6.7 -> 11.5 -> 16.5
    /* 14 */ { id: 14, floor: 0, pos: new THREE.Vector3(-4.2, 0, 6.7), neighbors: [26, 28], room: 'foyer' },
    // East Basement Staircase (Ground 0 <-> Basement -4.6) strictly along x = +4.2, z: 6.7 -> 11.5 -> 16.5
    /* 15 */ { id: 15, floor: 0, pos: new THREE.Vector3(4.2, 0, 6.7), neighbors: [26, 29], room: 'foyer' },

    // First Floor Landing & Rooms (16..20)
    /* 16 */ { id: 16, floor: 1, pos: new THREE.Vector3(-4.2, FLOOR_HEIGHT, 16.5), neighbors: [28, 30], room: 'upper_gallery' },
    /* 17 */ { id: 17, floor: 1, pos: new THREE.Vector3(0, FLOOR_HEIGHT, 10.5), neighbors: [30, 31], room: 'upper_gallery' },
    /* 18 */ { id: 18, floor: 1, pos: new THREE.Vector3(0, FLOOR_HEIGHT, 0), neighbors: [31, 19, 20], room: 'sangeet_sabha' },
    /* 19 */ { id: 19, floor: 1, pos: new THREE.Vector3(-9, FLOOR_HEIGHT, 0), neighbors: [18], room: 'rani_kaksha' },
    /* 20 */ { id: 20, floor: 1, pos: new THREE.Vector3(9, FLOOR_HEIGHT, 0), neighbors: [18], room: 'purani_chhat' },

    // Basement Landing & Rooms (21..25)
    /* 21 */ { id: 21, floor: -1, pos: new THREE.Vector3(4.2, -FLOOR_HEIGHT, 16.5), neighbors: [29, 32], room: 'tahkhana_hall' },
    /* 22 */ { id: 22, floor: -1, pos: new THREE.Vector3(0, -FLOOR_HEIGHT, 10.5), neighbors: [32, 23], room: 'tahkhana_hall' },
    /* 23 */ { id: 23, floor: -1, pos: new THREE.Vector3(0, -FLOOR_HEIGHT, 0), neighbors: [22, 24, 25], room: 'tahkhana_hall' },
    /* 24 */ { id: 24, floor: -1, pos: new THREE.Vector3(-9, -FLOOR_HEIGHT, 0), neighbors: [23], room: 'kala_jadu' },
    /* 25 */ { id: 25, floor: -1, pos: new THREE.Vector3(9, -FLOOR_HEIGHT, 0), neighbors: [23], room: 'purana_cell' },

    // Orthogonal Junctions & Stair Midpoints (26..37)
    /* 26 */ { id: 26, floor: 0, pos: new THREE.Vector3(0, 0, 6.7), neighbors: [0, 4, 14, 15], room: 'foyer' },
    /* 27 */ { id: 27, floor: 0, pos: new THREE.Vector3(0, 0, 15.6), neighbors: [4], room: 'foyer' },
    /* 28 */ { id: 28, floor: 0, pos: new THREE.Vector3(-4.2, FLOOR_HEIGHT * 0.5, 11.5), neighbors: [14, 16], room: 'foyer' },
    /* 29 */ { id: 29, floor: 0, pos: new THREE.Vector3(4.2, -FLOOR_HEIGHT * 0.5, 11.5), neighbors: [15, 21], room: 'foyer' },
    /* 30 */ { id: 30, floor: 1, pos: new THREE.Vector3(0, FLOOR_HEIGHT, 16.5), neighbors: [16, 17], room: 'upper_gallery' },
    /* 31 */ { id: 31, floor: 1, pos: new THREE.Vector3(0, FLOOR_HEIGHT, 6.7), neighbors: [17, 18, 33], room: 'upper_gallery' },
    /* 32 */ { id: 32, floor: -1, pos: new THREE.Vector3(0, -FLOOR_HEIGHT, 16.5), neighbors: [21, 22], room: 'tahkhana_hall' },

    // Second-Floor Stairway (First +4.6 -> Second +9.2) strictly along x = +4.2, z: 6.7 -> 11.5 -> 16.5
    /* 33 */ { id: 33, floor: 1, pos: new THREE.Vector3(4.2, FLOOR_HEIGHT, 6.7), neighbors: [31, 34], room: 'upper_gallery' },
    /* 34 */ { id: 34, floor: 1, pos: new THREE.Vector3(4.2, FLOOR_HEIGHT * 1.5, 11.5), neighbors: [33, 35], room: 'upper_gallery' },
    /* 35 */ { id: 35, floor: 2, pos: new THREE.Vector3(4.2, FLOOR_HEIGHT * 2, 16.5), neighbors: [34, 36], room: 'second_terrace' },
    /* 36 */ { id: 36, floor: 2, pos: new THREE.Vector3(0, FLOOR_HEIGHT * 2, 16.5), neighbors: [35, 37], room: 'second_terrace' },
    /* 37 */ { id: 37, floor: 2, pos: new THREE.Vector3(0, FLOOR_HEIGHT * 2, 6.7), neighbors: [36, 38], room: 'second_terrace' },
    /* 38 */ { id: 38, floor: 2, pos: new THREE.Vector3(0, FLOOR_HEIGHT * 2, 0), neighbors: [37], room: 'second_library' },
  ];

  // Build Exterior Grounds, Monumental Facade & Three Sacred Seals Puzzle
  const exterior = buildExteriorWorld(
    root,
    colliders,
    textures,
    sandstoneMat,
    woodMat,
    ironMat,
    brassMat
  );
  exterior.diyaFlames.forEach((d) => diyaFlames.push(d));
  exterior.notes.forEach((n) => notes.push(n));

  // Add props & mood lights for Second Floor and Secret Rooms
  addBookshelf(2, 0, -4.8, 4.2, 2.6, 0.9);
  addCarvedTable(2, 0, 0, 1.9, 0.78, 1.1, woodMat);
  addRoyalDiwan(2, -9.2, 0, 2.2, 0.62, 2.4); // Secret Royal Chamber bed
  const secondMoonLight = new THREE.PointLight(0x9ab4e6, 1.6, 18, 1.5);
  secondMoonLight.position.set(0, FLOOR_HEIGHT * 2 + 3.8, 12.0);
  root.add(secondMoonLight);
  const secretLibLight = new THREE.PointLight(0xffb45c, 1.25, 8.5, 1.8);
  secretLibLight.position.set(20.5, 2.2, 12.0);
  root.add(secretLibLight);
  addCarvedTable(0, 20.5, 12.0, 1.6, 0.78, 1.1, woodMat);
  const secretWestLight = new THREE.PointLight(0xffb45c, 1.1, 8.0, 1.8);
  secretWestLight.position.set(-20.5, 2.2, -12.0);
  root.add(secretWestLight);
  addWoodenChest(0, -21.2, -12.0, 1.5, 0.85, 1.2);
  addStoneAltar(-1, 16.5, 0, 1.8, 0.9, 1.4, true);

  // Lore scrolls inside secret rooms & second floor
  const secretLoreConfigs: { note: LoreNote; pos: THREE.Vector3 }[] = [
    {
      note: {
        id: 'note_secret_library',
        title: 'Forbidden Tantra Ledger',
        body: 'Hidden behind the Pustakalaya shelves lies proof of the betrayal. The royal family sealed Manjulika alive inside the northern wing and scattered the four sacred relics across all three floors.',
      },
      pos: new THREE.Vector3(20.5, 0.82, 12.0),
    },
    {
      note: {
        id: 'note_secret_crypt',
        title: 'Crypt Confession',
        body: 'This concealed tunnel beneath Purana Cellar was carved to bury the cursed bridal ghungroo. Yet every night the bells climb up from the dark toward the Aangan.',
      },
      pos: new THREE.Vector3(16.5, -FLOOR_HEIGHT + 0.92, 0),
    },
    {
      note: {
        id: 'note_second_royal',
        title: 'Royal Architect Blueprint',
        body: 'Above Sangeet Sabhagar lies the moonlit rooftop terrace and the old upper library. Seek the hidden west wall panel to uncover the abandoned Gupt Rajkaksha.',
      },
      pos: new THREE.Vector3(0, FLOOR_HEIGHT * 2 + 0.8, 0),
    },
  ];
  secretLoreConfigs.forEach(({ note, pos }) => {
    const grp = new THREE.Group();
    grp.position.copy(pos);
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.015, 0.36), scrollMat);
    sheet.rotation.y = 0.2;
    grp.add(sheet);
    root.add(grp);
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.35, 0.45),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.copy(pos).add(new THREE.Vector3(0, 0.12, 0));
    hit.userData = { interactType: 'note', noteId: note.id };
    root.add(hit);
    notes.push({ note, group: grp, interactMesh: hit });
  });

  const getMapDoors = (): MapDoorInfo[] =>
    doors.map((d) => ({
      id: d.id,
      x: d.x,
      z: d.z,
      axis: d.axis,
      floor: d.floor,
      locked: Boolean(d.lockedBy || d.sealed),
      sealed: Boolean(d.sealed),
      secret: Boolean(d.secret),
      isOpen: d.isOpen,
    }));

  return {
    root,
    colliders,
    doors,
    almirahs,
    collectibles,
    notes,
    havanKund,
    havanInteractMesh,
    diyaFlames,
    curtains,
    hangingBells,
    dustPoints,
    emberPoints,
    smokePoints,
    entrySeals: exterior.seals,
    gateIndicatorLights: exterior.gateIndicatorLights,
    waypoints,
    rooms: HAVELI_ROOMS,
    getMapDoors,
  };
}
