import maplibregl from 'maplibre-gl';
import * as THREE from 'three';

// Goc toa do cuc bo cho toan bo sa ban 3D (don vi: met) tai trung tam xa dao Long Son.
const ORIGIN_LNG = 107.096;
const ORIGIN_LAT = 10.455;

// Cau hinh anh sang 3D cho 3 thoi diem: Binh minh | Nang som | Hoang hon Cha Va
const LIGHTING_PRESETS = {
  dawn: {
    hemiSky: new THREE.Color('#FFD9D0'),
    hemiGround: new THREE.Color('#3F544D'),
    hemiIntensity: 0.78,
    sunColor: new THREE.Color('#FFAB85'),
    sunPos: new THREE.Vector3(280, 115, 75),
    sunIntensity: 1.55,
    fillColor: new THREE.Color('#A9C6DC'),
    fillIntensity: 0.42,
    treeTint: new THREE.Color('#FCECE6'),
    cloudTint: new THREE.Color('#FFE8DF'),
    nightGlow: 0.28,
    ocEoGlow: 0.65,
  },
  day: {
    hemiSky: new THREE.Color('#FAF6EB'),
    hemiGround: new THREE.Color('#475A44'),
    hemiIntensity: 0.74,
    sunColor: new THREE.Color('#FFF0CC'),
    sunPos: new THREE.Vector3(-240, 195, 195),
    sunIntensity: 1.68,
    fillColor: new THREE.Color('#B5D7DC'),
    fillIntensity: 0.36,
    treeTint: new THREE.Color('#FFFFFF'),
    cloudTint: new THREE.Color('#FFFFFF'),
    nightGlow: 0.0,
    ocEoGlow: 0.42,
  },
  sunset: {
    hemiSky: new THREE.Color('#FF9F63'),
    hemiGround: new THREE.Color('#2B2638'),
    hemiIntensity: 0.62,
    sunColor: new THREE.Color('#FF6D2B'),
    sunPos: new THREE.Vector3(-290, 78, 95),
    sunIntensity: 1.88,
    fillColor: new THREE.Color('#7C6B94'),
    fillIntensity: 0.3,
    treeTint: new THREE.Color('#FFD2AE'),
    cloudTint: new THREE.Color('#FFC69E'),
    nightGlow: 1.0,
    ocEoGlow: 0.98,
  },
};

function applySRGB(texture) {
  if ('colorSpace' in texture && THREE.SRGBColorSpace) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  texture.needsUpdate = true;
  return texture;
}

// Deterministic pseudo-random generator for consistent island placement
function createSeededRng(seed = 1910) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Wrap any painted botanical canvas with a crisp gouache cream sticker rim
function addStickerRim(artCanvas, rimColor = '#F7F2E4', rimRadius = 3.6) {
  const w = artCanvas.width;
  const h = artCanvas.height;

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mctx = maskCanvas.getContext('2d');
  mctx.drawImage(artCanvas, 0, 0);
  mctx.globalCompositeOperation = 'source-in';
  mctx.fillStyle = rimColor;
  mctx.fillRect(0, 0, w, h);

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const octx = out.getContext('2d');

  const steps = 14;
  octx.globalAlpha = 0.94;
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const r = i % 2 === 0 ? rimRadius : rimRadius * 0.78;
    const sunBiasX = -0.7;
    const sunBiasY = -0.8;
    octx.drawImage(
      maskCanvas,
      Math.cos(a) * r + sunBiasX,
      Math.sin(a) * r + sunBiasY
    );
  }
  octx.globalAlpha = 1;
  octx.drawImage(artCanvas, 0, 0);
  return out;
}

function drawPuffCluster(ctx, puffs, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  puffs.forEach(([x, y, rx, ry = rx]) => {
    ctx.moveTo(x + rx, y);
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  });
  ctx.fill();
}

function drawSlenderTrunk(ctx, baseX, baseY, topY, branches = []) {
  ctx.strokeStyle = '#483728';
  ctx.fillStyle = '#483728';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(baseX - 5.5, baseY);
  ctx.quadraticCurveTo(baseX - 2.2, (baseY + topY) * 0.52, baseX - 1.8, topY);
  ctx.lineTo(baseX + 1.8, topY);
  ctx.quadraticCurveTo(baseX + 2.4, (baseY + topY) * 0.52, baseX + 5.5, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#6E553F';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(baseX - 2, baseY - 4);
  ctx.quadraticCurveTo(baseX - 1, (baseY + topY) * 0.55, baseX - 0.8, topY + 12);
  ctx.stroke();

  ctx.strokeStyle = '#483728';
  branches.forEach(([sx, sy, cx, cy, ex, ey, w]) => {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
  });
}

// 5 Hand-Painted Gouache Botanical Tree Varieties
function createStorybookTreeTextures() {
  const W = 256;
  const H = 320;

  // Variety 0: Lush Olive & Chartreuse Cloud Tree
  const makeOliveCloud = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    drawSlenderTrunk(ctx, 128, 308, 170, [
      [128, 224, 108, 200, 92, 180, 3.6],
      [128, 214, 148, 194, 166, 174, 3.4],
      [128, 195, 118, 172, 112, 152, 2.6],
    ]);

    drawPuffCluster(
      ctx,
      [
        [82, 174, 42, 36],
        [174, 176, 42, 36],
        [128, 184, 54, 40],
        [104, 134, 44, 38],
        [154, 136, 44, 38],
      ],
      '#557E3B'
    );

    drawPuffCluster(
      ctx,
      [
        [74, 156, 38, 34],
        [180, 158, 36, 33],
        [128, 162, 50, 38],
        [96, 116, 40, 35],
        [160, 120, 38, 34],
        [128, 104, 42, 36],
      ],
      '#7EA846'
    );

    drawPuffCluster(
      ctx,
      [
        [68, 146, 26, 24],
        [94, 106, 30, 26],
        [130, 96, 31, 25],
        [166, 112, 26, 23],
        [110, 144, 30, 24],
        [152, 148, 27, 22],
      ],
      '#C8D85B'
    );

    drawPuffCluster(
      ctx,
      [
        [88, 98, 18, 15],
        [124, 88, 20, 15],
        [64, 138, 16, 14],
      ],
      '#DEE778'
    );

    ctx.fillStyle = '#1E4A38';
    [
      [122, 82, -0.35],
      [135, 82, 0.35],
      [128, 76, 0],
    ].forEach(([lx, ly, rot]) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.5, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.strokeStyle = '#436930';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    [
      [104, 146, 14],
      [142, 138, 15],
      [122, 164, 16],
    ].forEach(([ax, ay, ar]) => {
      ctx.beginPath();
      ctx.arc(ax, ay, ar, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    });

    ctx.fillStyle = '#F6F2E2';
    [
      [82, 124, 2.4],
      [90, 118, 1.8],
      [148, 108, 2.3],
      [166, 142, 2.1],
      [114, 126, 2.0],
    ].forEach(([dx, dy, dr]) => {
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    });

    return applySRGB(new THREE.CanvasTexture(addStickerRim(c)));
  };

  // Variety 1: Tall Golden-Chartreuse Botanical Feather Tree
  const makeGoldenOval = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    drawSlenderTrunk(ctx, 128, 308, 195, [
      [128, 245, 112, 228, 102, 212, 3.0],
      [128, 234, 144, 218, 154, 204, 2.8],
    ]);

    drawPuffCluster(
      ctx,
      [
        [128, 192, 54, 42],
        [128, 148, 60, 48],
        [128, 104, 50, 44],
        [128, 70, 34, 30],
        [86, 154, 28, 36],
        [170, 154, 28, 36],
        [94, 110, 26, 32],
        [162, 110, 26, 32],
      ],
      '#9AB544'
    );

    drawPuffCluster(
      ctx,
      [
        [114, 182, 42, 34],
        [112, 140, 46, 40],
        [116, 98, 40, 36],
        [122, 66, 28, 24],
        [82, 148, 22, 28],
        [90, 106, 22, 26],
      ],
      '#D4DF65'
    );

    drawPuffCluster(
      ctx,
      [
        [104, 88, 22, 20],
        [96, 130, 24, 22],
        [120, 58, 17, 15],
      ],
      '#E5EC82'
    );

    ctx.strokeStyle = '#627A2E';
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(128, 214);
    ctx.quadraticCurveTo(126, 140, 128, 68);
    ctx.stroke();

    ctx.lineWidth = 1.9;
    [
      [128, 186, 96, 164],
      [128, 178, 160, 156],
      [128, 150, 92, 126],
      [128, 144, 164, 120],
      [128, 116, 98, 92],
      [128, 110, 156, 88],
      [128, 86, 108, 68],
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) * 0.5, y1 - 4, x2, y2);
      ctx.stroke();
    });

    return applySRGB(new THREE.CanvasTexture(addStickerRim(c)));
  };

  // Variety 2: Deep Coastal Pine / Cypress Tree
  const makeDeepPine = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    drawSlenderTrunk(ctx, 128, 308, 248, []);

    ctx.beginPath();
    ctx.moveTo(126, 40);
    ctx.quadraticCurveTo(154, 106, 186, 238);
    ctx.quadraticCurveTo(188, 258, 166, 260);
    ctx.lineTo(90, 260);
    ctx.quadraticCurveTo(68, 258, 72, 238);
    ctx.quadraticCurveTo(98, 112, 126, 40);
    ctx.closePath();
    ctx.fillStyle = '#204C39';
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#366B4B';
    ctx.beginPath();
    ctx.moveTo(126, 36);
    ctx.quadraticCurveTo(123, 150, 127, 265);
    ctx.lineTo(50, 265);
    ctx.lineTo(50, 36);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#D5E27C';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i += 1) {
      const y = 78 + i * 29;
      const span = 12 + i * 7.2;
      ctx.beginPath();
      ctx.moveTo(125, y);
      ctx.lineTo(125 - span, y + 13);
      ctx.stroke();

      ctx.strokeStyle = '#8AB976';
      ctx.beginPath();
      ctx.moveTo(127, y + 5);
      ctx.lineTo(127 + span * 0.92, y + 18);
      ctx.stroke();
      ctx.strokeStyle = '#D5E27C';
    }

    ctx.strokeStyle = 'rgba(247, 242, 228, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(126, 54);
    ctx.quadraticCurveTo(124, 155, 127, 254);
    ctx.stroke();

    ctx.fillStyle = '#F7F2E4';
    [
      [108, 122, 2.2],
      [96, 178, 2.4],
      [146, 150, 2.2],
      [156, 212, 2.4],
      [88, 226, 2.1],
    ].forEach(([dx, dy, dr]) => {
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    return applySRGB(new THREE.CanvasTexture(addStickerRim(c)));
  };

  // Variety 3: Wide Layered Emerald Heritage Banyan Canopy
  const makeEmeraldBanyan = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    drawSlenderTrunk(ctx, 128, 308, 184, [
      [126, 236, 98, 206, 74, 182, 4.2],
      [130, 232, 160, 204, 184, 180, 4.0],
      [128, 210, 114, 184, 106, 164, 3.0],
      [128, 208, 142, 184, 150, 164, 2.8],
    ]);

    drawPuffCluster(
      ctx,
      [
        [66, 178, 36, 26],
        [190, 178, 36, 26],
        [128, 184, 58, 28],
      ],
      '#7FA649'
    );

    drawPuffCluster(
      ctx,
      [
        [56, 156, 38, 30],
        [200, 156, 38, 30],
        [94, 154, 46, 34],
        [162, 154, 46, 34],
        [128, 142, 56, 38],
        [88, 120, 40, 32],
        [168, 122, 40, 32],
        [128, 108, 48, 34],
      ],
      '#24543F'
    );

    drawPuffCluster(
      ctx,
      [
        [58, 146, 28, 22],
        [92, 114, 34, 26],
        [130, 102, 38, 26],
        [168, 116, 30, 23],
        [114, 134, 36, 24],
      ],
      '#3B7452'
    );

    drawPuffCluster(
      ctx,
      [
        [84, 106, 20, 15],
        [122, 94, 24, 16],
        [56, 140, 16, 12],
      ],
      '#9EC054'
    );

    ctx.fillStyle = '#F6F1DF';
    [
      [74, 146, 2.8],
      [82, 152, 2.0],
      [106, 118, 2.6],
      [114, 112, 2.0],
      [148, 126, 2.8],
      [156, 132, 2.1],
      [182, 148, 2.6],
      [132, 148, 2.3],
    ].forEach(([dx, dy, dr]) => {
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    });

    return applySRGB(new THREE.CanvasTexture(addStickerRim(c)));
  };

  // Variety 4: Lush Mangrove Tree (Rừng Đước) with arched stilt prop-roots
  const makeMangrove = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    ctx.strokeStyle = '#523D2D';
    ctx.lineCap = 'round';
    [
      [126, 246, 94, 266, 82, 306, 3.4],
      [127, 254, 106, 276, 98, 308, 3.0],
      [128, 260, 118, 282, 114, 308, 2.8],
      [129, 260, 138, 282, 142, 308, 2.8],
      [130, 254, 150, 276, 158, 308, 3.0],
      [131, 246, 162, 266, 174, 306, 3.4],
    ].forEach(([sx, sy, cx, cy, ex, ey, w]) => {
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.stroke();
    });

    drawSlenderTrunk(ctx, 128, 274, 178, [
      [128, 224, 102, 200, 84, 182, 3.4],
      [128, 220, 154, 198, 172, 180, 3.4],
    ]);

    drawPuffCluster(
      ctx,
      [
        [74, 174, 40, 32],
        [182, 174, 40, 32],
        [128, 176, 52, 36],
        [98, 138, 42, 34],
        [158, 140, 42, 34],
      ],
      '#2F674A'
    );

    drawPuffCluster(
      ctx,
      [
        [70, 162, 32, 26],
        [128, 154, 46, 32],
        [180, 162, 30, 24],
        [98, 126, 36, 28],
        [154, 128, 34, 27],
        [128, 114, 38, 28],
      ],
      '#589158'
    );

    drawPuffCluster(
      ctx,
      [
        [92, 116, 24, 19],
        [126, 104, 27, 20],
        [68, 152, 20, 16],
        [154, 120, 20, 16],
      ],
      '#B8CF5E'
    );

    return applySRGB(new THREE.CanvasTexture(addStickerRim(c)));
  };

  return [
    makeOliveCloud(),
    makeGoldenOval(),
    makeDeepPine(),
    makeEmeraldBanyan(),
    makeMangrove(),
  ];
}

// Soft radial shadow disc texture for grounding trees and heritage buildings
function createShadowDiscTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(36, 52, 36, 0.36)');
  g.addColorStop(0.55, 'rgba(42, 60, 40, 0.17)');
  g.addColorStop(1, 'rgba(42, 60, 40, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return applySRGB(new THREE.CanvasTexture(c));
}

