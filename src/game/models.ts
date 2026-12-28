import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';
import { ItemId } from './types';

export interface ManjulikaRig {
  group: THREE.Group;
  head: THREE.Group;
  jaw: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftFoot: THREE.Group;
  rightFoot: THREE.Group;
  hairLocksGroup: THREE.Group;
  torso: THREE.Group;
  skirt: THREE.Mesh;
  eyeLeft: THREE.Mesh;
  eyeRight: THREE.Mesh;
  eyelids: THREE.Mesh[];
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

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xbda797,
    roughness: 0.62,
    metalness: 0.02,
    sheen: 0.25,
    sheenColor: new THREE.Color(0x8e5c52),
    sheenRoughness: 0.72,
  });

  const faceSkinMat = new THREE.MeshPhysicalMaterial({
    map: textures.manjulikaFaceMap,
    bumpMap: textures.manjulikaFaceBump,
    bumpScale: 0.008,
    roughnessMap: textures.manjulikaFaceRoughness,
    roughness: 0.78,
    metalness: 0.02,
    clearcoat: 0.16,
    clearcoatRoughness: 0.42,
    sheen: 0.28,
    sheenColor: new THREE.Color(0x9b645a),
    sheenRoughness: 0.68,
  });

  const hairMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b090c,
    roughness: 0.48,
    metalness: 0.08,
    clearcoat: 0.28,
    clearcoatRoughness: 0.4,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd9a132,
    roughness: 0.22,
    metalness: 0.9,
  });

  const redBangleMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    roughness: 0.28,
    metalness: 0.25,
  });

  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: 0x991b1b,
    emissive: 0x3b0608,
    roughness: 0.15,
    metalness: 0.15,
    clearcoat: 1.0,
  });

  const realisticEyeMat = new THREE.MeshPhysicalMaterial({
    map: textures.manjulikaEyeMap,
    roughness: 0.08,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    emissive: new THREE.Color(0x2a0606),
    emissiveMap: textures.manjulikaEyeMap,
    emissiveIntensity: 0.65,
  });

  const eyelidMat = new THREE.MeshStandardMaterial({
    color: 0x624d47,
    roughness: 0.65,
  });

  const mouthInnerMat = new THREE.MeshStandardMaterial({
    color: 0x160306,
    roughness: 0.4,
  });

  const teethMat = new THREE.MeshStandardMaterial({
    color: 0xcabfaf,
    roughness: 0.35,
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

  // 2. Articulated Bare Feet + Sculpted Ankles + Ghungroo Bell Clusters
  const buildFoot = (xOff: number): THREE.Group => {
    const footPivot = new THREE.Group();
    footPivot.position.set(xOff, 0.14, 0.02);

    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.14, 10), skinMat);
    ankle.position.set(0, -0.05, 0);
    footPivot.add(ankle);

    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), skinMat);
    foot.scale.set(0.75, 0.48, 1.55);
    foot.position.set(0, -0.115, 0.04);
    footPivot.add(foot);

    const ankletRing = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.008, 8, 16), goldMat);
    ankletRing.rotation.x = Math.PI / 2;
    ankletRing.position.set(0, -0.065, 0);
    footPivot.add(ankletRing);

    for (let b = 0; b < 8; b++) {
      const a = (b / 8) * Math.PI * 2;
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), goldMat);
      bell.position.set(Math.cos(a) * 0.048, -0.07, Math.sin(a) * 0.048);
      footPivot.add(bell);
    }

    group.add(footPivot);
    return footPivot;
  };
  const leftFoot = buildFoot(-0.1);
  const rightFoot = buildFoot(0.1);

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

  // 4. Anatomically Sculpted Neck, Realistic Face Mesh, Eyes, Blinking Lids, Jaw, Jewelry & Layered Hair
  const head = new THREE.Group();
  head.position.set(0, 0.46, 0.01);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.056, 0.12, 18), skinMat);
  neck.position.set(0, 0.035, -0.004);
  head.add(neck);

  // Subtle collarbone neck tendon hollow
  const throat = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.058, 0.04, 14), skinMat);
  throat.scale.set(1.25, 1, 0.82);
  throat.position.set(0, -0.015, 0.006);
  head.add(throat);

  // Sculpted high-resolution anatomical head geometry with front-projected face UVs
  const headCenterY = 0.165;
  const headGeo = new THREE.SphereGeometry(0.116, 44, 34);
  const hPos = headGeo.attributes.position;
  const hUv = headGeo.attributes.uv;

  for (let i = 0; i < hPos.count; i++) {
    let x = hPos.getX(i);
    let y = hPos.getY(i);
    let z = hPos.getZ(i);

    // Base adult female cranial proportions (oval, slightly narrower at jaw)
    x *= 0.81;
    y *= 1.07;
    z *= 0.96;

    // Taper lower jaw smoothly into feminine chin
    if (y < 0) {
      const jawT = Math.min(1, -y / 0.118);
      x *= 1 - jawT * 0.28;
      if (z > 0) {
        z *= 1 - jawT * 0.06;
        // Chin prominence
        const chinGauss = Math.exp(-((x / 0.034) ** 2 + ((y + 0.095) / 0.025) ** 2));
        z += chinGauss * 0.014;
      }
    }

    if (z > 0) {
      // Subtle brow ridge
      const brow = Math.exp(-(((y - 0.038) / 0.018) ** 2)) * Math.exp(-((x / 0.062) ** 2));
      z += brow * 0.009;

      // Sunken orbital eye sockets
      const lEye = Math.exp(-(((x + 0.034) / 0.022) ** 2 + ((y - 0.017) / 0.016) ** 2));
      const rEye = Math.exp(-(((x - 0.034) / 0.022) ** 2 + ((y - 0.017) / 0.016) ** 2));
      z -= (lEye + rEye) * 0.019;

      // Sculpted cheekbones
      const lCheek = Math.exp(-(((x + 0.052) / 0.026) ** 2 + ((y + 0.008) / 0.022) ** 2));
      const rCheek = Math.exp(-(((x - 0.052) / 0.026) ** 2 + ((y + 0.008) / 0.022) ** 2));
      z += (lCheek + rCheek) * 0.012;

      // Hollowed lower cheeks below cheekbones
      const lHollow = Math.exp(-(((x + 0.048) / 0.024) ** 2 + ((y + 0.042) / 0.024) ** 2));
      const rHollow = Math.exp(-(((x - 0.048) / 0.024) ** 2 + ((y + 0.042) / 0.024) ** 2));
      z -= (lHollow + rHollow) * 0.008;

      // Sculpted straight nasal bridge & rounded tip
      const noseRidge =
        Math.exp(-((x / 0.0125) ** 2)) *
        Math.max(0, 1 - Math.abs(y - 0.002) / 0.036);
      const noseTip = Math.exp(-((x / 0.013) ** 2 + ((y + 0.016) / 0.011) ** 2));
      const nostrils =
        Math.exp(-(((Math.abs(x) - 0.012) / 0.008) ** 2 + ((y + 0.020) / 0.007) ** 2));
      z += noseRidge * 0.018 + noseTip * 0.014 + nostrils * 0.006;

      // Subtle lip volume contour
      const upperLip = Math.exp(-((x / 0.024) ** 2 + ((y + 0.042) / 0.008) ** 2));
      const mouthLine = Math.exp(-((x / 0.025) ** 2 + ((y + 0.048) / 0.004) ** 2));
      z += upperLip * 0.007 - mouthLine * 0.005;

      // Exact front-projected UV coordinates matching manjulikaFaceMap
      const u = THREE.MathUtils.clamp(0.5 + x / 0.325, 0.02, 0.98);
      const v = THREE.MathUtils.clamp(0.5 + y / 0.26, 0.02, 0.98);
      hUv.setXY(i, u, v);
    } else {
      // Back of head maps safely to outer shadowed skin/hair margin
      const u = x < 0 ? 0.04 : 0.96;
      const v = THREE.MathUtils.clamp(0.5 + y / 0.26, 0.05, 0.95);
      hUv.setXY(i, u, v);
    }

    hPos.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();

  const cranium = new THREE.Mesh(headGeo, faceSkinMat);
  cranium.position.set(0, headCenterY, 0);
  cranium.castShadow = true;
  cranium.receiveShadow = true;
  head.add(cranium);

  // Subtle sculpted ears with heavy bridal Gold Jhumka earrings
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), skinMat);
    ear.scale.set(0.42, 1.18, 0.72);
    ear.position.set(side * 0.092, headCenterY - 0.006, 0.006);
    head.add(ear);

    const jhumkaGroup = new THREE.Group();
    jhumkaGroup.position.set(side * 0.098, headCenterY - 0.028, 0.008);
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 8, 8), goldMat);
    jhumkaGroup.add(stud);
    const dome = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.024, 12), goldMat);
    dome.position.y = -0.022;
    jhumkaGroup.add(dome);
    const dropPearl = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), rubyMat);
    dropPearl.position.y = -0.036;
    jhumkaGroup.add(dropPearl);
    head.add(jhumkaGroup);
  });

  // Animated lower jaw / mouth opening (opens wide when speaking, screaming, or jumpscaring)
  const jaw = new THREE.Group();
  jaw.position.set(0, headCenterY - 0.048, 0.088);
  head.add(jaw);

  const mouthOpening = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), mouthInnerMat);
  mouthOpening.scale.set(1.06, 0.48, 0.45);
  mouthOpening.position.set(0, -0.003, 0.001);
  jaw.add(mouthOpening);

  // Subtle row of pale upper teeth visible when jaw drops open
  const upperTeeth = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.006, 0.006), teethMat);
  upperTeeth.position.set(0, 0.004, 0.006);
  jaw.add(upperTeeth);

  // Realistic Glossy Layered Human Eyes (bloodshot sclera + deep crimson-amber iris + specular catchlight)
  const eyeGeo = new THREE.SphereGeometry(0.0145, 18, 14);
  const buildEye = (x: number): THREE.Mesh => {
    const eye = new THREE.Mesh(eyeGeo, realisticEyeMat);
    eye.position.set(x, headCenterY + 0.017, 0.086);
    // Rotate sphere so default texture front (u=0.5, v=0.5) faces +Z
    eye.rotation.y = -Math.PI / 2;
    head.add(eye);
    return eye;
  };
  const eyeLeft = buildEye(-0.034);
  const eyeRight = buildEye(0.034);

  // Upper & lower sculpted dark-kajal eyelids (animated blinking in ManjulikaEngine)
  const eyelids: THREE.Mesh[] = [];
  [-0.034, 0.034].forEach((ex) => {
    const upperLid = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
      eyelidMat
    );
    upperLid.position.set(ex, headCenterY + 0.017, 0.0865);
    upperLid.rotation.x = -0.78;
    head.add(upperLid);
    eyelids.push(upperLid);

    const lowerRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.0142, 0.0022, 6, 14, Math.PI),
      hairMat
    );
    lowerRim.position.set(ex, headCenterY + 0.016, 0.092);
    lowerRim.rotation.z = Math.PI;
    head.add(lowerRim);
  });

  // Ornate Bridal Maang Tikka on forehead hairline parting
  const tikkaChain = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.056, 6), goldMat);
  tikkaChain.position.set(0, headCenterY + 0.086, 0.091);
  tikkaChain.rotation.x = -0.55;
  head.add(tikkaChain);

  const tikkaPendant = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 10), goldMat);
  tikkaPendant.scale.set(1, 1.15, 0.45);
  tikkaPendant.position.set(0, headCenterY + 0.062, 0.104);
  head.add(tikkaPendant);

  const tikkaGem = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), rubyMat);
  tikkaGem.position.set(0, headCenterY + 0.062, 0.1085);
  head.add(tikkaGem);

  // Subtle nose ring (Nath) — authentic bridal Indian horror silhouette
  const nath = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0014, 6, 14), goldMat);
  nath.position.set(0.016, headCenterY - 0.022, 0.118);
  nath.rotation.y = Math.PI * 0.35;
  head.add(nath);

  // Hair Crown + 22 Multi-Layered Silky Flowing Locks framing cheeks & cascading down back
  const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.118, 24, 18), hairMat);
  hairCrown.scale.set(0.86, 1.07, 1.0);
  hairCrown.position.set(0, headCenterY + 0.022, -0.02);
  head.add(hairCrown);

  // Subtle center-parted hair waves framing forehead temples without covering the face
  [-1, 1].forEach((side) => {
    const waveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.014, headCenterY + 0.102, 0.072),
      new THREE.Vector3(side * 0.064, headCenterY + 0.076, 0.078),
      new THREE.Vector3(side * 0.088, headCenterY + 0.018, 0.064),
      new THREE.Vector3(side * 0.095, headCenterY - 0.085, 0.056),
      new THREE.Vector3(side * 0.108, headCenterY - 0.25, 0.038),
      new THREE.Vector3(side * 0.115, headCenterY - 0.44, 0.02),
    ]);
    const wave = new THREE.Mesh(new THREE.TubeGeometry(waveCurve, 22, 0.018, 8, false), hairMat);
    head.add(wave);
  });

  const hairLocksGroup = new THREE.Group();
  hairLocksGroup.position.set(0, headCenterY + 0.075, -0.02);
  head.add(hairLocksGroup);

  const lockAngles = [
    -2.95, -2.65, -2.35, -2.05, -1.78, -1.52, -1.28, -1.08,
    1.08, 1.28, 1.52, 1.78, 2.05, 2.35, 2.65, 2.95,
    3.1, -3.1, 2.8, -2.8,
  ];
  lockAngles.forEach((ang, idx) => {
    const rx = Math.sin(ang) * 0.098;
    const rz = Math.cos(ang) * 0.105;
    const spread = idx % 2 === 0 ? 0.018 : -0.018;
    const lengthDrop = -0.36 - (idx % 4) * 0.055;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx * 0.72, 0, rz * 0.72),
      new THREE.Vector3(rx * 1.12, -0.105, rz * 1.1 - 0.005),
      new THREE.Vector3(rx * 1.32 + spread, -0.315, rz * 1.2 - 0.025),
      new THREE.Vector3(rx * 1.26 - spread * 0.6, lengthDrop - 0.075, rz * 1.12 - 0.045),
    ]);
    const radius = 0.016 + (idx % 3) * 0.0055;
    const lock = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, radius, 7, false), hairMat);
    hairLocksGroup.add(lock);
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

  // Grounded soft contact shadow beneath Manjulika
  const ghostShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  ghostShadow.rotation.x = -Math.PI / 2;
  ghostShadow.position.y = 0.015;
  group.add(ghostShadow);

  const auraLight = new THREE.PointLight(0x991b1b, 1.55, 6.2, 1.85);
  auraLight.position.set(0, 1.48, 0.34);
  group.add(auraLight);

  return {
    group,
    head,
    jaw,
    leftArm,
    rightArm,
    leftFoot,
    rightFoot,
    hairLocksGroup,
    torso,
    skirt,
    eyeLeft,
    eyeRight,
    eyelids,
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
    roughnessMap: textures.sandstoneRoughness,
    bumpScale: 0.024,
    roughness: 0.85,
    metalness: 0.05,
  });

  // Ground contact shadow beneath Havan Kund
  const havanShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowTex,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  havanShadow.rotation.x = -Math.PI / 2;
  havanShadow.position.y = 0.015;
  group.add(havanShadow);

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

  const brickMat = new THREE.MeshStandardMaterial({
    color: 0x6e3124,
    bumpMap: textures.sandstoneBump,
    bumpScale: 0.025,
    roughness: 0.88,
    metalness: 0.03,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9962c,
    metalness: 0.88,
    roughness: 0.24,
  });

  const marigoldMat = new THREE.MeshStandardMaterial({
    color: 0xea7a14,
    roughness: 0.85,
  });

  // Broad ceremonial stone ritual platform (vedi)
  const platform = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.14, 2.68), stoneMat);
  platform.position.y = 0.07;
  platform.receiveShadow = true;
  platform.castShadow = true;
  group.add(platform);

  // Authentic stepped traditional Indian brick/stone Hawan Kund tiers
  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.22, 2.26), brickMat);
  tier1.position.y = 0.25;
  tier1.receiveShadow = true;
  tier1.castShadow = true;
  group.add(tier1);

  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.22, 1.78), stoneMat);
  tier2.position.y = 0.47;
  tier2.receiveShadow = true;
  tier2.castShadow = true;
  group.add(tier2);

  // Recessed hollow fire pit rim (4 brick parapet walls around the dark ash bed)
  const rimH = 0.22;
  const rimY = 0.69;
  const rimSpan = 1.38;
  const rimT = 0.2;
  const rimN = new THREE.Mesh(new THREE.BoxGeometry(rimSpan, rimH, rimT), brickMat);
  rimN.position.set(0, rimY, -rimSpan / 2 + rimT / 2);
  const rimS = new THREE.Mesh(new THREE.BoxGeometry(rimSpan, rimH, rimT), brickMat);
  rimS.position.set(0, rimY, rimSpan / 2 - rimT / 2);
  const rimW = new THREE.Mesh(new THREE.BoxGeometry(rimT, rimH, rimSpan - rimT * 2), brickMat);
  rimW.position.set(-rimSpan / 2 + rimT / 2, rimY, 0);
  const rimE = new THREE.Mesh(new THREE.BoxGeometry(rimT, rimH, rimSpan - rimT * 2), brickMat);
  rimE.position.set(rimSpan / 2 - rimT / 2, rimY, 0);
  rimN.castShadow = rimS.castShadow = rimW.castShadow = rimE.castShadow = true;
  group.add(rimN, rimS, rimW, rimE);

  // Recessed charcoal ash bed & glowing ember mound
  const ashBed = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 0.98), darkAshMat);
  ashBed.position.y = 0.61;
  group.add(ashBed);

  const emberMound = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.08, 12), emberMat);
  emberMound.position.y = 0.67;
  group.add(emberMound);

  // Traditional marigold ritual garland dots along the rim
  for (let i = -2; i <= 2; i++) {
    const off = i * 0.24;
    const petalPositions: [number, number][] = [
      [off, -rimSpan / 2 + 0.08],
      [off, rimSpan / 2 - 0.08],
      [-rimSpan / 2 + 0.08, off],
      [rimSpan / 2 - 0.08, off],
    ];
    petalPositions.forEach(([px, pz]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), marigoldMat);
      m.position.set(px, rimY + rimH / 2 + 0.02, pz);
      group.add(m);
    });
  }

  // Criss-crossed sacred samidha wood fuel logs inside the recessed pit
  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.68, 8), emberMat);
    log.position.set(0, 0.72 + (i % 2) * 0.05, 0);
    log.rotation.z = Math.PI / 2 + (i % 2 === 0 ? 0.14 : -0.14);
    log.rotation.y = (i * Math.PI) / 4;
    group.add(log);
  }

  // Small ritual brass lota & offering plate on the east side of the platform
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.03, 12), brassMat);
  plate.position.set(0, 0.155, 1.15);
  group.add(plate);
  const lota = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), brassMat);
  lota.scale.set(1, 0.9, 1);
  lota.position.set(0.24, 0.22, 1.12);
  group.add(lota);

  // Layered realistic additive flames (bright golden core + warm orange outer tongues)
  const outerFlameMat = new THREE.MeshBasicMaterial({
    color: 0xff6a14,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreFlameMat = new THREE.MeshBasicMaterial({
    color: 0xffd166,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flames: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const isCore = i < 2;
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(isCore ? 0.095 : 0.15 - (i - 2) * 0.02, isCore ? 0.38 : 0.5 + (i - 2) * 0.08, 7),
      isCore ? coreFlameMat : outerFlameMat
    );
    f.position.set(
      (i === 0 ? 0 : (Math.random() - 0.5) * 0.2),
      0.86 + (isCore ? 0.02 : 0.05),
      (i === 0 ? 0 : (Math.random() - 0.5) * 0.2)
    );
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
    roughnessMap: textures.woodRoughness,
    bumpScale: 0.024,
    roughness: 0.58,
    metalness: 0.08,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9962c,
    roughness: 0.24,
    metalness: 0.9,
  });

  const almShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.45),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  almShadow.rotation.x = -Math.PI / 2;
  almShadow.position.y = 0.012;
  group.add(almShadow);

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

  if (itemId === 'chamber_key' || itemId === 'sanctum_key' || itemId === 'tahkhana_key') {
    const keyMat =
      itemId === 'chamber_key'
        ? brassMat
        : itemId === 'tahkhana_key'
          ? new THREE.MeshStandardMaterial({
              color: 0xd97706,
              metalness: 0.82,
              roughness: 0.42,
              emissive: 0x451a03,
              emissiveIntensity: 0.55,
            })
          : new THREE.MeshStandardMaterial({
              color: 0x94a3b8,
              metalness: 0.9,
              roughness: 0.32,
              emissive: 0x1e293b,
              emissiveIntensity: 0.45,
            });
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 10, 18), keyMat);
    bow.position.x = -0.095;
    group.add(bow);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.024, 10), keyMat);
    collar.rotation.z = Math.PI / 2;
    collar.position.x = -0.025;
    group.add(collar);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), keyMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 0.04;
    group.add(shaft);
    const bit1 = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.048, 0.016), keyMat);
    bit1.position.set(0.105, -0.026, 0);
    group.add(bit1);
    const bit2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.034, 0.016), keyMat);
    bit2.position.set(0.068, -0.02, 0);
    group.add(bit2);
    const bowTag = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), keyMat);
    bowTag.position.set(-0.16, 0, 0);
    group.add(bowTag);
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

