import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';
import { ItemId } from './types';

export interface ManjulikaRig {
  group: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  torso: THREE.Group;
  skirt: THREE.Mesh;
  eyeLeft: THREE.Mesh;
  eyeRight: THREE.Mesh;
  auraLight: THREE.PointLight;
}

export interface HavanKundRig {
  group: THREE.Group;
  flames: THREE.Mesh[];
  fireLight: THREE.PointLight;
  pedestalMeshes: THREE.Group[];
  colliderRadius: number;
}

export interface AlmirahRig {
  id: string;
  group: THREE.Group;
  leftDoorPivot: THREE.Group;
  rightDoorPivot: THREE.Group;
  interactMesh: THREE.Mesh;
  hidePosition: THREE.Vector3;
  exitPosition: THREE.Vector3;
  lookAngle: number;
  openAmount: number;
}

/**
 * Realistic anatomically proportioned procedural 3D model of Manjulika.
 * Uses LatheGeometry silhouettes, pleated saree geometry, TubeGeometry hair locks,
 * sculpted jawline/features, bangles, fingers, and ghungroo ankle bells.
 */
export function createManjulikaModel(textures: ProceduralTextureSet): ManjulikaRig {
  const group = new THREE.Group();

  const sareeMat = new THREE.MeshStandardMaterial({
    map: textures.sareeMap,
    roughness: 0.68,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xc8bdb2,
    roughness: 0.58,
    metalness: 0.04,
  });

  const tearMat = new THREE.MeshStandardMaterial({
    color: 0x3b0d11,
    roughness: 0.15,
    metalness: 0.1,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x09080a,
    roughness: 0.88,
    metalness: 0.06,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd49b2a,
    roughness: 0.24,
    metalness: 0.88,
  });

  const redBangleMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    roughness: 0.3,
    metalness: 0.25,
  });

  const eyeSocketMat = new THREE.MeshStandardMaterial({
    color: 0x160c0e,
    roughness: 0.9,
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xff2424,
    emissive: 0xdc2626,
    emissiveIntensity: 2.6,
    roughness: 0.18,
  });

  // 1. Pleated Saree Skirt (Anatomical hip-to-ankle LatheGeometry with fabric pleats)
  const skirtProfile = [
    new THREE.Vector2(0.32, 0.05),
    new THREE.Vector2(0.28, 0.26),
    new THREE.Vector2(0.24, 0.52),
    new THREE.Vector2(0.225, 0.74),
    new THREE.Vector2(0.205, 0.88),
    new THREE.Vector2(0.142, 0.99),
  ];
  const skirtGeo = new THREE.LatheGeometry(skirtProfile, 36);
  // Subtle pleated drapery folds along the front/circumference
  const posAttr = skirtGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const angle = Math.atan2(x, z);
    const r = Math.hypot(x, z);
    const pleat = Math.sin(angle * 10) * 0.014 * (1 - y * 0.65);
    if (r > 0.01) {
      const scale = (r + pleat) / r;
      posAttr.setX(i, x * scale);
      posAttr.setZ(i, z * scale);
    }
  }
  skirtGeo.computeVertexNormals();
  const skirt = new THREE.Mesh(skirtGeo, sareeMat);
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  group.add(skirt);

  // 2. Bare Feet + Sculpted Ankles + Ghungroo Bell Clusters
  [-0.1, 0.1].forEach((xOff) => {
    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.14, 10), skinMat);
    ankle.position.set(xOff, 0.09, 0.02);
    group.add(ankle);

    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), skinMat);
    foot.scale.set(0.75, 0.48, 1.55);
    foot.position.set(xOff, 0.025, 0.06);
    group.add(foot);

    const ankletRing = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.008, 8, 16), goldMat);
    ankletRing.rotation.x = Math.PI / 2;
    ankletRing.position.set(xOff, 0.075, 0.02);
    group.add(ankletRing);

    for (let b = 0; b < 8; b++) {
      const a = (b / 8) * Math.PI * 2;
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), goldMat);
      bell.position.set(xOff + Math.cos(a) * 0.048, 0.07, 0.02 + Math.sin(a) * 0.048);
      group.add(bell);
    }
  });

  // 3. Torso Group: Exposed Midriff + Fitted Choli Blouse + Draped Pallu
  const torso = new THREE.Group();
  torso.position.y = 0.99;
  group.add(torso);

  // Waist / midriff (subtle bare waist between saree & choli)
  const midriffProfile = [
    new THREE.Vector2(0.135, 0.0),
    new THREE.Vector2(0.122, 0.07),
    new THREE.Vector2(0.136, 0.14),
  ];
  const midriff = new THREE.Mesh(new THREE.LatheGeometry(midriffProfile, 24), skinMat);
  midriff.scale.set(1.06, 1, 0.78);
  torso.add(midriff);

  // Fitted Choli Blouse & Upper Chest/Shoulders
  const choliProfile = [
    new THREE.Vector2(0.138, 0.13),
    new THREE.Vector2(0.172, 0.24),
    new THREE.Vector2(0.165, 0.34),
    new THREE.Vector2(0.145, 0.42),
    new THREE.Vector2(0.07, 0.46),
  ];
  const choliGeo = new THREE.LatheGeometry(choliProfile, 28);
  const choli = new THREE.Mesh(choliGeo, sareeMat);
  choli.scale.set(1.14, 1, 0.76);
  choli.castShadow = true;
  torso.add(choli);

  // Sculpted bust contour for realistic female silhouette
  [-0.068, 0.068].forEach((bx) => {
    const bust = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), sareeMat);
    bust.scale.set(1.0, 0.92, 0.85);
    bust.position.set(bx, 0.25, 0.078);
    torso.add(bust);
  });

  // Flowing Saree Pallu sweeping diagonally from right hip over left shoulder down back
  const palluCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.15, -0.02, 0.1),
    new THREE.Vector3(0.05, 0.14, 0.145),
    new THREE.Vector3(-0.08, 0.32, 0.125),
    new THREE.Vector3(-0.14, 0.44, 0.02),
    new THREE.Vector3(-0.13, 0.28, -0.14),
    new THREE.Vector3(-0.16, -0.12, -0.2),
  ]);
  const palluMesh = new THREE.Mesh(new THREE.TubeGeometry(palluCurve, 28, 0.072, 10, false), sareeMat);
  palluMesh.scale.set(1.25, 1, 0.35);
  palluMesh.castShadow = true;
  torso.add(palluMesh);

  // Gold Haar (Necklace)
  const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.011, 8, 18, Math.PI * 1.15), goldMat);
  necklace.rotation.x = Math.PI / 2.2;
  necklace.rotation.z = -Math.PI * 0.08;
  necklace.position.set(0, 0.43, 0.04);
  torso.add(necklace);

  // 4. Sculpted Neck, Jawline, Face & Cascading Hair Locks
  const head = new THREE.Group();
  head.position.set(0, 0.46, 0.01);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.056, 0.11, 14), skinMat);
  neck.position.y = 0.03;
  head.add(neck);

  // Cranium + Tapered Chin/Jaw
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 18), skinMat);
  cranium.scale.set(0.86, 1.06, 0.96);
  cranium.position.set(0, 0.175, 0);
  cranium.castShadow = true;
  head.add(cranium);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 12), skinMat);
  jaw.scale.set(0.82, 0.95, 0.88);
  jaw.position.set(0, 0.12, 0.035);
  head.add(jaw);

  // Nose bridge
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.052, 8), skinMat);
  nose.rotation.x = Math.PI * 0.38;
  nose.position.set(0, 0.165, 0.115);
  head.add(nose);

  // Sunken dark eye hollows & glowing crimson irises
  const eyeGeo = new THREE.SphereGeometry(0.013, 10, 10);
  const socketGeo = new THREE.SphereGeometry(0.025, 10, 10);

  const leftSocket = new THREE.Mesh(socketGeo, eyeSocketMat);
  leftSocket.scale.set(1.1, 0.85, 0.6);
  leftSocket.position.set(-0.04, 0.185, 0.095);
  head.add(leftSocket);

  const rightSocket = new THREE.Mesh(socketGeo, eyeSocketMat);
  rightSocket.scale.set(1.1, 0.85, 0.6);
  rightSocket.position.set(0.04, 0.185, 0.095);
  head.add(rightSocket);

  const eyeLeft = new THREE.Mesh(eyeGeo, eyeMat);
  eyeLeft.position.set(-0.04, 0.185, 0.106);
  head.add(eyeLeft);

  const eyeRight = new THREE.Mesh(eyeGeo, eyeMat);
  eyeRight.position.set(0.04, 0.185, 0.106);
  head.add(eyeRight);

  // Glistening dark tear streaks running down her cheeks
  [-0.04, 0.04].forEach((tx) => {
    const tear = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.002, 0.065, 6), tearMat);
    tear.position.set(tx, 0.142, 0.106);
    head.add(tear);
  });

  // Smeared Sindoor & Bindi
  const sindoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.052, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0x450a0a, roughness: 0.4 })
  );
  sindoor.position.set(0, 0.25, 0.098);
  head.add(sindoor);

  // Dark parted lips
  const lips = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0x1a0306 })
  );
  lips.scale.set(1.25, 0.72, 0.45);
  lips.position.set(0, 0.112, 0.102);
  head.add(lips);

  // Hair Crown + 10 Flowing Organic TubeGeometry Locks
  const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.122, 18, 14), hairMat);
  hairCrown.scale.set(0.92, 1.04, 1.02);
  hairCrown.position.set(0, 0.195, -0.015);
  head.add(hairCrown);

  const lockAngles = [-2.6, -2.1, -1.65, -1.2, 1.2, 1.65, 2.1, 2.6, 2.95, -2.95];
  lockAngles.forEach((ang, idx) => {
    const rx = Math.sin(ang) * 0.11;
    const rz = Math.cos(ang) * 0.11;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx * 0.7, 0.24, rz * 0.7 - 0.01),
      new THREE.Vector3(rx * 1.15, 0.08, rz * 1.15 - 0.02),
      new THREE.Vector3(rx * 1.35 + (idx % 2 === 0 ? 0.02 : -0.02), -0.18, rz * 1.25 - 0.04),
      new THREE.Vector3(rx * 1.25, -0.45, rz * 1.15 - 0.06),
    ]);
    const lock = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.032, 7, false), hairMat);
    head.add(lock);
  });

  // 5. Articulated Multi-Segment Arms with Bangles & Sculpted Fingers
  const buildArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.185, 0.39, 0);

    // Shoulder deltoid cap (saree blouse sleeve)
    const sleeve = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), sareeMat);
    sleeve.scale.set(1, 1.15, 0.95);
    arm.add(sleeve);

    // Upper arm
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.031, 0.27, 10), skinMat);
    upper.position.y = -0.14;
    upper.castShadow = true;
    arm.add(upper);

    // Elbow joint
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.031, 8, 8), skinMat);
    elbow.position.y = -0.275;
    arm.add(elbow);

    // Forearm reaching slightly forward
    const forearmGroup = new THREE.Group();
    forearmGroup.position.set(0, -0.275, 0);
    forearmGroup.rotation.x = -0.58;
    arm.add(forearmGroup);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.26, 10), skinMat);
    forearm.position.y = -0.13;
    forearm.castShadow = true;
    forearmGroup.add(forearm);

    // Stacked Red & Gold Bridal Bangles (Choodiyan)
    for (let b = 0; b < 5; b++) {
      const bangle = new THREE.Mesh(
        new THREE.TorusGeometry(0.026, 0.0045, 6, 14),
        b % 2 === 0 ? goldMat : redBangleMat
      );
      bangle.rotation.x = Math.PI / 2;
      bangle.position.y = -0.21 - b * 0.009;
      forearmGroup.add(bangle);
    }

    // Palm + 4 Fingers + Thumb
    const hand = new THREE.Group();
    hand.position.y = -0.27;
    forearmGroup.add(hand);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.055, 0.018), skinMat);
    palm.position.y = -0.022;
    hand.add(palm);

    for (let f = 0; f < 4; f++) {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.0035, 0.05, 6), skinMat);
      finger.position.set(-0.015 + f * 0.01, -0.068, 0.006);
      finger.rotation.x = 0.25;
      hand.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.004, 0.038, 6), skinMat);
    thumb.position.set(side * -0.024, -0.032, 0.012);
    thumb.rotation.z = side * -0.5;
    hand.add(thumb);

    return arm;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  torso.add(leftArm);
  torso.add(rightArm);

  const auraLight = new THREE.PointLight(0x991b1b, 1.35, 5.5, 2);
  auraLight.position.set(0, 1.48, 0.25);
  group.add(auraLight);

  return {
    group,
    head,
    leftArm,
    rightArm,
    torso,
    skirt,
    eyeLeft,
    eyeRight,
    auraLight,
  };
}

