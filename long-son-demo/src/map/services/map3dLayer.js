import maplibregl from 'maplibre-gl';
import * as THREE from 'three';

// Goc toa do cuc bo cho toan bo sa ban 3D (don vi: met) tai trung tam xa dao Long Son.
const ORIGIN_LNG = 107.096;
const ORIGIN_LAT = 10.455;

// Cau hinh anh sang 3D cho 3 thoi diem: Binh minh | Nang som | Hoang hon Cha Va
const LIGHTING_PRESETS = {
  dawn: {
    hemiSky: new THREE.Color('#FFE5DE'),
    hemiGround: new THREE.Color('#5C736B'),
    hemiIntensity: 1.08,
    sunColor: new THREE.Color('#FFB694'),
    sunPos: new THREE.Vector3(240, 105, 55),
    sunIntensity: 1.18,
    fillColor: new THREE.Color('#C8DCE8'),
    fillIntensity: 0.38,
    treeTint: new THREE.Color('#FCECE6'),
    cloudTint: new THREE.Color('#FFE8DF'),
    nightGlow: 0.22,
    ocEoGlow: 0.55,
  },
  day: {
    hemiSky: new THREE.Color('#FFFDF6'),
    hemiGround: new THREE.Color('#7C8F72'),
    hemiIntensity: 1.22,
    sunColor: new THREE.Color('#FFF3D6'),
    sunPos: new THREE.Vector3(-130, 235, 145),
    sunIntensity: 1.06,
    fillColor: new THREE.Color('#D7ECEA'),
    fillIntensity: 0.42,
    treeTint: new THREE.Color('#FFFFFF'),
    cloudTint: new THREE.Color('#FFFFFF'),
    nightGlow: 0.0,
    ocEoGlow: 0.38,
  },
  sunset: {
    hemiSky: new THREE.Color('#FFAA70'),
    hemiGround: new THREE.Color('#3D3647'),
    hemiIntensity: 0.88,
    sunColor: new THREE.Color('#FF7A38'),
    sunPos: new THREE.Vector3(-270, 74, 88),
    sunIntensity: 1.48,
    fillColor: new THREE.Color('#8E7EA0'),
    fillIntensity: 0.32,
    treeTint: new THREE.Color('#FFD2AE'),
    cloudTint: new THREE.Color('#FFC69E'),
    nightGlow: 1.0,
    ocEoGlow: 0.96,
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

  // Variety 5: Slender Coastal Coconut Palm (Dừa ven đảo) with arched fronds
  const makeCoconutPalm = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    // Gently curving ringed trunk
    ctx.strokeStyle = '#6A513A';
    ctx.lineCap = 'round';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(124, 306);
    ctx.quadraticCurveTo(106, 224, 134, 126);
    ctx.stroke();

    ctx.strokeStyle = '#9C7D5E';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(126, 304);
    ctx.quadraticCurveTo(110, 224, 136, 128);
    ctx.stroke();

    // Subtle trunk bark rings
    ctx.strokeStyle = '#4F3B29';
    ctx.lineWidth = 1.6;
    for (let y = 148; y < 296; y += 16) {
      const t = (306 - y) / 180;
      const cx = 124 - 16 * Math.sin(t * Math.PI) + t * 10;
      ctx.beginPath();
      ctx.moveTo(cx - 5, y);
      ctx.lineTo(cx + 5, y);
      ctx.stroke();
    }

    // Coconut cluster under crown
    [
      [129, 132],
      [139, 132],
      [134, 138],
    ].forEach(([cx, cy]) => {
      ctx.fillStyle = '#5B4326';
      ctx.beginPath();
      ctx.arc(cx, cy, 5.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Arched gouache palm fronds
    const drawFrond = (angle, len, droop, color) => {
      ctx.save();
      ctx.translate(134, 126);
      ctx.rotate(angle);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.48, -22 + droop * 0.15, len, droop);
      ctx.quadraticCurveTo(len * 0.56, 4 + droop * 0.35, 0, 8);
      ctx.closePath();
      ctx.fill();

      // Central frond rib highlight
      ctx.strokeStyle = 'rgba(218, 228, 124, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(len * 0.5, -10 + droop * 0.2, len * 0.94, droop - 2);
      ctx.stroke();
      ctx.restore();
    };

    drawFrond(-2.65, 76, 36, '#366844');
    drawFrond(-0.48, 76, 36, '#366844');
    drawFrond(-2.12, 84, 18, '#4E864E');
    drawFrond(-1.02, 84, 18, '#4E864E');
    drawFrond(-1.58, 72, 10, '#629B54');
    drawFrond(-2.95, 62, 48, '#2D583B');
    drawFrond(-0.18, 62, 48, '#2D583B');
    drawFrond(-1.32, 68, 22, '#9EC058');
    drawFrond(-1.86, 66, 22, '#8FB552');

    return applySRGB(new THREE.CanvasTexture(addStickerRim(c)));
  };

  return [
    makeOliveCloud(),
    makeGoldenOval(),
    makeDeepPine(),
    makeEmeraldBanyan(),
    makeMangrove(),
    makeCoconutPalm(),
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

  const RX = 560;
  const RZ = 690;

  // Multi-peak topographic heightfield: Main Núi Nứa Peak (183m), Bà Trao Northern Ridge,
  // Western Saddle Spur, and Eastern Nhà Lớn Foothill Slope
  const peaks = [
    { px: 0, pz: 0, rx: 410, rz: 500, h: 112 },
    { px: -95, pz: -245, rx: 285, rz: 315, h: 66 },
    { px: -215, pz: 85, rx: 265, rz: 285, h: 52 },
    { px: 215, pz: 34, rx: 250, rz: 265, h: 42 },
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
        hSum = Math.max(hSum, p.h * Math.pow(bell, 1.12));
        hSum += p.h * 0.16 * Math.pow(bell, 1.5);
      }
    }

    const outerFade = Math.pow(0.5 * (1 + Math.cos(Math.PI * Math.sqrt(outerR2))), 0.65);
    const ridgeCrease =
      1 + 0.08 * Math.sin(lx * 0.014 + lz * 0.009) + 0.05 * Math.cos(lz * 0.018 - lx * 0.011);
    return Math.min(118, hSum * outerFade * ridgeCrease);
  };

  // High-res radial heightfield mesh (36 rings x 68 segments) with 3D normals & elevation bands
  const rings = 36;
  const segs = 68;
  const positions = [];
  const colors = [];
  const indices = [];

  const cBase = new THREE.Color('#C5DFB4');
  const cLower = new THREE.Color('#A2CC83');
  const cMid = new THREE.Color('#77A85D');
  const cUpper = new THREE.Color('#5C8C4B');
  const cCrown = new THREE.Color('#97A879');
  const tmpColor = new THREE.Color();

  const pushElevationColor = (h, radialT) => {
    const hn = Math.min(1, h / 112);
    if (hn < 0.25) {
      tmpColor.copy(cBase).lerp(cLower, hn / 0.25);
    } else if (hn < 0.55) {
      tmpColor.copy(cLower).lerp(cMid, (hn - 0.25) / 0.3);
    } else if (hn < 0.84) {
      tmpColor.copy(cMid).lerp(cUpper, (hn - 0.55) / 0.29);
    } else {
      tmpColor.copy(cUpper).lerp(cCrown, (hn - 0.84) / 0.16);
    }
    const alpha =
      radialT > 0.78 ? Math.max(0, 0.96 * (1 - (radialT - 0.78) / 0.22)) : 0.96;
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
    side: THREE.DoubleSide,
  });
  const moundMesh = new THREE.Mesh(moundGeo, moundMat);
  moundMesh.renderOrder = 1;
  hillGroup.add(moundMesh);

  // 3D Draped Topographic Contour Rings hugging the mountain slopes
  const contourMat = new THREE.LineBasicMaterial({
    color: 0x567347,
    transparent: true,
    opacity: 0.46,
  });
  [0.24, 0.42, 0.6, 0.76].forEach((ringRatio) => {
    const pts = [];
    const cSegs = 64;
    for (let i = 0; i < cSegs; i += 1) {
      const a = (i / cSegs) * Math.PI * 2;
      const wobble = 1 + 0.055 * Math.sin(a * 3 + 0.6) + 0.035 * Math.cos(a * 5 - 0.4);
      const lx = Math.cos(a) * RX * ringRatio * wobble;
      const lz = Math.sin(a) * RZ * ringRatio * wobble;
      pts.push(new THREE.Vector3(lx, elevationAt(lx, lz) + 1.1, lz));
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const loop = new THREE.LineLoop(lineGeo, contourMat);
    loop.renderOrder = 2;
    hillGroup.add(loop);
  });

  // Summit Rock Outcrops (Mỏm đá đỉnh Núi Nứa 183m) + Timber Lookout + Elevation Marker
  const rockMat = new THREE.MeshLambertMaterial({ color: 0xa8a08e, flatShading: true });
  const mossRockMat = new THREE.MeshLambertMaterial({ color: 0x899476, flatShading: true });
  [
    [0, 0, 16, 12, 14, rockMat],
    [-14, 9, 11, 8, 10, mossRockMat],
    [13, -8, 12, 9, 11, rockMat],
    [-82, -238, 13, 9, 11, mossRockMat], // Bà Trao secondary rocky outcrop
  ].forEach(([rx, rz, sx, sy, sz, mat]) => {
    const baseH = elevationAt(rx, rz);
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat);
    boulder.scale.set(sx, sy, sz);
    boulder.rotation.set(rx * 0.03, rz * 0.05, 0.2);
    boulder.position.set(rx, baseH + sy * 0.35, rz);
    boulder.renderOrder = 3;
    hillGroup.add(boulder);
  });

  // Subtle 3D Summit Crest Marker (▲ NÚI NỨA · 183m)
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x6b533b });
  const summitPole = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 18, 6), poleMat);
  summitPole.position.set(0, hCenter + 14, 0);
  hillGroup.add(summitPole);

  const badgeMat = new THREE.MeshBasicMaterial({
    map: fxTex.summitBadgeTex,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const badgePlane = new THREE.Mesh(new THREE.PlaneGeometry(66, 20), badgeMat);
  badgePlane.position.set(0, hCenter + 28, 0);
  badgePlane.rotation.order = 'YXZ';
  badgePlane.renderOrder = 16;
  hillGroup.add(badgePlane);
  uprightBadges.push(badgePlane);

  // Subtle winding ochre footpath climbing toward Bà Trao viewpoint & summit
  const trailPts = [
    [168, 42],
    [126, 28],
    [88, 10],
    [48, -14],
    [16, -26],
    [-22, -16],
    [-58, -18],
    [-112, -32],
    [-188, -36],
  ].map(([tx, tz]) => new THREE.Vector3(tx, elevationAt(tx, tz) + 1.45, tz));
  const trailCurve = new THREE.CatmullRomCurve3(trailPts);
  const trailGeo = new THREE.BufferGeometry().setFromPoints(trailCurve.getPoints(42));
  const trailLine = new THREE.Line(
    trailGeo,
    new THREE.LineBasicMaterial({ color: 0xe6d2ad, transparent: true, opacity: 0.78 })
  );
  trailLine.renderOrder = 3;
  hillGroup.add(trailLine);

  // Dense 132-tree multi-species gouache forest draped across all peaks & ridges
  const rng = createSeededRng(1830);
  const count = 132;
  for (let i = 0; i < count; i += 1) {
    const goldenAngle = i * 2.399963 + (rng() - 0.5) * 0.22;
    const normR = 0.09 + Math.sqrt((i + 0.4) / count) * 0.86;
    const lx = Math.cos(goldenAngle) * RX * normR * (0.94 + rng() * 0.1);
    const lz = Math.sin(goldenAngle) * RZ * normR * (0.94 + rng() * 0.1);
    // Keep very top summit boulder & trail crest clear so rock outcrop & 183m marker stay crisp
    if (lx * lx + lz * lz < 28 * 28) continue;
    const ly = elevationAt(lx, lz);

    const varietyPool = normR < 0.46 ? [0, 1, 2, 2, 1] : [0, 0, 1, 2, 3, 5];
    const variety = varietyPool[Math.floor(rng() * varietyPool.length)];
    const scale = 1.08 + rng() * 0.62;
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

  return (wx, wz) => elevationAt(wx - center.x, wz - center.z);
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

// 6. SECONDARY COASTAL HILLS & GREEN SPURS (tạo chiều sâu địa hình toàn đảo)
function buildCoastalHillsAndDunes(
  parent,
  toLocal,
  treeMaterials,
  shadowMat,
  sharedTreeGeo,
  treeBillboards
) {
  const hillSpecs = [
    // Sườn đồi phía Tây Bắc Núi Nứa
    { lng: 107.0815, lat: 10.461, rx: 280, rz: 240, h: 42, cLow: '#B8D4A2', cHigh: '#6F9C59', trees: 16, seed: 2101 },
    // Gò đất xanh ven Bến Điệp (Tây Nam)
    { lng: 107.0785, lat: 10.4435, rx: 240, rz: 190, h: 28, cLow: '#C4DCB0', cHigh: '#7EA865', trees: 12, seed: 2202 },
    // Đồi thấp phía Đông Nam gần trục đường chính
    { lng: 107.1055, lat: 10.4472, rx: 210, rz: 180, h: 24, cLow: '#C5DFB4', cHigh: '#82AB6B', trees: 11, seed: 2303 },
    // Mỏm đồi nhỏ gần rừng đước phía Bắc
    { lng: 107.0835, lat: 10.4702, rx: 190, rz: 155, h: 20, cLow: '#BDD8A8', cHigh: '#72A05E', trees: 10, seed: 2404 },
    // Triền xanh phía Gò Găng bên kia cầu Chà Và
    { lng: 107.1295, lat: 10.4538, rx: 220, rz: 185, h: 26, cLow: '#C6DFB3', cHigh: '#7DA864', trees: 12, seed: 2505 },
  ];

  hillSpecs.forEach((spec) => {
    const center = toLocal(spec.lng, spec.lat);
    const group = new THREE.Group();
    group.position.set(center.x, 0, center.z);

    const elev = (lx, lz) => {
      const nx = lx / spec.rx;
      const nz = lz / spec.rz;
      const r2 = nx * nx + nz * nz;
      if (r2 >= 1) return 0;
      const bell = 0.5 * (1 + Math.cos(Math.PI * Math.sqrt(r2)));
      const crease = 1 + 0.08 * Math.sin(lx * 0.02 + spec.seed) * Math.cos(lz * 0.02);
      return spec.h * Math.pow(bell, 1.2) * crease;
    };

    const rings = 14;
    const segs = 32;
    const positions = [];
    const colors = [];
    const indices = [];
    const cLow = new THREE.Color(spec.cLow);
    const cHigh = new THREE.Color(spec.cHigh);
    const tmp = new THREE.Color();

    positions.push(0, elev(0, 0), 0);
    colors.push(cHigh.r, cHigh.g, cHigh.b, 0.94);

    for (let ir = 1; ir <= rings; ir += 1) {
      const t = ir / rings;
      for (let is = 0; is < segs; is += 1) {
        const a = (is / segs) * Math.PI * 2;
        const wob = 1 + 0.06 * Math.sin(a * 3 + spec.seed);
        const lx = Math.cos(a) * spec.rx * t * wob;
        const lz = Math.sin(a) * spec.rz * t * wob;
        const ly = elev(lx, lz);
        const hn = Math.min(1, ly / Math.max(1, spec.h));
        tmp.copy(cLow).lerp(cHigh, hn);
        const alpha = t > 0.72 ? Math.max(0, 0.92 * (1 - (t - 0.72) / 0.28)) : 0.92;
        positions.push(lx, ly, lz);
        colors.push(tmp.r, tmp.g, tmp.b, alpha);
      }
    }

    for (let is = 0; is < segs; is += 1) {
      indices.push(0, 1 + ((is + 1) % segs), 1 + is);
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

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: true, side: THREE.DoubleSide })
    );
    mesh.renderOrder = 1;
    group.add(mesh);

    const rng = createSeededRng(spec.seed);
    for (let i = 0; i < spec.trees; i += 1) {
      const ang = i * 2.39996 + (rng() - 0.5) * 0.35;
      const nr = 0.16 + Math.sqrt((i + 0.5) / spec.trees) * 0.72;
      const lx = Math.cos(ang) * spec.rx * nr;
      const lz = Math.sin(ang) * spec.rz * nr;
      const ly = elev(lx, lz);
      const variety = [0, 1, 2, 3, 5][Math.floor(rng() * 5)];
      const tree = createTreeBillboard(treeMaterials, shadowMat, sharedTreeGeo, variety, 0.92 + rng() * 0.45, rng() > 0.5);
      tree.group.position.set(lx, ly, lz);
      group.add(tree.group);
      treeBillboards.push(tree);
    }

    parent.add(group);
  });
}

// 7. MINIATURE SOUTHERN VIETNAMESE VILLAGE CLUSTERS (nhà dân, mái ngói, sân vườn, cây dừa theo đúng tọa độ thôn OSM)
function buildVillageNeighborhoods(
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
  const roofPool = [
    archTex.terracottaRoofTex,
    archTex.ochreRoofTex,
    archTex.seafoamRoofTex,
    archTex.slateRoofTex,
  ];
  const wallMats = [
    new THREE.MeshLambertMaterial({ color: 0xf4ead8 }),
    new THREE.MeshLambertMaterial({ color: 0xefe0c3 }),
    new THREE.MeshLambertMaterial({ color: 0xe8efe6 }),
    new THREE.MeshLambertMaterial({ color: 0xebd7c3 }),
  ];
  const plinthMat = new THREE.MeshLambertMaterial({ color: 0xcabca6 });
  const winMat = new THREE.MeshBasicMaterial({ color: 0x736352 });
  nightGlowEntries.push({
    type: 'window',
    mat: winMat,
    dayColor: new THREE.Color('#736352'),
    litColor: new THREE.Color('#FFC662'),
  });

  // Real OpenStreetMap hamlet/village coordinates inside Long Sơn
  const villages = [
    { name: 'Thon 5', lng: 107.0982, lat: 10.4561, count: 14, radius: 165, seed: 3101 },
    { name: 'Thon 4', lng: 107.0938, lat: 10.4508, count: 12, radius: 145, seed: 3202 },
    { name: 'Thon 3', lng: 107.0762, lat: 10.4482, count: 12, radius: 160, seed: 3303 },
    { name: 'Ben Diep', lng: 107.0763, lat: 10.4446, count: 9, radius: 125, seed: 3404 },
    { name: 'Rach Gia', lng: 107.0781, lat: 10.4547, count: 10, radius: 140, seed: 3505 },
    { name: 'Thon 1', lng: 107.0766, lat: 10.4648, count: 11, radius: 155, seed: 3606 },
    { name: 'Ben Da / Thon 2', lng: 107.0622, lat: 10.4734, count: 10, radius: 135, seed: 3707 },
  ];

  const makeHouse = (w, h, d, roofTex, wallMat, hasPorch = false) => {
    const house = new THREE.Group();

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 2.5, 1.8, d + 2.5), plinthMat);
    plinth.position.y = 0.9;
    house.add(plinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.y = 1.8 + h / 2;
    house.add(body);

    // Subtle warm window strip on front and side walls
    const winF = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, Math.min(3.6, h * 0.36), 0.5), winMat);
    winF.position.set(0, 1.8 + h * 0.52, d / 2 + 0.15);
    house.add(winF);

    const winS = new THREE.Mesh(new THREE.BoxGeometry(0.5, Math.min(3.4, h * 0.34), d * 0.42), winMat);
    winS.position.set(w / 2 + 0.15, 1.8 + h * 0.52, 0);
    house.add(winS);

    const roof = createHippedRoofGroup(w + 6, d + 6, Math.max(6.5, h * 0.62), roofTex);
    roof.position.y = 1.8 + h;
    house.add(roof);

    if (hasPorch) {
      const porch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.9, 6.5), roofTex === archTex.terracottaRoofTex ? plinthMat : wallMat);
      porch.position.set(0, 1.8 + h * 0.58, d / 2 + 3.0);
      house.add(porch);
    }

    return house;
  };

  villages.forEach((v) => {
    const center = toLocal(v.lng, v.lat);
    const rng = createSeededRng(v.seed);
    const group = new THREE.Group();
    group.position.set(center.x, 0, center.z);

    // Subtle village ground shadow/patio pad
    const pad = new THREE.Mesh(
      new THREE.CircleGeometry(v.radius * 0.95, 24),
      new THREE.MeshBasicMaterial({ color: 0xddd2be, transparent: true, opacity: 0.22, depthWrite: false })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.25;
    group.add(pad);

    for (let i = 0; i < v.count; i += 1) {
      const ang = i * 2.39996 + (rng() - 0.5) * 0.55;
      const dist = 24 + Math.sqrt((i + 0.4) / v.count) * (v.radius - 28);
      const hx = Math.cos(ang) * dist;
      const hz = Math.sin(ang) * dist;

      const w = 15 + rng() * 14;
      const d = 13 + rng() * 10;
      const h = i % 4 === 0 ? 15 + rng() * 5 : 9.5 + rng() * 4.5;
      const roofTex = roofPool[Math.floor(rng() * roofPool.length)];
      const wallMat = wallMats[Math.floor(rng() * wallMats.length)];

      const house = makeHouse(w, h, d, roofTex, wallMat, rng() > 0.55);
      house.position.set(hx, 0, hz);
      house.rotation.y = Math.floor(rng() * 4) * (Math.PI / 2) + (rng() - 0.5) * 0.35;
      group.add(house);

      // Garden coconut palm or olive tree beside every second house
      if (i % 2 === 0) {
        const variety = rng() > 0.45 ? 5 : [0, 1, 3][Math.floor(rng() * 3)];
        const tree = createTreeBillboard(treeMaterials, shadowMat, sharedTreeGeo, variety, 0.85 + rng() * 0.35, rng() > 0.5);
        tree.group.position.set(hx + (rng() > 0.5 ? w * 0.85 : -w * 0.85), 0, hz + (rng() - 0.5) * 14);
        group.add(tree.group);
        treeBillboards.push(tree);
      }
    }

    // 1-2 warm village streetlamps per hamlet for sunset atmosphere
    const lamp = createLanternLightNode(fxTex, nightGlowEntries, {
      bulbRadius: 1.05,
      haloSize: 24,
      bulbColor: 0xffc864,
      dayBodyColor: 0xddd4c2,
      phase: v.seed * 0.01,
      maxHaloOpacity: 0.72,
    });
    lamp.position.set(0, 14, 0);
    group.add(lamp);

    parent.add(group);
  });
}

