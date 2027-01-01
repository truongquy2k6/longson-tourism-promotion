import { tr } from "../i18n";
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, Compass, Maximize2, X } from 'lucide-react';
import {
  CHRONICLE_DIAL_STOPS,
  HISTORY_BACKDROP,
  HISTORY_MILESTONES,
} from '../data/longSonHistory';
import './HistoryCorridor.css';

gsap.registerPlugin(ScrollTrigger);

const CORRIDOR_TOTAL_Z = 4400;

// Cổng sương sông & bóng lá dừa nước / đước hai bên bờ lướt qua ống kính (z > +250px khi máy quay tiến sâu)
const RIVERBANK_GATES = [
  { id: 'gate-0L', side: 'left', z: 180, x: -510, y: 120, scale: 1.0 },
  { id: 'gate-0R', side: 'right', z: -240, x: 520, y: 132, scale: 0.96 },
  { id: 'gate-1L', side: 'left', z: -620, x: -525, y: 126, scale: 1.05 },
  { id: 'gate-1R', side: 'right', z: -1540, x: 530, y: 118, scale: 1.02 },
  { id: 'gate-2L', side: 'left', z: -1720, x: -520, y: 130, scale: 0.98 },
  { id: 'gate-2R', side: 'right', z: -2680, x: 525, y: 124, scale: 1.06 },
  { id: 'gate-3L', side: 'left', z: -2860, x: -535, y: 122, scale: 1.02 },
  { id: 'gate-3R', side: 'right', z: -3820, x: 515, y: 128, scale: 1.0 },
];

// Đàn chim cò thủy mặc lững lờ phía chân trời núi Nứa
const HORIZON_BIRDS = [
  { id: 'zb1', x: '16%', y: '19%', scale: 0.9, delay: '0s' },
  { id: 'zb2', x: '20.5%', y: '23%', scale: 0.68, delay: '-1.3s' },
  { id: 'zb3', x: '46%', y: '16%', scale: 0.82, delay: '-0.7s' },
  { id: 'zb4', x: '50.2%', y: '20.5%', scale: 0.64, delay: '-2.1s' },
  { id: 'zb5', x: '77%', y: '17.5%', scale: 0.85, delay: '-1.6s' },
  { id: 'zb6', x: '81.5%', y: '22%', scale: 0.66, delay: '-2.8s' },
];

function resolveDialReadout(progress) {
  let active = CHRONICLE_DIAL_STOPS[0];
  for (let i = 0; i < CHRONICLE_DIAL_STOPS.length; i += 1) {
    if (progress + 0.001 >= CHRONICLE_DIAL_STOPS[i].at) {
      active = CHRONICLE_DIAL_STOPS[i];
    } else {
      break;
    }
  }
  return active;
}

function ArchivalPhotoImg({ milestone, className }) {
  const candidates = [
    milestone.archivePhoto,
    milestone.archiveSecondaryPhoto,
    milestone.archiveFallback,
  ].filter(Boolean);
  const [srcIdx, setSrcIdx] = useState(0);

  useEffect(() => {
    setSrcIdx(0);
  }, [milestone.id, milestone.archivePhoto]);

  const currentSrc = candidates[Math.min(srcIdx, candidates.length - 1)];

  return (
    <img
      src={currentSrc}
      alt={milestone.archiveTitle}
      className={className}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => {
        setSrcIdx((prev) => (prev + 1 < candidates.length ? prev + 1 : prev));
      }}
    />
  );
}