export interface PlayerRig {
  group: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightLeg: THREE.Group;
  rightKnee: THREE.Group;
  torchLensNode: THREE.Object3D;
  torchLensMat: THREE.MeshBasicMaterial;
  shadowPlane: THREE.Mesh;
}

/**
 * Articulated procedural 3D playable character (faces local -Z to match camera yaw).
 * Composite silhouette: layered heritage coat/kurta, shawl scarf, crossbody leather satchel,
 * articulated arms/forearms, legs/knees/boots, sculpted head/hair, and hand-held brass torch.
 */
export function createPlayerCharacter(textures: ProceduralTextureSet): PlayerRig {
  const group = new THREE.Group();

  const coatMat = new THREE.MeshPhysicalMaterial({
    color: 0x262934,
    roughness: 0.78,
    metalness: 0.04,
    sheen: 0.35,
    sheenColor: new THREE.Color(0x4c5468),
    sheenRoughness: 0.7,
  });

  const coatTrimMat = new THREE.MeshStandardMaterial({
    color: 0x5c3c28,
    roughness: 0.62,
    metalness: 0.12,
  });

  const scarfMat = new THREE.MeshPhysicalMaterial({
    color: 0x6e2626,
    roughness: 0.88,
    metalness: 0.02,
    sheen: 0.4,
    sheenColor: new THREE.Color(0x9b3e3e),
    sheenRoughness: 0.8,
  });

  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x191a20,
    roughness: 0.86,
    metalness: 0.04,
  });

  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x3b2619,
    roughness: 0.46,
    metalness: 0.12,
  });

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xb98c6f,
    roughness: 0.6,
    metalness: 0.02,
    sheen: 0.2,
    sheenColor: new THREE.Color(0x8e5c42),
    sheenRoughness: 0.75,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x121014,
    roughness: 0.62,
    metalness: 0.06,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc9962c,
    roughness: 0.25,
    metalness: 0.9,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x525761,
    roughness: 0.34,
    metalness: 0.86,
  });

  // Grounded contact shadow directly beneath feet
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.92),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowTex,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  group.add(shadowPlane);

  // Hips root (y = 0.90)
  const hips = new THREE.Group();
  hips.position.y = 0.90;
  group.add(hips);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.21), pantsMat);
  pelvis.castShadow = true;
  hips.add(pelvis);

  // Leather belt with brass buckle
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.225), leatherMat);
  belt.position.y = 0.055;
  hips.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.052, 0.02), brassMat);
  buckle.position.set(0, 0.055, -0.115);
  hips.add(buckle);

  // Long coat tail hem (drapes slightly below waist for grounded silhouette)
  const coatHemProfile = [
    new THREE.Vector2(0.185, -0.22),
    new THREE.Vector2(0.172, -0.06),
    new THREE.Vector2(0.155, 0.06),
  ];
  const coatHem = new THREE.Mesh(new THREE.LatheGeometry(coatHemProfile, 18), coatMat);
  coatHem.scale.set(1.12, 1, 0.78);
  coatHem.castShadow = true;
  coatHem.receiveShadow = true;
  hips.add(coatHem);

  // Torso group pivoted at waist (y = 0.07 above hips)
  const torso = new THREE.Group();
  torso.position.y = 0.07;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.23), coatMat);
  chest.position.y = 0.24;
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  // Rounded shoulders cap
  const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.46, 12), coatMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.scale.set(0.85, 1, 0.92);
  shoulders.position.set(0, 0.43, 0);
  shoulders.castShadow = true;
  torso.add(shoulders);

  // Warm leather lapels & center placket along front (-Z)
  [-0.085, 0.085].forEach((lx) => {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.36, 0.03), coatTrimMat);
    lapel.position.set(lx, 0.26, -0.112);
    torso.add(lapel);
  });

  // Back center seam + stitched yoke detail (+Z faces camera!)
  const backYoke = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.09, 0.025), coatTrimMat);
  backYoke.position.set(0, 0.39, 0.115);
  torso.add(backYoke);

  // Crimson heritage scarf draped around neck and trailing softly down back
  const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.038, 10, 18), scarfMat);
  scarfCollar.rotation.x = Math.PI / 2;
  scarfCollar.position.set(0, 0.475, 0);
  scarfCollar.castShadow = true;
  torso.add(scarfCollar);

  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.28, 0.025), scarfMat);
  scarfTail.position.set(-0.075, 0.35, 0.135);
  scarfTail.rotation.x = 0.12;
  scarfTail.rotation.z = 0.08;
  torso.add(scarfTail);

  // Crossbody leather satchel / explorer pack on back (iconic 3rd-person silhouette)
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.48, 0.26), leatherMat);
  strap.position.set(0.02, 0.25, 0.0);
  strap.rotation.z = 0.62;
  torso.add(strap);

  const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.11), leatherMat);
  packBody.position.set(-0.02, 0.21, 0.155);
  packBody.castShadow = true;
  torso.add(packBody);

  const packFlap = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.12, 0.125), coatTrimMat);
  packFlap.position.set(-0.02, 0.275, 0.158);
  torso.add(packFlap);

  [-0.08, 0.04].forEach((bx) => {
    const pBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.042, 0.02), brassMat);
    pBuckle.position.set(bx, 0.21, 0.215);
    torso.add(pBuckle);
  });

  // Head & Neck
  const head = new THREE.Group();
  head.position.set(0, 0.50, 0);
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.10, 12), skinMat);
  neck.position.y = 0.03;
  head.add(neck);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), skinMat);
  skull.scale.set(0.88, 1.06, 0.98);
  skull.position.y = 0.165;
  skull.castShadow = true;
  head.add(skull);

  // Subtle nose facing -Z
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.045, 8), skinMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 0.155, -0.115);
  head.add(nose);

  [-0.098, 0.098].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), skinMat);
    ear.scale.set(0.45, 1.05, 0.7);
    ear.position.set(ex, 0.165, 0.005);
    head.add(ear);
  });

  // Layered dark hair crown + back volume
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.122, 18, 14), hairMat);
  hairCap.scale.set(0.92, 1.0, 1.02);
  hairCap.position.set(0, 0.195, 0.018);
  hairCap.castShadow = true;
  head.add(hairCap);

  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.09), hairMat);
  hairBack.position.set(0, 0.125, 0.072);
  head.add(hairBack);

  // Arms helper (right arm carries detailed Brass Torch)
  const buildArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.245, 0.42, 0);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.29, 12), coatMat);
    upper.position.y = -0.145;
    upper.castShadow = true;
    arm.add(upper);

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), coatMat);
    elbow.position.y = -0.285;
    arm.add(elbow);

    const forearm = new THREE.Group();
    forearm.position.y = -0.285;
    arm.add(forearm);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.24, 12), coatMat);
    sleeve.position.y = -0.12;
    sleeve.castShadow = true;
    forearm.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.04, 12), coatTrimMat);
    cuff.position.y = -0.22;
    forearm.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), skinMat);
    hand.scale.set(0.85, 1.15, 0.9);
    hand.position.y = -0.27;
    forearm.add(hand);

    return { arm, forearm };
  };

  const left = buildArm(-1);
  const right = buildArm(1);
  torso.add(left.arm, right.arm);

  // Hand-held realistic Brass Torch / Flashlight attached to right hand facing -Z when forearm raised
  const torchGroup = new THREE.Group();
  torchGroup.position.set(0.015, -0.275, -0.025);
  torchGroup.rotation.x = Math.PI / 2;
  right.forearm.add(torchGroup);

  const torchBody = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.21, 12), steelMat);
  torchBody.position.y = -0.04;
  torchGroup.add(torchBody);

  const torchGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.08, 12), leatherMat);
  torchGrip.position.y = 0.0;
  torchGroup.add(torchGrip);

  const torchBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.028, 0.065, 14), brassMat);
  torchBezel.position.y = -0.16;
  torchGroup.add(torchBezel);

  const torchLensMat = new THREE.MeshBasicMaterial({ color: 0xfff0cc });
  const torchLens = new THREE.Mesh(new THREE.CircleGeometry(0.036, 14), torchLensMat);
  torchLens.rotation.x = Math.PI / 2;
  torchLens.position.y = -0.194;
  torchGroup.add(torchLens);

  const torchLensNode = new THREE.Object3D();
  torchLensNode.position.set(0, -0.22, 0);
  torchGroup.add(torchLensNode);

  // Articulated Legs + Knees + Leather Boots
  const buildLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.105, -0.05, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.42, 12), pantsMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    leg.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.42;
    leg.add(knee);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), pantsMat);
    knee.add(kneeJoint);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.044, 0.36, 12), pantsMat);
    shin.position.y = -0.18;
    shin.castShadow = true;
    knee.add(shin);

    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.05, 0.11, 10), leatherMat);
    bootShaft.position.y = -0.34;
    bootShaft.castShadow = true;
    knee.add(bootShaft);

    const bootFoot = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.075, 0.22), leatherMat);
    bootFoot.position.set(0, -0.395, -0.045);
    bootFoot.castShadow = true;
    knee.add(bootFoot);

    return { leg, knee };
  };

  const leftL = buildLeg(-1);
  const rightL = buildLeg(1);
  hips.add(leftL.leg, rightL.leg);

  return {
    group,
    hips,
    torso,
    head,
    leftArm: left.arm,
    leftForearm: left.forearm,
    rightArm: right.arm,
    rightForearm: right.forearm,
    leftLeg: leftL.leg,
    leftKnee: leftL.knee,
    rightLeg: rightL.leg,
    rightKnee: rightL.knee,
    torchLensNode,
    torchLensMat,
    shadowPlane,
  };
}
