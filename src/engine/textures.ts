import * as THREE from 'three';

export interface TextureBundle {
  brick: THREE.CanvasTexture;
  concrete: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  gravel: THREE.CanvasTexture;
  plaster: THREE.CanvasTexture;
  clockFace: THREE.CanvasTexture;
  stationSign: THREE.CanvasTexture;
  steel: THREE.CanvasTexture;
  paper: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): TextureBundle {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // 1. Weathered Brick
  const [brickC, bCtx] = makeCanvas(256, 256);
  bCtx.fillStyle = '#332824';
  bCtx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const cols = 4;
  const bw = 256 / cols;
  const bh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw / 2);
    for (let c = -1; c <= cols; c++) {
      const shade = 52 + Math.floor(Math.random() * 24);
      bCtx.fillStyle = `rgb(${shade + 16}, ${shade - 4}, ${shade - 10})`;
      bCtx.fillRect(c * bw + offset + 2, r * bh + 2, bw - 4, bh - 4);
    }
  }
  const brick = finalizeTexture(brickC, aniso, 4, 2);

  // 2. Wet Station Concrete
  const [concC, cCtx] = makeCanvas(256, 256);
  cCtx.fillStyle = '#25282c';
  cCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = 28 + Math.floor(Math.random() * 26);
    cCtx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 5}, 0.4)`;
    cCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  // Subtle slab seams
  cCtx.strokeStyle = 'rgba(10,12,14,0.6)';
  cCtx.lineWidth = 2;
  cCtx.strokeRect(1, 1, 254, 254);
  const concrete = finalizeTexture(concC, aniso, 6, 8);

  // 3. Aged Oak Wood
  const [woodC, wCtx] = makeCanvas(256, 256);
  wCtx.fillStyle = '#473222';
  wCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const delta = Math.sin(y * 0.17) * 8 + (Math.random() - 0.5) * 10;
    wCtx.fillStyle = `rgb(${68 + delta}, ${46 + delta * 0.7}, ${30 + delta * 0.5})`;
    wCtx.fillRect(0, y, 256, 2);
  }
  const wood = finalizeTexture(woodC, aniso, 2, 2);

  // 4. Railway Gravel Ballast
  const [gravC, gCtx] = makeCanvas(256, 256);
  gCtx.fillStyle = '#1b1d1e';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const v = 24 + Math.floor(Math.random() * 38);
    gCtx.fillStyle = `rgb(${v}, ${v}, ${v + 2})`;
    gCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const gravel = finalizeTexture(gravC, aniso, 12, 16);

  // 5. Interior Aged Plaster
  const [plasC, pCtx] = makeCanvas(256, 256);
  pCtx.fillStyle = '#383834';
  pCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const v = 46 + Math.floor(Math.random() * 20);
    pCtx.fillStyle = `rgba(${v}, ${v - 2}, ${v - 6}, 0.25)`;
    pCtx.fillRect(Math.random() * 256, Math.random() * 256, 4, 4);
  }
  pCtx.fillStyle = 'rgba(20, 20, 18, 0.35)';
  pCtx.fillRect(0, 210, 256, 46);
  const plaster = finalizeTexture(plasC, aniso, 3, 1);

  // 6. Frozen Station Clock Face (02:17)
  const [clkC, kCtx] = makeCanvas(256, 256);
  kCtx.fillStyle = '#e7dec9';
  kCtx.beginPath();
  kCtx.arc(128, 128, 122, 0, Math.PI * 2);
  kCtx.fill();
  kCtx.strokeStyle = '#1b1a17';
  kCtx.lineWidth = 6;
  kCtx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const x1 = 128 + Math.cos(a) * 95;
    const y1 = 128 + Math.sin(a) * 95;
    const x2 = 128 + Math.cos(a) * 112;
    const y2 = 128 + Math.sin(a) * 112;
    kCtx.lineWidth = i % 3 === 0 ? 5 : 2.5;
    kCtx.beginPath();
    kCtx.moveTo(x1, y1);
    kCtx.lineTo(x2, y2);
    kCtx.stroke();
  }
  kCtx.fillStyle = '#25211b';
  kCtx.font = 'bold 18px Georgia, serif';
  kCtx.textAlign = 'center';
  kCtx.fillText('MIRAD', 128, 86);
  kCtx.font = '13px monospace';
  kCtx.fillText('02:17', 128, 178);
  const clockFace = finalizeTexture(clkC, aniso, 1, 1);
  clockFace.wrapS = THREE.ClampToEdgeWrapping;
  clockFace.wrapT = THREE.ClampToEdgeWrapping;

  // 7. Station Nameplate Sign ("MIRAD / ميراد")
  const [signC, sCtx] = makeCanvas(512, 128);
  sCtx.fillStyle = '#192228';
  sCtx.fillRect(0, 0, 512, 128);
  sCtx.strokeStyle = '#d4c3a1';
  sCtx.lineWidth = 6;
  sCtx.strokeRect(8, 8, 496, 112);
  sCtx.fillStyle = '#ede6d6';
  sCtx.font = 'bold 34px Georgia, serif';
  sCtx.textAlign = 'center';
  sCtx.fillText('MIRAD STATION', 256, 56);
  sCtx.fillStyle = '#d4943a';
  sCtx.font = 'bold 30px Tahoma, sans-serif';
  sCtx.fillText('محطة ميراد', 256, 98);
  const stationSign = finalizeTexture(signC, aniso, 1, 1);
  stationSign.wrapS = THREE.ClampToEdgeWrapping;
  stationSign.wrapT = THREE.ClampToEdgeWrapping;

  // 8. Brushed Steel
  const [steelC, stCtx] = makeCanvas(256, 256);
  stCtx.fillStyle = '#3a3f45';
  stCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 54 + Math.floor(Math.random() * 14);
    stCtx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 8})`;
    stCtx.fillRect(0, y, 256, 1);
  }
  const steel = finalizeTexture(steelC, aniso, 1, 1);

  // 9. Document Paper
  const [papC, ppCtx] = makeCanvas(256, 256);
  ppCtx.fillStyle = '#dfd4bb';
  ppCtx.fillRect(0, 0, 256, 256);
  ppCtx.fillStyle = 'rgba(40,35,28,0.65)';
  for (let y = 26; y < 220; y += 18) {
    ppCtx.fillRect(22, y, 160 + (y % 5) * 10, 3);
  }
  ppCtx.strokeStyle = '#8b322c';
  ppCtx.lineWidth = 3;
  ppCtx.strokeRect(148, 175, 80, 34);
  const paper = finalizeTexture(papC, aniso, 1, 1);
  paper.wrapS = THREE.ClampToEdgeWrapping;
  paper.wrapT = THREE.ClampToEdgeWrapping;

  return {
    brick,
    concrete,
    wood,
    gravel,
    plaster,
    clockFace,
    stationSign,
    steel,
    paper,
    dispose: () => {
      brick.dispose();
      concrete.dispose();
      wood.dispose();
      gravel.dispose();
      plaster.dispose();
      clockFace.dispose();
      stationSign.dispose();
      steel.dispose();
      paper.dispose();
    },
  };
}