function WatercolorDioramaImg({ milestone, isPriority }) {
  const [failed, setFailed] = useState(false);

  if (failed || !milestone.image) {
    return (
      <svg
        viewBox="0 0 960 460"
        className="station-watercolor__fallback"
        role="img"
        aria-label={milestone.title}
      >
        <ellipse cx="480" cy="340" rx="310" ry="42" fill="#D5CEBE" opacity="0.72" />
        <path
          d="M210 334 Q360 284 510 304 T760 336"
          fill="none"
          stroke="#7A7264"
          strokeWidth="1.6"
          opacity="0.55"
        />
      </svg>
    );
  }

  return (
    <img
      src={milestone.image}
      alt={milestone.title}
      className="station-watercolor__img"
      loading={isPriority ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

function InkReedGateSvg({ side }) {
  return (
    <svg
      viewBox="0 0 260 340"
      className={`river-gate-svg river-gate-svg--${side}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`mist-${side}`} cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#F5F1E8" stopOpacity="0.68" />
          <stop offset="65%" stopColor="#D8E5E1" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#D8E5E1" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="130" cy="245" rx="125" ry="74" fill={`url(#mist-${side})`} />
      {/* Bóng lá dừa nước & cỏ lác thủy mặc mờ sương ven sông */}
      <path
        d="M28 320 Q48 210 108 118 Q64 218 48 320 Z"
        fill="#5F7269"
        opacity="0.26"
      />
      <path
        d="M52 324 Q86 196 164 96 Q104 206 74 324 Z"
        fill="#4D5F57"
        opacity="0.22"
      />
      <path
        d="M78 326 Q118 228 196 154 Q134 238 98 326 Z"
        fill="#6B7D73"
        opacity="0.2"
      />
      <path
        d="M16 324 Q28 242 62 174 Q40 248 32 324 Z"
        fill="#76847B"
        opacity="0.24"
      />
      {/* Cành rễ đước & gợn nước ven bãi bồi */}
      <ellipse cx="106" cy="316" rx="96" ry="7" fill="#8BA59F" opacity="0.25" />
    </svg>
  );
}

export default function HistoryStage({ onScrollToY }) {
  const sectionRef = useRef(null);
  const atmosCanvasRef = useRef(null);
  const cameraRigRef = useRef(null);
  const world3dRef = useRef(null);
  const horizonMountainsRef = useRef(null);
  const yearDialRef = useRef(null);
  const depthSubRef = useRef(null);
  const railFillRef = useRef(null);
  const plaqueFillRef = useRef(null);
  const depthCoordRef = useRef(null);

  const stationVisualRefs = useRef([]);
  const stationPlateRefs = useRef([]);
  const stationWatermarkRefs = useRef([]);
  const gateVisualRefs = useRef([]);

  const triggerRef = useRef(null);
  const cameraStateRef = useRef({ camZ: 0, velocityZ: 0, progress: 0 });
  const touchStartRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [mountainsFailed, setMountainsFailed] = useState(false);
  const [inspectedMilestone, setInspectedMilestone] = useState(null);

  // Lớp khí quyển HTML5 <canvas>: sương sớm sông Chà Và, hạt bụi nắng phù sa bay theo trục Z & gợn sáng caustics mặt nước
  useEffect(() => {
    const canvas = atmosCanvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isVisible = false;
    let lastCamZ = 0;

    const MIST_PLUMES = Array.from({ length: 7 }, (_, i) => ({
      xRatio: (i * 0.17 + 0.08) % 1,
      yRatio: 0.44 + (i % 3) * 0.11,
      rx: 190 + (i % 4) * 55,
      ry: 46 + (i % 3) * 18,
      speed: (i % 2 === 0 ? 1 : -1) * (0.008 + (i % 3) * 0.004),
      alpha: 0.11 + (i % 3) * 0.035,
      phase: i * 1.15,
    }));

    const DUST_DEPTH = 1200;
    const MOTES = Array.from({ length: 38 }, (_, i) => ({
      x: ((i * 97) % 200 - 100) * 8.5,
      y: ((i * 61) % 200 - 100) * 4.4,
      z: (i * 31.5) % DUST_DEPTH + 60,
      size: 1.2 + (i % 4) * 0.55,
      warm: i % 3 !== 0,
      phase: i * 0.7,
    }));

    const resize = () => {
      const targetEl = canvas.parentElement || section;
      const rect = targetEl.getBoundingClientRect();
      width = Math.min(3840, Math.max(320, Math.floor(rect.width || window.innerWidth)));
      height = Math.min(2048, Math.max(480, Math.floor(rect.height || window.innerHeight)));
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const render = (ts) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const t = ts * 0.001;
      const { camZ } = cameraStateRef.current;
      const deltaZ = camZ - lastCamZ;
      lastCamZ = camZ;

      ctx.clearRect(0, 0, width, height);

      const vpX = width * 0.54;
      const vpY = height * 0.43;

      // 1. Gợn sáng caustics phản chiếu nắng sớm trên mặt sông Chà Và (nửa dưới khung cảnh)
      const waterTop = height * 0.52;
      for (let i = 0; i < 6; i += 1) {
        const depthT = (i + 1) / 6;
        const y = waterTop + depthT * depthT * (height - waterTop) * 0.88;
        const waveX =
          vpX +
          Math.sin(t * 0.65 + i * 1.4 + camZ * 0.0014) * (90 + depthT * 180) +
          (i % 2 === 0 ? -70 : 85);
        const rx = 120 + depthT * 240;
        const ry = 2.2 + depthT * 4.5;

        const grad = ctx.createRadialGradient(waveX, y, 1, waveX, y, rx);
        grad.addColorStop(0, `rgba(255, 251, 240, ${(0.24 * depthT).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(176, 204, 198, ${(0.14 * depthT).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(218, 229, 226, 0)');

        ctx.save();
        ctx.translate(waveX, y);
        ctx.scale(1, ry / rx);
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }

      // 2. Dải sương mù buổi sớm trôi là là ngang chân núi Nứa và mặt sông
      for (let i = 0; i < MIST_PLUMES.length; i += 1) {
        const p = MIST_PLUMES[i];
        const driftX = ((p.xRatio + t * p.speed + camZ * 0.00004 * (i % 2 ? 1 : -1)) % 1.3 + 1.3) % 1.3 - 0.15;
        const cx = driftX * width;
        const cy = p.yRatio * height + Math.sin(t * 0.45 + p.phase) * 10;

        const mistGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, p.rx);
        mistGrad.addColorStop(0, `rgba(250, 247, 239, ${p.alpha})`);
        mistGrad.addColorStop(0.6, `rgba(232, 239, 236, ${(p.alpha * 0.55).toFixed(3)})`);
        mistGrad.addColorStop(1, 'rgba(232, 239, 236, 0)');

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, p.ry / p.rx);
        ctx.beginPath();
        ctx.arc(0, 0, p.rx, 0, Math.PI * 2);
        ctx.fillStyle = mistGrad;
        ctx.fill();
        ctx.restore();
      }

      // 3. Hạt bụi nắng phù sa 3D bay dọc hành lang trục Z về phía người xem khi cuộn
      const focal = 620;
      const velocityBoost = Math.min(1.6, Math.abs(deltaZ) * 0.045);

      for (let i = 0; i < MOTES.length; i += 1) {
        const m = MOTES[i];
        const rawZ = (m.z - (camZ * 0.42 + t * 16)) % DUST_DEPTH;
        const z = rawZ <= 35 ? rawZ + DUST_DEPTH : rawZ;
        const proj = focal / z;

        const sx = vpX + (m.x + Math.sin(t * 0.55 + m.phase) * 26) * proj;
        const sy = vpY + (m.y + Math.cos(t * 0.42 + m.phase) * 18) * proj;

        if (sx < -30 || sx > width + 30 || sy < -30 || sy > height + 30) continue;

        const depthFade = Math.min(1, (DUST_DEPTH - z) / (DUST_DEPTH * 0.65)) * Math.min(1, (z - 35) / 140);
        const alpha = Math.max(0, Math.min(0.62, depthFade * (0.36 + velocityBoost * 0.16)));
        const radius = Math.max(0.8, Math.min(4.2, m.size * proj * 1.45));

        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = m.warm
          ? `rgba(198, 146, 78, ${alpha.toFixed(3)})`
          : `rgba(255, 252, 244, ${(alpha * 0.9).toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVisible = Boolean(entry && entry.isIntersecting);
        if (nextVisible && !isVisible) {
          isVisible = true;
          resize();
          if (!rafId) rafId = window.requestAnimationFrame(render);
        } else if (!nextVisible) {
          isVisible = false;
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
        }
      },
      { threshold: 0.02 }
    );

    observer.observe(section);

    return () => {
      isVisible = false;
      observer.disconnect();
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // GSAP ScrollTrigger True 3D Z-Corridor Camera Dolly (pin: true, scrub: 0.9) + Mouse-Look 3D Tilt
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mm = gsap.matchMedia();

    const applyWorldDepthProgress = (rawProgress) => {
      const count = HISTORY_MILESTONES.length;
      const clamped = Math.max(0, Math.min(1, rawProgress));
      const segCount = count - 1;
      const scaled = clamped * segCount;
      const segIdx = Math.min(segCount - 1, Math.floor(scaled));
      const segFrac = scaled - segIdx;

      // Nhịp Z-dolly mềm mại: hơi chậm lại khi đi qua đúng mặt phẳng tiêu cự của từng trạm lịch sử
      // và lướt khoáng đạt qua khúc quanh sương mù giữa hai trạm (đơn điệu tăng 100%, chạm đúng Z tại mọi mốc nguyên)
      const easedFrac = segFrac - 0.095 * Math.sin(Math.PI * 2 * segFrac);
      const smoothProgress = (segIdx + easedFrac) / segCount;

      const camZ = smoothProgress * CORRIDOR_TOTAL_Z;
      cameraStateRef.current.camZ = camZ;
      cameraStateRef.current.progress = clamped;

      // Lượn ngang theo khúc sông uốn lượn để khi tới trạm i, máy quay đối diện ngay ngắn với trạm i
      const fromStation = HISTORY_MILESTONES[segIdx];
      const toStation = HISTORY_MILESTONES[Math.min(count - 1, segIdx + 1)];
      const cosineT = 0.5 - 0.5 * Math.cos(Math.PI * segFrac);
      const camX = -(fromStation.x + (toStation.x - fromStation.x) * cosineT);
      const camY = -(fromStation.y + (toStation.y - fromStation.y) * cosineT);

      if (world3dRef.current) {
        world3dRef.current.style.transform = `translate3d(${camX.toFixed(1)}px, ${camY.toFixed(1)}px, ${camZ.toFixed(1)}px)`;
      }

      // Chân trời núi Nứa tiến lại gần nhẹ nhàng khi máy quay bay sâu 4.400px về phía đảo
      if (horizonMountainsRef.current) {
        const mtnScale = 1 + smoothProgress * 0.14;
        const mtnShiftX = camX * 0.09;
        horizonMountainsRef.current.style.transform = `translate3d(${mtnShiftX.toFixed(1)}px, 0px, 0px) scale(${mtnScale.toFixed(4)})`;
      }

      // Cập nhật độ sâu trường ảnh (Depth-of-Field) & hiệu ứng rẽ sang hai bên khi bay qua từng trạm Z
      for (let i = 0; i < count; i += 1) {
        const st = HISTORY_MILESTONES[i];
        const effZ = st.z + camZ; // effZ = 0 là mặt phẳng tiêu cự sắc nét nhất; < 0 ở phía xa; > 0 đang bay vượt qua ống kính

        const artEl = stationVisualRefs.current[i];
        const plateEl = stationPlateRefs.current[i];
        const wmEl = stationWatermarkRefs.current[i];
        if (!artEl) continue;

        let opacity = 1;
        let blurPx = 0;
        let flyPastX = 0;

        if (effZ > 0) {
          // Đang lướt qua trạm hiện tại để tiến sâu hơn vào dòng thời gian phía sau
          const passT = Math.min(1, Math.max(0, (effZ - 35) / 565));
          opacity = Math.pow(1 - passT, 1.55);
          blurPx = passT * 4.2;
          const partDir = st.plateSide === 'right' ? -1 : 1;
          flyPastX = partDir * passT * 115;
        } else {
          // Trạm đang hiện dần ra từ màn sương sông phía xa (effZ từ -3100 -> 0)
          const dist = -effZ;
          if (dist > 3150) {
            opacity = 0;
            blurPx = 4.5;
          } else if (dist > 1100) {
            const farT = (dist - 1100) / 2050;
            opacity = 0.52 * (1 - farT * 0.88);
            blurPx = 1.6 + farT * 2.6;
          } else {
            const nearT = dist / 1100;
            opacity = 1 - nearT * 0.48;
            blurPx = nearT > 0.14 ? (nearT - 0.14) * 1.85 : 0;
          }
        }

        const isHidden = opacity < 0.018 || effZ > 620;
        artEl.style.visibility = isHidden ? 'hidden' : 'visible';
        artEl.style.opacity = isHidden ? '0' : opacity.toFixed(3);
        artEl.style.filter = blurPx > 0.12 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        artEl.style.transform = `translate3d(${flyPastX.toFixed(1)}px, 0px, 0px)`;

        if (plateEl) {
          const plateOpacity = effZ < -1450 ? opacity * 0.55 : opacity;
          plateEl.style.visibility = isHidden ? 'hidden' : 'visible';
          plateEl.style.opacity = isHidden ? '0' : plateOpacity.toFixed(3);
          plateEl.style.filter = blurPx > 0.18 ? `blur(${(blurPx * 0.85).toFixed(2)}px)` : 'none';
          plateEl.style.transform = `translate3d(${(-flyPastX * 0.45).toFixed(1)}px, 0px, 0px)`;
        }

        if (wmEl) {
          const wmOpacity = isHidden ? 0 : opacity * 0.13;
          wmEl.style.visibility = isHidden ? 'hidden' : 'visible';
          wmEl.style.opacity = wmOpacity.toFixed(3);
        }
      }

      // Cập nhật các cổng sương & lá dừa nước ven sông bay lướt qua hai mép màn hình (z > +250px)
      for (let g = 0; g < RIVERBANK_GATES.length; g += 1) {
        const gate = RIVERBANK_GATES[g];
        const gateEl = gateVisualRefs.current[g];
        if (!gateEl) continue;

        const effZ = gate.z + camZ;
        let gOpacity = 0;
        if (effZ > -2200 && effZ <= 260) {
          const tIn = (effZ + 2200) / 2460;
          gOpacity = Math.min(0.88, tIn * 0.92);
        } else if (effZ > 260 && effZ < 820) {
          const tOut = (effZ - 260) / 560;
          gOpacity = 0.88 * (1 - tOut);
        }

        const hideGate = gOpacity < 0.02;
        gateEl.style.visibility = hideGate ? 'hidden' : 'visible';
        gateEl.style.opacity = hideGate ? '0' : gOpacity.toFixed(3);
      }

      // Đồng hồ niên biểu & thanh tiến trình chiều sâu trực tiếp
      const dial = resolveDialReadout(clamped);
      if (yearDialRef.current && yearDialRef.current.textContent !== dial.year) {
        yearDialRef.current.textContent = dial.year;
      }
      if (depthSubRef.current && depthSubRef.current.textContent !== dial.depth) {
        depthSubRef.current.textContent = dial.depth;
      }
      if (depthCoordRef.current) {
        const zMeter = Math.round(smoothProgress * CORRIDOR_TOTAL_Z);
        depthCoordRef.current.textContent = `Z-DEPTH · ${String(zMeter).padStart(4, '0')} / 4400`;
      }
      if (railFillRef.current) {
        railFillRef.current.style.transform = `scaleY(${clamped.toFixed(4)})`;
      }
      if (plaqueFillRef.current) {
        plaqueFillRef.current.style.transform = `scaleX(${clamped.toFixed(4)})`;
      }

      const nextIdx = Math.min(count - 1, Math.max(0, Math.round(clamped * segCount)));
      setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
    };

    const ctx = gsap.context(() => {
      mm.add('(min-width: 960px)', () => {
        applyWorldDepthProgress(0);

        if (prefersReducedMotion) return undefined;

        const proxy = { p: 0 };
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: () => `+=${(HISTORY_MILESTONES.length - 1) * 118}%`,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        triggerRef.current = tl.scrollTrigger;

        tl.to(proxy, {
          p: 1,
          ease: 'none',
          duration: 1,
          onUpdate: () => applyWorldDepthProgress(proxy.p),
        });

        // Nghiêng góc nhìn 3D nhẹ nhàng theo chuột (rotateX / rotateY trên cameraRig giữ nguyên preserve-3d)
        const rotXTo = gsap.quickTo(cameraRigRef.current, 'rotationX', {
          duration: 0.9,
          ease: 'power3.out',
        });
        const rotYTo = gsap.quickTo(cameraRigRef.current, 'rotationY', {
          duration: 0.9,
          ease: 'power3.out',
        });

        const onMouseMove = (event) => {
          const nx = (event.clientX / window.innerWidth - 0.5) * 2;
          const ny = (event.clientY / window.innerHeight - 0.5) * 2;
          rotYTo(nx * 3.4);
          rotXTo(-ny * 2.1);
        };

        window.addEventListener('mousemove', onMouseMove, { passive: true });
        return () => window.removeEventListener('mousemove', onMouseMove);
      });
    }, sectionRef);

    // Hỗ trợ nhảy thẳng tới #history-timeline hoặc #history-timeline-1..5
    let hashTimer = null;
    if (window.location.hash.startsWith('#history-timeline')) {
      const match = window.location.hash.match(/^#history-timeline-(\d)$/);
      const stepIdx = match
        ? Math.max(0, Math.min(HISTORY_MILESTONES.length - 1, Number(match[1]) - 1))
        : 0;
      hashTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
        const st = triggerRef.current;
        if (st && window.innerWidth >= 960) {
          const targetY =
            st.start + (st.end - st.start) * (stepIdx / (HISTORY_MILESTONES.length - 1));
          window.scrollTo(0, targetY);
          ScrollTrigger.update();
        } else if (sectionRef.current) {
          setActiveIndex(stepIdx);
          sectionRef.current.scrollIntoView();
        }
      }, 180);
    }

    return () => {
      if (hashTimer) window.clearTimeout(hashTimer);
      triggerRef.current = null;
      mm.revert();
      ctx.revert();
    };
  }, []);

  // Phím Escape đóng hộp phóng ảnh tư liệu
  useEffect(() => {
    if (!inspectedMilestone) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setInspectedMilestone(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedMilestone]);

  // Cuộn ngang thanh pill giai đoạn trên mobile để thẻ đang chọn luôn nằm gọn trong tầm nhìn
  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth >= 960) return;
    const container = sectionRef.current?.querySelector('.history-mobile-pills');
    const activePill = container?.querySelector('.history-mobile-pill.is-active');
    if (!container || !activePill) return;
    const targetLeft =
      activePill.offsetLeft - container.clientWidth / 2 + activePill.offsetWidth / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeIndex]);

  const handleSelectStep = (idx) => {
    const count = HISTORY_MILESTONES.length;
    const clamped = Math.max(0, Math.min(count - 1, idx));
    const ratio = clamped / (count - 1);
    setActiveIndex(clamped);

    const st = triggerRef.current;
    if (st && window.innerWidth >= 960) {
      const scrollY = st.start + (st.end - st.start) * ratio;
      if (onScrollToY) {
        onScrollToY(scrollY);
      } else {
        window.scrollTo({ top: scrollY, behavior: 'smooth' });
      }
    } else {
      if (plaqueFillRef.current) {
        plaqueFillRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (world3dRef.current && window.innerWidth >= 960) {
        const target = HISTORY_MILESTONES[clamped];
        world3dRef.current.style.transform = `translate3d(${-target.x}px, ${-target.y}px, ${-target.z}px)`;
      }
    }
  };

  const handleTouchStart = (event) => {
    if (window.innerWidth >= 960) return;
    if (
      event.target instanceof Element &&
      event.target.closest('.history-mobile-pills, .history-archive-modal')
    ) {
      touchStartRef.current = null;
      return;
    }
    const touch = event.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event) => {
    if (window.innerWidth >= 960 || !touchStartRef.current) return;
    const touch = event.changedTouches?.[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      handleSelectStep(activeIndex + (dx < 0 ? 1 : -1));
    }
  };

  const current = HISTORY_MILESTONES[activeIndex] || HISTORY_MILESTONES[0];
  const fallbackProgress = activeIndex / (HISTORY_MILESTONES.length - 1);

  return (
    <section
      id="history-timeline"
      ref={sectionRef}
      className="history-corridor-section"
      style={{ '--active-era': activeIndex }}
      aria-label="Biên niên đảo Nhà Lớn — Năm lớp phù sa lịch sử xã đảo Long Sơn"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="history-corridor-stage">
        {/* Nền giấy dó kem ấm + sắc nước sông Chà Và + dãy núi Nứa thủy mặc phía chân trời */}
        <div className="history-paper-texture" aria-hidden="true" />

        <div ref={horizonMountainsRef} className="history-horizon-backdrop" aria-hidden="true">
          {!mountainsFailed ? (
            <div className="history-horizon-mountains">
              <img
                src={HISTORY_BACKDROP.mountainsImage}
                alt=""
                className="history-horizon-mountains__img"
                decoding="async"
                draggable={false}
                onError={() => setMountainsFailed(true)}
              />
            </div>
          ) : (
            <svg
              className="history-horizon-fallback"
              viewBox="0 0 1600 380"
              preserveAspectRatio="none"
            >
              <path
                d="M0 300 Q260 150 540 225 T1120 135 T1600 245 L1600 380 L0 380 Z"
                fill="#E2DDD0"
              />
            </svg>
          )}

          <div className="history-horizon-vapor" />

          <div className="history-horizon-birds">
            {HORIZON_BIRDS.map((bird) => (
              <svg
                key={bird.id}
                viewBox="0 0 42 20"
                className="history-horizon-bird"
                style={{
                  left: bird.x,
                  top: bird.y,
                  '--bird-scale': bird.scale,
                  '--bird-delay': bird.delay,
                }}
              >
                <path
                  d="M3 11 C10 5, 16 7, 21 14 C26 7, 32 5, 39 10 C32 7.5, 26 9.5, 21 16.5 C16 9.5, 10 7.5, 3 11 Z"
                  fill="#5A574E"
                />
              </svg>
            ))}
          </div>
        </div>

        {/* Lớp khí quyển HTML5 <canvas>: sương mù sông, bụi nắng phù sa 3D & gợn sáng mặt nước */}
        <canvas
          ref={atmosCanvasRef}
          className="history-atmos-canvas"
          aria-hidden="true"
        />

        {/* =====================================================================
            DESKTOP TRUE 3D Z-SPACE CAMERA VIEWPORT (perspective: 1100px)
            ===================================================================== */}
        <div className="history-z-viewport">
          <div ref={cameraRigRef} className="history-camera-rig">
            <div ref={world3dRef} className="history-world-3d">
              {/* Mặt nước sông thời gian trải sâu theo trục Z (0 -> -4600px) */}
              {HISTORY_MILESTONES.map((st, idx) => (
                <div
                  key={`river-ring-${st.id}`}
                  className="history-river-stratum"
                  style={{
                    transform: `translate3d(${st.x}px, 188px, ${st.z}px) rotateX(78deg)`,
                  }}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 900 420" className="history-river-stratum__svg">
                    <ellipse
                      cx="450"
                      cy="210"
                      rx="410"
                      ry="165"
                      fill="none"
                      stroke="#7D9B94"
                      strokeWidth="1.4"
                      strokeDasharray="10 14"
                      opacity="0.34"
                    />
                    <ellipse
                      cx="450"
                      cy="210"
                      rx="285"
                      ry="105"
                      fill="none"
                      stroke="#9C422B"
                      strokeWidth="1"
                      strokeDasharray="4 10"
                      opacity="0.22"
                    />
                    {idx < HISTORY_MILESTONES.length - 1 && (
                      <line
                        x1="450"
                        y1="210"
                        x2={450 + (HISTORY_MILESTONES[idx + 1].x - st.x) * 0.8}
                        y2="-220"
                        stroke="#6C8B84"
                        strokeWidth="1.6"
                        strokeDasharray="8 10"
                        opacity="0.3"
                      />
                    )}
                  </svg>
                </div>
              ))}

              {/* Các cổng bóng lá dừa nước & sương sông bay lướt qua người xem ở z > +250px */}
              {RIVERBANK_GATES.map((gate, gIdx) => (
                <div
                  key={gate.id}
                  className={`history-river-gate history-river-gate--${gate.side}`}
                  style={{
                    transform: `translate3d(${gate.x}px, ${gate.y}px, ${gate.z}px) scale(${gate.scale})`,
                  }}
                  aria-hidden="true"
                >
                  <div
                    ref={(el) => {
                      gateVisualRefs.current[gIdx] = el;
                    }}
                    className="history-river-gate__inner"
                  >
                    <InkReedGateSvg side={gate.side} />
                  </div>
                </div>
              ))}

              {/* 5 TRẠM LỊCHỬ SỬ DỌC HÀNH LANG CHIỀU SÂU Z (0, -1100, -2200, -3300, -4400) */}
              {HISTORY_MILESTONES.map((milestone, idx) => {
                const isRightPlate = milestone.plateSide === 'right';
                const isActive = idx === activeIndex;

                return (
                  <div
                    key={milestone.id}
                    className={`history-era-station history-era-station--plate-${milestone.plateSide} ${
                      isActive ? 'is-focal' : ''
                    }`}
                    style={{
                      transform: `translate3d(${milestone.x}px, ${milestone.y}px, ${milestone.z}px)`,
                    }}
                    aria-hidden={!isActive}
                  >
                    {/* Mặt phẳng hậu cảnh trong trạm (translateZ -75px): Năm chìm thủy mặc */}
                    <div className="station-plane-back" aria-hidden="true">
                      <div
                        ref={(el) => {
                          stationWatermarkRefs.current[idx] = el;
                        }}
                        className="station-watermark-year"
                      >
                        {milestone.watermarkYear}
                      </div>
                    </div>

                    {/* Mặt phẳng trung tâm (translateZ 0px): Tranh màu nước 32-bit RGBA hòa viền 100% */}
                    <div className="station-plane-watercolor">
                      <div
                        ref={(el) => {
                          stationVisualRefs.current[idx] = el;
                        }}
                        className="station-watercolor-inner"
                      >
                        <div
                          className="station-watercolor-shift"
                          style={{
                            '--art-scale': milestone.artScale || 1.05,
                          }}
                        >
                          <WatercolorDioramaImg milestone={milestone} isPriority={idx <= 1} />
                        </div>
                      </div>
                    </div>

                    {/* Mặt phẳng nổi phía trước (translateZ +72px): Kính bản ảnh "Tư liệu thực địa" nghiêng 3D */}
                    <div
                      className={`station-plane-archive ${
                        isRightPlate ? 'is-right' : 'is-left'
                      }`}
                    >
                      <div
                        ref={(el) => {
                          stationPlateRefs.current[idx] = el;
                        }}
                        className="station-archive-inner"
                      >
                        <button
                          type="button"
                          className="station-archive-card"
                          tabIndex={isActive ? 0 : -1}
                          onClick={() => setInspectedMilestone(milestone)}
                          aria-label={`Xem phóng lớn ảnh tư liệu thực địa: ${milestone.archiveTitle}`}
                        >
                          <span className="station-archive-card__pin" aria-hidden="true" />
                          <div className="station-archive-card__header">
                            <span className="station-archive-card__tag">{tr("Tư liệu thực địa")}</span>
                            <span className="station-archive-card__code">{milestone.num}</span>
                          </div>

                          <div className="station-archive-card__photo-wrap">
                            <ArchivalPhotoImg
                              milestone={milestone}
                              className="station-archive-card__photo"
                            />
                            <span className="station-archive-card__zoom" aria-hidden="true">
                              <Maximize2 size={12} strokeWidth={2} />
                            </span>
                          </div>

                          <div className="station-archive-card__body">
                            <strong className="station-archive-card__title">
                              {milestone.archiveTitle}
                            </strong>
                            <span className="station-archive-card__caption">
                              {milestone.archiveCaption}
                            </span>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* =====================================================================
            ORIGINAL SIGNATURE MASTHEAD ("BIÊN NIÊN ĐẢO NHÀ LỚN · NĂM LỚP PHÙ SA")
            ===================================================================== */}
        <header className="history-z-masthead">
          <div className="history-z-masthead__left">
            <div className="history-z-masthead__eyebrow">
              <span className="history-z-masthead__seal" aria-hidden="true">
                <Compass size={13} strokeWidth={1.8} />
              </span>
              <span>{tr("Biên niên đảo Nhà Lớn · Năm lớp phù sa")}</span>
            </div>
            <h2 className="history-z-masthead__title">{tr("Ngược dòng sông Chà Và về cội nguồn xã đảo")}</h2>
          </div>

          <div className="history-z-masthead__telemetry" aria-hidden="true">
            <span className="history-telemetry__coords">{HISTORY_BACKDROP.coordinates}</span>
            <span ref={depthCoordRef} className="history-telemetry__depth">
              Z-DEPTH · 0000 / 4400
            </span>
            <span className="history-telemetry__guide">{tr("Cuộn dọc để tiến sâu qua 5 tầng lịch sử")}</span>
          </div>
        </header>

        {/* =====================================================================
            LEFT VERTICAL CHRONICLE YEAR-DIAL & DEPTH RAIL (Desktop >= 960px)
            ===================================================================== */}
        <aside className="history-chronicle-rail" aria-label="Thước niên biểu chiều sâu 5 thời kỳ">
          <div className="history-chronicle-dial" aria-live="off">
            <span className="history-chronicle-dial__kicker">{tr("Niên biểu trực tuyến")}</span>
            <strong ref={yearDialRef} className="history-chronicle-dial__year">
              {current.shortEra}
            </strong>
            <span ref={depthSubRef} className="history-chronicle-dial__sub">
              {CHRONICLE_DIAL_STOPS[0].depth}
            </span>
          </div>

          <div className="history-rail-track-wrap">
            <div className="history-rail-line" aria-hidden="true">
              <span
                ref={railFillRef}
                className="history-rail-line__fill"
                style={{ transform: `scaleY(${fallbackProgress})` }}
              />
            </div>

            <div className="history-rail-nodes" role="tablist" aria-label={tr("Chọn lớp phù sa lịch sử")}>
              {HISTORY_MILESTONES.map((item, idx) => {
                const isCurrent = idx === activeIndex;
                const isPassed = idx < activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    className={`history-rail-node ${isCurrent ? 'is-active' : ''} ${
                      isPassed ? 'is-passed' : ''
                    }`}
                    onClick={() => handleSelectStep(idx)}
                  >
                    <span className="history-rail-node__pip" aria-hidden="true">
                      {item.roman}
                    </span>
                    <span className="history-rail-node__meta">
                      <strong>{item.shortEra}</strong>
                      <small>{item.railLabel}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* =====================================================================
            MOBILE (< 960px) 3D PERSPECTIVE DEPTH STACK + ERA TIMELINE PILLS
            ===================================================================== */}
        <div className="history-mobile-3d-deck">
          <div
            className="history-mobile-pills"
            role="tablist"
            aria-label={tr("Chọn giai đoạn lịch sử xã đảo")}
          >
            {HISTORY_MILESTONES.map((item, idx) => (
              <button
                key={`mob-pill-${item.id}`}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                className={`history-mobile-pill ${idx === activeIndex ? 'is-active' : ''}`}
                onClick={() => handleSelectStep(idx)}
              >
                <span>{item.roman}</span>
                <strong>{item.shortEra}</strong>
              </button>
            ))}
          </div>

          <div className="history-mobile-perspective">
            {HISTORY_MILESTONES.map((item, idx) => {
              const rel = idx - activeIndex;
              let stateClass = 'is-far';
              if (rel === 0) stateClass = 'is-active';
              else if (rel === 1) stateClass = 'is-next-1';
              else if (rel === 2) stateClass = 'is-next-2';
              else if (rel < 0) stateClass = 'is-past';

              return (
                <div
                  key={`mob-card-${item.id}`}
                  className={`history-mobile-depth-card ${stateClass}`}
                  aria-hidden={rel !== 0}
                >
                  <div className="history-mobile-depth-card__art">
                    <WatercolorDioramaImg milestone={item} isPriority={idx <= 1} />
                  </div>

                  <button
                    type="button"
                    className="history-mobile-archive-chip"
                    tabIndex={rel === 0 ? 0 : -1}
                    onClick={() => setInspectedMilestone(item)}
                  >
                    <ArchivalPhotoImg
                      milestone={item}
                      className="history-mobile-archive-chip__img"
                    />
                    <span className="history-mobile-archive-chip__text">
                      <small>Tư liệu thực địa · {item.num}</small>
                      <strong>{item.archiveTitle}</strong>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* =====================================================================
            ORIGINAL SPLIT ARCHIVAL LEDGER PLAQUE (Zero Chat-Launcher Overlap!)
            ===================================================================== */}
        <div className="history-ledger-dock">
          <article className="history-ledger-plaque" aria-live="polite">
            <div className="history-ledger-plaque__progress" aria-hidden="true">
              <span
                ref={plaqueFillRef}
                className="history-ledger-plaque__progress-fill"
                style={{ transform: `scaleX(${fallbackProgress})` }}
              />
            </div>

            {/* Cột trái: Con dấu tầng phù sa + Niên đại + Điều hướng nhanh */}
            <div className="history-ledger-plaque__stamp">
              <span className="history-ledger-plaque__stratum">{current.stratumLabel}</span>
              <strong className="history-ledger-plaque__period">{current.period}</strong>
              <span className="history-ledger-plaque__loc">{current.locationTag}</span>

              <div className="history-ledger-plaque__nav">
                <button
                  type="button"
                  className="history-ledger-nav-btn"
                  onClick={() => handleSelectStep(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label={tr("Lùi về tầng lịch sử trước")}
                >
                  <ArrowLeft size={14} strokeWidth={1.8} />
                  <span>{tr("Trước")}</span>
                </button>
                <span className="history-ledger-nav-count" aria-hidden="true">
                  {current.num} / 05
                </span>
                <button
                  type="button"
                  className="history-ledger-nav-btn"
                  onClick={() => handleSelectStep(activeIndex + 1)}
                  disabled={activeIndex === HISTORY_MILESTONES.length - 1}
                  aria-label={tr("Tiến tới tầng lịch sử tiếp theo")}
                >
                  <span>{tr("Tiếp")}</span>
                  <ArrowRight size={14} strokeWidth={1.8} />
                </button>
              </div>
            </div>

            {/* Cột phải: Tự sự biên niên xác thực & chú dẫn nguồn đối chiếu */}
            <div className="history-ledger-plaque__narrative">
              <h3 className="history-ledger-plaque__title">{current.title}</h3>
              <p className="history-ledger-plaque__summary">{current.summary}</p>
              <p className="history-ledger-plaque__source">{current.sourceNote}</p>
            </div>
          </article>
        </div>

        {/* Hộp phóng lớn bản ảnh "Tư liệu thực địa" ngay trong không gian biên niên */}
        {inspectedMilestone && (
          <div
            className="history-archive-modal"
            role="dialog"
            aria-modal="true"
            aria-label={inspectedMilestone.archiveTitle}
            onClick={() => setInspectedMilestone(null)}
          >
            <div
              className="history-archive-modal__panel"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="history-archive-modal__close"
                onClick={() => setInspectedMilestone(null)}
                aria-label={tr("Đóng hộp xem ảnh tư liệu")}
              >
                <X size={18} strokeWidth={1.8} />
              </button>

              <div className="history-archive-modal__media">
                <ArchivalPhotoImg
                  milestone={inspectedMilestone}
                  className="history-archive-modal__img"
                />
              </div>

              <div className="history-archive-modal__meta">
                <span className="history-archive-modal__code">
                  {inspectedMilestone.archiveCode} · {inspectedMilestone.period}
                </span>
                <h4>{inspectedMilestone.archiveTitle}</h4>
                <p>{inspectedMilestone.archiveCaption}</p>
                <small>
                  {inspectedMilestone.sourceNote}
                  {inspectedMilestone.archiveCredit ? ` · ${inspectedMilestone.archiveCredit}` : ''}
                </small>
                {inspectedMilestone.archiveSourceUrl && (
                  <p style={{ marginTop: '6px' }}>
                    <a
                      href={inspectedMilestone.archiveSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#9C422B', textDecoration: 'underline', fontSize: '12px' }}
                    >{tr("Nguồn ảnh trên Wikimedia Commons")}</a>
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
