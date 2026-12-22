import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function evalCubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;

  return [
    uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
    uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
  ];
}

function sampleFootstepsByStride(segments, stridePx = 64, hipOffset = 13.5) {
  if (!segments.length) return [];

  const dense = [];
  const samplesPerSeg = 140;

  segments.forEach((seg, sIdx) => {
    const [p0, p1, p2, p3] = seg;
    const startK = sIdx === 0 ? 0 : 1;
    for (let k = startK; k <= samplesPerSeg; k += 1) {
      dense.push(evalCubic(p0, p1, p2, p3, k / samplesPerSeg));
    }
  });

  const cumLen = [0];
  for (let i = 1; i < dense.length; i += 1) {
    const dx = dense[i][0] - dense[i - 1][0];
    const dy = dense[i][1] - dense[i - 1][1];
    cumLen.push(cumLen[i - 1] + Math.hypot(dx, dy));
  }

  const totalLength = cumLen[cumLen.length - 1];
  const stepCount = Math.max(8, Math.round(totalLength / stridePx));
  const steps = [];

  for (let i = 0; i < stepCount; i += 1) {
    const targetDist = ((i + 0.45) / stepCount) * totalLength;

    let idx = 1;
    while (idx < cumLen.length - 1 && cumLen[idx] < targetDist) {
      idx += 1;
    }

    const prevDist = cumLen[idx - 1];
    const segLen = Math.max(0.0001, cumLen[idx] - prevDist);
    const ratio = (targetDist - prevDist) / segLen;

    const cx = dense[idx - 1][0] + (dense[idx][0] - dense[idx - 1][0]) * ratio;
    const cy = dense[idx - 1][1] + (dense[idx][1] - dense[idx - 1][1]) * ratio;

    const backIdx = Math.max(0, idx - 4);
    const fwdIdx = Math.min(dense.length - 1, idx + 4);
    const vx = dense[fwdIdx][0] - dense[backIdx][0];
    const vy = dense[fwdIdx][1] - dense[backIdx][1];
    const vNorm = Math.hypot(vx, vy) || 1;
    const tx = vx / vNorm;
    const ty = vy / vNorm;

    const leftPerpX = ty;
    const leftPerpY = -tx;

    const isLeft = i % 2 === 0;
    const sign = isLeft ? 1 : -1;

    const microJitter = (((i * 17) % 5) - 2) * 1.0;
    const splayDeg = (isLeft ? -6 : 6) + microJitter;
    const centerAngleDeg = (Math.atan2(ty, tx) * 180) / Math.PI + 90;

    steps.push({
      id: i,
      x: cx + sign * hipOffset * leftPerpX,
      y: cy + sign * hipOffset * leftPerpY,
      centerY: cy,
      downAngle: centerAngleDeg + splayDeg,
      upAngle: centerAngleDeg + 180 - splayDeg,
      isLeft,
    });
  }

  return steps;
}