// 8. LUSH ISLAND TREE GROVES & PALM AVENUES (phủ xanh trục đường & ven bờ)
function buildIslandTreeGroves(
  parent,
  toLocal,
  treeMaterials,
  shadowMat,
  sharedTreeGeo,
  treeBillboards
) {
  const belts = [
    // Hàng dừa & cây xanh dọc đường vào Nhà Lớn
    { lng: 107.101, lat: 10.4525, r: 150, count: 10, pool: [5, 0, 1], seed: 4101 },
    // Rặng dừa ven sông hướng Cầu Chà Và
    { lng: 107.111, lat: 10.454, r: 135, count: 9, pool: [5, 5, 0, 4], seed: 4202 },
    // Tán xanh ven đường phía Tây Bắc
    { lng: 107.0685, lat: 10.464, r: 170, count: 12, pool: [0, 3, 4, 5], seed: 4303 },
    // Cánh cây quanh vùng đất thấp phía Nam
    { lng: 107.088, lat: 10.4435, r: 185, count: 12, pool: [0, 1, 5, 3], seed: 4404 },
    // Hàng dừa phía Gò Găng đón gió biển
    { lng: 107.1235, lat: 10.4578, r: 140, count: 8, pool: [5, 0, 4], seed: 4505 },
  ];

  belts.forEach((b) => {
    const center = toLocal(b.lng, b.lat);
    const rng = createSeededRng(b.seed);
    for (let i = 0; i < b.count; i += 1) {
      const a = i * 2.39996 + (rng() - 0.5) * 0.4;
      const dist = 16 + Math.sqrt((i + 0.3) / b.count) * b.r;
      const variety = b.pool[Math.floor(rng() * b.pool.length)];
      const tree = createTreeBillboard(treeMaterials, shadowMat, sharedTreeGeo, variety, 0.9 + rng() * 0.42, rng() > 0.5);
      tree.group.position.set(center.x + Math.cos(a) * dist, 0, center.z + Math.sin(a) * dist);
      parent.add(tree.group);
      treeBillboards.push(tree);
    }
  });
}