// Glow halo, water shimmer reflection, V-wake foam, and summit elevation crest textures
function createDioramaEffectTextures() {
  // 1. Warm golden lantern / streetlight halo glow
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 128;
  haloCanvas.height = 128;
  const hctx = haloCanvas.getContext('2d');
  const hg = hctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  hg.addColorStop(0, 'rgba(255, 250, 224, 1)');
  hg.addColorStop(0.24, 'rgba(255, 204, 102, 0.85)');
  hg.addColorStop(0.58, 'rgba(255, 138, 48, 0.34)');
  hg.addColorStop(1, 'rgba(255, 110, 24, 0)');
  hctx.fillStyle = hg;
  hctx.fillRect(0, 0, 128, 128);
  const haloTex = applySRGB(new THREE.CanvasTexture(haloCanvas));

  // 2. Rippled golden-amber water reflection shimmer for rafts & bridge lights
  const reflCanvas = document.createElement('canvas');
  reflCanvas.width = 128;
  reflCanvas.height = 128;
  const rctx = reflCanvas.getContext('2d');
  const rg = rctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  rg.addColorStop(0, 'rgba(255, 212, 118, 0.55)');
  rg.addColorStop(0.55, 'rgba(255, 152, 58, 0.25)');
  rg.addColorStop(1, 'rgba(255, 120, 32, 0)');
  rctx.fillStyle = rg;
  rctx.fillRect(0, 0, 128, 128);

  // Horizontal golden water wave streaks
  for (let y = 20; y <= 108; y += 9) {
    const dist = Math.abs(y - 64) / 50;
    const span = Math.max(10, (1 - dist * dist) * 48);
    rctx.strokeStyle = `rgba(255, 236, 176, ${(0.55 * (1 - dist)).toFixed(2)})`;
    rctx.lineWidth = 2.4;
    rctx.lineCap = 'round';
    rctx.beginPath();
    rctx.moveTo(64 - span, y);
    rctx.quadraticCurveTo(64, y + (y % 2 === 0 ? 1.8 : -1.8), 64 + span, y);
    rctx.stroke();
  }
  const waterReflectTex = applySRGB(new THREE.CanvasTexture(reflCanvas));

  // 3. Foaming V-wake trail behind cruising wooden ferry boats (nose at +Z / top of texture)
  const wakeCanvas = document.createElement('canvas');
  wakeCanvas.width = 128;
  wakeCanvas.height = 192;
  const wctx = wakeCanvas.getContext('2d');
  const wg = wctx.createLinearGradient(0, 14, 0, 184);
  wg.addColorStop(0, 'rgba(252, 250, 242, 0.86)');
  wg.addColorStop(0.45, 'rgba(246, 246, 238, 0.44)');
  wg.addColorStop(1, 'rgba(240, 244, 238, 0)');

  wctx.strokeStyle = wg;
  wctx.lineCap = 'round';
  wctx.lineWidth = 4.5;
  wctx.beginPath();
  wctx.moveTo(64, 16);
  wctx.quadraticCurveTo(40, 86, 14, 178);
  wctx.moveTo(64, 16);
  wctx.quadraticCurveTo(88, 86, 114, 178);
  wctx.stroke();

  // Inner churn ripples
  wctx.lineWidth = 2.2;
  for (let i = 0; i < 5; i += 1) {
    const yy = 42 + i * 26;
    const hw = 8 + i * 7.5;
    wctx.strokeStyle = `rgba(252, 250, 244, ${(0.52 - i * 0.09).toFixed(2)})`;
    wctx.beginPath();
    wctx.moveTo(64 - hw, yy + 6);
    wctx.quadraticCurveTo(64, yy - 3, 64 + hw, yy + 6);
    wctx.stroke();
  }
  const boatWakeTex = applySRGB(new THREE.CanvasTexture(wakeCanvas));

  // 4. Crisp brass & parchment summit elevation crest badge (▲ NÚI NỨA · 183m)
  const badgeCanvas = document.createElement('canvas');
  badgeCanvas.width = 320;
  badgeCanvas.height = 96;
  const bctx = badgeCanvas.getContext('2d');
  bctx.fillStyle = 'rgba(249, 244, 232, 0.96)';
  bctx.strokeStyle = '#8C6D46';
  bctx.lineWidth = 4;
  bctx.beginPath();
  bctx.roundRect(10, 14, 300, 62, 31);
  bctx.fill();
  bctx.stroke();

  bctx.strokeStyle = 'rgba(166, 70, 45, 0.35)';
  bctx.lineWidth = 1.5;
  bctx.beginPath();
  bctx.roundRect(16, 20, 288, 50, 25);
  bctx.stroke();

  // Peak triangle emblem
  bctx.fillStyle = '#9C422B';
  bctx.beginPath();
  bctx.moveTo(46, 32);
  bctx.lineTo(59, 56);
  bctx.lineTo(33, 56);
  bctx.closePath();
  bctx.fill();

  bctx.fillStyle = '#2B251D';
  bctx.font = '700 22px Georgia, serif';
  bctx.textBaseline = 'middle';
  bctx.fillText('NÚI NỨA · 183m', 72, 46);
  const summitBadgeTex = applySRGB(new THREE.CanvasTexture(badgeCanvas));

  return { haloTex, waterReflectTex, boatWakeTex, summitBadgeTex };
}

// Hand-drawn Ink-Outlined Nautical Clouds
function createNauticalCloudTextures() {
  const variants = [
    {
      puffs: [
        [125, 156, 56, 40],
        [186, 132, 64, 54],
        [262, 116, 74, 66],
        [338, 138, 58, 48],
        [390, 160, 44, 32],
      ],
      baseLeft: 74,
      baseRight: 432,
      baseY: 184,
    },
    {
      puffs: [
        [118, 158, 48, 34],
        [176, 126, 68, 58],
        [254, 134, 62, 50],
        [324, 122, 64, 56],
        [388, 156, 50, 36],
      ],
      baseLeft: 72,
      baseRight: 436,
      baseY: 184,
    },
    {
      puffs: [
        [140, 156, 52, 36],
        [214, 122, 76, 64],
        [298, 132, 66, 52],
        [366, 158, 48, 34],
      ],
      baseLeft: 90,
      baseRight: 412,
      baseY: 184,
    },
  ];

  return variants.map((v) => {
    const W = 512;
    const H = 240;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(v.baseLeft, v.baseY);
    v.puffs.forEach(([px, py, rx, ry]) => {
      ctx.ellipse(px, py, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.98);
    });
    ctx.lineTo(v.baseRight, v.baseY);
    ctx.closePath();
    ctx.fillStyle = '#FAF6EC';
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#FAF6EC';
    v.puffs.forEach(([px, py, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillRect(v.baseLeft, v.baseY - 36, v.baseRight - v.baseLeft, 40);

    const bellyGrad = ctx.createLinearGradient(0, v.baseY - 46, 0, v.baseY);
    bellyGrad.addColorStop(0, 'rgba(221, 213, 197, 0)');
    bellyGrad.addColorStop(0.65, 'rgba(214, 205, 188, 0.52)');
    bellyGrad.addColorStop(1, 'rgba(198, 188, 170, 0.78)');
    ctx.fillStyle = bellyGrad;
    ctx.fillRect(v.baseLeft - 20, v.baseY - 48, v.baseRight - v.baseLeft + 40, 52);

    ctx.strokeStyle = 'rgba(92, 84, 72, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(v.baseLeft + 24, v.baseY - 9);
    ctx.lineTo(v.baseRight - 32, v.baseY - 9);
    ctx.moveTo(v.baseLeft + 54, v.baseY - 16);
    ctx.lineTo(v.baseRight - 78, v.baseY - 16);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#4B453C';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(v.baseLeft - 18, v.baseY);
    ctx.lineTo(v.baseRight + 18, v.baseY);
    ctx.stroke();

    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(v.baseLeft - 32, v.baseY + 7);
    ctx.lineTo(v.baseLeft + 36, v.baseY + 7);
    ctx.moveTo(v.baseRight - 42, v.baseY + 7);
    ctx.lineTo(v.baseRight + 26, v.baseY + 7);
    ctx.stroke();

    ctx.lineWidth = 3.0;
    v.puffs.forEach(([px, py, rx, ry], idx) => {
      const startA = idx === 0 ? Math.PI * 0.88 : Math.PI * 1.08;
      const endA = idx === v.puffs.length - 1 ? Math.PI * 0.12 : Math.PI * 1.94;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, 0, startA, endA, false);
      ctx.stroke();
    });

    ctx.strokeStyle = 'rgba(75, 69, 60, 0.58)';
    ctx.lineWidth = 2.0;
    v.puffs.slice(1, -1).forEach(([px, py, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(
        px - rx * 0.22,
        py + ry * 0.28,
        rx * 0.42,
        ry * 0.34,
        0,
        Math.PI * 1.15,
        Math.PI * 1.78
      );
      ctx.stroke();
    });

    ctx.restore();
    return applySRGB(new THREE.CanvasTexture(c));
  });
}

// Architectural textures: terracotta yin-yang roof tiles, heritage colonnade walls, courtyard stone
function createArchitecturalTextures() {
  // 1. Terracotta Yin-Yang Roof Tiles (ngói âm dương)
  const roofCanvas = document.createElement('canvas');
  roofCanvas.width = 256;
  roofCanvas.height = 256;
  const rctx = roofCanvas.getContext('2d');
  const rg = rctx.createLinearGradient(0, 0, 0, 256);
  rg.addColorStop(0, '#DA6A45');
  rg.addColorStop(0.75, '#C85634');
  rg.addColorStop(1, '#B34627');
  rctx.fillStyle = rg;
  rctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 8) {
    rctx.fillStyle = x % 16 === 0 ? 'rgba(248, 214, 188, 0.38)' : 'rgba(112, 36, 16, 0.3)';
    rctx.fillRect(x, 0, 2.5, 245);
  }
  rctx.strokeStyle = 'rgba(105, 34, 16, 0.22)';
  rctx.lineWidth = 1.5;
  for (let y = 24; y < 245; y += 26) {
    rctx.beginPath();
    rctx.moveTo(0, y);
    rctx.lineTo(256, y);
    rctx.stroke();
  }
  rctx.fillStyle = '#F5EFE2';
  rctx.fillRect(0, 245, 256, 11);
  const terracottaRoofTex = applySRGB(new THREE.CanvasTexture(roofCanvas));
  terracottaRoofTex.wrapS = THREE.RepeatWrapping;
  terracottaRoofTex.wrapT = THREE.ClampToEdgeWrapping;

  const makeColoredRoofTex = (topHex, botHex) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, topHex);
    g.addColorStop(1, botHex);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      ctx.fillStyle = 'rgba(255, 250, 240, 0.24)';
      ctx.fillRect(x, 0, 2, 121);
    }
    ctx.fillStyle = '#F5EFE2';
    ctx.fillRect(0, 121, 128, 7);
    return applySRGB(new THREE.CanvasTexture(c));
  };

  // 2. Heritage Wall & Wooden Colonnade Facade Texture
  const wallCanvas = document.createElement('canvas');
  wallCanvas.width = 256;
  wallCanvas.height = 128;
  const wctx = wallCanvas.getContext('2d');
  wctx.fillStyle = '#F1E6D2';
  wctx.fillRect(0, 0, 256, 128);

  wctx.fillStyle = '#D7C7AE';
  wctx.fillRect(0, 106, 256, 22);
  wctx.fillStyle = '#6A4128';
  wctx.fillRect(0, 0, 256, 14);

  for (let i = 0; i < 5; i += 1) {
    const bx = i * 51.2;
    wctx.fillStyle = '#5D3822';
    wctx.fillRect(bx + 2, 12, 8, 98);
    if (i === 2) {
      wctx.fillStyle = '#822C1E';
      wctx.fillRect(bx + 14, 26, 28, 84);
      wctx.strokeStyle = '#E2C07A';
      wctx.lineWidth = 2.5;
      wctx.strokeRect(bx + 15.5, 27.5, 25, 81);
    } else {
      wctx.fillStyle = '#7A553A';
      wctx.fillRect(bx + 15, 34, 26, 46);
      wctx.strokeStyle = '#EADBC2';
      wctx.lineWidth = 1.8;
      wctx.strokeRect(bx + 16, 35, 24, 44);
      wctx.beginPath();
      wctx.moveTo(bx + 28, 35);
      wctx.lineTo(bx + 28, 79);
      wctx.moveTo(bx + 16, 57);
      wctx.lineTo(bx + 40, 57);
      wctx.stroke();
    }
  }
  wctx.fillStyle = '#5D3822';
  wctx.fillRect(246, 12, 8, 98);
  const heritageWallTex = applySRGB(new THREE.CanvasTexture(wallCanvas));

  // 3. Courtyard Flagstone Tile Texture
  const courtCanvas = document.createElement('canvas');
  courtCanvas.width = 256;
  courtCanvas.height = 256;
  const cctx = courtCanvas.getContext('2d');
  cctx.fillStyle = '#EAE0CD';
  cctx.fillRect(0, 0, 256, 256);
  cctx.strokeStyle = 'rgba(165, 146, 118, 0.35)';
  cctx.lineWidth = 1.5;
  for (let i = 0; i <= 256; i += 24) {
    cctx.beginPath();
    cctx.moveTo(i, 0);
    cctx.lineTo(i, 256);
    cctx.moveTo(0, i);
    cctx.lineTo(256, i);
    cctx.stroke();
  }
  cctx.fillStyle = 'rgba(204, 126, 92, 0.25)';
  cctx.fillRect(92, 16, 72, 224);
  cctx.strokeStyle = '#C6B496';
  cctx.lineWidth = 6;
  cctx.strokeRect(3, 3, 250, 250);
  const courtyardTex = applySRGB(new THREE.CanvasTexture(courtCanvas));

  // 4. Archaeological Excavation Trench Grid Texture (for Di chỉ Giồng Lớn)
  const excCanvas = document.createElement('canvas');
  excCanvas.width = 256;
  excCanvas.height = 256;
  const ectx = excCanvas.getContext('2d');
  ectx.fillStyle = '#C59F6D';
  ectx.fillRect(0, 0, 256, 256);
  ectx.fillStyle = '#B58D5B';
  ectx.fillRect(20, 20, 216, 216);

  // White archaeological survey grid strings (3x3 squares)
  ectx.strokeStyle = 'rgba(252, 248, 238, 0.85)';
  ectx.lineWidth = 2.4;
  for (let g = 20; g <= 236; g += 72) {
    ectx.beginPath();
    ectx.moveTo(g, 16);
    ectx.lineTo(g, 240);
    ectx.moveTo(16, g);
    ectx.lineTo(240, g);
    ectx.stroke();
  }
  const excavationGridTex = applySRGB(new THREE.CanvasTexture(excCanvas));

  // 5. Water ripple ring texture
  const ripCanvas = document.createElement('canvas');
  ripCanvas.width = 128;
  ripCanvas.height = 128;
  const pctx = ripCanvas.getContext('2d');
  pctx.strokeStyle = 'rgba(250, 248, 240, 0.72)';
  pctx.lineWidth = 3;
  pctx.beginPath();
  pctx.arc(64, 64, 52, 0, Math.PI * 2);
  pctx.stroke();
  pctx.strokeStyle = 'rgba(250, 248, 240, 0.38)';
  pctx.lineWidth = 2;
  pctx.beginPath();
  pctx.arc(64, 64, 36, 0, Math.PI * 2);
  pctx.stroke();
  const rippleTex = applySRGB(new THREE.CanvasTexture(ripCanvas));

  return {
    terracottaRoofTex,
    seafoamRoofTex: makeColoredRoofTex('#488A7E', '#336B61'),
    ochreRoofTex: makeColoredRoofTex('#DA9545', '#BE792E'),
    slateRoofTex: makeColoredRoofTex('#4A768F', '#365B71'),
    thatchRoofTex: makeColoredRoofTex('#B98E58', '#966F3F'),
    heritageWallTex,
    courtyardTex,
    excavationGridTex,
    rippleTex,
  };
}

