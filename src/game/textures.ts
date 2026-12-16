import * as THREE from 'three';

export interface ProceduralTextureSet {
  wallMap: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  floorMap: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  sareeMap: THREE.CanvasTexture;
  sandstoneMap: THREE.CanvasTexture;
  sandstoneBump: THREE.CanvasTexture;
  parchmentMap: THREE.CanvasTexture;
  portraitMap: THREE.CanvasTexture;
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

  return {
    wallMap,
    wallBump,
    floorMap,
    floorRoughness,
    floorBump,
    woodMap,
    woodBump,
    sareeMap,
    sandstoneMap,
    sandstoneBump,
    parchmentMap,
    portraitMap,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
    },
  };
}