// 9. BESPOKE 3D DINING & CHECK-IN ATTRACTIONS (8 địa điểm mới thu hút khách tham quan)
function buildDiningAndCheckInLandmarks(
  parent,
  toLocal,
  archTex,
  fxTex,
  treeMaterials,
  shadowMat,
  sharedTreeGeo,
  treeBillboards,
  nightGlowEntries,
  elevationAtWorld
) {
  const bobbingBoats = [];
  const extraRipples = [];

  const woodMat = new THREE.MeshLambertMaterial({ color: 0x8d6746 });
  const darkWoodMat = new THREE.MeshLambertMaterial({ color: 0x5c412c });
  const creamMat = new THREE.MeshLambertMaterial({ color: 0xf4ecdc });
  const terracottaMat = new THREE.MeshLambertMaterial({ color: 0xc25534 });
  const tealMat = new THREE.MeshLambertMaterial({ color: 0x2f7479 });
  const ochreMat = new THREE.MeshLambertMaterial({ color: 0xd99438 });
  const berryMat = new THREE.MeshLambertMaterial({ color: 0xa63a58 });
  const saltWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf7f5ef });
  const bundMat = new THREE.MeshLambertMaterial({ color: 0xc5b293 });
  const pierMat = new THREE.MeshLambertMaterial({ color: 0xc7bfb0 });
  const lampPostMat = new THREE.MeshLambertMaterial({ color: 0x566066 });

  const makeUmbrella = (colorMat, radius = 6.5, h = 11) => {
    const u = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, h, 6), darkWoodMat);
    pole.position.y = h / 2;
    u.add(pole);
    const top = new THREE.Mesh(new THREE.ConeGeometry(radius, 3.8, 8), colorMat);
    top.position.y = h + 1.2;
    u.add(top);
    const table = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.2, 3.6, 8), creamMat);
    table.position.y = 1.8;
    u.add(table);
    return u;
  };

  const makeBobbingBoat = (x, z, rotY, hullHex, canopyHex, phaseOffset) => {
    const boat = new THREE.Group();
    boat.position.set(x, 0.6, z);
    boat.rotation.y = rotY;

    const hull = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 18), new THREE.MeshLambertMaterial({ color: hullHex }));
    hull.position.y = 1.4;
    boat.add(hull);

    const bow = new THREE.Mesh(new THREE.ConeGeometry(3.8, 7.2, 4), new THREE.MeshLambertMaterial({ color: hullHex }));
    bow.rotation.x = Math.PI / 2;
    bow.rotation.z = Math.PI / 4;
    bow.position.set(0, 1.6, 12.2);
    boat.add(bow);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(5.8, 4.2, 9.5), new THREE.MeshLambertMaterial({ color: canopyHex }));
    cabin.position.set(0, 4.6, -1.2);
    boat.add(cabin);

    const bowLamp = createLanternLightNode(fxTex, nightGlowEntries, {
      bulbRadius: 0.9,
      haloSize: 13,
      bulbColor: 0xffd072,
      dayBodyColor: 0xd9c6a3,
      phase: phaseOffset,
      maxHaloOpacity: 0.85,
    });
    bowLamp.position.set(0, 3.8, 9.0);
    boat.add(bowLamp);

    parent.add(boat);
    bobbingBoats.push({ group: boat, baseY: 0.6, baseRotZ: 0, phase: phaseOffset });
  };

  // 9A. Bún Riêu 6 Tòng (quán ăn bình dân gần Nhà Lớn với mái hiên kẻ, bàn ngoài trời & đèn lồng ấm)
  {
    const p = toLocal(107.095368, 10.452868);
    const g = new THREE.Group();
    g.position.set(p.x, 0, p.z);

    const patio = new THREE.Mesh(new THREE.BoxGeometry(48, 1.6, 40), new THREE.MeshLambertMaterial({ color: 0xe2d5be }));
    patio.position.y = 0.8;
    g.add(patio);

    const shop = new THREE.Mesh(new THREE.BoxGeometry(32, 16, 22), creamMat);
    shop.position.set(0, 9.6, -5);
    g.add(shop);

    const roof = createHippedRoofGroup(40, 29, 10, archTex.terracottaRoofTex);
    roof.position.set(0, 17.6, -5);
    g.add(roof);

    const awning = new THREE.Mesh(new THREE.BoxGeometry(33, 1.1, 10), terracottaMat);
    awning.rotation.x = 0.28;
    awning.position.set(0, 11.4, 9.5);
    g.add(awning);

    const signLamp = createLanternLightNode(fxTex, nightGlowEntries, {
      bulbRadius: 1.5,
      haloSize: 24,
      bulbColor: 0xffb85c,
      dayBodyColor: 0xd96e3c,
      phase: 0.4,
      maxHaloOpacity: 0.9,
    });
    signLamp.position.set(0, 13.5, 13.8);
    g.add(signLamp);

    [-11, 0, 11].forEach((tx, idx) => {
      const umb = makeUmbrella(idx % 2 === 0 ? ochreMat : terracottaMat, 5.2, 9.2);
      umb.position.set(tx, 1.6, 13);
      g.add(umb);
    });

    const palm = createTreeBillboard(treeMaterials, shadowMat, sharedTreeGeo, 5, 1.15, false);
    palm.group.position.set(-22, 0, -10);
    g.add(palm.group);
    treeBillboards.push(palm);

    parent.add(g);
  }

  // 9B. Sơn Thuỷ Ngư Quán (nhà hàng sân vườn hải sản phía Tây Nam)
  {
    const p = toLocal(107.082159, 10.444128);
    const g = new THREE.Group();
    g.position.set(p.x, 0, p.z);
    g.rotation.y = 0.22;

    const deck = new THREE.Mesh(new THREE.BoxGeometry(62, 2.2, 48), woodMat);
    deck.position.y = 1.1;
    g.add(deck);

    const mainHall = new THREE.Mesh(new THREE.BoxGeometry(44, 17, 28), creamMat);
    mainHall.position.set(0, 10.7, -6);
    g.add(mainHall);

    const roof = createHippedRoofGroup(54, 37, 13, archTex.terracottaRoofTex);
    roof.position.set(0, 19.2, -6);
    g.add(roof);

    [-14, 14].forEach((lx, i) => {
      const u = makeUmbrella(i === 0 ? tealMat : ochreMat, 6.8, 10.5);
      u.position.set(lx, 2.2, 14);
      g.add(u);

      const lamp = createLanternLightNode(fxTex, nightGlowEntries, {
        bulbRadius: 1.25,
        haloSize: 22,
        bulbColor: 0xffc660,
        dayBodyColor: 0xe6d4b3,
        phase: 1.2 + i,
        maxHaloOpacity: 0.88,
      });
      lamp.position.set(lx, 15.6, 8.8);
      g.add(lamp);
    });

    [[-30, -12, 5], [30, -14, 0], [28, 14, 5]].forEach(([tx, tz, varIdx]) => {
      const t = createTreeBillboard(treeMaterials, shadowMat, sharedTreeGeo, varIdx, 1.18, tx > 0);
      t.group.position.set(tx, 0, tz);
      g.add(t.group);
      treeBillboards.push(t);
    });

    parent.add(g);
  }

  // 9C. Bè cá Năm Thắng (nhà bè nổi ven sông Rạng phía Tây Bắc + lồng cá + ghe gỗ)
  {
    const p = toLocal(107.06115, 10.477461);
    const g = new THREE.Group();
    g.position.set(p.x, 0, p.z);
    g.rotation.y = -0.32;

    const raftDeck = new THREE.Mesh(new THREE.BoxGeometry(58, 3.0, 38), woodMat);
    raftDeck.position.y = 1.6;
    g.add(raftDeck);

    // Submerged blue-netted fish cage frames alongside raft
    [-22, 0, 22].forEach((cx) => {
      const cage = new THREE.Mesh(
        new THREE.BoxGeometry(16, 1.4, 14),
        new THREE.MeshLambertMaterial({ color: 0x3b7683 })
      );
      cage.position.set(cx, 0.7, 25);
      g.add(cage);
    });

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(36, 13, 24), creamMat);
    cabin.position.set(-4, 9.6, -2);
    g.add(cabin);

    const roof = createHippedRoofGroup(46, 33, 11, archTex.slateRoofTex);
    roof.position.set(-4, 16.1, -2);
    g.add(roof);

    [-16, -2, 12].forEach((lx, i) => {
      const bulb = createLanternLightNode(fxTex, nightGlowEntries, {
        bulbRadius: 1.2,
        haloSize: 20,
        bulbColor: 0xffc864,
        dayBodyColor: 0xe6dbc4,
        phase: 2.1 + i * 0.7,
        maxHaloOpacity: 0.88,
      });
      bulb.position.set(lx, 13.8, 12.6);
      g.add(bulb);
    });

    parent.add(g);
    bobbingBoats.push({ group: g, baseY: 0, baseRotZ: 0, phase: 0.8 });

    makeBobbingBoat(p.x + 56, p.z + 18, -0.5, 0x6f4a2e, 0x2f7479, 1.7);
  }

  // 9D. Ốc Ben (quán ốc & hải sản buổi chiều tối trên trục đường đi cầu Bà Nanh)
  {
    const p = toLocal(107.091025, 10.464552);
    const g = new THREE.Group();
    g.position.set(p.x, 0, p.z);

    const patio = new THREE.Mesh(new THREE.BoxGeometry(46, 1.5, 38), new THREE.MeshLambertMaterial({ color: 0xe0d2b8 }));
    patio.position.y = 0.75;
    g.add(patio);

    const stall = new THREE.Mesh(new THREE.BoxGeometry(28, 13, 18), creamMat);
    stall.position.set(0, 8, -7);
    g.add(stall);

    const roof = createHippedRoofGroup(36, 25, 9, archTex.ochreRoofTex);
    roof.position.set(0, 14.5, -7);
    g.add(roof);

    const awning = new THREE.Mesh(new THREE.BoxGeometry(30, 1.0, 9), tealMat);
    awning.rotation.x = 0.26;
    awning.position.set(0, 10.2, 6);
    g.add(awning);

    [-11, 0, 11].forEach((tx, idx) => {
      const umb = makeUmbrella(idx === 1 ? tealMat : berryMat, 5.4, 9.5);
      umb.position.set(tx, 1.5, 11);
      g.add(umb);
    });

    [-12, 0, 12].forEach((lx, i) => {
      const bulb = createLanternLightNode(fxTex, nightGlowEntries, {
        bulbRadius: 1.1,
        haloSize: 18,
        bulbColor: 0xffd06e,
        dayBodyColor: 0xebdcb8,
        phase: 3.1 + i * 0.5,
        maxHaloOpacity: 0.9,
      });
      bulb.position.set(lx, 11.4, 9.6);
      g.add(bulb);
    });

    parent.add(g);
  }

  // 9E. Ruộng muối Long Sơn (hai cụm ruộng muối thật trên OSM: mặt gương phản chiếu, đống muối trắng, chòi diêm dân!)
  const saltClusters = [
    { lng: 107.076752, lat: 10.470935, cols: 4, rows: 3, panW: 54, panD: 40, rot: 0.24, hasShed: true },
    { lng: 107.070674, lat: 10.477882, cols: 3, rows: 2, panW: 48, panD: 36, rot: -0.18, hasShed: false },
  ];
  saltClusters.forEach((sc, cIdx) => {
    const p = toLocal(sc.lng, sc.lat);
    const g = new THREE.Group();
    g.position.set(p.x, 0.4, p.z);
    g.rotation.y = sc.rot;

    const totalW = sc.cols * (sc.panW + 6) + 6;
    const totalD = sc.rows * (sc.panD + 6) + 6;
    const bundBase = new THREE.Mesh(new THREE.BoxGeometry(totalW, 1.2, totalD), bundMat);
    bundBase.position.y = 0.6;
    g.add(bundBase);

    const panColors = [0xcbe1e4, 0xd8eaec, 0xe7eff0, 0xbfd9dd];
    for (let r = 0; r < sc.rows; r += 1) {
      for (let c = 0; c < sc.cols; c += 1) {
        const px = (c - (sc.cols - 1) / 2) * (sc.panW + 6);
        const pz = (r - (sc.rows - 1) / 2) * (sc.panD + 6);
        const waterPan = new THREE.Mesh(
          new THREE.BoxGeometry(sc.panW, 0.5, sc.panD),
          new THREE.MeshLambertMaterial({ color: panColors[(r * sc.cols + c + cIdx) % panColors.length] })
        );
        waterPan.position.set(px, 1.22, pz);
        g.add(waterPan);

        // Conical sparkling white salt mounds harvested along the pan edges
        if ((r + c) % 2 === 0) {
          const mound = new THREE.Mesh(new THREE.ConeGeometry(8.5, 9.5, 10), saltWhiteMat);
          mound.position.set(px - sc.panW * 0.24, 5.9, pz + sc.panD * 0.16);
          g.add(mound);

          const moundSm = new THREE.Mesh(new THREE.ConeGeometry(5.5, 6.2, 9), saltWhiteMat);
          moundSm.position.set(px - sc.panW * 0.06, 4.3, pz + sc.panD * 0.26);
          g.add(moundSm);
        }
      }
    }

    if (sc.hasShed) {
      const shedWall = new THREE.Mesh(new THREE.BoxGeometry(22, 10, 14), darkWoodMat);
      shedWall.position.set(totalW / 2 - 20, 6.2, -totalD / 2 - 11);
      g.add(shedWall);
      const shedRoof = createHippedRoofGroup(29, 20, 8.5, archTex.thatchRoofTex);
      shedRoof.position.set(totalW / 2 - 20, 11.2, -totalD / 2 - 11);
      g.add(shedRoof);

      [[-totalW / 2 - 14, -totalD / 2], [totalW / 2 + 14, totalD / 2 - 10]].forEach(([tx, tz]) => {
        const palm = createTreeBillboard(treeMaterials, shadowMat, sharedTreeGeo, 5, 1.15, tx > 0);
        palm.group.position.set(tx, 0, tz);
        g.add(palm.group);
        treeBillboards.push(palm);
      });
    }

    parent.add(g);
  });

  // 9F. Điểm ngắm thuyền cá & sông Rạng (sàn gỗ ven sông + khung check-in + 2 tàu cá neo đậu)
  {
    const p = toLocal(107.059685, 10.476302);
    const g = new THREE.Group();
    g.position.set(p.x, 0, p.z);
    g.rotation.y = 0.6;

    const deck = new THREE.Mesh(new THREE.BoxGeometry(44, 3.0, 26), woodMat);
    deck.position.y = 1.5;
    g.add(deck);

    // Timber viewing railing & stylish photo check-in arch
    const rail = new THREE.Mesh(new THREE.BoxGeometry(42, 3.4, 1.4), darkWoodMat);
    rail.position.set(0, 4.7, 11.8);
    g.add(rail);

    [-10, 10].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(2.0, 18, 2.0), berryMat);
      post.position.set(px, 12, 0);
      g.add(post);
    });
    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(24, 2.6, 2.4), berryMat);
    archBeam.position.set(0, 21.5, 0);
    g.add(archBeam);

    const lamp = createLanternLightNode(fxTex, nightGlowEntries, {
      bulbRadius: 1.2,
      haloSize: 22,
      bulbColor: 0xffd074,
      dayBodyColor: 0xead8ba,
      phase: 0.9,
      maxHaloOpacity: 0.9,
    });
    lamp.position.set(0, 19.2, 0);
    g.add(lamp);

    parent.add(g);

    // 2 colorful coastal fishing boats bobbing nearby
    makeBobbingBoat(p.x - 42, p.z - 22, 0.35, 0x2c6e7a, 0xc85a38, 0.5);
    makeBobbingBoat(p.x - 68, p.z - 8, 0.72, 0x7b4c2e, 0xd8913a, 2.2);
  }

  // 9G. Điểm ngắm lối lên đỉnh Bà Trao (chòi vọng cảnh bằng gỗ đặt đúng trên sườn Núi Nứa)
  {
    const p = toLocal(107.088367, 10.455355);
    const groundY = elevationAtWorld ? elevationAtWorld(p.x, p.z) : 48;
    const g = new THREE.Group();
    g.position.set(p.x, groundY, p.z);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(18, 21, 5.5, 8), pierMat);
    base.position.y = 1.5;
    g.add(base);

    const floor = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 1.4, 8), woodMat);
    floor.position.y = 4.6;
    g.add(floor);

    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 16, 6), darkWoodMat);
      post.position.set(Math.cos(a) * 11, 13, Math.sin(a) * 11);
      g.add(post);
    }

    const pavilionRoof = new THREE.Mesh(new THREE.ConeGeometry(19, 10.5, 6), terracottaMat);
    pavilionRoof.position.y = 25.5;
    g.add(pavilionRoof);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(1.8, 8, 8), ochreMat);
    finial.position.y = 31.2;
    g.add(finial);

    const lamp = createLanternLightNode(fxTex, nightGlowEntries, {
      bulbRadius: 1.35,
      haloSize: 28,
      bulbColor: 0xffd272,
      dayBodyColor: 0xebd9b8,
      phase: 1.8,
      maxHaloOpacity: 0.92,
    });
    lamp.position.set(0, 18.8, 0);
    g.add(lamp);

    parent.add(g);
  }

  // 9H. Cầu Bà Nanh (cầu đường bộ 3D nhiều nhịp bắc qua sông Rạng ở phía Bắc đảo)
  {
    const bp = toLocal(107.092637, 10.479818);
    const bridge = new THREE.Group();
    bridge.position.set(bp.x, 0, bp.z);
    bridge.rotation.y = -0.16;

    const spanLength = 260;
    const segments = 9;
    const segLen = spanLength / segments;
    const deckMat = new THREE.MeshLambertMaterial({ color: 0xf1e7d6 });
    const roadMat = new THREE.MeshLambertMaterial({ color: 0xe2c79e });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0xf7f2e6 });

    for (let i = 0; i < segments; i += 1) {
      const t0 = i / segments - 0.5;
      const t1 = (i + 1) / segments - 0.5;
      const tm = (t0 + t1) * 0.5;
      const x = tm * spanLength;
      const y0 = 6 + Math.cos(t0 * Math.PI) * 14;
      const y1 = 6 + Math.cos(t1 * Math.PI) * 14;
      const ym = (y0 + y1) * 0.5;

      const segGroup = new THREE.Group();
      segGroup.position.set(x, ym, 0);
      segGroup.rotation.z = Math.atan2(y1 - y0, segLen);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.9, 3.2, 22), deckMat);
      segGroup.add(deck);

      const roadway = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.9, 0.5, 15), roadMat);
      roadway.position.y = 1.75;
      segGroup.add(roadway);

      [-10.2, 10.2].forEach((rz) => {
        const parapet = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.9, 2.4, 1.6), terracottaMat);
        parapet.position.set(0, 2.8, rz);
        segGroup.add(parapet);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(segLen + 1.0, 0.7, 2.0), trimMat);
        cap.position.set(0, 4.2, rz);
        segGroup.add(cap);
      });

      if (i === 2 || i === 4 || i === 6) {
        [-9.8, 9.8].forEach((lz, sideIdx) => {
          const pole = new THREE.Mesh(new THREE.BoxGeometry(0.85, 10, 0.85), lampPostMat);
          pole.position.set(0, 8.2, lz);
          segGroup.add(pole);

          const lamp = createLanternLightNode(fxTex, nightGlowEntries, {
            bulbRadius: 1.05,
            haloSize: 22,
            bulbColor: 0xffd06e,
            dayBodyColor: 0xebe3d5,
            phase: i * 0.5 + sideIdx * 0.8,
            maxHaloOpacity: 0.9,
          });
          lamp.position.set(0, 13.4, lz);
          segGroup.add(lamp);
        });
      }

      bridge.add(segGroup);

      if (i === 2 || i === 4 || i === 6) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(5.6, ym + 4, 17), pierMat);
        pier.position.set(x, (ym - 4) / 2, 0);
        bridge.add(pier);

        const rMat = new THREE.MeshBasicMaterial({
          map: archTex.rippleTex,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
        });
        const rippleMesh = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), rMat);
        rippleMesh.rotation.x = -Math.PI / 2;
        rippleMesh.position.set(x, 0.35, 0);
        rippleMesh.renderOrder = 2;
        bridge.add(rippleMesh);
        extraRipples.push({ mesh: rippleMesh, baseScale: 1, phase: i * 1.1 });
      }
    }

    parent.add(bridge);
  }

  return { bobbingBoats, extraRipples };
}