/**
 * Composite Sacred Havan Kund (Exorcism Altar) at center of Aangan.
 */
export function createHavanKund(textures: ProceduralTextureSet): HavanKundRig {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneMap,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.02,
    roughness: 0.85,
    metalness: 0.05,
  });

  const darkAshMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.95,
    metalness: 0.02,
  });

  const emberMat = new THREE.MeshStandardMaterial({
    color: 0x7c2d12,
    emissive: 0xea580c,
    emissiveIntensity: 1.4,
    roughness: 0.7,
  });

  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.24, 2.3), stoneMat);
  tier1.position.y = 0.12;
  tier1.receiveShadow = true;
  tier1.castShadow = true;
  group.add(tier1);

  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, 1.75), stoneMat);
  tier2.position.y = 0.38;
  tier2.receiveShadow = true;
  tier2.castShadow = true;
  group.add(tier2);

  const rim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.22, 1.32), stoneMat);
  rim.position.y = 0.62;
  rim.castShadow = true;
  group.add(rim);

  const ashBed = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.96), darkAshMat);
  ashBed.position.y = 0.72;
  group.add(ashBed);

  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.68, 8), emberMat);
    log.position.set(0, 0.78, 0);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = (i * Math.PI) / 4;
    group.add(log);
  }

  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xff7b1c,
    transparent: true,
    opacity: 0.88,
  });
  const flames: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.14 - i * 0.02, 0.42 + i * 0.08, 7), flameMat);
    f.position.set((Math.random() - 0.5) * 0.18, 0.92, (Math.random() - 0.5) * 0.18);
    group.add(f);
    flames.push(f);
  }

  const fireLight = new THREE.PointLight(0xff7722, 3.2, 15, 1.6);
  fireLight.position.set(0, 1.35, 0);
  fireLight.castShadow = true;
  fireLight.shadow.bias = -0.002;
  group.add(fireLight);

  const pedestalMeshes: THREE.Group[] = [];
  const corners: [number, number][] = [
    [-0.86, -0.86],
    [0.86, -0.86],
    [-0.86, 0.86],
    [0.86, 0.86],
  ];
  corners.forEach(([cx, cz]) => {
    const pedGroup = new THREE.Group();
    pedGroup.position.set(cx, 0.24, cz);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.55, 10), stoneMat);
    col.position.y = 0.275;
    pedGroup.add(col);
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.11, 0.05, 12),
      new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.8, roughness: 0.28 })
    );
    dish.position.y = 0.57;
    pedGroup.add(dish);
    group.add(pedGroup);
    pedestalMeshes.push(pedGroup);
  });

  return {
    group,
    flames,
    fireLight,
    pedestalMeshes,
    colliderRadius: 1.35,
  };
}