// True 4-sloped Southern Vietnamese Hipped Roof (Mái tứ diện + bờ nóc trắng kem, lit by 3D sun)
function createHippedRoofGroup(width, depth, height, roofTexture, ridgeColor = 0xf5efe2) {
  const group = new THREE.Group();
  const hw = width / 2;
  const hd = depth / 2;
  const ridgeHalf = Math.max(hw * 0.44, hw - hd * 0.82);

  const pFL = [-hw, 0, hd];
  const pFR = [hw, 0, hd];
  const pBR = [hw, 0, -hd];
  const pBL = [-hw, 0, -hd];
  const rL = [-ridgeHalf, height, 0];
  const rR = [ridgeHalf, height, 0];

  const positions = [];
  const uvs = [];

  const pushTri = (a, b, c, ua, ub, uc) => {
    positions.push(...a, ...b, ...c);
    uvs.push(...ua, ...ub, ...uc);
  };

  const uSpanLong = Math.max(1, width / 28);
  const uSpanSide = Math.max(1, depth / 28);

  pushTri(pFL, pFR, rR, [0, 0], [uSpanLong, 0], [uSpanLong * 0.78, 1]);
  pushTri(pFL, rR, rL, [0, 0], [uSpanLong * 0.78, 1], [uSpanLong * 0.22, 1]);

  pushTri(pBR, pBL, rL, [0, 0], [uSpanLong, 0], [uSpanLong * 0.78, 1]);
  pushTri(pBR, rL, rR, [0, 0], [uSpanLong * 0.78, 1], [uSpanLong * 0.22, 1]);

  pushTri(pBL, pFL, rL, [0, 0], [uSpanSide, 0], [uSpanSide * 0.5, 1]);
  pushTri(pFR, pBR, rR, [0, 0], [uSpanSide, 0], [uSpanSide * 0.5, 1]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();

  const roofMesh = new THREE.Mesh(
    geo,
    new THREE.MeshLambertMaterial({ map: roofTexture, side: THREE.DoubleSide })
  );
  group.add(roofMesh);

  const trimMat = new THREE.MeshLambertMaterial({ color: ridgeColor });

  if (ridgeHalf > 0.5) {
    const topRidge = new THREE.Mesh(
      new THREE.BoxGeometry(ridgeHalf * 2 + 2.4, 2.2, 2.2),
      trimMat
    );
    topRidge.position.set(0, height + 0.6, 0);
    group.add(topRidge);
  }

  const addHipRib = (from, to) => {
    const vFrom = new THREE.Vector3(...from);
    const vTo = new THREE.Vector3(...to);
    const len = vFrom.distanceTo(vTo);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, len), trimMat);
    rib.position.copy(vFrom).add(vTo).multiplyScalar(0.5);
    rib.position.y += 0.45;
    rib.lookAt(vTo.x, vTo.y + 0.45, vTo.z);
    group.add(rib);
  };

  addHipRib(pFL, rL);
  addHipRib(pFR, rR);
  addHipRib(pBR, rR);
  addHipRib(pBL, rL);

  return group;
}

// Create a single gouache tree instance (camera-facing plane + soft ground shadow)
function createTreeBillboard(
  treeMaterials,
  shadowMat,
  sharedTreeGeo,
  varietyIdx,
  scale,
  flipX = false
) {
  const group = new THREE.Group();

  const baseW = 46 * scale;
  const baseH = 58 * scale;

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(baseW * 0.36, 14), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.45;
  shadow.renderOrder = 2;
  group.add(shadow);

  const mat = treeMaterials[varietyIdx % treeMaterials.length];
  const plane = new THREE.Mesh(sharedTreeGeo, mat);
  plane.scale.set(flipX ? -baseW : baseW, baseH, 1);
  plane.rotation.order = 'YXZ';
  plane.renderOrder = 5;
  group.add(plane);

  return { group, billboard: plane, baseScaleX: flipX ? -baseW : baseW, baseScaleY: baseH };
}

// Helper to add a warm glowing lantern / bulb + soft camera-facing halo sprite
function createLanternLightNode(
  fxTex,
  nightGlowEntries,
  {
    bulbRadius = 1.6,
    haloSize = 16,
    bulbColor = 0xffbe55,
    dayBodyColor = 0xb53c25,
    phase = 0,
    maxHaloOpacity = 0.85,
  } = {}
) {
  const holder = new THREE.Group();

  const bulbMat = new THREE.MeshBasicMaterial({ color: dayBodyColor });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(bulbRadius, 8, 8), bulbMat);
  holder.add(bulb);

  const haloMat = new THREE.MeshBasicMaterial({
    map: fxTex.haloTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(haloSize, haloSize), haloMat);
  halo.rotation.order = 'YXZ';
  halo.renderOrder = 18;
  holder.add(halo);

  nightGlowEntries.push({
    type: 'lantern',
    bulbMat,
    dayColor: new THREE.Color(dayBodyColor),
    litColor: new THREE.Color(bulbColor),
    halo,
    haloMat,
    maxHaloOpacity,
    phase,
  });

  return holder;
}