// Hand-drawn ink-outlined nautical clouds drifting across the sky
function buildClouds(parent, toLocal, cloudTextures) {
  const specs = [
    { lng: 107.086, lat: 10.463, alt: 165, w: 320, h: 150, speed: 6.5, tex: 0 },
    { lng: 107.099, lat: 10.467, alt: 188, w: 350, h: 164, speed: 5.6, tex: 1 },
    { lng: 107.113, lat: 10.458, alt: 156, w: 300, h: 140, speed: 7.4, tex: 2 },
    { lng: 107.124, lat: 10.444, alt: 152, w: 310, h: 145, speed: 6.8, tex: 0 },
    { lng: 107.074, lat: 10.447, alt: 174, w: 330, h: 154, speed: 6.0, tex: 1 },
    { lng: 107.093, lat: 10.441, alt: 160, w: 295, h: 138, speed: 7.2, tex: 2 },
    { lng: 107.106, lat: 10.476, alt: 208, w: 370, h: 172, speed: 5.2, tex: 0 },
  ];

  const geo = new THREE.PlaneGeometry(1, 1);

  return specs.map((spec) => {
    const pos = toLocal(spec.lng, spec.lat);
    const mat = new THREE.MeshBasicMaterial({
      map: cloudTextures[spec.tex % cloudTextures.length],
      transparent: true,
      opacity: 0.93,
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

  const elevationAtWorld = buildNuiNuaMassifAndSummit(
    worldGroup,
    toLocal,
    treeMaterials,
    shadowMat,
    sharedTreeGeo,
    treeBillboards,
    uprightBadges,
    fxTex
  );

  buildCoastalHillsAndDunes(
    worldGroup,
    toLocal,
    treeMaterials,
    shadowMat,
    sharedTreeGeo,
    treeBillboards
  );

  buildVillageNeighborhoods(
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

  buildIslandTreeGroves(
    worldGroup,
    toLocal,
    treeMaterials,
    shadowMat,
    sharedTreeGeo,
    treeBillboards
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

  const { bobbingBoats, extraRipples } = buildDiningAndCheckInLandmarks(
    worldGroup,
    toLocal,
    archTex,
    fxTex,
    treeMaterials,
    shadowMat,
    sharedTreeGeo,
    treeBillboards,
    nightGlowEntries,
    elevationAtWorld
  );

  const allRipples = [...ripples, ...extraRipples];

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
      } else if (entry.type === 'window') {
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

      // 3b. Gently bobbing fishing boats & Sông Rạng fish raft
      bobbingBoats.forEach((b) => {
        b.group.position.y = b.baseY + Math.sin(elapsed * 1.55 + b.phase) * 0.72;
        b.group.rotation.z = b.baseRotZ + Math.sin(elapsed * 1.15 + b.phase * 1.3) * 0.024;
      });

      // 6. Water ripple rings around bridge piers & oyster rafts
      allRipples.forEach((r) => {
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
