import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';
import { LoreNote } from './types';

export type EntrySealId = 'surya' | 'chandra' | 'agni';

export const ENTRY_SEAL_SEQUENCE: EntrySealId[] = ['surya', 'chandra', 'agni'];

export interface EntrySealPedestal {
  id: EntrySealId;
  name: string;
  symbolLabel: string;
  hint: string;
  group: THREE.Group;
  interactMesh: THREE.Mesh;
  runeMesh: THREE.Mesh;
  flameLight: THREE.PointLight;
  activated: boolean;
}

export interface ExteriorBuildResult {
  seals: EntrySealPedestal[];
  gateIndicatorLights: THREE.Mesh[];
  notes: { note: LoreNote; group: THREE.Group; interactMesh: THREE.Mesh }[];
  diyaFlames: { flame: THREE.Mesh; light: THREE.PointLight | null; phase: number }[];
  moonLight: THREE.DirectionalLight;
}

export interface ExteriorAABB {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  id?: string;
}

/**
 * Builds the atmospheric exterior grounds, monumental Rajasthani haveli front facade,
 * vegetation, ruins, entrance road, and the interactive Three Sacred Seals entry puzzle.
 */
export function buildExteriorWorld(
  root: THREE.Group,
  colliders: ExteriorAABB[],
  textures: ProceduralTextureSet,
  sandstoneMat: THREE.Material,
  woodMat: THREE.Material,
  ironMat: THREE.Material,
  brassMat: THREE.Material
): ExteriorBuildResult {
  const seals: EntrySealPedestal[] = [];
  const gateIndicatorLights: THREE.Mesh[] = [];
  const notes: { note: LoreNote; group: THREE.Group; interactMesh: THREE.Mesh }[] = [];
  const diyaFlames: { flame: THREE.Mesh; light: THREE.PointLight | null; phase: number }[] = [];

  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x26211c,
    roughness: 0.96,
    metalness: 0.02,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.03,
  });

  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneMap,
    bumpMap: textures.sandstoneBump,
    roughnessMap: textures.sandstoneRoughness,
    color: 0x5c5147,
    roughness: 0.88,
    metalness: 0.04,
  });

  const boundaryMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneMap,
    bumpMap: textures.sandstoneBump,
    roughnessMap: textures.sandstoneRoughness,
    color: 0x6b5c4f,
    roughness: 0.9,
    metalness: 0.03,
  });

  const facadeMat = new THREE.MeshStandardMaterial({
    map: textures.wallMap,
    bumpMap: textures.wallBump,
    roughnessMap: textures.wallRoughness,
    color: 0x8d7662,
    bumpScale: 0.045,
    roughness: 0.88,
    metalness: 0.04,
  });

  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x2e231c,
    roughness: 0.95,
    metalness: 0.02,
  });

  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x1e2c1c,
    roughness: 0.9,
    metalness: 0.01,
  });

  const mossMat = new THREE.MeshStandardMaterial({
    color: 0x2c3b24,
    roughness: 0.94,
    metalness: 0.01,
  });

  const addBoxCollider = (cx: number, cz: number, w: number, h: number, d: number) => {
    colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minY: 0,
      maxY: h,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
    });
  };

  // =========================================================================
  // 1. EXTERIOR GROUND, ENTRANCE ROAD & MOONLIGHT
  // =========================================================================
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(56, 36), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.02, 34.5);
  ground.receiveShadow = true;
  root.add(ground);

  // Abandoned carved stone entrance road leading north to Mukhya Dwar
  const road = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.06, 26.2), roadMat);
  road.position.set(0, 0.01, 31.2);
  road.receiveShadow = true;
  root.add(road);

  // Broad ceremonial stone forecourt directly in front of the main gate
  const forecourt = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.07, 13.5), roadMat);
  forecourt.position.set(0, 0.015, 25.0);
  forecourt.receiveShadow = true;
  root.add(forecourt);

  // Raised kerbstone edges along the entrance road
  [-3.0, 3.0].forEach((kx) => {
    for (let kz = 32.5; kz <= 43.0; kz += 2.6) {
      const kerb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 2.2), sandstoneMat);
      kerb.position.set(kx, 0.08, kz);
      root.add(kerb);
    }
  });

  // Dramatic cool moonlight casting silhouettes across the courtyard & haveli facade
  const moonLight = new THREE.DirectionalLight(0x9ab4e6, 0.92);
  moonLight.position.set(-14, 24, 38);
  root.add(moonLight);

  // Subtle glowing moon disc in the night sky north-west behind the haveli
  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xdbe7ff, fog: false })
  );
  moonDisc.position.set(-18, 28, -28);
  root.add(moonDisc);

  // =========================================================================
  // 2. BOUNDARY WALLS, OUTER ENTRY PILLARS & BROKEN RUINS
  // =========================================================================
  // Outer west & east boundary walls
  const addBoundaryWall = (cx: number, cz: number, w: number, h: number, d: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boundaryMat);
    mesh.position.set(cx, h / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.22, d + 0.16), sandstoneMat);
    coping.position.set(cx, h + 0.1, cz);
    root.add(coping);
    addBoxCollider(cx, cz, w, h, d);
  };

  addBoundaryWall(-20, 31.5, 0.7, 3.2, 27.5);
  addBoundaryWall(20, 31.5, 0.7, 3.2, 27.5);
  // South boundary wall behind spawn road (prevents walking off the map)
  addBoundaryWall(-11.5, 45.0, 17.4, 2.8, 0.7);
  addBoundaryWall(11.5, 45.0, 17.4, 2.8, 0.7);
  addBoundaryWall(0, 45.0, 6.2, 1.4, 0.7); // Low ruined gate sill at spawn back

  // Broken sandstone columns / ruined arch stumps flanking outer courtyard
  [
    [-11.5, 31.0, 2.4],
    [11.8, 33.5, 1.85],
    [-12.2, 22.8, 3.1],
    [12.4, 22.2, 2.7],
  ].forEach(([rx, rz, rh]) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 1.15), sandstoneMat);
    base.position.set(rx, 0.225, rz);
    root.add(base);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, rh, 12), sandstoneMat);
    shaft.position.set(rx, 0.45 + rh / 2, rz);
    shaft.castShadow = true;
    root.add(shaft);
    addBoxCollider(rx, rz, 1.15, rh + 0.45, 1.15);

    // Fallen mossy rubble beside each ruin
    const rubble = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.34, 0.52), mossMat);
    rubble.position.set(rx + 0.85, 0.17, rz + 0.45);
    rubble.rotation.y = rx * 0.4;
    root.add(rubble);
  });

  // =========================================================================
  // 3. MONUMENTAL RAJASTHANI HAVELI FRONT FACADE (z = 18.2 → 20.5)
  // =========================================================================
  // Tall outer facade cladding over the ground & first floor south wall
  const facadeLeft = new THREE.Mesh(new THREE.BoxGeometry(15.2, 9.6, 0.55), facadeMat);
  facadeLeft.position.set(-10.5, 4.8, 18.45);
  facadeLeft.receiveShadow = true;
  root.add(facadeLeft);

  const facadeRight = new THREE.Mesh(new THREE.BoxGeometry(15.2, 9.6, 0.55), facadeMat);
  facadeRight.position.set(10.5, 4.8, 18.45);
  facadeRight.receiveShadow = true;
  root.add(facadeRight);

  // Ornamental central entrance porch tower rising above Mukhya Dwar
  const porchHeader = new THREE.Mesh(new THREE.BoxGeometry(6.8, 6.2, 1.25), facadeMat);
  porchHeader.position.set(0, 6.55, 18.55);
  root.add(porchHeader);

  // Carved sandstone horizontal cornice bands & base plinth across the front facade
  [0.55, 4.65, 9.35].forEach((bandY) => {
    const bandH = bandY < 1 ? 1.1 : 0.34;
    const bandLeft = new THREE.Mesh(new THREE.BoxGeometry(15.3, bandH, 0.72), sandstoneMat);
    bandLeft.position.set(-10.5, bandY, 18.52);
    root.add(bandLeft);
    const bandRight = new THREE.Mesh(new THREE.BoxGeometry(15.3, bandH, 0.72), sandstoneMat);
    bandRight.position.set(10.5, bandY, 18.52);
    root.add(bandRight);
  });

  // Recessed vertical facade pilasters for authentic Rajasthani rhythm
  [-16.2, -12.0, -4.2, 4.2, 12.0, 16.2].forEach((px) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.68, 9.4, 0.42), sandstoneMat);
    pil.position.set(px, 4.7, 18.68);
    root.add(pil);
  });

  // Ornate arch keystone crowning the locked main entrance
  const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.95, 1.48), sandstoneMat);
  keystone.position.set(0, 4.28, 18.78);
  root.add(keystone);

  // Grand carved sandstone entrance pillars flanking the locked main gate
  [-2.15, 2.15].forEach((px) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 1.15), sandstoneMat);
    plinth.position.set(px, 0.325, 18.75);
    root.add(plinth);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 3.6, 12), sandstoneMat);
    col.position.set(px, 2.45, 18.75);
    root.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.4, 1.1), sandstoneMat);
    cap.position.set(px, 4.35, 18.75);
    root.add(cap);
    addBoxCollider(px, 18.75, 0.95, 4.6, 1.15);
  });

  // Hanging carved lintel arch above main gate
  const mainLintel = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.62, 1.35), sandstoneMat);
  mainLintel.position.set(0, 3.72, 18.75);
  root.add(mainLintel);

  // Ornate Overhanging Jharokha Balconies (Left & Right of Central Gate)
  const addJharokha = (x: number, y: number, z: number) => {
    const j = new THREE.Group();
    j.position.set(x, y, z);

    const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 1.45), sandstoneMat);
    j.add(floorSlab);

    // Carved stone support brackets (corbels)
    [-1.1, 0, 1.1].forEach((bx) => {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.95), sandstoneMat);
      bracket.position.set(bx, -0.45, -0.2);
      j.add(bracket);
    });

    // Jaali lattice balustrade
    const frontRail = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.85, 0.14), sandstoneMat);
    frontRail.position.set(0, 0.54, 0.64);
    j.add(frontRail);

    // Side pillars supporting curved Rajasthani chhajja eaves
    [-1.25, 0, 1.25].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.25, 8), sandstoneMat);
      p.position.set(px, 1.25, 0.56);
      j.add(p);
    });

    // Dark recessed carved wood window behind jharokha
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.85, 0.16), woodMat);
    win.position.set(0, 1.15, -0.58);
    j.add(win);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 1.85), sandstoneMat);
    canopy.position.set(0, 2.48, 0.08);
    j.add(canopy);

    root.add(j);
  };

  addJharokha(-7.8, 4.9, 19.25);
  addJharokha(7.8, 4.9, 19.25);
  addJharokha(0, 5.1, 19.35);

  // Twin Rooftop Rajasthani Chhatri Domes (iconic silhouette)
  const addChhatri = (x: number, y: number, z: number) => {
    const ch = new THREE.Group();
    ch.position.set(x, y, z);

    const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.36, 3.2), sandstoneMat);
    ch.add(base);

    [
      [-1.1, -1.1],
      [1.1, -1.1],
      [-1.1, 1.1],
      [1.1, 1.1],
    ].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.2, 8), sandstoneMat);
      p.position.set(px, 1.25, pz);
      ch.add(p);
    });

    const eaves = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.24, 3.6), sandstoneMat);
    eaves.position.y = 2.45;
    ch.add(eaves);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1.45, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.85),
      sandstoneMat
    );
    dome.position.y = 2.52;
    ch.add(dome);

    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.72, 8), brassMat);
    finial.position.y = 4.28;
    ch.add(finial);

    root.add(ch);
  };

  addChhatri(-13.5, 9.6, 18.0);
  addChhatri(13.5, 9.6, 18.0);
  addChhatri(0, 9.65, 18.4);

  // Rooftop crenellated parapet edge along facade
  for (let px = -17.0; px <= 17.0; px += 1.6) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.45), sandstoneMat);
    merlon.position.set(px, 9.9, 18.5);
    root.add(merlon);
  }

  // Diegetic Gate Seal Indicator Plaque beside main gate showing 3 glowing seal rings
  const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.35, 0.18), ironMat);
  plaqueFrame.position.set(2.95, 1.95, 18.88);
  root.add(plaqueFrame);

  for (let i = 0; i < 3; i++) {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 10, 10),
      new THREE.MeshStandardMaterial({
        color: 0x3b2c26,
        emissive: 0x000000,
        emissiveIntensity: 0,
        roughness: 0.35,
        metalness: 0.5,
      })
    );
    orb.position.set(2.95, 2.35 - i * 0.38, 18.98);
    root.add(orb);
    gateIndicatorLights.push(orb);
  }

  // =========================================================================
  // 4. TREES, INSTANCED OVERGROWN VEGETATION & APPROACH LANTERNS
  // =========================================================================
  const addGnarledTree = (tx: number, tz: number, scale: number) => {
    const tree = new THREE.Group();
    tree.position.set(tx, 0, tz);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 3.8, 9), barkMat);
    trunk.position.y = 1.9;
    trunk.rotation.z = 0.08;
    trunk.castShadow = true;
    tree.add(trunk);

    [
      [0.8, 3.4, 0.2, 0.52, -0.55],
      [-0.75, 3.2, -0.3, -0.5, 0.48],
      [0.1, 3.8, 0.65, 0.18, 0.58],
    ].forEach(([bx, by, bz, rx, rz]) => {
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 2.2, 7), barkMat);
      branch.position.set(bx, by, bz);
      branch.rotation.set(rx, 0, rz);
      tree.add(branch);

      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 1), foliageMat);
      crown.scale.set(1.2, 0.72, 1.15);
      crown.position.set(bx * 1.45, by + 0.9, bz * 1.45);
      tree.add(crown);
    });

    root.add(tree);
    addBoxCollider(tx, tz, 0.95 * scale, 4.0 * scale, 0.95 * scale);
  };

  addGnarledTree(-14.5, 29.0, 1.25);
  addGnarledTree(14.8, 28.5, 1.18);
  addGnarledTree(-13.8, 39.2, 1.05);
  addGnarledTree(13.2, 39.8, 1.15);

  // Instanced overgrown grass/shrub tufts (single draw call for high mobile FPS!)
  const tuftCount = 90;
  const tuftGeo = new THREE.ConeGeometry(0.28, 0.55, 5);
  const tuftMesh = new THREE.InstancedMesh(tuftGeo, foliageMat, tuftCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < tuftCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (3.6 + Math.random() * 14.5);
    const z = 19.6 + Math.random() * 24.0;
    const s = 0.65 + Math.random() * 0.95;
    dummy.position.set(x, 0.22 * s, z);
    dummy.scale.set(s, s * (0.7 + Math.random() * 0.7), s);
    dummy.rotation.y = Math.random() * Math.PI * 2;
    dummy.updateMatrix();
    tuftMesh.setMatrixAt(i, dummy.matrix);
  }
  tuftMesh.instanceMatrix.needsUpdate = true;
  root.add(tuftMesh);

  // Flickering stone entrance lanterns guiding the player's eye down the road
  const lanternSpots: [number, number][] = [
    [-3.4, 37.5],
    [3.4, 37.5],
    [-3.4, 24.0],
    [3.4, 24.0],
  ];
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa64d });
  lanternSpots.forEach(([lx, lz], idx) => {
    const post = new THREE.Group();
    post.position.set(lx, 0, lz);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.45), sandstoneMat);
    base.position.y = 0.175;
    post.add(base);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 0.24), sandstoneMat);
    shaft.position.y = 1.0;
    post.add(shaft);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.48), ironMat);
    cap.position.y = 1.74;
    post.add(cap);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 6), flameMat);
    flame.position.y = 1.88;
    post.add(flame);
    const light = new THREE.PointLight(0xff9c4a, 2.1, 11.5, 1.8);
    light.position.y = 2.0;
    post.add(light);
    root.add(post);
    diyaFlames.push({ flame, light, phase: idx * 2.1 });
  });

  // =========================================================================
  // 5. THREE SACRED SEALS ENTRY PUZZLE (Surya -> Chandra -> Agni)
  // =========================================================================
  const sealDefs: {
    id: EntrySealId;
    name: string;
    symbolLabel: string;
    hint: string;
    x: number;
    z: number;
    color: number;
  }[] = [
    {
      id: 'surya',
      name: 'Surya Seal (Sun)',
      symbolLabel: 'Surya',
      hint: 'I. When dawn strikes the Eastern stone, the gate awakens.',
      x: 7.5,
      z: 27.5,
      color: 0xf59e0b,
    },
    {
      id: 'chandra',
      name: 'Chandra Seal (Moon)',
      symbolLabel: 'Chandra',
      hint: 'II. Next, bow beneath the Western silver moon.',
      x: -7.5,
      z: 27.5,
      color: 0x93c5fd,
    },
    {
      id: 'agni',
      name: 'Agni Seal (Fire)',
      symbolLabel: 'Agni',
      hint: 'III. Last, kindle the Southern sacred flame before entering.',
      x: -5.2,
      z: 34.0,
      color: 0xef4444,
    },
  ];

  sealDefs.forEach((def) => {
    const grp = new THREE.Group();
    grp.position.set(def.x, 0, def.z);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 1.15), sandstoneMat);
    plinth.position.y = 0.14;
    grp.add(plinth);

    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.05, 0.68), sandstoneMat);
    pillar.position.y = 0.78;
    pillar.castShadow = true;
    grp.add(pillar);

    const runeMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({
        color: def.color,
        emissive: def.color,
        emissiveIntensity: 0.28,
        roughness: 0.28,
        metalness: 0.6,
      })
    );
    runeMesh.position.y = 1.56;
    grp.add(runeMesh);

    const flameLight = new THREE.PointLight(def.color, 0.55, 6.0, 1.9);
    flameLight.position.y = 1.7;
    grp.add(flameLight);

    const interactMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 2.0, 1.25),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    interactMesh.position.y = 1.0;
    interactMesh.userData = { interactType: 'seal', sealId: def.id };
    grp.add(interactMesh);

    root.add(grp);
    addBoxCollider(def.x, def.z, 1.05, 1.8, 1.05);

    seals.push({
      id: def.id,
      name: def.name,
      symbolLabel: def.symbolLabel,
      hint: def.hint,
      group: grp,
      interactMesh,
      runeMesh,
      flameLight,
      activated: false,
    });
  });

  // Three environmental clue inscriptions placed along the approach road & ruins
  const scrollMat = new THREE.MeshStandardMaterial({
    map: textures.parchmentMap,
    roughness: 0.75,
  });
  const extNotes: { note: LoreNote; pos: THREE.Vector3 }[] = [
    {
      note: {
        id: 'note_gate_inscription',
        title: 'Weathered Gate Inscription',
        body: 'The iron gate of Rajgarh Haveli answers only to the Three Sacred Seals in ancient order:\n\nI. Surya (East Ruins)\nII. Chandra (West Courtyard)\nIII. Agni (South Road Shrine)\n\nFind and kindle all three seals in order to break the outer lock.',
      },
      pos: new THREE.Vector3(2.8, 0.92, 34.8),
    },
    {
      note: {
        id: 'note_watchman',
        title: "Watchman's Torn Warning",
        body: 'No one has crossed the Mukhya Dwar since the wedding night of Manjulika. First the East Sun stone, then the West Moon stone, and finally the South Fire stone—once the iron gate groans open, there is no turning back.',
      },
      pos: new THREE.Vector3(-4.2, 0.92, 23.0),
    },
  ];

  extNotes.forEach(({ note, pos }) => {
    const stand = new THREE.Group();
    stand.position.set(pos.x, 0, pos.z);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.88, 0.55), sandstoneMat);
    ped.position.y = 0.44;
    stand.add(ped);
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.42), scrollMat);
    sheet.position.y = 0.9;
    sheet.rotation.y = 0.22;
    stand.add(sheet);
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 1.15, 0.75),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = 0.65;
    hit.userData = { interactType: 'note', noteId: note.id };
    stand.add(hit);
    root.add(stand);
    addBoxCollider(pos.x, pos.z, 0.55, 0.95, 0.55);
    notes.push({ note, group: stand, interactMesh: hit });
  });

  return {
    seals,
    gateIndicatorLights,
    notes,
    diyaFlames,
    moonLight,
  };
}