// 1. BESPOKE MODEL #4: Sculpted Multi-Peak 3D Terrain for Núi Nứa (183m) & Bà Trao Ridge
function buildNuiNuaMassifAndSummit(
  parent,
  toLocal,
  treeMaterials,
  shadowMat,
  sharedTreeGeo,
  treeBillboards,
  uprightBadges,
  fxTex
) {
  const center = toLocal(107.090508, 10.455012);
  const hillGroup = new THREE.Group();
  hillGroup.position.set(center.x, 0, center.z);

  const RX = 590;
  const RZ = 710;

  // Dramatic multi-peak sculpted 3D terrain: Main Núi Nứa Peak (183m -> 265 visual relief),
  // Bà Trao Northern Ridge, Western Saddle Spur, and Eastern Nhà Lớn Cliff Shoulder
  const peaks = [
    { px: 0, pz: 0, rx: 410, rz: 490, h: 252 },
    { px: -105, pz: -265, rx: 285, rz: 320, h: 162 },
    { px: -225, pz: 95, rx: 265, rz: 295, h: 132 },
    { px: 205, pz: 42, rx: 245, rz: 260, h: 98 },
    { px: 45, pz: 240, rx: 220, rz: 220, h: 86 },
  ];

  const elevationAt = (lx, lz) => {
    const nx = lx / RX;
    const nz = lz / RZ;
    const outerR2 = nx * nx + nz * nz;
    if (outerR2 >= 1) return 0;

    let hSum = 0;
    for (let i = 0; i < peaks.length; i += 1) {
      const p = peaks[i];
      const dx = (lx - p.px) / p.rx;
      const dz = (lz - p.pz) / p.rz;
      const d2 = dx * dx + dz * dz;
      if (d2 < 1) {
        const bell = 0.5 * (1 + Math.cos(Math.PI * Math.sqrt(d2)));
        hSum = Math.max(hSum, p.h * Math.pow(bell, 1.02));
        hSum += p.h * 0.14 * Math.pow(bell, 1.55);
      }
    }

    const outerFade = Math.pow(0.5 * (1 + Math.cos(Math.PI * Math.sqrt(outerR2))), 0.6);
    const ridgeCrease =
      1 +
      0.13 * Math.sin(lx * 0.016 + lz * 0.011) +
      0.08 * Math.cos(lz * 0.021 - lx * 0.013);
    return Math.min(285, hSum * outerFade * ridgeCrease);
  };

  // High-res radial heightfield mesh (42 rings x 76 segments) with crisp directional normals & rock strata
  const rings = 42;
  const segs = 76;
  const positions = [];
  const colors = [];
  const indices = [];

  const cBase = new THREE.Color('#B8D69E');
  const cLower = new THREE.Color('#7FAF60');
  const cMid = new THREE.Color('#538544');
  const cUpper = new THREE.Color('#3C6B3B');
  const cRock = new THREE.Color('#8D8C73');
  const cCrown = new THREE.Color('#ABA48C');
  const tmpColor = new THREE.Color();

  const pushElevationColor = (h, radialT) => {
    const hn = Math.min(1, h / 252);
    if (hn < 0.2) {
      tmpColor.copy(cBase).lerp(cLower, hn / 0.2);
    } else if (hn < 0.48) {
      tmpColor.copy(cLower).lerp(cMid, (hn - 0.2) / 0.28);
    } else if (hn < 0.72) {
      tmpColor.copy(cMid).lerp(cUpper, (hn - 0.48) / 0.24);
    } else if (hn < 0.88) {
      tmpColor.copy(cUpper).lerp(cRock, (hn - 0.72) / 0.16);
    } else {
      tmpColor.copy(cRock).lerp(cCrown, (hn - 0.88) / 0.12);
    }
    const alpha =
      radialT > 0.82 ? Math.max(0, 0.98 * (1 - (radialT - 0.82) / 0.18)) : 0.98;
    colors.push(tmpColor.r, tmpColor.g, tmpColor.b, alpha);
  };

  const hCenter = elevationAt(0, 0);
  positions.push(0, hCenter, 0);
  pushElevationColor(hCenter, 0);

  for (let ir = 1; ir <= rings; ir += 1) {
    const t = ir / rings;
    for (let is = 0; is < segs; is += 1) {
      const a = (is / segs) * Math.PI * 2;
      const wobble = 1 + 0.055 * Math.sin(a * 3 + 0.6) + 0.035 * Math.cos(a * 5 - 0.4);
      const lx = Math.cos(a) * RX * t * wobble;
      const lz = Math.sin(a) * RZ * t * wobble;
      const ly = elevationAt(lx, lz);
      positions.push(lx, ly, lz);
      pushElevationColor(ly, t);
    }
  }

  for (let is = 0; is < segs; is += 1) {
    const next = (is + 1) % segs;
    indices.push(0, 1 + next, 1 + is);
  }
  for (let ir = 1; ir < rings; ir += 1) {
    const rowA = 1 + (ir - 1) * segs;
    const rowB = 1 + ir * segs;
    for (let is = 0; is < segs; is += 1) {
      const next = (is + 1) % segs;
      indices.push(rowA + is, rowA + next, rowB + is);
      indices.push(rowA + next, rowB + next, rowB + is);
    }
  }

  const moundGeo = new THREE.BufferGeometry();
  moundGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  moundGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  moundGeo.setIndex(indices);
  moundGeo.computeVertexNormals();

  const moundMat = new THREE.MeshLambertMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: true,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  const moundMesh = new THREE.Mesh(moundGeo, moundMat);
  moundMesh.renderOrder = 1;
  hillGroup.add(moundMesh);

  // 3D Draped Topographic Contour Rings hugging the steep sculpted slopes
  const contourMat = new THREE.LineBasicMaterial({
    color: 0x3f5e36,
    transparent: true,
    opacity: 0.55,
  });
  [0.18, 0.34, 0.5, 0.66, 0.8].forEach((ringRatio) => {
    const pts = [];
    const cSegs = 68;
    for (let i = 0; i < cSegs; i += 1) {
      const a = (i / cSegs) * Math.PI * 2;
      const wobble = 1 + 0.055 * Math.sin(a * 3 + 0.6) + 0.035 * Math.cos(a * 5 - 0.4);
      const lx = Math.cos(a) * RX * ringRatio * wobble;
      const lz = Math.sin(a) * RZ * ringRatio * wobble;
      pts.push(new THREE.Vector3(lx, elevationAt(lx, lz) + 1.4, lz));
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const loop = new THREE.LineLoop(lineGeo, contourMat);
    loop.renderOrder = 2;
    hillGroup.add(loop);
  });

  // Dramatic Granite Cliff Outcrops & Faceted Boulders across main peak & ridges
  const rockMat = new THREE.MeshLambertMaterial({ color: 0xa49b87, flatShading: true });
  const darkRockMat = new THREE.MeshLambertMaterial({ color: 0x7b7867, flatShading: true });
  const mossRockMat = new THREE.MeshLambertMaterial({ color: 0x6f8560, flatShading: true });
  [
    [0, 0, 34, 24, 28, rockMat],
    [-26, 16, 24, 18, 20, darkRockMat],
    [24, -14, 26, 19, 22, rockMat],
    [16, 30, 18, 12, 16, mossRockMat],
    [-98, -255, 28, 20, 24, darkRockMat],
    [-76, -238, 19, 14, 18, rockMat],
    [-218, 92, 22, 15, 19, mossRockMat],
    [196, 38, 18, 13, 16, mossRockMat],
  ].forEach(([rx, rz, sx, sy, sz, mat]) => {
    const baseH = elevationAt(rx, rz);
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat);
    boulder.scale.set(sx, sy, sz);
    boulder.rotation.set(rx * 0.03, rz * 0.05, 0.25);
    boulder.position.set(rx, baseH + sy * 0.28, rz);
    boulder.renderOrder = 3;
    hillGroup.add(boulder);
  });

  // Sculpted 3D shaded canopy mounds hugging steep ridges for rich volumetric mass
  const canopyPalette = [0x4c7840, 0x3b6637, 0x638e4a, 0x2f5932];
  const bushRng = createSeededRng(1845);
  for (let i = 0; i < 34; i += 1) {
    const a = i * 2.39996 + (bushRng() - 0.5) * 0.3;
    const r = 0.16 + Math.sqrt((i + 0.5) / 34) * 0.62;
    const bx = Math.cos(a) * RX * r;
    const bz = Math.sin(a) * RZ * r;
    const by = elevationAt(bx, bz);
    const sr = 26 + bushRng() * 22;
    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1, 1),
      new THREE.MeshLambertMaterial({
        color: canopyPalette[i % canopyPalette.length],
        flatShading: true,
      })
    );
    bush.scale.set(sr * 1.15, sr * 0.62, sr);
    bush.position.set(bx, by + sr * 0.14, bz);
    bush.rotation.y = bushRng() * Math.PI;
    bush.renderOrder = 2;
    hillGroup.add(bush);
  }

  // Subtle 3D Summit Crest Marker (▲ NÚI NỨA · 183m)
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x6b533b });
  const summitPole = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 28, 6), poleMat);
  summitPole.position.set(0, hCenter + 22, 0);
  hillGroup.add(summitPole);

  const badgeMat = new THREE.MeshBasicMaterial({
    map: fxTex.summitBadgeTex,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const badgePlane = new THREE.Mesh(new THREE.PlaneGeometry(82, 24), badgeMat);
  badgePlane.position.set(0, hCenter + 42, 0);
  badgePlane.rotation.order = 'YXZ';
  badgePlane.renderOrder = 16;
  hillGroup.add(badgePlane);
  uprightBadges.push(badgePlane);

  // Dense 144-tree multi-species gouache forest draped across all peaks & ridges
  const rng = createSeededRng(1830);
  const count = 144;
  for (let i = 0; i < count; i += 1) {
    const goldenAngle = i * 2.399963 + (rng() - 0.5) * 0.22;
    const normR = 0.08 + Math.sqrt((i + 0.4) / count) * 0.86;
    const lx = Math.cos(goldenAngle) * RX * normR * (0.94 + rng() * 0.1);
    const lz = Math.sin(goldenAngle) * RZ * normR * (0.94 + rng() * 0.1);
    if (lx * lx + lz * lz < 34 * 34) continue;
    const ly = elevationAt(lx, lz);

    const varietyPool = normR < 0.46 ? [0, 1, 2, 2, 1] : [0, 0, 1, 2, 3];
    const variety = varietyPool[Math.floor(rng() * varietyPool.length)];
    const scale = 1.15 + rng() * 0.62;
    const flipX = rng() > 0.5;

    const tree = createTreeBillboard(
      treeMaterials,
      shadowMat,
      sharedTreeGeo,
      variety,
      scale,
      flipX
    );
    tree.group.position.set(lx, ly, lz);
    hillGroup.add(tree.group);
    treeBillboards.push(tree);
  }

  parent.add(hillGroup);
}

// 2. BESPOKE MODEL #1: Nhà Lớn Long Sơn (Multi-courtyard heritage compound + sunset lanterns)
function buildNhaLonLandmark(
  parent,
  toLocal,
  archTex,
  fxTex,
  treeMaterials,
  shadowMat,
  sharedTreeGeo,
  treeBillboards,
  nightGlowEntries
) {
  const pos = toLocal(107.096236, 10.454398);
  const group = new THREE.Group();
  group.position.set(pos.x, 0, pos.z);
  group.rotation.y = 0.24;

  const groundShadow = new THREE.Mesh(new THREE.CircleGeometry(142, 24), shadowMat);
  groundShadow.rotation.x = -Math.PI / 2;
  groundShadow.scale.set(1.12, 0.9, 1);
  groundShadow.position.y = 0.35;
  groundShadow.renderOrder = 2;
  group.add(groundShadow);

  // Stepped main courtyard stone plinth + upper rear sanctuary terrace
  const plinthSideMat = new THREE.MeshLambertMaterial({ color: 0xd6c7ae });
  const plinthTopMat = new THREE.MeshLambertMaterial({ map: archTex.courtyardTex });
  const plinthMats = [
    plinthSideMat,
    plinthSideMat,
    plinthTopMat,
    plinthSideMat,
    plinthSideMat,
    plinthSideMat,
  ];
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(188, 5, 152), plinthMats);
  plinth.position.y = 2.5;
  group.add(plinth);

  const rearTerrace = new THREE.Mesh(
    new THREE.BoxGeometry(118, 3.5, 44),
    new THREE.MeshLambertMaterial({ color: 0xdfd2bc })
  );
  rearTerrace.position.set(0, 6.5, -48);
  group.add(rearTerrace);

  // Perimeter courtyard walls + terracotta tile caps
  const wallMat = new THREE.MeshLambertMaterial({ color: 0xf3ead8 });
  const wallCapMat = new THREE.MeshLambertMaterial({ color: 0xc85836 });

  const addPerimeterSegment = (w, d, x, z) => {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(w, 6.5, d), wallMat);
    seg.position.set(x, 8.2, z);
    group.add(seg);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 1.5, d + 1.4), wallCapMat);
    cap.position.set(x, 12, z);
    group.add(cap);
  };

  addPerimeterSegment(178, 3.2, 0, -72);
  addPerimeterSegment(3.2, 144, -89, 0);
  addPerimeterSegment(3.2, 144, 89, 0);
  addPerimeterSegment(62, 3.2, -58, 72);
  addPerimeterSegment(62, 3.2, 58, 72);

  // Cổng Tam Quan (front ceremonial three-arch gate with double-tier roof & hanging lanterns)
  const gatePillarMat = new THREE.MeshLambertMaterial({ color: 0xf5efe2 });
  [-21, -8, 8, 21].forEach((gx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 17, 3.8), gatePillarMat);
    pillar.position.set(gx, 13.5, 72);
    group.add(pillar);
  });
  const gateSideRoofL = createHippedRoofGroup(17, 10, 6.5, archTex.terracottaRoofTex);
  gateSideRoofL.position.set(-14.5, 19.5, 72);
  group.add(gateSideRoofL);

  const gateSideRoofR = createHippedRoofGroup(17, 10, 6.5, archTex.terracottaRoofTex);
  gateSideRoofR.position.set(14.5, 19.5, 72);
  group.add(gateSideRoofR);

  const gateMainRoof = createHippedRoofGroup(24, 12, 9.5, archTex.terracottaRoofTex);
  gateMainRoof.position.set(0, 22, 72);
  group.add(gateMainRoof);

  // Shared glowing window/doorway material for sunset warmth inside Nhà Lớn halls
  const windowGlowMat = new THREE.MeshBasicMaterial({
    color: 0x6e482f,
  });
  nightGlowEntries.push({
    type: 'window',
    mat: windowGlowMat,
    dayColor: new THREE.Color(0x6e482f),
    litColor: new THREE.Color(0xffbd59),
  });

  const facadeMat = new THREE.MeshLambertMaterial({ map: archTex.heritageWallTex });
  const sideStuccoMat = new THREE.MeshLambertMaterial({ color: 0xeadec8 });
  const pillarMat = new THREE.MeshLambertMaterial({ color: 0x5c3923 });

  const addHeritageHall = (w, h, d, x, baseY, z, roofOverhang = 10, roofH = 19) => {
    const hallGroup = new THREE.Group();
    hallGroup.position.set(x, baseY, z);

    const bodyMats = [
      sideStuccoMat,
      sideStuccoMat,
      sideStuccoMat,
      sideStuccoMat,
      facadeMat,
      facadeMat,
    ];
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMats);
    body.position.y = h / 2;
    hallGroup.add(body);

    // Warm window panels along front & back verandas (glow golden at sunset)
    [-w * 0.26, 0, w * 0.26].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.13, h * 0.44, d + 0.6), windowGlowMat);
      win.position.set(wx, h * 0.46, 0);
      hallGroup.add(win);
    });

    const cols = 5;
    for (let i = 0; i < cols; i += 1) {
      const px = -w * 0.44 + (i / (cols - 1)) * (w * 0.88);
      const col = new THREE.Mesh(new THREE.BoxGeometry(2.3, h, 2.3), pillarMat);
      col.position.set(px, h / 2, d / 2 + 2.6);
      hallGroup.add(col);
    }

    const roof = createHippedRoofGroup(
      w + roofOverhang * 2,
      d + roofOverhang * 1.8,
      roofH,
      archTex.terracottaRoofTex
    );
    roof.position.y = h - 0.5;
    hallGroup.add(roof);

    group.add(hallGroup);
  };

  // Multi-courtyard compound: Nhà Tiền Hiền, Chánh Điện, Nhà Hội / Trường Học wings & Khu Lăng Ông Trần
  addHeritageHall(78, 18, 32, 0, 5, 26, 9, 16);
  addHeritageHall(94, 23, 38, 0, 5, -14, 11, 21);
  addHeritageHall(54, 17, 24, 0, 8.2, -50, 7, 14);
  addHeritageHall(24, 16, 68, -64, 5, 4, 6, 12.5);
  addHeritageHall(24, 16, 68, 64, 5, 4, 6, 12.5);

  // Courtyard hanging red-gold lanterns (glow warmly at Hoàng hôn Chà Và!)
  const lanternCoords = [
    [-8, 17, 75],
    [8, 17, 75],
    [-26, 17, 46],
    [26, 17, 46],
    [-34, 19, 8],
    [34, 19, 8],
    [-46, 16, 32],
    [46, 16, 32],
    [-22, 20, -34],
    [22, 20, -34],
  ];
  lanternCoords.forEach(([lx, ly, lz], idx) => {
    const lantern = createLanternLightNode(fxTex, nightGlowEntries, {
      bulbRadius: 1.7,
      haloSize: 22,
      bulbColor: 0xffb84d,
      dayBodyColor: 0xc23b24,
      phase: idx * 0.7,
      maxHaloOpacity: 0.9,
    });
    lantern.position.set(lx, ly, lz);
    group.add(lantern);
  });

  // Soft warm courtyard floor glow pool at sunset
  const courtGlowMat = new THREE.MeshBasicMaterial({
    map: fxTex.haloTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const courtGlow = new THREE.Mesh(new THREE.PlaneGeometry(135, 115), courtGlowMat);
  courtGlow.rotation.x = -Math.PI / 2;
  courtGlow.position.set(0, 5.3, 14);
  courtGlow.renderOrder = 4;
  group.add(courtGlow);
  nightGlowEntries.push({
    type: 'reflection',
    mat: courtGlowMat,
    maxOpacity: 0.42,
    phase: 0.3,
  });

  // Courtyard & perimeter heritage banyan / olive trees
  const gardenSpots = [
    [-104, 58, 0, 0.94, false],
    [-96, -58, 3, 1.08, true],
    [102, 54, 0, 0.98, true],
    [104, -38, 1, 1.04, false],
    [-44, 84, 0, 0.86, false],
    [46, 82, 1, 0.84, true],
    [0, -92, 3, 1.15, false],
  ];
  const cosR = Math.cos(0.24);
  const sinR = Math.sin(0.24);
  gardenSpots.forEach(([lx, lz, variety, sc, flip]) => {
    const wx = pos.x + lx * cosR + lz * sinR;
    const wz = pos.z - lx * sinR + lz * cosR;
    const tree = createTreeBillboard(treeMaterials, shadowMat, sharedTreeGeo, variety, sc, flip);
    tree.group.position.set(wx, 0, wz);
    parent.add(tree.group);
    treeBillboards.push(tree);
  });

  parent.add(group);
}

// 3. BESPOKE MODEL #2: Di chỉ khảo cổ Giồng Lớn (Golden-sand mound + timber shelter + excavation grid + Óc Eo gold glow)
function buildDiChiGiongLon(
  parent,
  toLocal,
  archTex,
  fxTex,
  treeMaterials,
  shadowMat,
  sharedTreeGeo,
  treeBillboards,
  ocEoGlowEntries
) {
  const pos = toLocal(107.070176, 10.449422);
  const siteGroup = new THREE.Group();
  siteGroup.position.set(pos.x, 0, pos.z);

  // Sculpted golden-sand mound (giồng cát cổ cao giữa vùng rừng ngập mặn)
  const RX = 185;
  const RZ = 148;
  const DUNE_H = 18;
  const duneElev = (lx, lz) => {
    const nx = lx / RX;
    const nz = lz / RZ;
    const r2 = nx * nx + nz * nz;
    if (r2 >= 1) return 0;
    const bell = 0.5 * (1 + Math.cos(Math.PI * Math.sqrt(r2)));
    // Flat plateau on top for excavation pavilion
    return DUNE_H * Math.min(1, Math.pow(bell, 0.88) * 1.12);
  };

  const rings = 18;
  const segs = 44;
  const positions = [0, duneElev(0, 0), 0];
  const cTop = new THREE.Color('#EAD3A3');
  const cSlope = new THREE.Color('#DFC28C');
  const cEdge = new THREE.Color('#C4DDA9');
  const tmp = new THREE.Color();
  const colors = [cTop.r, cTop.g, cTop.b, 0.96];
  const indices = [];

  for (let ir = 1; ir <= rings; ir += 1) {
    const t = ir / rings;
    for (let is = 0; is < segs; is += 1) {
      const a = (is / segs) * Math.PI * 2;
      const w = 1 + 0.06 * Math.sin(a * 3 + 1.2) + 0.04 * Math.cos(a * 4 - 0.5);
      const lx = Math.cos(a) * RX * t * w;
      const lz = Math.sin(a) * RZ * t * w;
      positions.push(lx, duneElev(lx, lz), lz);

      tmp
        .copy(cTop)
        .lerp(cSlope, Math.min(1, t * 1.4))
        .lerp(cEdge, Math.max(0, (t - 0.55) / 0.45));
      const alpha = t > 0.76 ? Math.max(0, 0.96 * (1 - (t - 0.76) / 0.24)) : 0.96;
      colors.push(tmp.r, tmp.g, tmp.b, alpha);
    }
  }
  for (let is = 0; is < segs; is += 1) {
    indices.push(0, 1 + ((is + 1) % segs), 1 + is);
  }
  for (let ir = 1; ir < rings; ir += 1) {
    const rA = 1 + (ir - 1) * segs;
    const rB = 1 + ir * segs;
    for (let is = 0; is < segs; is += 1) {
      const next = (is + 1) % segs;
      indices.push(rA + is, rA + next, rB + is);
      indices.push(rA + next, rB + next, rB + is);
    }
  }

  const duneGeo = new THREE.BufferGeometry();
  duneGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  duneGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  duneGeo.setIndex(indices);
  duneGeo.computeVertexNormals();

  const duneMesh = new THREE.Mesh(
    duneGeo,
    new THREE.MeshLambertMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
    })
  );
  duneMesh.renderOrder = 1;
  siteGroup.add(duneMesh);

  const topY = duneElev(0, 0);

  // Excavation Grid Trench (Hố khai quật 544 m² + ô lưới khảo cổ + mộ nồi gốm)
  const trenchRim = new THREE.Mesh(
    new THREE.BoxGeometry(64, 3.2, 50),
    new THREE.MeshLambertMaterial({ color: 0xd5b581 })
  );
  trenchRim.position.set(0, topY + 1.2, 0);
  siteGroup.add(trenchRim);

  const gridPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(56, 42),
    new THREE.MeshLambertMaterial({ map: archTex.excavationGridTex })
  );
  gridPlane.rotation.x = -Math.PI / 2;
  gridPlane.position.set(0, topY + 2.95, 0);
  siteGroup.add(gridPlane);

  // White corner survey stakes around the excavation trench
  const stakeMat = new THREE.MeshLambertMaterial({ color: 0xf7f2e6 });
  [
    [-28, -21],
    [0, -21],
    [28, -21],
    [-28, 21],
    [0, 21],
    [28, 21],
  ].forEach(([sx, sz]) => {
    const stake = new THREE.Mesh(new THREE.BoxGeometry(1.5, 5, 1.5), stakeMat);
    stake.position.set(sx, topY + 4.2, sz);
    siteGroup.add(stake);
  });

  // Miniature terracotta pottery burial jars (8 mộ nồi gốm) + 3 National Treasure Gold Masks (Ba mặt nạ vàng Óc Eo)
  const jarMat = new THREE.MeshLambertMaterial({ color: 0xb55737 });
  [
    [-16, -9],
    [-14, 10],
    [16, -10],
    [18, 9],
  ].forEach(([jx, jz]) => {
    const jar = new THREE.Mesh(new THREE.SphereGeometry(2.6, 10, 8), jarMat);
    jar.scale.set(1, 1.15, 1);
    jar.position.set(jx, topY + 4.2, jz);
    siteGroup.add(jar);
  });

  const goldMat = new THREE.MeshBasicMaterial({ color: 0xffd55a });
  [-7, 0, 7].forEach((gx) => {
    const pedestal = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 2.4, 3.6),
      new THREE.MeshLambertMaterial({ color: 0x6e4e35 })
    );
    pedestal.position.set(gx, topY + 3.8, 0);
    siteGroup.add(pedestal);

    const maskArtifact = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.8, 2.4), goldMat);
    maskArtifact.position.set(gx, topY + 5.3, 0);
    siteGroup.add(maskArtifact);
  });

  // Subtle warm golden Óc Eo artifact glow hovering over the three gold mask pedestals
  const goldAuraMat = new THREE.MeshBasicMaterial({
    map: fxTex.haloTex,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const goldAura = new THREE.Mesh(new THREE.PlaneGeometry(46, 36), goldAuraMat);
  goldAura.rotation.x = -Math.PI / 2;
  goldAura.position.set(0, topY + 5.8, 0);
  goldAura.renderOrder = 12;
  siteGroup.add(goldAura);

  const goldBeaconHaloMat = new THREE.MeshBasicMaterial({
    map: fxTex.haloTex,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const goldBeaconHalo = new THREE.Mesh(new THREE.PlaneGeometry(28, 28), goldBeaconHaloMat);
  goldBeaconHalo.position.set(0, topY + 11, 0);
  goldBeaconHalo.rotation.order = 'YXZ';
  goldBeaconHalo.renderOrder = 17;
  siteGroup.add(goldBeaconHalo);

  ocEoGlowEntries.push({
    groundMat: goldAuraMat,
    haloMesh: goldBeaconHalo,
    haloMat: goldBeaconHaloMat,
  });

  // Open-Sided Timber Heritage Conservation Shelter (Nhà mái che di chỉ khảo cổ)
  const timberPostMat = new THREE.MeshLambertMaterial({ color: 0x5f3e28 });
  [
    [-34, -25],
    [0, -25],
    [34, -25],
    [-34, 25],
    [0, 25],
    [34, 25],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(2.6, 18, 2.6), timberPostMat);
    post.position.set(px, topY + 10, pz);
    siteGroup.add(post);
  });

  const shelterRoof = createHippedRoofGroup(82, 62, 13.5, archTex.thatchRoofTex);
  shelterRoof.position.set(0, topY + 18.5, 0);
  siteGroup.add(shelterRoof);

  // Wooden heritage boardwalk leading up the sand mound from the East
  const plankMat = new THREE.MeshLambertMaterial({ color: 0x8d6542 });
  for (let step = 0; step < 8; step += 1) {
    const bx = 42 + step * 13;
    const bz = 14 + step * 4;
    const by = duneElev(bx, bz);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(12.5, 1.4, 7.5), plankMat);
    seg.position.set(bx, by + 2.1, bz);
    seg.rotation.y = -0.28;
    siteGroup.add(seg);
  }

  // Crescent of coastal mangrove trees embracing the golden sand mound
  const rng = createSeededRng(2003);
  for (let i = 0; i < 18; i += 1) {
    const a = -Math.PI * 0.85 + (i / 17) * Math.PI * 1.48;
    const dist = 0.72 + (rng() * 0.28);
    const lx = Math.cos(a) * RX * dist;
    const lz = Math.sin(a) * RZ * dist;
    const variety = i % 3 === 0 ? 3 : 4;
    const sc = 0.94 + rng() * 0.36;
    const tree = createTreeBillboard(
      treeMaterials,
      shadowMat,
      sharedTreeGeo,
      variety,
      sc,
      rng() > 0.5
    );
    tree.group.position.set(pos.x + lx, duneElev(lx, lz), pos.z + lz);
    parent.add(tree.group);
    treeBillboards.push(tree);
  }

  parent.add(siteGroup);
}