function buildJourneySegments(stageEl) {
  const stageRect = stageEl.getBoundingClientRect();
  const W = stageRect.width;
  const H = stageRect.height;
  if (W < 960 || H < 400) return [];

  const relRect = (selector) => {
    const el = stageEl.querySelector(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      top: r.top - stageRect.top,
      bottom: r.bottom - stageRect.top,
      left: r.left - stageRect.left,
      right: r.right - stageRect.left,
    };
  };

  const essay = relRect('.essay-inner');
  const split = relRect('.story-split');
  const step0 = relRect('.story-step[data-index="0"]');
  const step2 = relRect('.story-step[data-index="2"]');

  if (!essay || !split || !step0 || !step2) return [];

  const textBounds = (selector) => {
    const el = stageEl.querySelector(selector);
    if (!el) return null;
    let maxRight = 0;
    el.querySelectorAll('p, h2, span').forEach((child) => {
      const r = child.getBoundingClientRect();
      if (r.right - stageRect.left > maxRight) {
        maxRight = r.right - stageRect.left;
      }
    });
    const first = el.firstElementChild?.getBoundingClientRect();
    const last = el.lastElementChild?.getBoundingClientRect();
    return {
      top: first ? first.top - stageRect.top : 0,
      bottom: last ? last.bottom - stageRect.top : 0,
      right: maxRight,
    };
  };

  const p0 = textBounds('.story-step[data-index="0"]');
  const p2 = textBounds('.story-step[data-index="2"]');

  const maxProseRight = Math.max(p0?.right || 0, p2?.right || 0);
  const laneX = Math.min(W - 44, Math.max(maxProseRight + 52, W * 0.89));
  const farLeftX = Math.max(60, W * 0.085);

  const y0 = 18;
  const y1 = Math.max(y0 + 150, essay.top + 86);
  const y2 = Math.max(y1 + 210, essay.bottom + 88);
  const yEnterVertical = Math.max(y2 + 120, split.top + 115);
  const yEnd = Math.max(yEnterVertical + 400, (p2?.bottom || split.bottom) + 95);

  const lerp = (a, b, t) => a + (b - a) * t;
  const yMidVert = (yEnterVertical + yEnd) / 2;

  return [
    [
      [W * 0.86, y0],
      [W * 0.58, lerp(y0, y1, 0.28)],
      [farLeftX + 75, lerp(y0, y1, 0.52)],
      [farLeftX, y1],
    ],
    [
      [farLeftX, y1],
      [farLeftX - 42, lerp(y1, y2, 0.52)],
      [W * 0.24, lerp(y1, y2, 0.86)],
      [W * 0.56, y2],
    ],
    [
      [W * 0.56, y2],
      [lerp(W * 0.56, laneX, 0.72), lerp(y2, yEnterVertical, 0.24)],
      [laneX, lerp(y2, yEnterVertical, 0.56)],
      [laneX, yEnterVertical],
    ],
    [
      [laneX, yEnterVertical],
      [laneX, lerp(yEnterVertical, yMidVert, 0.35)],
      [laneX - 10, lerp(yEnterVertical, yMidVert, 0.7)],
      [laneX - 6, yMidVert],
    ],
    [
      [laneX - 6, yMidVert],
      [laneX - 2, lerp(yMidVert, yEnd, 0.35)],
      [laneX, lerp(yMidVert, yEnd, 0.7)],
      [laneX, Math.min(H - 18, yEnd)],
    ],
  ];
}

function buildQuoteSegments(stageEl) {
  const stageRect = stageEl.getBoundingClientRect();
  const W = stageRect.width;
  const H = stageRect.height;
  if (W < 960 || H < 240) return [];

  const inner = stageEl.querySelector('.heritage-quote-inner');
  const r = inner ? inner.getBoundingClientRect() : null;
  const laneX = r
    ? Math.min(W - 44, Math.max(r.right - stageRect.left + 64, W * 0.88))
    : W * 0.88;

  return [
    [
      [laneX, 16],
      [laneX + 6, H * 0.35],
      [laneX - 6, H * 0.68],
      [laneX, H - 16],
    ],
  ];
}

/**
 * Time-decoupled Marauder's Map Barefoot Walker:
 * - User scroll speed is NEVER restricted or slowed.
 * - Footsteps stamp discreetly one by one (left... right... left...) at a calm human walking beat,
 *   hold briefly on the paper, and evaporate slowly like ink drying — never sliding like a tadpole.
 * - Turns around 180° cleanly when scrolling back up.
 */
