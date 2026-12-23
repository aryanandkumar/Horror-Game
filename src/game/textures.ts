import * as THREE from 'three';

export interface ProceduralTextureSet {
  wallMap: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  wallRoughness: THREE.CanvasTexture;
  floorMap: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  woodRoughness: THREE.CanvasTexture;
  ceilingMap: THREE.CanvasTexture;
  sareeMap: THREE.CanvasTexture;
  sandstoneMap: THREE.CanvasTexture;
  sandstoneBump: THREE.CanvasTexture;
  sandstoneRoughness: THREE.CanvasTexture;
  contactShadowTex: THREE.CanvasTexture;
  parchmentMap: THREE.CanvasTexture;
  portraitMap: THREE.CanvasTexture;
  manjulikaFaceMap: THREE.CanvasTexture;
  manjulikaFaceBump: THREE.CanvasTexture;
  manjulikaFaceRoughness: THREE.CanvasTexture;
  manjulikaEyeMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(renderer: THREE.WebGLRenderer): ProceduralTextureSet {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const allTextures: THREE.CanvasTexture[] = [];

  // 1. Photorealistic Aged Haveli Limewash Plaster with Cracks & Exposed Brick Patches
  const [wallC, wCtx] = makeCanvas(1024, 1024);
  wCtx.fillStyle = '#473d34';
  wCtx.fillRect(0, 0, 1024, 1024);

  // Mottled limewash weathering
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 3 + Math.random() * 24;
    const v = Math.random();
    if (v < 0.35) {
      wCtx.fillStyle = 'rgba(26, 20, 16, 0.14)';
    } else if (v < 0.7) {
      wCtx.fillStyle = 'rgba(98, 84, 70, 0.11)';
    } else {
      wCtx.fillStyle = 'rgba(62, 48, 36, 0.12)';
    }
    wCtx.beginPath();
    wCtx.arc(x, y, r, 0, Math.PI * 2);
    wCtx.fill();
  }

  // Exposed weathered Lakhori brick patches where plaster peeled off
  const brickPatches = [
    { x: 180, y: 690, w: 190, h: 120 },
    { x: 670, y: 540, w: 160, h: 140 },
    { x: 430, y: 820, w: 220, h: 110 },
  ];
  brickPatches.forEach((p) => {
    wCtx.save();
    wCtx.beginPath();
    wCtx.ellipse(p.x + p.w / 2, p.y + p.h / 2, p.w / 2, p.h / 2, 0.15, 0, Math.PI * 2);
    wCtx.clip();
    wCtx.fillStyle = '#3b241d';
    wCtx.fillRect(p.x, p.y, p.w, p.h);
    for (let by = p.y; by < p.y + p.h; by += 18) {
      const offset = ((by / 18) % 2) * 22;
      for (let bx = p.x - 22; bx < p.x + p.w; bx += 44) {
        wCtx.fillStyle = `rgb(${85 + Math.floor(Math.random() * 28)}, ${38 + Math.floor(Math.random() * 14)}, ${28 + Math.floor(Math.random() * 10)})`;
        wCtx.fillRect(bx + offset + 2, by + 2, 40, 14);
      }
    }
    wCtx.restore();
  });

  // Hairline plaster cracks
  wCtx.strokeStyle = 'rgba(15, 11, 9, 0.55)';
  wCtx.lineWidth = 2;
  for (let c = 0; c < 18; c++) {
    let cx = Math.random() * 1024;
    let cy = Math.random() * 1024;
    wCtx.beginPath();
    wCtx.moveTo(cx, cy);
    for (let s = 0; s < 10; s++) {
      cx += (Math.random() - 0.5) * 48;
      cy += Math.random() * 42;
      wCtx.lineTo(cx, cy);
    }
    wCtx.stroke();
  }

  // Rising dampness & mould stain near floor + traditional Rajasthani red-ochre border
  const dampGrad = wCtx.createLinearGradient(0, 620, 0, 1024);
  dampGrad.addColorStop(0, 'rgba(15, 12, 10, 0)');
  dampGrad.addColorStop(0.65, 'rgba(20, 16, 13, 0.55)');
  dampGrad.addColorStop(1, 'rgba(10, 8, 6, 0.85)');
  wCtx.fillStyle = dampGrad;
  wCtx.fillRect(0, 620, 1024, 404);

  wCtx.fillStyle = 'rgba(110, 32, 26, 0.42)';
  wCtx.fillRect(0, 695, 1024, 18);
  wCtx.fillStyle = 'rgba(180, 140, 85, 0.2)';
  wCtx.fillRect(0, 688, 1024, 4);

  const wallMap = configureTexture(wallC, true, 2, 1, maxAniso);
  allTextures.push(wallMap);