// 4. BESPOKE MODEL #5: Rừng Đước Ngập Mặn (Winding tidal creek + timber eco-walkway + animated 3D circling white egrets!)
function buildRungDuocAndEgrets(
  parent,
  toLocal,
  archTex,
  treeMaterials,
  shadowMat,
  sharedTreeGeo,
  treeBillboards
) {
  const center = toLocal(107.09095, 10.47438);
  const ecoGroup = new THREE.Group();
  ecoGroup.position.set(center.x, 0, center.z);

  // Alluvial mudflat islands & winding tidal creek channel
  const mudflatMat = new THREE.MeshLambertMaterial({ color: 0xa68e6e });
  const lushBankMat = new THREE.MeshLambertMaterial({ color: 0x9ec488 });
  const tidalWaterMat = new THREE.MeshLambertMaterial({ color: 0x7ab4b5 });

  [
    [-68, -18, 128, 86, 0.2, lushBankMat],
    [76, 22, 134, 92, -0.18, lushBankMat],
    [-12, 68, 110, 64, 0.12, mudflatMat],
  ].forEach(([bx, bz, rx, rz, rot, mat]) => {
    const bank = new THREE.Mesh(new THREE.CylinderGeometry(rx * 0.88, rx, 2.6, 24), mat);
    bank.scale.set(1, 1, rz / rx);
    bank.rotation.y = rot;
    bank.position.set(bx, 1.1, bz);
    ecoGroup.add(bank);
  });

  // Sinuous celadon tidal channel winding between the mangrove banks
  const creekPts = [
    [-180, -85],
    [-105, -48],
    [-35, -14],
    [18, 12],
    [78, -16],
    [148, -42],
  ];
  for (let i = 0; i < creekPts.length - 1; i += 1) {
    const [x0, z0] = creekPts[i];
    const [x1, z1] = creekPts[i + 1];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const channelSeg = new THREE.Mesh(
      new THREE.BoxGeometry(len + 14, 0.9, 32),
      tidalWaterMat
    );
    channelSeg.position.set((x0 + x1) * 0.5, 1.45, (z0 + z1) * 0.5);
    channelSeg.rotation.y = -Math.atan2(dz, dx);
    ecoGroup.add(channelSeg);
  }

  // Winding Elevated Timber Eco-Walkway (Cầu gỗ sinh thái xuyên rừng đước) + Observation Pavilion
  const boardwalkMat = new THREE.MeshLambertMaterial({ color: 0x936943 });
  const railPostMat = new THREE.MeshLambertMaterial({ color: 0x5c3e26 });
  const walkPts = [
    [-118, 42],
    [-68, 22],
    [-22, 4],
    [22, -8],
    [66, 14],
    [104, 34],
  ];
  for (let i = 0; i < walkPts.length - 1; i += 1) {
    const [x0, z0] = walkPts[i];
    const [x1, z1] = walkPts[i + 1];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const seg = new THREE.Group();
    seg.position.set((x0 + x1) * 0.5, 5.4, (z0 + z1) * 0.5);
    seg.rotation.y = -Math.atan2(dz, dx);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(len + 2, 1.2, 8.2), boardwalkMat);
    seg.add(deck);

    [-len * 0.35, len * 0.35].forEach((px) => {
      [-3.4, 3.4].forEach((pz) => {
        const piling = new THREE.Mesh(new THREE.BoxGeometry(1.3, 6.2, 1.3), railPostMat);
        piling.position.set(px, -2.4, pz);
        seg.add(piling);
      });
    });

    ecoGroup.add(seg);
  }

  // Hexagonal Timber Eco-Pavilion (Chòi gỗ ngắm rừng đước & đàn cò)
  const pavPos = { x: 22, z: -8 };
  const pavDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(16, 16, 1.8, 6),
    boardwalkMat
  );
  pavDeck.position.set(pavPos.x, 5.8, pavPos.z);
  ecoGroup.add(pavDeck);

  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.BoxGeometry(1.6, 14, 1.6), railPostMat);
    post.position.set(pavPos.x + Math.cos(a) * 13, 12.2, pavPos.z + Math.sin(a) * 13);
    ecoGroup.add(post);
  }
  const pavRoof = new THREE.Mesh(
    new THREE.ConeGeometry(20, 10.5, 6),
    new THREE.MeshLambertMaterial({ map: archTex.thatchRoofTex })
  );
  pavRoof.position.set(pavPos.x, 23.5, pavPos.z);
  ecoGroup.add(pavRoof);

  // Dense Mangrove Prop-Root Trees around Rừng Đước + auxiliary coastal groves
  const rng = createSeededRng(2026);
  const zones = [
    { lng: 107.09095, lat: 10.47438, rx: 270, rz: 185, count: 34, varieties: [4, 4, 4, 3, 0] },
    { lng: 107.1035, lat: 10.4615, rx: 170, rz: 130, count: 11, varieties: [4, 0, 1] },
    { lng: 107.1285, lat: 10.4415, rx: 190, rz: 145, count: 12, varieties: [0, 1, 3, 4] },
  ];

  zones.forEach((zone, zIdx) => {
    const zCenter = toLocal(zone.lng, zone.lat);
    for (let i = 0; i < zone.count; i += 1) {
      const angle = i * 2.39996 + (rng() - 0.5) * 0.3;
      const r = 0.16 + Math.sqrt((i + 0.5) / zone.count) * 0.84;
      const lx = Math.cos(angle) * zone.rx * r;
      const lz = Math.sin(angle) * zone.rz * r;
      // Leave breathing room around the central observation pavilion
      if (zIdx === 0 && Math.hypot(lx - pavPos.x, lz - pavPos.z) < 26) continue;
      const variety = zone.varieties[Math.floor(rng() * zone.varieties.length)];
      const scale = 0.98 + rng() * 0.44;
      const tree = createTreeBillboard(
        treeMaterials,
        shadowMat,
        sharedTreeGeo,
        variety,
        scale,
        rng() > 0.5
      );
      tree.group.position.set(zCenter.x + lx, zIdx === 0 ? 1.8 : 0, zCenter.z + lz);
      parent.add(tree.group);
      treeBillboards.push(tree);
    }
  });

  // Animated 3D White Egrets (Đàn cò trắng sải cánh bay lượn trên tán rừng đước!)
  const egretWhiteMat = new THREE.MeshLambertMaterial({
    color: 0xfcfaf2,
    side: THREE.DoubleSide,
  });
  const egretBeakMat = new THREE.MeshBasicMaterial({ color: 0xe89b3c });

  // Wing geometry pivoted along inner shoulder edge (x = 0 -> +wingSpan)
  const wingGeoL = new THREE.BufferGeometry();
  wingGeoL.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [0, 0, 2.2, 8.5, 0.4, -0.8, 0, 0, -2.6, 8.5, 0.4, -0.8, 13.5, 0.1, -2.8, 3.8, 0, -2.2],
      3
    )
  );
  wingGeoL.computeVertexNormals();

  const wingGeoR = new THREE.BufferGeometry();
  wingGeoR.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [0, 0, -2.6, -8.5, 0.4, -0.8, 0, 0, 2.2, -8.5, 0.4, -0.8, -3.8, 0, -2.2, -13.5, 0.1, -2.8],
      3
    )
  );
  wingGeoR.computeVertexNormals();

  const egrets = [];
  for (let i = 0; i < 7; i += 1) {
    const bird = new THREE.Group();

    const body = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9.5, 6), egretWhiteMat);
    body.rotation.x = Math.PI / 2;
    bird.add(body);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.6, 5), egretBeakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.z = 5.8;
    bird.add(beak);

    const wingL = new THREE.Mesh(wingGeoL, egretWhiteMat);
    const wingR = new THREE.Mesh(wingGeoR, egretWhiteMat);
    bird.add(wingL);
    bird.add(wingR);

    ecoGroup.add(bird);
    egrets.push({
      group: bird,
      wingL,
      wingR,
      rx: 105 + (i % 3) * 34,
      rz: 74 + (i % 2) * 28,
      alt: 58 + (i % 4) * 8,
      speed: 0.34 + (i % 3) * 0.05,
      phase: (i / 7) * Math.PI * 2,
      flapSpeed: 6.2 + (i % 3) * 0.9,
    });
  }

  parent.add(ecoGroup);
  return egrets;
}