export default function BarefootTrail({
  variant = 'journey',
  stageSelector,
}) {
  const svgRef = useRef(null);
  const stepRefs = useRef([]);
  const [layout, setLayout] = useState({ width: 1400, height: 1000, steps: [] });

  useEffect(() => {
    const stageEl = stageSelector
      ? document.querySelector(stageSelector)
      : svgRef.current?.parentElement;
    if (!stageEl) return undefined;

    let rafId = null;
    const measure = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = stageEl.getBoundingClientRect();
        const w = Math.round(rect.width);
        const h = Math.round(rect.height);
        if (w < 960 || h < 200) {
          setLayout((prev) =>
            prev.steps.length === 0 ? prev : { width: w, height: h, steps: [] }
          );
          return;
        }
        const segs =
          variant === 'quote'
            ? buildQuoteSegments(stageEl)
            : buildJourneySegments(stageEl);
        const sampled = sampleFootstepsByStride(segs, 64, 13.5);
        setLayout({ width: w, height: h, steps: sampled });
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stageEl);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [stageSelector, variant]);

  useEffect(() => {
    const { steps } = layout;
    if (!steps.length) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const stageEl = stageSelector
      ? document.querySelector(stageSelector)
      : svgRef.current?.parentElement;
    if (!stageEl) return undefined;

    const N = steps.length;
    const PRINT_PRESS_TIME = 0.13;
    const PRINT_HOLD_TIME = 0.42;
    const PRINT_FADE_TIME = 1.15;
    const PRINT_LIFE = PRINT_PRESS_TIME + PRINT_HOLD_TIME + PRINT_FADE_TIME;

    // Each footprint lives independently once stamped: { active, age, dir, opacity }
    const prints = steps.map(() => ({
      active: false,
      age: 0,
      dir: 1,
      opacity: 0,
    }));

    const findNearestIndexAtY = (targetY) => {
      if (targetY <= steps[0].centerY - 50) return -1;
      if (targetY >= steps[N - 1].centerY + 60) return N;

      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < N; i += 1) {
        const d = Math.abs(steps[i].centerY - targetY);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    };

    let targetIndex = -1;
    let walkerIndex = -1;
    let walkerInitialized = false;
    let stepCooldown = 0;
    let stageInView = false;

    const stampPrint = (idx, dir) => {
      if (idx < 0 || idx >= N) return;
      const p = prints[idx];
      p.active = true;
      p.age = 0;
      p.dir = dir;
      p.opacity = 0.12;
    };

    const updateTargetFromViewport = () => {
      const rect = stageEl.getBoundingClientRect();
      const inView = rect.bottom >= -120 && rect.top <= window.innerHeight + 120;
      stageInView = inView;
      if (!inView) return;

      const readingY = window.innerHeight * 0.54 - rect.top;
      const nextTarget = findNearestIndexAtY(readingY);

      if (!walkerInitialized) {
        walkerInitialized = true;
        targetIndex = nextTarget;
        walkerIndex = nextTarget;
        return;
      }

      targetIndex = nextTarget;

      // If user jumped very far (scrollbar drag / nav click), relocate silently just 3 steps behind target
      if (walkerIndex >= 0 && targetIndex >= 0 && Math.abs(targetIndex - walkerIndex) > 10) {
        const dir = targetIndex > walkerIndex ? 1 : -1;
        walkerIndex = Math.max(-1, Math.min(N, targetIndex - dir * 3));
        stepCooldown = 0;
      }
    };

    const renderPrints = () => {
      for (let i = 0; i < N; i += 1) {
        const el = stepRefs.current[i];
        if (!el) continue;
        const p = prints[i];

        if (!p.active || p.opacity < 0.01) {
          if (el.style.opacity !== '0') el.style.opacity = '0';
          continue;
        }

        let scale = 1;
        if (p.age < PRINT_PRESS_TIME) {
          const t = p.age / PRINT_PRESS_TIME;
          scale = 0.88 + t * 0.12;
        }

        el.style.opacity = p.opacity.toFixed(3);
        const step = steps[i];
        const angle = p.dir === 1 ? step.downAngle : step.upAngle;
        const flip = p.dir === 1 ? step.isLeft : !step.isLeft;
        const mirrorX = flip ? scale : -scale;

        el.setAttribute(
          'transform',
          `translate(${step.x.toFixed(1)}, ${step.y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${mirrorX.toFixed(3)}, ${scale.toFixed(3)})`
        );
      }
    };

    const onTick = (_time, deltaMs) => {
      const dt = Math.min(0.05, (deltaMs || 16.6) / 1000);
      let needsRender = false;

      // 1. Advance existing stamped footprints through press -> hold -> slow evaporation
      for (let i = 0; i < N; i += 1) {
        const p = prints[i];
        if (!p.active) continue;

        p.age += dt;
        if (p.age < PRINT_PRESS_TIME) {
          const t = p.age / PRINT_PRESS_TIME;
          p.opacity = 0.15 + t * 0.71;
        } else if (p.age < PRINT_PRESS_TIME + PRINT_HOLD_TIME) {
          p.opacity = 0.86;
        } else if (p.age < PRINT_LIFE) {
          const fadeT = (p.age - PRINT_PRESS_TIME - PRINT_HOLD_TIME) / PRINT_FADE_TIME;
          p.opacity = 0.86 * Math.pow(1 - fadeT, 1.35);
        } else {
          p.active = false;
          p.opacity = 0;
        }
        needsRender = true;
      }

      // 2. Step discreetly left-right toward targetIndex at a natural calm walking cadence
      if (stageInView && walkerInitialized && walkerIndex !== targetIndex) {
        stepCooldown -= dt;
        if (stepCooldown <= 0) {
          const diff = targetIndex - walkerIndex;
          const dir = diff > 0 ? 1 : -1;
          walkerIndex += dir;

          if (walkerIndex >= 0 && walkerIndex < N) {
            stampPrint(walkerIndex, dir);
            needsRender = true;
          }

          // Calm walking pace (~185ms/step when strolling, brisk ~115ms/step when catching up)
          const remaining = Math.abs(targetIndex - walkerIndex);
          stepCooldown = remaining > 4 ? 0.115 : remaining > 1 ? 0.15 : 0.185;
        }
      }

      if (needsRender) {
        renderPrints();
      }
    };

    updateTargetFromViewport();

    const st = ScrollTrigger.create({
      trigger: stageEl,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: updateTargetFromViewport,
    });

    gsap.ticker.add(onTick);
    window.addEventListener('resize', updateTargetFromViewport);

    return () => {
      gsap.ticker.remove(onTick);
      window.removeEventListener('resize', updateTargetFromViewport);
      st.kill();
    };
  }, [layout, stageSelector]);

  if (!layout.steps.length) return null;

  const filterId = `siltPrint-${variant}`;
  const symbolId = `barefootLeft-${variant}`;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className={`barefoot-trail barefoot-trail--${variant}`}
      aria-hidden="true"
    >
      <defs>
        <filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.15"
            numOctaves="2"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.15"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <g id={symbolId}>
          <path
            d="M 5.6 -8.6
               C 3.0 -10.7, -2.7 -10.4, -6.4 -7.7
               C -8.3 -5.7, -7.5 -0.4, -6.1 4.2
               C -5.1 7.7, -4.7 11.1, -3.3 13.3
               C -1.5 15.5, 2.3 15.5, 3.7 13.1
               C 4.7 10.9, 3.5 7.3, 1.1 4.1
               C -0.7 1.7, -0.5 -1.4, 2.5 -3.8
               C 5.2 -5.9, 6.6 -7.1, 5.6 -8.6 Z"
          />
          <ellipse cx="-1.2" cy="-6.4" rx="3.6" ry="2.3" opacity="0.26" />
          <ellipse cx="0.2" cy="11.4" rx="2.4" ry="2.6" opacity="0.26" />

          <ellipse cx="4.3" cy="-13.4" rx="2.35" ry="3.15" transform="rotate(-5 4.3 -13.4)" />
          <ellipse cx="0.8" cy="-14.4" rx="1.55" ry="2.4" transform="rotate(1 0.8 -14.4)" />
          <ellipse cx="-2.1" cy="-13.7" rx="1.42" ry="2.1" transform="rotate(6 -2.1 -13.7)" />
          <ellipse cx="-4.5" cy="-12.3" rx="1.28" ry="1.85" transform="rotate(11 -4.5 -12.3)" />
          <ellipse cx="-6.5" cy="-10.3" rx="1.15" ry="1.55" transform="rotate(17 -6.5 -10.3)" />
        </g>
      </defs>

      <g filter={`url(#${filterId})`} className="barefoot-steps-group">
        {layout.steps.map((step, idx) => (
          <g
            key={step.id}
            ref={(el) => {
              stepRefs.current[idx] = el;
            }}
            transform={`translate(${step.x.toFixed(1)}, ${step.y.toFixed(1)}) rotate(${step.downAngle.toFixed(1)}) scale(${step.isLeft ? 1 : -1}, 1)`}
            style={{ opacity: 0 }}
          >
            <use href={`#${symbolId}`} />
          </g>
        ))}
      </g>
    </svg>
  );
}