/**
 * Carved Teak Hiding Almirah (Wardrobe) with hinged doors & crown molding.
 */
export function createAlmirah(
  id: string,
  position: THREE.Vector3,
  rotationY: number,
  textures: ProceduralTextureSet
): AlmirahRig {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;

  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodMap,
    bumpMap: textures.woodBump,
    bumpScale: 0.02,
    roughness: 0.58,
    metalness: 0.08,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9962c,
    roughness: 0.28,
    metalness: 0.88,
  });

  const width = 1.35;
  const height = 2.25;
  const depth = 0.92;

  const back = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.08), woodMat);
  back.position.set(0, height / 2 + 0.12, -depth / 2 + 0.04);
  back.castShadow = true;
  group.add(back);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, height, depth), woodMat);
  leftWall.position.set(-width / 2 + 0.04, height / 2 + 0.12, 0);
  leftWall.castShadow = true;
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, height, depth), woodMat);
  rightWall.position.set(width / 2 - 0.04, height / 2 + 0.12, 0);
  rightWall.castShadow = true;
  group.add(rightWall);

  const top = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.14, depth + 0.1), woodMat);
  top.position.set(0, height + 0.14, 0);
  group.add(top);

  const bottom = new THREE.Mesh(new THREE.BoxGeometry(width + 0.06, 0.12, depth + 0.04), woodMat);
  bottom.position.set(0, 0.12, 0);
  group.add(bottom);

  // Turned wooden legs
  [
    [-width / 2 + 0.1, -depth / 2 + 0.1],
    [width / 2 - 0.1, -depth / 2 + 0.1],
    [-width / 2 + 0.1, depth / 2 - 0.1],
    [width / 2 - 0.1, depth / 2 - 0.1],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.12, 8), woodMat);
    leg.position.set(lx, 0.06, lz);
    group.add(leg);
  });

  const doorW = (width - 0.16) / 2;
  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-width / 2 + 0.08, 0.17, depth / 2 - 0.04);
  const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(doorW, height - 0.12, 0.06), woodMat);
  leftDoor.position.set(doorW / 2, (height - 0.12) / 2, 0);
  leftDoorPivot.add(leftDoor);
  const leftHandle = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), brassMat);
  leftHandle.position.set(doorW - 0.08, 1.0, 0.05);
  leftDoorPivot.add(leftHandle);
  group.add(leftDoorPivot);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(width / 2 - 0.08, 0.17, depth / 2 - 0.04);
  const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(doorW, height - 0.12, 0.06), woodMat);
  rightDoor.position.set(-doorW / 2, (height - 0.12) / 2, 0);
  rightDoorPivot.add(rightDoor);
  const rightHandle = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), brassMat);
  rightHandle.position.set(-doorW + 0.08, 1.0, 0.05);
  rightDoorPivot.add(rightHandle);
  group.add(rightDoorPivot);

  const interactMesh = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.15, height + 0.2, depth + 0.2),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  interactMesh.position.y = height / 2 + 0.1;
  interactMesh.userData = { interactType: 'almirah', almirahId: id };
  group.add(interactMesh);

  const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY);
  const hidePosition = position.clone().addScaledVector(forward, 0.05);
  hidePosition.y = position.y + 1.65;
  const exitPosition = position.clone().addScaledVector(forward, 1.15);
  exitPosition.y = position.y + 1.68;

  return {
    id,
    group,
    leftDoorPivot,
    rightDoorPivot,
    interactMesh,
    hidePosition,
    exitPosition,
    lookAngle: rotationY,
    openAmount: 0,
  };
}