// 5. BESPOKE MODELS #3 & #6: Cầu Chà Và (multi-span + sunset streetlights + animated wooden ferries) & Làng Bè Sông Chà Và (8 rafts + oyster racks + string lights)
function buildBridgeRaftsAndFerries(parent, toLocal, archTex, fxTex, nightGlowEntries) {
  const bridgePos = toLocal(107.117724, 10.451889);
  const bridgeAngle = -0.35;
  const bridge = new THREE.Group();
  bridge.position.set(bridgePos.x, 0, bridgePos.z);
  bridge.rotation.y = bridgeAngle;

  const spanLength = 350;
  const segments = 13;
  const segLen = spanLength / segments;

  const deckMat = new THREE.MeshLambertMaterial({ color: 0xf1e7d6 });
  const roadMat = new THREE.MeshLambertMaterial({ color: 0xe2c79e });
  const railMat = new THREE.MeshLambertMaterial({ color: 0xc85a38 });
  const trimMat = new THREE.MeshLambertMaterial({ color: 0xf7f2e6 });
  const pierMat = new THREE.MeshLambertMaterial({ color: 0xc7bfb0 });
  const lampPostMat = new THREE.MeshLambertMaterial({ color: 0x5c6468 });

  const waterRipples = [];

  for (let i = 0; i < segments; i += 1) {
    const t0 = i / segments - 0.5;
    const t1 = (i + 1) / segments - 0.5;
    const tm = (t0 + t1) * 0.5;
    const x = tm * spanLength;
    const y0 = 7 + Math.cos(t0 * Math.PI) * 19;
    const y1 = 7 + Math.cos(t1 * Math.PI) * 19;
    const ym = (y0 + y1) * 0.5;
    const tilt = Math.atan2(y1 - y0, segLen);

    const segGroup = new THREE.Group();
    segGroup.position.set(x, ym, 0);
    segGroup.rotation.z = tilt;

    const deck = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.9, 3.6, 26), deckMat);
    segGroup.add(deck);

    const roadway = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.9, 0.5, 18), roadMat);
    roadway.position.y = 1.9;
    segGroup.add(roadway);

    [-11.8, 11.8].forEach((rz) => {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.9, 2.8, 1.8), railMat);
      parapet.position.set(0, 3.0, rz);
      segGroup.add(parapet);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(segLen + 1.0, 0.8, 2.2), trimMat);
      cap.position.set(0, 4.6, rz);
      segGroup.add(cap);
    });

    // Twin bridge streetlights on every odd segment (glow golden at Hoàng hôn Chà Và!)
    if (i % 2 === 1) {
      [-11.2, 11.2].forEach((lz, sideIdx) => {
        const pole = new THREE.Mesh(new THREE.BoxGeometry(0.9, 11.5, 0.9), lampPostMat);
        pole.position.set(0, 9.2, lz);
        segGroup.add(pole);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 3.4), lampPostMat);
        arm.position.set(0, 14.8, lz > 0 ? lz - 1.4 : lz + 1.4);
        segGroup.add(arm);

        const lamp = createLanternLightNode(fxTex, nightGlowEntries, {
          bulbRadius: 1.4,
          haloSize: 24,
          bulbColor: 0xffca68,
          dayBodyColor: 0xd8d3c8,
          phase: i * 0.5 + sideIdx,
          maxHaloOpacity: 0.92,
        });
        lamp.position.set(0, 14.3, lz > 0 ? lz - 2.6 : lz + 2.6);
        segGroup.add(lamp);
      });

      // Shimmering sunset bridge light reflection on Sông Chà Và water below
      const reflMat = new THREE.MeshBasicMaterial({
        map: fxTex.waterReflectTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const refl = new THREE.Mesh(new THREE.PlaneGeometry(34, 48), reflMat);
      refl.rotation.x = -Math.PI / 2;
      refl.position.set(x, 0.65, 0);
      refl.renderOrder = 3;
      bridge.add(refl);
      nightGlowEntries.push({
        type: 'reflection',
        mat: reflMat,
        maxOpacity: 0.62,
        phase: i * 0.65,
      });
    }

    bridge.add(segGroup);
  }

  // Twin concrete bridge piers & expanding water ripple rings
  [-130, -78, -26, 26, 78, 130].forEach((px, idx) => {
    const t = px / spanLength;
    const h = 6 + Math.cos(t * Math.PI) * 19;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(7.8, h, 20), pierMat);
    pier.position.set(px, h / 2, 0);
    bridge.add(pier);

    const rip = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 40),
      new THREE.MeshBasicMaterial({
        map: archTex.rippleTex,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      })
    );
    rip.rotation.x = -Math.PI / 2;
    rip.position.set(px, 0.55, 0);
    rip.renderOrder = 2;
    bridge.add(rip);
    waterRipples.push({ mesh: rip, phase: idx * 0.9, baseScale: 1 });
  });

  parent.add(bridge);

  // Wooden Bridgehead Ferry Dock (Bến đò chân cầu Chà Và đưa khách ra Làng bè)
  const timberMat = new THREE.MeshLambertMaterial({ color: 0x936843 });
  const darkTimberMat = new THREE.MeshLambertMaterial({ color: 0x614229 });
  const dockPos = {
    x: bridgePos.x - 62,
    z: bridgePos.z + 78,
  };
  const dockGroup = new THREE.Group();
  dockGroup.position.set(dockPos.x, 0, dockPos.z);
  dockGroup.rotation.y = 0.42;

  const dockJetty = new THREE.Mesh(new THREE.BoxGeometry(36, 2.4, 12), timberMat);
  dockJetty.position.y = 2.6;
  dockGroup.add(dockJetty);

  const dockRoof = createHippedRoofGroup(20, 13, 6.5, archTex.terracottaRoofTex);
  dockRoof.position.set(-6, 10.5, 0);
  dockGroup.add(dockRoof);
  [
    [-13, -4.5],
    [-13, 4.5],
    [1, -4.5],
    [1, 4.5],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(1.4, 8, 1.4), darkTimberMat);
    post.position.set(px, 6.6, pz);
    dockGroup.add(post);
  });
  const dockLantern = createLanternLightNode(fxTex, nightGlowEntries, {
    bulbRadius: 1.4,
    haloSize: 20,
    bulbColor: 0xffbe52,
    dayBodyColor: 0xc84328,
    phase: 1.2,
    maxHaloOpacity: 0.9,
  });
  dockLantern.position.set(14, 7.5, 0);
  dockGroup.add(dockLantern);
  parent.add(dockGroup);

  // BESPOKE MODEL #3: Làng Bè Sông Chà Và (8 detailed floating raft houses + bamboo oyster racks + piers + sunset string lights!)
  const raftCenter = toLocal(107.122166, 10.44895);
  const raftSpecs = [
    { dx: -94, dz: -38, roofTex: archTex.terracottaRoofTex, ry: 0.14, cages: 1 },
    { dx: -34, dz: -30, roofTex: archTex.seafoamRoofTex, ry: -0.05, cages: -1 },
    { dx: 28, dz: -22, roofTex: archTex.ochreRoofTex, ry: 0.09, cages: 1 },
    { dx: 90, dz: -14, roofTex: archTex.slateRoofTex, ry: -0.1, cages: 1 },
    { dx: -76, dz: 34, roofTex: archTex.ochreRoofTex, ry: 0.16, cages: -1 },
    { dx: -16, dz: 42, roofTex: archTex.terracottaRoofTex, ry: -0.08, cages: 1 },
    { dx: 44, dz: 48, roofTex: archTex.seafoamRoofTex, ry: 0.11, cages: -1 },
    { dx: 104, dz: 54, roofTex: archTex.terracottaRoofTex, ry: -0.07, cages: 1 },
  ];

  const rafts = [];
  const cabinWallMat = new THREE.MeshLambertMaterial({ color: 0xf0e5d1 });
  const buoyMat = new THREE.MeshLambertMaterial({ color: 0xf7f3e8 });
  const blueBarrelMat = new THREE.MeshLambertMaterial({ color: 0x457b9d });
  const bambooMat = new THREE.MeshLambertMaterial({ color: 0xb08b54 });

  const raftWindowMat = new THREE.MeshBasicMaterial({ color: 0x6f533b });
  nightGlowEntries.push({
    type: 'window',
    mat: raftWindowMat,
    dayColor: new THREE.Color(0x6f533b),
    litColor: new THREE.Color(0xffc966),
  });

  // Wooden gangplank walkways connecting adjacent rafts in each row
  [
    [0, 1],
    [1, 2],
    [2, 3],
    [4, 5],
    [5, 6],
    [6, 7],
  ].forEach(([aIdx, bIdx]) => {
    const a = raftSpecs[aIdx];
    const b = raftSpecs[bIdx];
    const ax = raftCenter.x + a.dx;
    const az = raftCenter.z + a.dz;
    const bx = raftCenter.x + b.dx;
    const bz = raftCenter.z + b.dz;
    const len = Math.hypot(bx - ax, bz - az);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(len, 1.1, 4.2), timberMat);
    pier.position.set((ax + bx) * 0.5, 2.8, (az + bz) * 0.5);
    pier.rotation.y = -Math.atan2(bz - az, bx - ax);
    parent.add(pier);
  });

  raftSpecs.forEach((o, idx) => {
    const wx = raftCenter.x + o.dx;
    const wz = raftCenter.z + o.dz;

    // Water ripple ring beneath raft
    const rip = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 56),
      new THREE.MeshBasicMaterial({
        map: archTex.rippleTex,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      })
    );
    rip.rotation.x = -Math.PI / 2;
    rip.rotation.z = o.ry;
    rip.position.set(wx, 0.5, wz);
    rip.renderOrder = 2;
    parent.add(rip);
    waterRipples.push({ mesh: rip, phase: idx * 1.1, baseScale: 1 });

    // Golden sunset water reflection beneath each lit raft house
    const raftReflMat = new THREE.MeshBasicMaterial({
      map: fxTex.waterReflectTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const raftRefl = new THREE.Mesh(new THREE.PlaneGeometry(62, 48), raftReflMat);
    raftRefl.rotation.x = -Math.PI / 2;
    raftRefl.position.set(wx, 0.62, wz + 6);
    raftRefl.renderOrder = 3;
    parent.add(raftRefl);
    nightGlowEntries.push({
      type: 'reflection',
      mat: raftReflMat,
      maxOpacity: 0.72,
      phase: idx * 0.85,
    });

    const raft = new THREE.Group();
    raft.position.set(wx, 0, wz);
    raft.rotation.y = o.ry;

    // Main wooden floating deck + boat landing pier step
    const deck = new THREE.Mesh(new THREE.BoxGeometry(46, 3.0, 32), timberMat);
    deck.position.y = 2.2;
    raft.add(deck);

    const landingPier = new THREE.Mesh(new THREE.BoxGeometry(12, 1.4, 8), darkTimberMat);
    landingPier.position.set(25, 1.8, 0);
    raft.add(landingPier);

    // Float barrels under deck corners
    [
      [-19, -13],
      [19, -13],
      [-19, 13],
      [19, 13],
      [0, -13],
      [0, 13],
    ].forEach(([bx, bz], bIdx) => {
      const buoy = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 2.2, 3.8),
        bIdx % 2 === 0 ? blueBarrelMat : buoyMat
      );
      buoy.position.set(bx, 0.95, bz);
      raft.add(buoy);
    });

    // Expanded Submerged Bamboo Oyster-Farming Grid Frames (Giàn hàu sông Chà Và + phao trắng)
    const cageSide = o.cages * 27;
    [-16, -8, 0, 8, 16].forEach((cx) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.2, 22), bambooMat);
      beam.position.set(cx, 1.5, cageSide);
      raft.add(beam);
    });
    [-9, -3, 3, 9].forEach((cz) => {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(36, 1.2, 1.3), bambooMat);
      cross.position.set(0, 1.5, cageSide + cz);
      raft.add(cross);
    });
    [-12, -4, 4, 12].forEach((fx) => {
      [-6, 6].forEach((fz) => {
        const oysterFloat = new THREE.Mesh(new THREE.SphereGeometry(1.35, 7, 6), buoyMat);
        oysterFloat.position.set(fx, 1.1, cageSide + fz);
        raft.add(oysterFloat);
      });
    });

    // Cabin + glowing dining windows + hipped roof
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(28, 11.5, 20), cabinWallMat);
    cabin.position.set(-4, 9.2, 0);
    raft.add(cabin);

    const winStrip = new THREE.Mesh(new THREE.BoxGeometry(20, 4.8, 20.8), raftWindowMat);
    winStrip.position.set(-4, 9.5, 0);
    raft.add(winStrip);

    const roof = createHippedRoofGroup(39, 27, 9.5, o.roofTex);
    roof.position.set(-1, 14.8, 0);
    raft.add(roof);

    // Warm Sunset String Lights draped along the open dining veranda eaves!
    [
      [15, 12.2, -9],
      [15, 11.6, 0],
      [15, 12.2, 9],
    ].forEach(([lx, ly, lz], lIdx) => {
      const bulb = createLanternLightNode(fxTex, nightGlowEntries, {
        bulbRadius: 1.15,
        haloSize: 16,
        bulbColor: 0xffc65c,
        dayBodyColor: 0xe6dac6,
        phase: idx * 0.9 + lIdx * 0.6,
        maxHaloOpacity: 0.86,
      });
      bulb.position.set(lx, ly, lz);
      raft.add(bulb);
    });

    parent.add(raft);
    rafts.push(raft);
  });

  // 3 Animated Wooden Ferry Boats (Đò gỗ đưa khách qua lại giữa Bến đò Cầu Chà Và & Làng Bè, có vệt sóng chữ V!)
  const hullMat = new THREE.MeshLambertMaterial({ color: 0x6b462b });
  const trimBlueMat = new THREE.MeshLambertMaterial({ color: 0x2c6e7a });
  const ferryRoutes = [
    {
      p0: { x: dockPos.x + 18, z: dockPos.z + 10 },
      ctrl: { x: (dockPos.x + raftCenter.x) * 0.5 - 35, z: (dockPos.z + raftCenter.z) * 0.5 - 45 },
      p1: { x: raftCenter.x - 115, z: raftCenter.z - 22 },
      awning: 0xc85a38,
      speed: 0.055,
      phase: 0.0,
    },
    {
      p0: { x: dockPos.x + 26, z: dockPos.z + 28 },
      ctrl: { x: (dockPos.x + raftCenter.x) * 0.5 + 10, z: (dockPos.z + raftCenter.z) * 0.5 + 36 },
      p1: { x: raftCenter.x - 95, z: raftCenter.z + 32 },
      awning: 0x3b786c,
      speed: 0.046,
      phase: 2.1,
    },
    {
      p0: { x: raftCenter.x - 45, z: raftCenter.z + 2 },
      ctrl: { x: raftCenter.x + 22, z: raftCenter.z + 14 },
      p1: { x: raftCenter.x + 118, z: raftCenter.z + 20 },
      awning: 0xd68c3a,
      speed: 0.062,
      phase: 4.0,
    },
  ];

  const ferries = ferryRoutes.map((route, idx) => {
    const boat = new THREE.Group();
    boat.position.set(route.p0.x, 0.5, route.p0.z);

    // Tapered wooden hull oriented along +Z forward axis
    const midHull = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.5, 16), hullMat);
    midHull.position.y = 1.4;
    boat.add(midHull);

    const gunwale = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.7, 16.4), trimBlueMat);
    gunwale.position.y = 2.6;
    boat.add(gunwale);

    const bow = new THREE.Mesh(new THREE.ConeGeometry(3.4, 6.5, 4), hullMat);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.z = Math.PI / 4;
    bow.position.set(0, 1.6, 11.0);
    boat.add(bow);

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 3.6, 10.2),
      new THREE.MeshLambertMaterial({ color: route.awning })
    );
    canopy.position.set(0, 4.3, -0.5);
    boat.add(canopy);

    // Warm bow lantern on each ferry boat for sunset river crossings!
    const bowLamp = createLanternLightNode(fxTex, nightGlowEntries, {
      bulbRadius: 0.85,
      haloSize: 12,
      bulbColor: 0xffcf70,
      dayBodyColor: 0xd8c39e,
      phase: idx * 1.4,
      maxHaloOpacity: 0.82,
    });
    bowLamp.position.set(0, 3.4, 8.2);
    boat.add(bowLamp);

    // Foaming V-wake plane trailing behind the stern (-Z)
    const wakeMat = new THREE.MeshBasicMaterial({
      map: fxTex.boatWakeTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const wakeMesh = new THREE.Mesh(new THREE.PlaneGeometry(20, 34), wakeMat);
    wakeMesh.rotation.x = -Math.PI / 2;
    wakeMesh.position.set(0, 0.25, -18);
    wakeMesh.renderOrder = 2;
    boat.add(wakeMesh);

    parent.add(boat);
    return {
      group: boat,
      wakeMesh,
      wakeMat,
      ...route,
    };
  });

  return { rafts, ferries, ripples: waterRipples };
}