  const [wallBC, wbCtx] = makeCanvas(512, 512);
  wbCtx.fillStyle = '#808080';
  wbCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4500; i++) {
    const v = 80 + Math.floor(Math.random() * 90);
    wbCtx.fillStyle = `rgb(${v},${v},${v})`;
    wbCtx.fillRect(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 6, 3 + Math.random() * 6);
  }
  const wallBump = configureTexture(wallBC, false, 2, 1, maxAniso);
  allTextures.push(wallBump);

  // Wall roughness map (damp lower plaster is slightly glossier than chalky upper plaster)
  const [wallRC, wrCtx] = makeCanvas(512, 512);
  const wrGrad = wrCtx.createLinearGradient(0, 0, 0, 512);
  wrGrad.addColorStop(0, '#ededed');
  wrGrad.addColorStop(0.65, '#dcdcdc');
  wrGrad.addColorStop(1, '#989898');
  wrCtx.fillStyle = wrGrad;
  wrCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    const v = 130 + Math.floor(Math.random() * 110);
    wrCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    wrCtx.fillRect(Math.random() * 512, Math.random() * 512, 8, 8);
  }
  const wallRoughness = configureTexture(wallRC, false, 2, 1, maxAniso);
  allTextures.push(wallRoughness);

  // 2. Detailed Weathered Marble & Slate Checkered Courtyard Floor
  const [floorC, fCtx] = makeCanvas(1024, 1024);
  const tile = 256;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const dark = (r + c) % 2 === 0;
      fCtx.fillStyle = dark ? '#1a1715' : '#655b50';
      fCtx.fillRect(c * tile, r * tile, tile, tile);

      // Natural marble veining
      for (let v = 0; v < 5; v++) {
        fCtx.strokeStyle = dark ? 'rgba(110,100,90,0.14)' : 'rgba(28,22,18,0.18)';
        fCtx.lineWidth = 1.5 + Math.random() * 2.5;
        fCtx.beginPath();
        const sx = c * tile + Math.random() * tile;
        const sy = r * tile;
        fCtx.moveTo(sx, sy);
        fCtx.bezierCurveTo(
          c * tile + Math.random() * tile,
          r * tile + tile * 0.35,
          c * tile + Math.random() * tile,
          r * tile + tile * 0.7,
          c * tile + Math.random() * tile,
          r * tile + tile
        );
        fCtx.stroke();
      }

      // Corner wear & grime
      const tileGrad = fCtx.createRadialGradient(
        c * tile + tile / 2,
        r * tile + tile / 2,
        tile * 0.15,
        c * tile + tile / 2,
        r * tile + tile / 2,
        tile * 0.75
      );
      tileGrad.addColorStop(0, 'rgba(0,0,0,0)');
      tileGrad.addColorStop(1, 'rgba(12,10,8,0.35)');
      fCtx.fillStyle = tileGrad;
      fCtx.fillRect(c * tile, r * tile, tile, tile);

      // Deep grout border
      fCtx.strokeStyle = '#090706';
      fCtx.lineWidth = 6;
      fCtx.strokeRect(c * tile, r * tile, tile, tile);
    }
  }
  for (let i = 0; i < 3200; i++) {
    fCtx.fillStyle = Math.random() > 0.5 ? 'rgba(10,8,6,0.22)' : 'rgba(120,105,88,0.09)';
    fCtx.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 3);
  }
  const floorMap = configureTexture(floorC, true, 12, 12, maxAniso);
  allTextures.push(floorMap);

  const [floorRC, frCtx] = makeCanvas(512, 512);
  frCtx.fillStyle = '#707070';
  frCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2000; i++) {
    const v = 90 + Math.floor(Math.random() * 110);
    frCtx.fillStyle = `rgb(${v},${v},${v})`;
    frCtx.fillRect(Math.random() * 512, Math.random() * 512, 6, 6);
  }
  const floorRoughness = configureTexture(floorRC, false, 12, 12, maxAniso);
  allTextures.push(floorRoughness);

  const [floorBC, fbCtx] = makeCanvas(512, 512);
  fbCtx.fillStyle = '#a0a0a0';
  fbCtx.fillRect(0, 0, 512, 512);
  fbCtx.strokeStyle = '#252525';
  fbCtx.lineWidth = 5;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      fbCtx.strokeRect(c * 128, r * 128, 128, 128);
    }
  }
  const floorBump = configureTexture(floorBC, false, 12, 12, maxAniso);
  allTextures.push(floorBump);

  // 3. Carved Aged Teak Wood (Doors, Almirahs, Rafters)
  const [woodC, wdCtx] = makeCanvas(512, 1024);
  wdCtx.fillStyle = '#2b180f';
  wdCtx.fillRect(0, 0, 512, 1024);
  for (let x = 0; x < 512; x += 2) {
    const wave = Math.sin(x * 0.09) * 10 + Math.sin(x * 0.31) * 5 + (Math.random() - 0.5) * 10;
    const r = Math.max(14, Math.min(88, 46 + wave));
    const g = Math.max(9, Math.min(54, 26 + wave * 0.6));
    const b = Math.max(6, Math.min(34, 16 + wave * 0.38));
    wdCtx.fillStyle = `rgb(${r},${g},${b})`;
    wdCtx.fillRect(x, 0, 2, 1024);
  }
  // Carved Haveli Door Moldings & Brass Stud Grid
  wdCtx.strokeStyle = '#140a05';
  wdCtx.lineWidth = 10;
  wdCtx.strokeRect(36, 44, 440, 420);
  wdCtx.strokeRect(36, 520, 440, 448);
  wdCtx.strokeStyle = 'rgba(130, 88, 48, 0.32)';
  wdCtx.lineWidth = 3;
  wdCtx.strokeRect(56, 64, 400, 380);
  wdCtx.strokeRect(56, 540, 400, 408);
  const woodMap = configureTexture(woodC, true, 1, 1, maxAniso);
  allTextures.push(woodMap);

  const [woodBC, wdbCtx] = makeCanvas(512, 1024);
  wdbCtx.fillStyle = '#808080';
  wdbCtx.fillRect(0, 0, 512, 1024);
  wdbCtx.strokeStyle = '#202020';
  wdbCtx.lineWidth = 14;
  wdbCtx.strokeRect(36, 44, 440, 420);
  wdbCtx.strokeRect(36, 520, 440, 448);
  const woodBump = configureTexture(woodBC, false, 1, 1, maxAniso);
  allTextures.push(woodBump);

  // Wood roughness map (slightly worn glossy raised panels, matte deep grooves)
  const [woodRC, wdrCtx] = makeCanvas(256, 512);
  wdrCtx.fillStyle = '#8d8d8d';
  wdrCtx.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 2) {
    const v = 110 + Math.floor(Math.sin(x * 0.14) * 28 + Math.random() * 20);
    wdrCtx.fillStyle = `rgb(${v},${v},${v})`;
    wdrCtx.fillRect(x, 0, 2, 512);
  }
  wdrCtx.strokeStyle = '#ececec';
  wdrCtx.lineWidth = 8;
  wdrCtx.strokeRect(18, 22, 220, 210);
  wdrCtx.strokeRect(18, 260, 220, 224);
  const woodRoughness = configureTexture(woodRC, false, 1, 1, maxAniso);
  allTextures.push(woodRoughness);

  // Aged Wooden Coffered Ceiling Texture
  const [ceilC, cCtx] = makeCanvas(512, 512);
  cCtx.fillStyle = '#18110e';
  cCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    cCtx.fillStyle = '#241812';
    cCtx.fillRect(0, y + 6, 512, 52);
    cCtx.fillStyle = 'rgba(0,0,0,0.45)';
    cCtx.fillRect(0, y, 512, 6);
    for (let x = 0; x < 512; x += 4) {
      if (Math.random() > 0.65) {
        cCtx.fillStyle = 'rgba(62, 42, 28, 0.25)';
        cCtx.fillRect(x, y + 6, 3, 52);
      }
    }
  }
  for (let x = 0; x < 512; x += 128) {
    cCtx.fillStyle = '#120b08';
    cCtx.fillRect(x, 0, 14, 512);
  }
  const ceilingMap = configureTexture(ceilC, true, 6, 6, maxAniso);
  allTextures.push(ceilingMap);

  // 4. Intricate Crimson & Gold Banarasi Brocade Silk (Manjulika Saree)
  const [sareeC, sCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#5c070f';
  sCtx.fillRect(0, 0, 512, 512);
  // Silk weave texture
  for (let y = 0; y < 512; y += 4) {
    sCtx.fillStyle = y % 8 === 0 ? 'rgba(135, 16, 26, 0.25)' : 'rgba(40, 4, 8, 0.22)';
    sCtx.fillRect(0, y, 512, 2);
  }
  // Ornate Zari Golden Border
  sCtx.fillStyle = '#b98727';
  sCtx.fillRect(0, 418, 512, 94);
  sCtx.fillStyle = '#42050a';
  sCtx.fillRect(0, 434, 512, 14);
  sCtx.fillRect(0, 486, 512, 10);
  // Gold buti diamond motifs
  sCtx.fillStyle = 'rgba(222, 173, 68, 0.55)';
  for (let y = 32; y < 395; y += 44) {
    for (let x = 24; x < 490; x += 48) {
      const ox = x + ((y / 44) % 2) * 24;
      sCtx.beginPath();
      sCtx.moveTo(ox, y - 8);
      sCtx.lineTo(ox + 6, y);
      sCtx.lineTo(ox, y + 8);
      sCtx.lineTo(ox - 6, y);
      sCtx.closePath();
      sCtx.fill();
    }
  }
  // Soot & aged bloodstains along lower hem
  for (let i = 0; i < 240; i++) {
    sCtx.fillStyle = 'rgba(12, 4, 5, 0.26)';
    sCtx.beginPath();
    sCtx.arc(Math.random() * 512, 260 + Math.random() * 252, 4 + Math.random() * 14, 0, Math.PI * 2);
    sCtx.fill();
  }
  const sareeMap = configureTexture(sareeC, true, 2, 1, maxAniso);
  allTextures.push(sareeMap);

  // 5. Carved Rajasthani Sandstone (Pillars, Arches, Havan Kund)
  const [sandC, snCtx] = makeCanvas(512, 512);
  snCtx.fillStyle = '#6f5b46';
  snCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const shade = 74 + Math.floor(Math.random() * 48);
    snCtx.fillStyle = `rgb(${shade + 14},${shade},${shade - 15})`;
    snCtx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }
  snCtx.strokeStyle = 'rgba(22, 16, 11, 0.5)';
  snCtx.lineWidth = 4;
  for (let y = 64; y < 512; y += 128) {
    snCtx.beginPath();
    snCtx.moveTo(0, y);
    snCtx.lineTo(512, y);
    snCtx.stroke();
  }
  const sandstoneMap = configureTexture(sandC, true, 1, 2, maxAniso);
  allTextures.push(sandstoneMap);

  const [sandBC, snbCtx] = makeCanvas(256, 256);
  snbCtx.fillStyle = '#808080';
  snbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) {
    const v = 90 + Math.floor(Math.random() * 80);
    snbCtx.fillStyle = `rgb(${v},${v},${v})`;
    snbCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const sandstoneBump = configureTexture(sandBC, false, 1, 2, maxAniso);
  allTextures.push(sandstoneBump);

  // Sandstone roughness map (rough chisel stone with damp crevices)
  const [sandRC, snrCtx] = makeCanvas(256, 256);
  snrCtx.fillStyle = '#d4d4d4';
  snrCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const v = 160 + Math.floor(Math.random() * 80);
    snrCtx.fillStyle = `rgb(${v},${v},${v})`;
    snrCtx.fillRect(Math.random() * 256, Math.random() * 256, 4, 4);
  }
  snrCtx.strokeStyle = '#7a7a7a';
  snrCtx.lineWidth = 3;
  for (let y = 32; y < 256; y += 64) {
    snrCtx.beginPath();
    snrCtx.moveTo(0, y);
    snrCtx.lineTo(256, y);
    snrCtx.stroke();
  }
  const sandstoneRoughness = configureTexture(sandRC, false, 1, 2, maxAniso);
  allTextures.push(sandstoneRoughness);

  // Soft radial contact shadow decal texture for grounded characters & furniture
  const [csC, csCtx] = makeCanvas(128, 128);
  const csGrad = csCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
  csGrad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  csGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
  csGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadowTex = new THREE.CanvasTexture(csC);
  contactShadowTex.needsUpdate = true;
  allTextures.push(contactShadowTex);

  // 6. Ancient Tantra Parchment
  const [parchC, pCtx] = makeCanvas(256, 256);
  pCtx.fillStyle = '#c8b087';
  pCtx.fillRect(0, 0, 256, 256);
  pCtx.strokeStyle = '#6e1e19';
  pCtx.lineWidth = 4;
  pCtx.strokeRect(14, 14, 228, 228);
  pCtx.beginPath();
  pCtx.arc(128, 128, 60, 0, Math.PI * 2);
  pCtx.moveTo(128, 56);
  pCtx.lineTo(190, 170);
  pCtx.lineTo(66, 170);
  pCtx.closePath();
  pCtx.stroke();
  const parchmentMap = configureTexture(parchC, true, 1, 1, maxAniso);
  allTextures.push(parchmentMap);

  // 7. Haunted Ancestral Portrait Painting
  const [portC, ptCtx] = makeCanvas(256, 320);
  ptCtx.fillStyle = '#181210';
  ptCtx.fillRect(0, 0, 256, 320);
  const bgG = ptCtx.createRadialGradient(128, 130, 20, 128, 150, 150);
  bgG.addColorStop(0, '#3a2a22');
  bgG.addColorStop(1, '#0d0908');
  ptCtx.fillStyle = bgG;
  ptCtx.fillRect(0, 0, 256, 320);
  // Silhouette of royal bride in crimson
  ptCtx.fillStyle = '#6b1218';
  ptCtx.beginPath();
  ptCtx.moveTo(54, 320);
  ptCtx.quadraticCurveTo(128, 175, 202, 320);
  ptCtx.fill();
  ptCtx.fillStyle = '#9e8f82';
  ptCtx.beginPath();
  ptCtx.ellipse(128, 125, 28, 36, 0, 0, Math.PI * 2);
  ptCtx.fill();
  // Dark hair & piercing eyes
  ptCtx.fillStyle = '#090708';
  ptCtx.beginPath();
  ptCtx.ellipse(128, 108, 34, 28, 0, Math.PI, Math.PI * 2);
  ptCtx.fill();
  ptCtx.fillRect(92, 108, 12, 76);
  ptCtx.fillRect(152, 108, 12, 76);
  ptCtx.fillStyle = '#dc2626';
  ptCtx.fillRect(114, 120, 6, 4);
  ptCtx.fillRect(136, 120, 6, 4);
  // Cracked varnish
  ptCtx.strokeStyle = 'rgba(10,8,7,0.5)';
  ptCtx.lineWidth = 1.5;
  ptCtx.beginPath();
  ptCtx.moveTo(40, 60);
  ptCtx.lineTo(130, 150);
  ptCtx.lineTo(210, 250);
  ptCtx.stroke();
  const portraitMap = configureTexture(portC, true, 1, 1, maxAniso);
  allTextures.push(portraitMap);

  // 8. High-Resolution Realistic Manjulika Face PBR Maps (1024x1024 front-centered UV)
  // On our sculpted head geometry, u=0.5 is dead-center front (+Z), v=0.5 is mid-face (nose/cheeks).
  const [faceC, fc] = makeCanvas(1024, 1024);
  // Base pale warm-ashen Indian skin tone with subtle subsurface warmth
  const baseSkin = fc.createRadialGradient(512, 490, 90, 512, 512, 560);
  baseSkin.addColorStop(0, '#c8b2a2');
  baseSkin.addColorStop(0.55, '#ad9687');
  baseSkin.addColorStop(0.85, '#7e6a5e');
  baseSkin.addColorStop(1, '#584942');
  fc.fillStyle = baseSkin;
  fc.fillRect(0, 0, 1024, 1024);

  // Fine organic skin pores, mottling & faint corpse-like pallor variation
  for (let i = 0; i < 6500; i++) {
    const px = Math.random() * 1024;
    const py = Math.random() * 1024;
    const r = 1 + Math.random() * 5;
    const pick = Math.random();
    if (pick < 0.35) {
      fc.fillStyle = 'rgba(130, 102, 88, 0.08)';
    } else if (pick < 0.68) {
      fc.fillStyle = 'rgba(218, 200, 186, 0.07)';
    } else {
      fc.fillStyle = 'rgba(72, 56, 62, 0.06)';
    }
    fc.beginPath();
    fc.arc(px, py, r, 0, Math.PI * 2);
    fc.fill();
  }

  // Subtle forehead hairline shading & temples
  const hairlineGrad = fc.createLinearGradient(0, 110, 0, 290);
  hairlineGrad.addColorStop(0, 'rgba(10, 7, 9, 0.96)');
  hairlineGrad.addColorStop(0.55, 'rgba(24, 16, 18, 0.55)');
  hairlineGrad.addColorStop(1, 'rgba(24, 16, 18, 0)');
  fc.fillStyle = hairlineGrad;
  fc.fillRect(0, 0, 1024, 295);

  // Delicate dark veins faintly visible under pale skin at temples & cheeks
  fc.strokeStyle = 'rgba(58, 66, 82, 0.22)';
  fc.lineWidth = 2.2;
  [
    [[300, 320], [335, 380], [350, 445], [332, 510]],
    [[724, 320], [689, 380], [674, 445], [692, 510]],
    [[390, 560], [365, 625], [385, 690]],
    [[634, 560], [659, 625], [639, 690]],
  ].forEach((pts) => {
    fc.beginPath();
    fc.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      fc.lineTo(pts[i][0], pts[i][1]);
    }
    fc.stroke();
  });

  // Hollowed cheekbones contour & under-cheek shadows
  [
    { x: 325, y: 615 },
    { x: 699, y: 615 },
  ].forEach((c) => {
    const cheekShadow = fc.createRadialGradient(c.x, c.y, 18, c.x, c.y, 115);
    cheekShadow.addColorStop(0, 'rgba(52, 34, 32, 0.42)');
    cheekShadow.addColorStop(1, 'rgba(52, 34, 32, 0)');
    fc.fillStyle = cheekShadow;
    fc.beginPath();
    fc.arc(c.x, c.y, 115, 0, Math.PI * 2);
    fc.fill();
  });

  // Warm rose-grey cheek highlight just above hollow
  [
    { x: 365, y: 540 },
    { x: 659, y: 540 },
  ].forEach((c) => {
    const blush = fc.createRadialGradient(c.x, c.y, 12, c.x, c.y, 70);
    blush.addColorStop(0, 'rgba(136, 72, 68, 0.16)');
    blush.addColorStop(1, 'rgba(136, 72, 68, 0)');
    fc.fillStyle = blush;
    fc.beginPath();
    fc.arc(c.x, c.y, 70, 0, Math.PI * 2);
    fc.fill();
  });

  // Nose bridge highlight & subtle nostril shading
  const noseHi = fc.createLinearGradient(512, 420, 512, 600);
  noseHi.addColorStop(0, 'rgba(225, 206, 192, 0.28)');
  noseHi.addColorStop(0.75, 'rgba(235, 215, 200, 0.35)');
  noseHi.addColorStop(1, 'rgba(90, 62, 54, 0.2)');
  fc.fillStyle = noseHi;
  fc.beginPath();
  fc.ellipse(512, 515, 22, 85, 0, 0, Math.PI * 2);
  fc.fill();

  [-22, 22].forEach((nx) => {
    const sideShade = fc.createRadialGradient(512 + nx * 1.4, 520, 8, 512 + nx * 1.4, 520, 36);
    sideShade.addColorStop(0, 'rgba(54, 38, 34, 0.38)');
    sideShade.addColorStop(1, 'rgba(54, 38, 34, 0)');
    fc.fillStyle = sideShade;
    fc.beginPath();
    fc.arc(512 + nx * 1.4, 520, 36, 0, Math.PI * 2);
    fc.fill();
  });

  // Nostrils
  [-24, 24].forEach((nx) => {
    fc.fillStyle = 'rgba(22, 10, 12, 0.85)';
    fc.beginPath();
    fc.ellipse(512 + nx, 594, 13, 8, nx < 0 ? -0.25 : 0.25, 0, Math.PI * 2);
    fc.fill();
  });

  // Sunken dark orbital eye circles & smeared kajal (kohl)
  const eyeCenters = [
    { x: 404, y: 444, dir: -1 },
    { x: 620, y: 444, dir: 1 },
  ];
  eyeCenters.forEach((e) => {
    // Deep tired bruise/socket shading
    const sock = fc.createRadialGradient(e.x, e.y + 8, 22, e.x, e.y + 10, 88);
    sock.addColorStop(0, 'rgba(20, 10, 14, 0.92)');
    sock.addColorStop(0.55, 'rgba(42, 22, 28, 0.58)');
    sock.addColorStop(1, 'rgba(42, 22, 28, 0)');
    fc.fillStyle = sock;
    fc.beginPath();
    fc.ellipse(e.x, e.y + 10, 92, 68, 0, 0, Math.PI * 2);
    fc.fill();

    // Thick smudged kajal liner around almond opening
    fc.strokeStyle = 'rgba(8, 5, 8, 0.95)';
    fc.lineWidth = 10;
    fc.beginPath();
    fc.moveTo(e.x - 54, e.y + 2);
    fc.quadraticCurveTo(e.x, e.y - 30, e.x + 54, e.y + 2);
    fc.quadraticCurveTo(e.x, e.y + 28, e.x - 54, e.y + 2);
    fc.stroke();

    // Dramatic dark tear + smudged kohl streaks running down cheeks
    for (let t = 0; t < 4; t++) {
      const tx = e.x + (t - 1.5) * 14 + e.dir * 4;
      const tLen = 135 + Math.random() * 145;
      const tearG = fc.createLinearGradient(tx, e.y + 18, tx, e.y + 18 + tLen);
      tearG.addColorStop(0, 'rgba(18, 6, 10, 0.9)');
      tearG.addColorStop(0.32, 'rgba(54, 10, 14, 0.65)');
      tearG.addColorStop(0.75, 'rgba(72, 12, 16, 0.35)');
      tearG.addColorStop(1, 'rgba(72, 12, 16, 0)');
      fc.strokeStyle = tearG;
      fc.lineWidth = 3 + (t === 1 || t === 2 ? 4 : 1.5);
      fc.beginPath();
      fc.moveTo(tx, e.y + 18);
      fc.bezierCurveTo(
        tx + (Math.random() - 0.5) * 14,
        e.y + 18 + tLen * 0.35,
        tx + (Math.random() - 0.5) * 16,
        e.y + 18 + tLen * 0.72,
        tx + (Math.random() - 0.5) * 10,
        e.y + 18 + tLen
      );
      fc.stroke();
    }
  });

  // Expressive sculpted Indian eyebrows (individual hair strokes, slightly furrowed in anguish)
  [
    { x1: 332, y1: 386, cx: 400, cy: 348, x2: 468, y2: 378 },
    { x1: 692, y1: 386, cx: 624, cy: 348, x2: 556, y2: 378 },
  ].forEach((b) => {
    fc.strokeStyle = '#120c0d';
    for (let s = 0; s < 55; s++) {
      const t = s / 54;
      const it = 1 - t;
      const bx = it * it * b.x1 + 2 * it * t * b.cx + t * t * b.x2;
      const by = it * it * b.y1 + 2 * it * t * b.cy + t * t * b.y2;
      fc.lineWidth = 1.6 + (1 - Math.abs(t - 0.5) * 2) * 2.2;
      fc.beginPath();
      fc.moveTo(bx, by + (Math.random() - 0.5) * 6);
      fc.lineTo(bx + (b.x2 > b.x1 ? 6 : -6), by - 5 + (Math.random() - 0.5) * 5);
      fc.stroke();
    }
  });

  // Bridal Red Sindoor smeared across hairline & round crimson Bindi
  const sindoorGrad = fc.createLinearGradient(512, 140, 512, 285);
  sindoorGrad.addColorStop(0, '#991b1b');
  sindoorGrad.addColorStop(0.7, '#dc2626');
  sindoorGrad.addColorStop(1, 'rgba(153, 27, 27, 0.25)');
  fc.fillStyle = sindoorGrad;
  fc.beginPath();
  fc.moveTo(494, 145);
  fc.lineTo(530, 145);
  fc.lineTo(524, 282);
  fc.lineTo(500, 282);
  fc.closePath();
  fc.fill();

  // Smeared crimson bindi with subtle halo
  const bindiGlow = fc.createRadialGradient(512, 344, 6, 512, 344, 34);
  bindiGlow.addColorStop(0, '#b91c1c');
  bindiGlow.addColorStop(0.55, 'rgba(153, 27, 27, 0.85)');
  bindiGlow.addColorStop(1, 'rgba(153, 27, 27, 0)');
  fc.fillStyle = bindiGlow;
  fc.beginPath();
  fc.arc(512, 344, 34, 0, Math.PI * 2);
  fc.fill();

  // Philtrum dip & realistic cracked dark-crimson lips
  fc.fillStyle = 'rgba(42, 24, 24, 0.32)';
  fc.beginPath();
  fc.ellipse(512, 626, 12, 22, 0, 0, Math.PI * 2);
  fc.fill();

  // Upper lip cupid's bow
  fc.fillStyle = '#4e1319';
  fc.beginPath();
  fc.moveTo(436, 682);
  fc.quadraticCurveTo(476, 646, 512, 662);
  fc.quadraticCurveTo(548, 646, 588, 682);
  fc.quadraticCurveTo(512, 692, 436, 682);
  fc.closePath();
  fc.fill();

  // Lower fuller lip
  fc.fillStyle = '#60181f';
  fc.beginPath();
  fc.moveTo(442, 686);
  fc.quadraticCurveTo(512, 728, 582, 686);
  fc.quadraticCurveTo(512, 696, 442, 686);
  fc.closePath();
  fc.fill();

  // Subtle vertical lip creases & dried blood corner smear
  fc.strokeStyle = 'rgba(20, 4, 8, 0.65)';
  fc.lineWidth = 2;
  for (let lx = 460; lx <= 564; lx += 9) {
    fc.beginPath();
    fc.moveTo(lx, 672);
    fc.lineTo(lx + (Math.random() - 0.5) * 4, 700);
    fc.stroke();
  }
  const mouthSmear = fc.createRadialGradient(585, 690, 4, 592, 712, 38);
  mouthSmear.addColorStop(0, 'rgba(65, 8, 12, 0.65)');
  mouthSmear.addColorStop(1, 'rgba(65, 8, 12, 0)');
  fc.fillStyle = mouthSmear;
  fc.beginPath();
  fc.arc(592, 712, 38, 0, Math.PI * 2);
  fc.fill();

  const manjulikaFaceMap = configureTexture(faceC, true, 1, 1, maxAniso);
  manjulikaFaceMap.wrapS = THREE.ClampToEdgeWrapping;
  manjulikaFaceMap.wrapT = THREE.ClampToEdgeWrapping;
  allTextures.push(manjulikaFaceMap);

  // Face micro-bump map (pores, eyebrows, lips, tear tracks)
  const [faceBC, fbc] = makeCanvas(512, 512);
  fbc.fillStyle = '#808080';
  fbc.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const v = 108 + Math.floor(Math.random() * 44);
    fbc.fillStyle = `rgb(${v},${v},${v})`;
    fbc.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  // Raised tear streaks & eyebrow ridge texture
  fbc.strokeStyle = '#c8c8c8';
  fbc.lineWidth = 3;
  [202, 310].forEach((tx) => {
    fbc.beginPath();
    fbc.moveTo(tx, 232);
    fbc.lineTo(tx + 4, 330);
    fbc.stroke();
  });
  const manjulikaFaceBump = configureTexture(faceBC, false, 1, 1, maxAniso);
  manjulikaFaceBump.wrapS = THREE.ClampToEdgeWrapping;
  manjulikaFaceBump.wrapT = THREE.ClampToEdgeWrapping;
  allTextures.push(manjulikaFaceBump);

  // Face roughness map (glossy wet tear streaks + slightly dewy lips, matte skin)
  const [faceRC, frc] = makeCanvas(512, 512);
  frc.fillStyle = '#a8a8a8';
  frc.fillRect(0, 0, 512, 512);
  // Glossy wet tears
  frc.strokeStyle = '#242424';
  frc.lineWidth = 10;
  [202, 310].forEach((tx) => {
    frc.beginPath();
    frc.moveTo(tx, 228);
    frc.lineTo(tx, 345);
    frc.stroke();
  });
  // Slightly glossy lips
  frc.fillStyle = '#484848';
  frc.beginPath();
  frc.ellipse(256, 342, 42, 16, 0, 0, Math.PI * 2);
  frc.fill();
  const manjulikaFaceRoughness = configureTexture(faceRC, false, 1, 1, maxAniso);
  manjulikaFaceRoughness.wrapS = THREE.ClampToEdgeWrapping;
  manjulikaFaceRoughness.wrapT = THREE.ClampToEdgeWrapping;
  allTextures.push(manjulikaFaceRoughness);

  // 9. Realistic Human Iris + Bloodshot Sclera Eye Texture (512x512, front-centered)
  const [eyeC, ec] = makeCanvas(512, 512);
  // Aged bloodshot ivory sclera
  const scleraG = ec.createRadialGradient(256, 256, 40, 256, 256, 256);
  scleraG.addColorStop(0, '#e5dcd2');
  scleraG.addColorStop(0.65, '#cbb9ad');
  scleraG.addColorStop(1, '#7a3333');
  ec.fillStyle = scleraG;
  ec.fillRect(0, 0, 512, 512);
  // Fine bloodshot capillaries radiating from outer sclera
  for (let v = 0; v < 26; v++) {
    const a = (v / 26) * Math.PI * 2 + Math.random() * 0.15;
    ec.strokeStyle = 'rgba(138, 22, 24, 0.55)';
    ec.lineWidth = 1.8 + Math.random() * 1.5;
    ec.beginPath();
    ec.moveTo(256 + Math.cos(a) * 245, 256 + Math.sin(a) * 245);
    ec.quadraticCurveTo(
      256 + Math.cos(a + 0.1) * 165,
      256 + Math.sin(a + 0.1) * 165,
      256 + Math.cos(a) * 105,
      256 + Math.sin(a) * 105
    );
    ec.stroke();
  }
  // Dark limbal ring & haunted deep-amber/crimson iris fibers
  const irisR = 112;
  ec.fillStyle = '#120709';
  ec.beginPath();
  ec.arc(256, 256, irisR + 8, 0, Math.PI * 2);
  ec.fill();

  const irisG = ec.createRadialGradient(256, 256, 24, 256, 256, irisR);
  irisG.addColorStop(0, '#190606');
  irisG.addColorStop(0.45, '#591012');
  irisG.addColorStop(0.8, '#8c1d18');
  irisG.addColorStop(1, '#260708');
  ec.fillStyle = irisG;
  ec.beginPath();
  ec.arc(256, 256, irisR, 0, Math.PI * 2);
  ec.fill();

  for (let s = 0; s < 64; s++) {
    const a = (s / 64) * Math.PI * 2;
    ec.strokeStyle = s % 2 === 0 ? 'rgba(220, 72, 48, 0.45)' : 'rgba(18, 4, 6, 0.5)';
    ec.lineWidth = 2;
    ec.beginPath();
    ec.moveTo(256 + Math.cos(a) * 44, 256 + Math.sin(a) * 44);
    ec.lineTo(256 + Math.cos(a) * (irisR - 4), 256 + Math.sin(a) * (irisR - 4));
    ec.stroke();
  }

  // Deep dilated pupil
  ec.fillStyle = '#040203';
  ec.beginPath();
  ec.arc(256, 256, 46, 0, Math.PI * 2);
  ec.fill();

  // Sharp corneal specular catchlight
  ec.fillStyle = 'rgba(255, 242, 224, 0.88)';
  ec.beginPath();
  ec.ellipse(234, 232, 16, 11, -0.4, 0, Math.PI * 2);
  ec.fill();
  ec.fillStyle = 'rgba(255, 242, 224, 0.45)';
  ec.beginPath();
  ec.arc(276, 274, 7, 0, Math.PI * 2);
  ec.fill();

  const manjulikaEyeMap = configureTexture(eyeC, true, 1, 1, maxAniso);
  manjulikaEyeMap.wrapS = THREE.ClampToEdgeWrapping;
  manjulikaEyeMap.wrapT = THREE.ClampToEdgeWrapping;
  allTextures.push(manjulikaEyeMap);

  return {
    wallMap,
    wallBump,
    wallRoughness,
    floorMap,
    floorRoughness,
    floorBump,
    woodMap,
    woodBump,
    woodRoughness,
    ceilingMap,
    sareeMap,
    sandstoneMap,
    sandstoneBump,
    sandstoneRoughness,
    contactShadowTex,
    parchmentMap,
    portraitMap,
    manjulikaFaceMap,
    manjulikaFaceBump,
    manjulikaFaceRoughness,
    manjulikaEyeMap,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
    },
  };
}