/**
 * Composite 3–5 part procedural collectible models for Relics and Keys.
 */
export function createCollectibleModel(itemId: ItemId, textures: ProceduralTextureSet): THREE.Group {
  const group = new THREE.Group();

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    metalness: 0.88,
    roughness: 0.22,
    emissive: 0x3b2304,
    emissiveIntensity: 0.4,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xb4532a,
    metalness: 0.85,
    roughness: 0.26,
    emissive: 0x2e1205,
    emissiveIntensity: 0.35,
  });

  if (itemId === 'chamber_key' || itemId === 'sanctum_key') {
    const keyMat =
      itemId === 'chamber_key'
        ? brassMat
        : new THREE.MeshStandardMaterial({
            color: 0x94a3b8,
            metalness: 0.9,
            roughness: 0.32,
            emissive: 0x1e293b,
            emissiveIntensity: 0.45,
          });
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 8, 16), keyMat);
    bow.position.x = -0.09;
    group.add(bow);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), keyMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 0.04;
    group.add(shaft);
    const bit1 = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.045, 0.016), keyMat);
    bit1.position.set(0.1, -0.025, 0);
    group.add(bit1);
    const bit2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.032, 0.016), keyMat);
    bit2.position.set(0.065, -0.02, 0);
    group.add(bit2);
  } else if (itemId === 'kalash') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), copperMat);
    body.scale.set(1, 0.95, 1);
    body.position.y = 0.14;
    group.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.08, 12), brassMat);
    neck.position.y = 0.27;
    group.add(neck);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 8, 16), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.31;
    group.add(rim);
    const coconut = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 })
    );
    coconut.position.y = 0.35;
    group.add(coconut);
  } else if (itemId === 'sindoor') {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.1, 14), brassMat);
    bowl.position.y = 0.05;
    group.add(bowl);
    const powder = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.09, 14),
      new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0x7f1d1d,
        emissiveIntensity: 0.45,
        roughness: 0.85,
      })
    );
    powder.position.y = 0.12;
    group.add(powder);
  } else if (itemId === 'rudraksha') {
    const beadMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.72,
      metalness: 0.1,
    });
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), beadMat);
      bead.position.set(Math.cos(angle) * 0.12, 0.06, Math.sin(angle) * 0.12);
      group.add(bead);
    }
    const tassel = new THREE.Mesh(
      new THREE.ConeGeometry(0.03, 0.08, 8),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.8 })
    );
    tassel.position.set(0.15, 0.04, 0);
    tassel.rotation.z = -Math.PI / 2.5;
    group.add(tassel);
  } else if (itemId === 'granth') {
    const coverMat = new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      roughness: 0.6,
      metalness: 0.15,
    });
    const pageMat = new THREE.MeshStandardMaterial({
      map: textures.parchmentMap,
      roughness: 0.8,
    });
    const coverBottom = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.22), coverMat);
    coverBottom.position.y = 0.02;
    group.add(coverBottom);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.2), pageMat);
    pages.position.y = 0.055;
    group.add(pages);
    const coverTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.22), coverMat);
    coverTop.position.y = 0.09;
    group.add(coverTop);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 12), brassMat);
    seal.position.y = 0.105;
    group.add(seal);
  }

  const glowColor = itemId.includes('key') ? 0xfacc15 : 0xf97316;
  const beacon = new THREE.PointLight(glowColor, 0.85, 2.6, 2);
  beacon.position.set(0, 0.32, 0);
  group.add(beacon);

  return group;
}

/**
 * Flickering Brass Oil Diya
 */
export function createBrassDiya(position: THREE.Vector3, withLight = true): {
  group: THREE.Group;
  light: THREE.PointLight | null;
  flame: THREE.Mesh;
} {
  const group = new THREE.Group();
  group.position.copy(position);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc88a24,
    metalness: 0.85,
    roughness: 0.25,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.04, 12), brassMat);
  base.position.y = 0.02;
  group.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.18, 10), brassMat);
  stem.position.y = 0.12;
  group.add(stem);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.05, 0.06, 12), brassMat);
  bowl.position.y = 0.22;
  group.add(bowl);

  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.028, 0.09, 7),
    new THREE.MeshBasicMaterial({ color: 0xffb347 })
  );
  flame.position.set(0, 0.28, 0.06);
  group.add(flame);

  let light: THREE.PointLight | null = null;
  if (withLight) {
    light = new THREE.PointLight(0xff9638, 1.85, 9.5, 1.8);
    light.position.set(0, 0.42, 0);
    group.add(light);
  }

  return { group, light, flame };
}