// Ambient Island Villages, Lush Groves & 4 Additional Real Landmark Miniatures
// (fills the interior between Giồng Lớn, Rạch Già, Bến Điệp, Thôn 3, Thôn 1, Cầu Bà Nanh & Cầu Gò Găng)
function buildIslandAmbientLife(
  parent,
  toLocal,
  archTex,
  fxTex,
  treeMaterials,
  shadowMat,
  sharedTreeGeo,
  treeBillboards,
  nightGlowEntries
) {
  const wallMat = new THREE.MeshLambertMaterial({ color: 0xe9dec9 });
  const timberMat = new THREE.MeshLambertMaterial({ color: 0x6f4e36 });
  const concreteMat = new THREE.MeshLambertMaterial({ color: 0xdfd4bf });
  const parapetMat = new THREE.MeshLambertMaterial({ color: 0xb65d3f });
  const roofTextures = [
    archTex.terracottaRoofTex,
    archTex.ochreRoofTex,
    archTex.thatchRoofTex,
    archTex.seafoamRoofTex,
  ];
  const rng = createSeededRng(2026);

  const addVillageCluster = (lng, lat, houseCount, treeCount, spread = 240) => {
    const c = toLocal(lng, lat);
    const g = new THREE.Group();
    g.position.set(c.x, 0, c.z);

    for (let i = 0; i < houseCount; i += 1) {
      const a = (i / Math.max(1, houseCount)) * Math.PI * 2 + rng() * 0.8;
      const dist = (0.28 + rng() * 0.72) * spread * 0.58;
      const hx = Math.cos(a) * dist;
      const hz = Math.sin(a) * dist * 0.82;
      const w = 22 + rng() * 14;
      const d = 16 + rng() * 10;
      const h = 11 + rng() * 5;

      const house = new THREE.Group();
      house.position.set(hx, 0, hz);
      house.rotation.y = (rng() - 0.5) * 0.9;

      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      body.position.y = h / 2;
      house.add(body);

      const roof = createHippedRoofGroup(
        w + 5,
        d + 5,
        9 + rng() * 4,
        roofTextures[Math.floor(rng() * roofTextures.length)]
      );
      roof.position.y = h;
      house.add(roof);

      // Tiny warm sunset window glow
      if (i % 2 === 0) {
        const winDayColor = new THREE.Color(0x4f4338);
        const winLitColor = new THREE.Color(0xffd178);
        const winMat = new THREE.MeshBasicMaterial({
          color: winDayColor.clone(),
        });
        const win = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.2), winMat);
        win.position.set(0, h * 0.5, d / 2 + 0.35);
        house.add(win);
        nightGlowEntries.push({
          type: 'window',
          mat: winMat,
          dayColor: winDayColor,
          litColor: winLitColor,
        });
      }

      g.add(house);
    }

    for (let i = 0; i < treeCount; i += 1) {
      const a = rng() * Math.PI * 2;
      const dist = (0.18 + Math.sqrt(rng()) * 0.92) * spread;
      const variety = [0, 1, 2, 3, 4][Math.floor(rng() * 5)];
      const tree = createTreeBillboard(
        treeMaterials,
        shadowMat,
        sharedTreeGeo,
        variety,
        0.72 + rng() * 0.52,
        rng() > 0.5
      );
      tree.group.position.set(Math.cos(a) * dist, 0, Math.sin(a) * dist * 0.85);
      g.add(tree.group);
      treeBillboards.push(tree);
    }

    parent.add(g);
  };

  // Populate formerly blank island interior organically (Thôn 3, Bến Điệp, Rạch Già, Thôn 1, Trường Sa)
  addVillageCluster(107.0755, 10.4485, 5, 14, 240); // Thôn 3
  addVillageCluster(107.0815, 10.4448, 4, 12, 210); // Bến Điệp
  addVillageCluster(107.0785, 10.456, 3, 14, 250);  // Rạch Già approach
  addVillageCluster(107.072, 10.464, 4, 12, 240);   // West interior / Thôn 1
  addVillageCluster(107.083, 10.469, 4, 12, 240);   // North road toward Cầu Bà Nanh
  addVillageCluster(107.1035, 10.4508, 5, 13, 220); // Along Trường Sa east of Nhà Lớn
  addVillageCluster(107.1095, 10.4522, 4, 11, 190); // Bridge approach west
  addVillageCluster(107.0875, 10.4455, 3, 12, 200); // South foot of Núi Nứa
  addVillageCluster(107.129, 10.444, 3, 10, 220);   // Gò Găng island entry

  // Mini 3D Landmark: Kênh rạch Rạch Già (wooden pier, lush mangroves, sampan & creek bank)
  const rgPos = toLocal(107.077947, 10.454579);
  const rgGroup = new THREE.Group();
  rgGroup.position.set(rgPos.x, 0, rgPos.z);
  const rgBank = new THREE.Mesh(
    new THREE.CylinderGeometry(96, 118, 6, 16),
    new THREE.MeshLambertMaterial({ color: 0xb7d19b })
  );
  rgBank.position.y = 1.5;
  rgGroup.add(rgBank);
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(82, 3.5, 22), timberMat);
  pierDeck.position.set(0, 8, 0);
  rgGroup.add(pierDeck);
  [-30, 0, 30].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.4, 12, 6), timberMat);
    post.position.set(px, 4, 0);
    rgGroup.add(post);
  });
  const rgHut = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 20), wallMat);
  rgHut.position.set(-18, 14, -18);
  rgGroup.add(rgHut);
  const rgRoof = createHippedRoofGroup(35, 26, 9, archTex.thatchRoofTex);
  rgRoof.position.set(-18, 20, -18);
  rgGroup.add(rgRoof);
  // Sampan moored beside the pier
  const rgBoat = new THREE.Mesh(new THREE.BoxGeometry(34, 5, 11), timberMat);
  rgBoat.position.set(28, 4.5, 18);
  rgBoat.rotation.y = 0.28;
  rgGroup.add(rgBoat);
  [
    [-58, -12, 1.05, 4],
    [-42, 32, 0.92, 4],
    [48, -28, 1.0, 0],
    [62, 14, 0.88, 1],
    [10, -48, 0.95, 2],
  ].forEach(([tx, tz, sc, v]) => {
    const tree = createTreeBillboard(treeMaterials, shadowMat, sharedTreeGeo, v, sc, tx < 0);
    tree.group.position.set(tx, 3, tz);
    rgGroup.add(tree.group);
    treeBillboards.push(tree);
  });
  parent.add(rgGroup);

  // Mini 3D Landmark: Làng bè Bến Đá (Thôn 1 — 5 floating rafts + wooden pier + moored sampans)
  const bdPos = toLocal(107.058801, 10.477782);
  const bdGroup = new THREE.Group();
  bdGroup.position.set(bdPos.x, 0, bdPos.z);
  [
    [-48, -16, 0.14, archTex.terracottaRoofTex],
    [16, -12, -0.1, archTex.seafoamRoofTex],
    [-14, 28, 0.22, archTex.ochreRoofTex],
    [54, 24, -0.15, archTex.terracottaRoofTex],
    [-64, 34, 0.08, archTex.slateRoofTex],
  ].forEach(([ox, oz, ry, rTex]) => {
    const r = new THREE.Group();
    r.position.set(ox, 0, oz);
    r.rotation.y = ry;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(50, 4.5, 32), timberMat);
    deck.position.y = 2.5;
    r.add(deck);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(34, 13, 22), wallMat);
    cabin.position.y = 10.5;
    r.add(cabin);
    const roof = createHippedRoofGroup(42, 28, 10.5, rTex);
    roof.position.y = 17;
    r.add(roof);
    bdGroup.add(r);
  });
  const bdDock = new THREE.Mesh(new THREE.BoxGeometry(92, 4, 16), timberMat);
  bdDock.position.set(0, 5, -44);
  bdGroup.add(bdDock);
  parent.add(bdGroup);

  // Mini 3D Bridges: Cầu Bà Nanh (North) & Cầu Gò Găng (East)
  const addMiniBridge = (lng, lat, rotY, len = 210) => {
    const bp = toLocal(lng, lat);
    const bg = new THREE.Group();
    bg.position.set(bp.x, 0, bp.z);
    bg.rotation.y = rotY;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 6, 24), concreteMat);
    deck.position.y = 19;
    bg.add(deck);
    [-11, 11].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 3.2, 2.2), parapetMat);
      rail.position.set(0, 23.2, rz);
      bg.add(rail);
    });
    [-len * 0.34, 0, len * 0.34].forEach((px) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(8, 20, 18), timberMat);
      pier.position.set(px, 9.5, 0);
      bg.add(pier);
    });
    parent.add(bg);
  };

  addMiniBridge(107.0926, 10.479832, 1.38, 195); // Cầu Bà Nanh
  addMiniBridge(107.149312, 10.439511, -0.45, 225); // Cầu Gò Găng

  // Mini 3D Heritage Temples / Pagodas for Long Sơn Cổ Tự, Đình Long Sơn & Đền thờ Liệt sĩ
  const addMiniTemple = (lng, lat, rotY, roofTex, isMemorial = false) => {
    const tp = toLocal(lng, lat);
    const tg = new THREE.Group();
    tg.position.set(tp.x, 0, tp.z);
    tg.rotation.y = rotY;

    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(108, 5, 86),
      new THREE.MeshLambertMaterial({ color: isMemorial ? 0xd9d2c2 : 0xdccbb2 })
    );
    plinth.position.y = 2.5;
    tg.add(plinth);

    const hall = new THREE.Mesh(
      new THREE.BoxGeometry(62, 22, 42),
      new THREE.MeshLambertMaterial({ color: isMemorial ? 0xeae1cf : 0x875436 })
    );
    hall.position.y = 16;
    tg.add(hall);

    const roof = createHippedRoofGroup(78, 54, 15, roofTex);
    roof.position.y = 27;
    tg.add(roof);

    if (isMemorial) {
      const spire = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 6.2, 34, 4),
        new THREE.MeshLambertMaterial({ color: 0xe6dac2 })
      );
      spire.position.set(0, 22, 30);
      spire.rotation.y = Math.PI / 4;
      tg.add(spire);
    }

    // Courtyard glow lanterns
    const lanternR = createLanternLightNode(fxTex, nightGlowEntries, {
      bulbRadius: 1.5,
      haloSize: 16,
      phase: rng() * 5,
    });
    lanternR.position.set(22, 18, 28);
    tg.add(lanternR);

    const lanternL = createLanternLightNode(fxTex, nightGlowEntries, {
      bulbRadius: 1.5,
      haloSize: 16,
      phase: rng() * 5,
    });
    lanternL.position.set(-22, 18, 28);
    tg.add(lanternL);

    // Lush framing trees around every temple/shrine
    [
      [-58, -28, 1.05, 3],
      [56, -24, 0.98, 0],
      [-54, 30, 0.88, 1],
      [54, 28, 0.92, 2],
      [0, -48, 1.02, 3],
    ].forEach(([tx, tz, sc, v]) => {
      const tree = createTreeBillboard(treeMaterials, shadowMat, sharedTreeGeo, v, sc, tx < 0);
      tree.group.position.set(tx, 0, tz);
      tg.add(tree.group);
      treeBillboards.push(tree);
    });

    parent.add(tg);
  };

  addMiniTemple(107.075256, 10.455582, 0.18, archTex.terracottaRoofTex, false); // Long Sơn Cổ Tự
  addMiniTemple(107.075897, 10.460252, -0.14, archTex.ochreRoofTex, false);      // Đình Long Sơn
  addMiniTemple(107.085355, 10.463562, 0.08, archTex.slateRoofTex, true);        // Đền thờ Liệt sĩ

  // Mini 3D Eateries & Coastal Rafts (Bún Riêu 6 Tòng, Sơn Thuỷ Ngư Quán, Ốc Ben, Làng bè Gò Găng, Bè cá Năm Thắng)
  const addMiniEatery = (lng, lat, rotY, roofTex, isWaterRaft = false) => {
    const ep = toLocal(lng, lat);
    const eg = new THREE.Group();
    eg.position.set(ep.x, 0, ep.z);
    eg.rotation.y = rotY;

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(isWaterRaft ? 68 : 58, isWaterRaft ? 4 : 3, isWaterRaft ? 42 : 40),
      isWaterRaft ? timberMat : new THREE.MeshLambertMaterial({ color: 0xded4be })
    );
    base.position.y = 2;
    eg.add(base);

    const body = new THREE.Mesh(new THREE.BoxGeometry(40, 14, 24), wallMat);
    body.position.y = 11;
    eg.add(body);

    const roof = createHippedRoofGroup(50, 32, 11, roofTex);
    roof.position.y = 18;
    eg.add(roof);

    const lantern = createLanternLightNode(fxTex, nightGlowEntries, {
      bulbRadius: 1.4,
      haloSize: 14,
      phase: rng() * 6,
    });
    lantern.position.set(0, 17, 16);
    eg.add(lantern);

    if (!isWaterRaft) {
      [
        [-36, -12, 0.85, 0],
        [36, 10, 0.82, 1],
      ].forEach(([tx, tz, sc, v]) => {
        const tree = createTreeBillboard(treeMaterials, shadowMat, sharedTreeGeo, v, sc, tx < 0);
        tree.group.position.set(tx, 0, tz);
        eg.add(tree.group);
        treeBillboards.push(tree);
      });
    }

    parent.add(eg);
  };

  addMiniEatery(107.095369, 10.452868, 0.1, archTex.ochreRoofTex, false);        // Bún Riêu 6 Tòng
  addMiniEatery(107.082159, 10.444128, -0.22, archTex.seafoamRoofTex, false);    // Sơn Thuỷ Ngư Quán
  addMiniEatery(107.091025, 10.464552, 0.16, archTex.terracottaRoofTex, false);  // Quán Ốc Ben
  addMiniEatery(107.150219, 10.440372, -0.25, archTex.terracottaRoofTex, true);  // Làng bè Gò Găng
  addMiniEatery(107.06115, 10.477461, 0.2, archTex.ochreRoofTex, true);          // Bè cá Năm Thắng
}

// Animated 3D flowing river current streaks & sunlit shimmer across Long Sơn waterways
function buildFlowingWaterCurrents(parent, toLocal) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);

  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.68)');
  grad.addColorStop(0.72, 'rgba(235,250,252,0.52)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');

  ctx.strokeStyle = grad;
  ctx.lineCap = 'round';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(12, 22);
  ctx.quadraticCurveTo(86, 12, 160, 24);
  ctx.quadraticCurveTo(205, 32, 244, 22);
  ctx.stroke();

  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(34, 44);
  ctx.quadraticCurveTo(118, 52, 218, 40);
  ctx.stroke();

  const tex = applySRGB(new THREE.CanvasTexture(c));
  const geo = new THREE.PlaneGeometry(1, 1);

  const streams = [
    // Sông Chà Và (main estuary flowing past bridge & rafts)
    { lng: 107.118, lat: 10.4495, len: 290, wid: 54, angle: -0.35, span: 680, speed: 62 },
    { lng: 107.122, lat: 10.4465, len: 260, wid: 48, angle: -0.32, span: 620, speed: 54 },
    { lng: 107.113, lat: 10.4445, len: 310, wid: 56, angle: -0.18, span: 720, speed: 48 },
    { lng: 107.119, lat: 10.4535, len: 250, wid: 46, angle: -0.45, span: 580, speed: 58 },
    // Vịnh Gành Rái (south-west bay ripples)
    { lng: 107.068, lat: 10.439, len: 340, wid: 62, angle: 0.14, span: 820, speed: 46 },
    { lng: 107.079, lat: 10.436, len: 320, wid: 58, angle: 0.08, span: 760, speed: 42 },
    // Sông Rạng (north past Bến Đá & Cầu Bà Nanh)
    { lng: 107.068, lat: 10.481, len: 280, wid: 52, angle: 0.12, span: 720, speed: 55 },
    { lng: 107.088, lat: 10.479, len: 270, wid: 48, angle: -0.08, span: 660, speed: 50 },
    // Sông Dinh (near Cầu Gò Găng)
    { lng: 107.147, lat: 10.441, len: 260, wid: 48, angle: -0.4, span: 640, speed: 52 },
  ];

  const items = streams.map((s, idx) => {
    const pos = toLocal(s.lng, s.lat);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = s.angle;
    mesh.scale.set(s.len, s.wid, 1);
    mesh.position.set(pos.x, 1.8, pos.z);
    mesh.renderOrder = 3;
    parent.add(mesh);
    return { mesh, mat, baseX: pos.x, baseZ: pos.z, angle: s.angle, span: s.span, speed: s.speed, phase: idx * 0.77 };
  });

  return { tex, items };
}

// Hand-drawn ink-outlined nautical clouds drifting along outer sky horizon
function buildClouds(parent, toLocal, cloudTextures) {
  const specs = [
    { lng: 107.078, lat: 10.471, alt: 215, w: 260, h: 120, speed: 6.0, tex: 0 },
    { lng: 107.108, lat: 10.474, alt: 228, w: 280, h: 130, speed: 5.2, tex: 1 },
    { lng: 107.122, lat: 10.461, alt: 205, w: 250, h: 116, speed: 6.8, tex: 2 },
    { lng: 107.064, lat: 10.458, alt: 218, w: 245, h: 114, speed: 5.8, tex: 1 },
    { lng: 107.128, lat: 10.445, alt: 202, w: 255, h: 118, speed: 6.2, tex: 0 },
  ];

  const geo = new THREE.PlaneGeometry(1, 1);

  return specs.map((spec) => {
    const pos = toLocal(spec.lng, spec.lat);
    const mat = new THREE.MeshBasicMaterial({
      map: cloudTextures[spec.tex % cloudTextures.length],
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos.x, spec.alt, pos.z);
    mesh.scale.set(spec.w, spec.h, 1);
    mesh.rotation.order = 'YXZ';
    mesh.renderOrder = 20;

    parent.add(mesh);
    return { mesh, mat, baseX: pos.x, speed: spec.speed };
  });
}

// Quadratic Bezier point & tangent helper for smooth ferry navigation
function evalQuadBezier(p0, ctrl, p1, t) {
  const inv = 1 - t;
  const x = inv * inv * p0.x + 2 * inv * t * ctrl.x + t * t * p1.x;
  const z = inv * inv * p0.z + 2 * inv * t * ctrl.z + t * t * p1.z;
  const tx = 2 * inv * (ctrl.x - p0.x) + 2 * t * (p1.x - ctrl.x);
  const tz = 2 * inv * (ctrl.z - p0.z) + 2 * t * (p1.z - ctrl.z);
  return { x, z, tx, tz };
}

export function createLongSon3DLayer(initialTimeOfDay = 'day') {
  const originMercator = maplibregl.MercatorCoordinate.fromLngLat([ORIGIN_LNG, ORIGIN_LAT], 0);
  const meterScale = originMercator.meterInMercatorCoordinateUnits();

  const toLocal = (lng, lat) => {
    const mc = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0);
    return {
      x: (mc.x - originMercator.x) / meterScale,
      z: (mc.y - originMercator.y) / meterScale,
    };
  };

  let renderer = null;
  let visible = true;
  let mapInstance = null;
  let rafId = null;
  let lastTick = 0;
  const startTime = performance.now();

  let targetMode = LIGHTING_PRESETS[initialTimeOfDay] ? initialTimeOfDay : 'day';
  const initPreset = LIGHTING_PRESETS[targetMode];

  const camera = new THREE.Camera();
  const scene = new THREE.Scene();

  // Dynamic 3D Lighting Rig (Hemisphere + Sun Directional + Coastal Bounce Fill)
  const hemiLight = new THREE.HemisphereLight(
    initPreset.hemiSky.getHex(),
    initPreset.hemiGround.getHex(),
    initPreset.hemiIntensity
  );
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(
    initPreset.sunColor.getHex(),
    initPreset.sunIntensity
  );
  sunLight.position.copy(initPreset.sunPos);
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight(
    initPreset.fillColor.getHex(),
    initPreset.fillIntensity
  );
  fillLight.position.set(160, 140, -180);
  scene.add(fillLight);
  scene.add(fillLight.target);

  const curTreeTint = initPreset.treeTint.clone();
  const curCloudTint = initPreset.cloudTint.clone();
  let curNightGlow = initPreset.nightGlow;
  let curOcEoGlow = initPreset.ocEoGlow;

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const treeTextures = createStorybookTreeTextures();
  const shadowTex = createShadowDiscTexture();
  const cloudTextures = createNauticalCloudTextures();
  const archTex = createArchitecturalTextures();
  const fxTex = createDioramaEffectTextures();

  const allTextures = [
    ...treeTextures,
    shadowTex,
    ...cloudTextures,
    archTex.terracottaRoofTex,
    archTex.seafoamRoofTex,
    archTex.ochreRoofTex,
    archTex.slateRoofTex,
    archTex.thatchRoofTex,
    archTex.heritageWallTex,
    archTex.courtyardTex,
    archTex.excavationGridTex,
    archTex.rippleTex,
    fxTex.haloTex,
    fxTex.waterReflectTex,
    fxTex.boatWakeTex,
    fxTex.summitBadgeTex,
  ];

  // 5 shared tree materials so tinting all 175+ trees per time-of-day is O(5)
  const treeMaterials = treeTextures.map(
    (tex) =>
      new THREE.MeshBasicMaterial({
        map: tex,
        color: curTreeTint.clone(),
        transparent: true,
        alphaTest: 0.22,
        depthWrite: true,
        side: THREE.DoubleSide,
      })
  );

  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });

  const sharedTreeGeo = new THREE.PlaneGeometry(1, 1);
  sharedTreeGeo.translate(0, 0.48, 0);

  const treeBillboards = [];
  const uprightBadges = [];
  const nightGlowEntries = [];
  const ocEoGlowEntries = [];

  buildNuiNuaMassifAndSummit(
    worldGroup,
    toLocal,
    treeMaterials,
    shadowMat,
    sharedTreeGeo,
    treeBillboards,
    uprightBadges,
    fxTex
  );

  buildNhaLonLandmark(
    worldGroup,
    toLocal,
    archTex,
    fxTex,
    treeMaterials,
    shadowMat,
    sharedTreeGeo,
    treeBillboards,
    nightGlowEntries
  );

  buildDiChiGiongLon(
    worldGroup,
    toLocal,
    archTex,
    fxTex,
    treeMaterials,
    shadowMat,
    sharedTreeGeo,
    treeBillboards,
    ocEoGlowEntries
  );

  const egrets = buildRungDuocAndEgrets(
    worldGroup,
    toLocal,
    archTex,
    treeMaterials,
    shadowMat,
    sharedTreeGeo,
    treeBillboards
  );

  const { rafts, ferries, ripples } = buildBridgeRaftsAndFerries(
    worldGroup,
    toLocal,
    archTex,
    fxTex,
    nightGlowEntries
  );

  buildIslandAmbientLife(
    worldGroup,
    toLocal,
    archTex,
    fxTex,
    treeMaterials,
    shadowMat,
    sharedTreeGeo,
    treeBillboards,
    nightGlowEntries
  );

  const waterStreams = buildFlowingWaterCurrents(worldGroup, toLocal);
  allTextures.push(waterStreams.tex);

  const clouds = buildClouds(worldGroup, toLocal, cloudTextures);

  const rotationX = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(1, 0, 0), Math.PI / 2);
  const modelMatrix = new THREE.Matrix4()
    .makeTranslation(originMercator.x, originMercator.y, originMercator.z)
    .scale(new THREE.Vector3(meterScale, -meterScale, meterScale))
    .multiply(rotationX);

  function applyGlowVisuals(elapsed) {
    for (let i = 0; i < nightGlowEntries.length; i += 1) {
      const entry = nightGlowEntries[i];
      if (entry.type === 'lantern') {
        const flicker = 0.9 + 0.1 * Math.sin(elapsed * 3.1 + entry.phase);
        const g = curNightGlow * flicker;
        entry.bulbMat.color.copy(entry.dayColor).lerp(entry.litColor, Math.min(1, curNightGlow * 1.15));
        entry.haloMat.opacity = entry.maxHaloOpacity * g;
        entry.halo.visible = entry.haloMat.opacity > 0.015;
      } else if (entry.type === 'window' && entry.dayColor && entry.litColor) {
        entry.mat.color.copy(entry.dayColor).lerp(entry.litColor, curNightGlow);
      } else if (entry.type === 'reflection') {
        const shimmer = 0.84 + 0.16 * Math.sin(elapsed * 2.4 + entry.phase);
        entry.mat.opacity = entry.maxOpacity * curNightGlow * shimmer;
      }
    }

    for (let i = 0; i < ocEoGlowEntries.length; i += 1) {
      const oc = ocEoGlowEntries[i];
      const pulse = 0.82 + 0.18 * Math.sin(elapsed * 2.1);
      oc.groundMat.opacity = curOcEoGlow * 0.58 * pulse;
      oc.haloMat.opacity = curOcEoGlow * 0.65 * pulse;
    }
  }

  applyGlowVisuals(0);

  function tickAnimation(now) {
    if (!document.hidden && visible && mapInstance && now - lastTick >= 33) {
      const dt = Math.min(0.1, (now - lastTick) / 1000 || 0.033);
      lastTick = now;
      const elapsed = (now - startTime) / 1000;

      // 1. Smoothly interpolate 3D lighting & sunset lanterns toward active timeOfDay preset
      const preset = LIGHTING_PRESETS[targetMode] || LIGHTING_PRESETS.day;
      const alpha = 1 - Math.exp(-dt * 4.5);

      hemiLight.color.lerp(preset.hemiSky, alpha);
      hemiLight.groundColor.lerp(preset.hemiGround, alpha);
      hemiLight.intensity += (preset.hemiIntensity - hemiLight.intensity) * alpha;

      sunLight.color.lerp(preset.sunColor, alpha);
      sunLight.position.lerp(preset.sunPos, alpha);
      sunLight.intensity += (preset.sunIntensity - sunLight.intensity) * alpha;

      fillLight.color.lerp(preset.fillColor, alpha);
      fillLight.intensity += (preset.fillIntensity - fillLight.intensity) * alpha;

      curTreeTint.lerp(preset.treeTint, alpha);
      for (let i = 0; i < treeMaterials.length; i += 1) {
        treeMaterials[i].color.copy(curTreeTint);
      }

      curCloudTint.lerp(preset.cloudTint, alpha);
      curNightGlow += (preset.nightGlow - curNightGlow) * alpha;
      curOcEoGlow += (preset.ocEoGlow - curOcEoGlow) * alpha;

      applyGlowVisuals(elapsed);

      // 2. Drifting horizon clouds
      clouds.forEach((cloud, idx) => {
        const span = 3400;
        const offset = ((elapsed * cloud.speed + idx * 620) % span) - span / 2;
        cloud.mesh.position.x = cloud.baseX + offset;
        cloud.mat.color.copy(curCloudTint);
      });

      // 3. Gently bobbing floating oyster rafts
      rafts.forEach((raft, idx) => {
        raft.position.y = Math.sin(elapsed * 1.45 + idx * 0.95) * 1.05;
      });

      // 4. Cruising wooden ferry boats back and forth between Cầu Chà Và dock & Làng bè with V-wakes
      ferries.forEach((ferry, idx) => {
        const cycle = elapsed * ferry.speed + ferry.phase;
        // Smooth ping-pong parameter u in [0, 1] with gentle ease at dock turnarounds
        const rawWave = Math.cos(cycle * Math.PI);
        const u = 0.5 - 0.5 * rawWave;
        const dirSign = Math.sin(cycle * Math.PI) >= 0 ? 1 : -1;
        const speedFactor = Math.abs(Math.sin(cycle * Math.PI));

        const pt = evalQuadBezier(ferry.p0, ferry.ctrl, ferry.p1, u);
        ferry.group.position.x = pt.x;
        ferry.group.position.z = pt.z;
        ferry.group.position.y = 0.45 + Math.sin(elapsed * 2.1 + idx * 1.5) * 0.65;

        const vx = pt.tx * dirSign;
        const vz = pt.tz * dirSign;
        if (vx * vx + vz * vz > 0.001) {
          ferry.group.rotation.y = Math.atan2(vx, vz);
        }

        const wakeScale = 0.55 + 0.6 * speedFactor;
        ferry.wakeMesh.scale.set(0.8 + 0.25 * speedFactor, wakeScale, 1);
        ferry.wakeMat.opacity = 0.22 + 0.56 * speedFactor;
      });

      // 5. Animated 3D white egrets circling & flapping above Rừng đước ngập mặn
      egrets.forEach((bird) => {
        const a = elapsed * bird.speed + bird.phase;
        const x = Math.cos(a) * bird.rx;
        const z = Math.sin(a) * bird.rz;
        const vx = -Math.sin(a) * bird.rx;
        const vz = Math.cos(a) * bird.rz;

        bird.group.position.set(
          x,
          bird.alt + Math.sin(elapsed * 1.3 + bird.phase) * 3.5,
          z
        );
        bird.group.rotation.y = Math.atan2(vx, vz);
        bird.group.rotation.z = -0.18; // Gentle inward banking turn

        const flap = Math.sin(elapsed * bird.flapSpeed + bird.phase * 2) * 0.48;
        bird.wingL.rotation.z = flap;
        bird.wingR.rotation.z = -flap;
      });

      // 6. Water ripple rings & flowing river currents across Sông Chà Và / Vịnh Gành Rái / Sông Rạng
      waterStreams.items.forEach((st) => {
        const travel = ((elapsed * st.speed + st.phase * 140) % st.span) - st.span / 2;
        const progress = (travel + st.span / 2) / st.span;
        st.mesh.position.x = st.baseX + Math.cos(st.angle) * travel;
        st.mesh.position.z = st.baseZ - Math.sin(st.angle) * travel;
        st.mat.opacity = Math.sin(progress * Math.PI) * 0.78;
      });
      ripples.forEach((r) => {
        const wave = 0.5 + 0.5 * Math.sin(elapsed * 1.6 + r.phase);
        const s = r.baseScale * (0.9 + wave * 0.24);
        r.mesh.scale.set(s, s, 1);
        r.mesh.material.opacity = 0.24 + (1 - wave) * 0.32;
      });

      mapInstance.triggerRepaint();
    }
    rafId = window.requestAnimationFrame(tickAnimation);
  }

  return {
    id: 'longson-3d-landmarks',
    type: 'custom',
    renderingMode: '3d',
    setVisible(nextVisible) {
      visible = Boolean(nextVisible);
      worldGroup.visible = visible;
      if (mapInstance) mapInstance.triggerRepaint();
    },
    setTimeOfDay(nextMode) {
      if (LIGHTING_PRESETS[nextMode]) {
        targetMode = nextMode;
        if (mapInstance) mapInstance.triggerRepaint();
      }
    },
    onAdd(map, gl) {
      mapInstance = map;
      renderer = new THREE.WebGLRenderer({
        canvas: map.getCanvas(),
        context: gl,
        antialias: true,
      });
      if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }
      renderer.autoClear = false;
      rafId = window.requestAnimationFrame(tickAnimation);
    },
    onRemove() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      mapInstance = null;
      const geometries = new Set([sharedTreeGeo]);
      const materials = new Set([shadowMat, ...treeMaterials]);
      worldGroup.traverse((obj) => {
        if (obj.geometry) geometries.add(obj.geometry);
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => materials.add(m));
          else materials.add(obj.material);
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      allTextures.forEach((t) => t.dispose());
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
    },
    render(_gl, matrix) {
      if (!renderer || !visible) return;

      // Orient upright botanical billboards, summit badge, lantern halos & sky clouds toward camera
      if (mapInstance) {
        const bearingRad = (mapInstance.getBearing() * Math.PI) / 180;
        const pitchDeg = mapInstance.getPitch();
        const pitchRad = (pitchDeg * Math.PI) / 180;

        const treeTiltX = -Math.min(0.95, Math.max(0, (Math.PI / 2 - pitchRad) * 0.62));
        const lowPitchScale = pitchDeg < 18 ? 0.68 + (pitchDeg / 18) * 0.32 : 1;

        for (let i = 0; i < treeBillboards.length; i += 1) {
          const tb = treeBillboards[i];
          tb.billboard.rotation.y = -bearingRad;
          tb.billboard.rotation.x = treeTiltX;
          tb.billboard.scale.y = tb.baseScaleY * lowPitchScale;
        }

        const fullFaceTiltX = -(Math.PI / 2 - pitchRad);
        for (let i = 0; i < clouds.length; i += 1) {
          clouds[i].mesh.rotation.y = -bearingRad;
          clouds[i].mesh.rotation.x = fullFaceTiltX;
        }

        for (let i = 0; i < uprightBadges.length; i += 1) {
          uprightBadges[i].rotation.y = -bearingRad;
          uprightBadges[i].rotation.x = treeTiltX * 0.85;
        }

        for (let i = 0; i < nightGlowEntries.length; i += 1) {
          const entry = nightGlowEntries[i];
          if (entry.halo && entry.halo.visible) {
            // Subtract parent group Y rotation if nested inside rotated landmark
            const parentRotY = entry.halo.parent?.parent?.rotation?.y || 0;
            entry.halo.rotation.y = -bearingRad - parentRotY;
            entry.halo.rotation.x = fullFaceTiltX;
          }
        }

        for (let i = 0; i < ocEoGlowEntries.length; i += 1) {
          ocEoGlowEntries[i].haloMesh.rotation.y = -bearingRad;
          ocEoGlowEntries[i].haloMesh.rotation.x = fullFaceTiltX;
        }
      }

      camera.projectionMatrix = new THREE.Matrix4().fromArray(matrix).multiply(modelMatrix);
      renderer.resetState();
      renderer.render(scene, camera);
    },
  };
}
