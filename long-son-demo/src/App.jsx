import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Menu, QrCode, X, ChevronLeft, ChevronRight, Compass, Maximize2 } from 'lucide-react';
import LongSonRouteMap from './components/LongSonRouteMap';
import BarefootTrail from './components/BarefootTrail';
import HistoryStage from './components/HistoryStage';
import WikiGuideSection from './components/WikiGuideSection';
import {
  ARCHIVE_CONTACT_SHEET,
  DAY_ITINERARY,
  HERITAGE_QUOTE,
  HORIZONTAL_GALLERY,
  ISLAND_PRACTICAL_NOTES,
  MAP_ISLAND_SPOTS,
  STORY_CHAPTERS,
  TRAVEL_ROUTES,
} from './data/longSonStory';
import ChatAssistant from './components/ChatAssistant';

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { id: 'history-timeline', label: 'Lịch sử' },
  { id: 'chapter-nha-lon', label: 'Nhà Lớn' },
  { id: 'chapter-be-hau', label: 'Làng bè' },
  { id: 'chapter-rung-duoc', label: 'Rừng đước' },
  { id: 'archive-lens', label: 'Tư liệu' },
  { id: 'act-wayfinding', label: 'Đường đi' },
  { id: 'cam-nang-wiki', label: 'Ăn uống & Check-in' },
];

const TIDE_STOPS = [
  { id: 'top', label: 'Đầu trang', depth: '0.8 m' },
  { id: 'opening-essay', label: 'Cửa sông Chà Và', depth: '1.2 m' },
  { id: 'chapter-nha-lon', label: 'Nhà Lớn 1910', depth: '1.8 m' },
  { id: 'chapter-be-hau', label: 'Làng bè', depth: '2.6 m' },
  { id: 'chapter-rung-duoc', label: 'Rừng đước', depth: '3.1 m' },
  { id: 'history-timeline', label: 'Biên niên sử', depth: '2.9 m' },
  { id: 'act-gallery', label: 'Ẩm thực bè', depth: '2.4 m' },
  { id: 'archive-lens', label: 'Tư liệu thực địa', depth: '2.1 m' },
  { id: 'act-sunset', label: 'Hoàng hôn', depth: '3.3 m' },
  { id: 'act-wayfinding', label: 'Đường đi', depth: '1.6 m' },
];

const SKY_FLOCK = [
  { id: 'b1', x: 0, y: 12, scale: 1.0, delay: '0s', speed: '1.8s' },
  { id: 'b2', x: 24, y: 4, scale: 0.88, delay: '-0.65s', speed: '2.05s' },
  { id: 'b3', x: 46, y: 18, scale: 0.92, delay: '-1.15s', speed: '1.9s' },
  { id: 'b4', x: 64, y: 8, scale: 0.76, delay: '-0.35s', speed: '2.2s' },
  { id: 'b5', x: 84, y: 20, scale: 0.72, delay: '-1.5s', speed: '2.1s' },
];

const HERO_HIGHLIGHTS = [
  { num: '01', title: 'Nhà Lớn 1910', sub: 'Quần thể gỗ cổ dưới chân núi Nứa', target: 'chapter-nha-lon' },
  { num: '02', title: 'Làng bè Chà Và', sub: 'Hàu sữa tươi giữa dòng nước lợ', target: 'chapter-be-hau' },
  { num: '03', title: 'Rừng đước ngập mặn', sub: 'Rạch nhỏ và bãi phù sa yên ả', target: 'chapter-rung-duoc' },
];

// De trong href ('#') cho toi khi nhom co duong dan chinh thuc.
const SOCIAL_LINKS = [
  { id: 'facebook', label: 'Facebook', href: '#' },
  { id: 'tiktok', label: 'TikTok', href: '#' },
  { id: 'zalo', label: 'Zalo', href: '#' },
];

function SocialIcon({ id }) {
  if (id === 'facebook') {
    return (
      <svg className="social-link-btn__icon social-link-btn__icon--fb" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.3v8h3.2z" />
      </svg>
    );
  }
  if (id === 'tiktok') {
    return (
      <svg className="social-link-btn__icon social-link-btn__icon--tt" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.3 0 .59.04.86.12V8.99a6.35 6.35 0 0 0-.86-.06A6.34 6.34 0 0 0 3 15.28 6.34 6.34 0 0 0 9.34 21.6a6.34 6.34 0 0 0 6.34-6.34V8.69a8.2 8.2 0 0 0 4.78 1.52V6.76c-.3 0-.59-.02-.87-.07z" />
      </svg>
    );
  }
  return (
    <svg className="social-link-btn__icon social-link-btn__icon--zalo" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#0068FF" />
      <text
        x="12"
        y="15.2"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="7.4"
        fontWeight="700"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        Zalo
      </text>
    </svg>
  );
}

export default function App() {
  const rootRef = useRef(null);
  const lenisRef = useRef(null);
  const heroStageRef = useRef(null);
  const navBrandRef = useRef(null);
  const galleryFillRef = useRef(null);
  const heroProgressRef = useRef(0);

  const lastHeroDarkRef = useRef(true);
  const tourStopRef = useRef(null);
  const socialNoticeTimerRef = useRef(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [isHeroOverNav, setIsHeroOverNav] = useState(true);
  const [isTwilight, setIsTwilight] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isJourneyWashVisible, setIsJourneyWashVisible] = useState(false);
  const [vehicle, setVehicle] = useState('car');
  const [activeSpotId, setActiveSpotId] = useState(MAP_ISLAND_SPOTS[0].id);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [surveyModalOpen, setSurveyModalOpen] = useState(false);
  const [socialNotice, setSocialNotice] = useState('');
  const [archiveItems, setArchiveItems] = useState(ARCHIVE_CONTACT_SHEET);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeTideId, setActiveTideId] = useState('top');

  const quoteWords = HERITAGE_QUOTE.split(' ');
  const activeRoute = TRAVEL_ROUTES[vehicle];
  const activeChapter = STORY_CHAPTERS[activeChapterIdx] || STORY_CHAPTERS[0];
  const activeSpot =
    MAP_ISLAND_SPOTS.find((s) => s.id === activeSpotId) || MAP_ISLAND_SPOTS[0];

  const scrollToSection = (sectionId, options = {}) => {
    setMobileNavOpen(false);
    tourStopRef.current?.();
    const duration = options.duration ?? 1.3;
    if (sectionId === 'top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.25 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const el = document.getElementById(sectionId);
    if (!el) return;
    const target =
      el.parentElement && el.parentElement.classList.contains('pin-spacer')
        ? el.parentElement
        : el;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        duration,
        ...(options.easing ? { easing: options.easing } : {}),
      });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToY = (y) => {
    tourStopRef.current?.();
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y, { duration: 1.0 });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleHeroExplore = () => {
    tourStopRef.current?.();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      scrollToSection('opening-essay');
      return;
    }

    let rafId = null;
    let startTs = null;
    let lastTs = null;
    let active = true;
    let currentY = lenisRef.current ? lenisRef.current.scroll : window.scrollY;

    const onKeyInterrupt = (e) => {
      if (
        ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Escape'].includes(
          e.key
        )
      ) {
        stopTour();
      }
    };

    const stopTour = () => {
      if (!active) return;
      active = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      window.removeEventListener('wheel', stopTour);
      window.removeEventListener('touchstart', stopTour);
      window.removeEventListener('keydown', onKeyInterrupt);
      if (tourStopRef.current === stopTour) {
        tourStopRef.current = null;
      }
    };

    tourStopRef.current = stopTour;
    window.addEventListener('wheel', stopTour, { passive: true });
    window.addEventListener('touchstart', stopTour, { passive: true });
    window.addEventListener('keydown', onKeyInterrupt, { passive: true });

    const step = (ts) => {
      if (!active) return;
      if (startTs === null) {
        startTs = ts;
        lastTs = ts;
      }
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const remaining = maxY - currentY;
      if (remaining <= 1) {
        stopTour();
        return;
      }

      const elapsed = (ts - startTs) / 1000;
      const startEase = Math.min(1, elapsed / 0.35);
      const heroZone = window.innerHeight * 0.95;
      const blendZone = 280;
      let heroBoost = 1;
      if (currentY < heroZone) {
        heroBoost = 1.9;
      } else if (currentY < heroZone + blendZone) {
        const blendT = (currentY - heroZone) / blendZone;
        heroBoost = 1.9 - 0.9 * blendT;
      }

      const endEase = remaining < 180 ? Math.max(0.25, remaining / 180) : 1;
      const speed = 225 * (0.45 + 0.55 * startEase) * heroBoost * endEase;

      currentY = Math.min(maxY, currentY + speed * dt);

      if (lenisRef.current) {
        lenisRef.current.scrollTo(currentY, { immediate: true });
      } else {
        window.scrollTo(0, currentY);
        ScrollTrigger.update();
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let lenis = null;
    let rafCallback = null;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        smoothWheel: true,
        touchMultiplier: 1.4,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', ScrollTrigger.update);
      rafCallback = (time) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const setHeroDark = (val) => {
      if (val !== lastHeroDarkRef.current) {
        lastHeroDarkRef.current = val;
        setIsHeroOverNav(val);
      }
    };

    let cleanupMouseMove = null;

    const ctx = gsap.context(() => {
      // Unified navbar contrast: starts dark ink on #F5F1E8 paper, turns light when river expands behind navbar
      ScrollTrigger.create({
        trigger: '.opening-essay',
        start: 'top 58px',
        onEnter: () => setHeroDark(false),
        onLeaveBack: () => setHeroDark(true),
      });

      if (prefersReducedMotion) {
        gsap.set('.quote-word', { opacity: 1 });
        return;
      }

      // 1. Entrance Choreography: Warm paper #F5F1E8 opens radially from the boat bow -> Long Son rises behind treeline
      gsap.fromTo(
        '.hero-cinema-layer',
        { clipPath: 'circle(0% at 43.5% 51%)' },
        { clipPath: 'circle(150% at 43.5% 51%)', duration: 1.55, ease: 'power3.inOut', delay: 0.08 }
      );

      gsap.fromTo(
        '.hero-cinema-enter',
        { scale: 1.12 },
        { scale: 1, duration: 1.65, ease: 'power3.out', delay: 0.08 }
      );

      gsap.fromTo(
        '.hero-title',
        { yPercent: 72, opacity: 0, letterSpacing: '0.02em', filter: 'blur(7px)' },
        {
          yPercent: 0,
          opacity: 1,
          letterSpacing: '-0.035em',
          filter: 'blur(0px)',
          duration: 1.45,
          ease: 'power3.out',
          delay: 0.38,
        }
      );

      gsap.fromTo(
        '.hero-title-reflection',
        { opacity: 0, yPercent: -35 },
        { opacity: 0.16, yPercent: 0, duration: 1.35, ease: 'power3.out', delay: 0.48 }
      );

      gsap.fromTo(
        '.hero-bottom-enter',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.95, stagger: 0.1, ease: 'power2.out', delay: 0.65 }
      );

      // Gentle living river ripple directly on the masked river water surface (auto-pauses offscreen)
      const turbEl = document.getElementById('riverRippleTurb');
      let rippleTween = null;
      if (turbEl) {
        rippleTween = gsap.to(turbEl, {
          attr: { baseFrequency: '0.011 0.068' },
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        ScrollTrigger.create({
          trigger: '.hero-stage',
          start: 'top bottom',
          end: 'bottom top',
          onEnter: () => rippleTween?.play(),
          onLeave: () => rippleTween?.pause(),
          onEnterBack: () => rippleTween?.play(),
          onLeaveBack: () => rippleTween?.pause(),
        });
      }

      // 2. Act 2: Opening essay soft upward reveal
      gsap.fromTo(
        '.essay-reveal',
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.14,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.opening-essay',
            start: 'top 78%',
            once: true,
          },
        }
      );

      const mm = gsap.matchMedia();

      // Mobile (< 960px)
      mm.add('(max-width: 959px)', () => {
        ScrollTrigger.create({
          start: 24,
          end: 'max',
          onUpdate: (self) => {
            setIsScrolled(self.scroll() > 20);
          },
        });
      });

      // Desktop (>= 960px): Full-bleed 3-Plane Depth Parallax + Horizon Sink + Paper Floor Rise
      mm.add('(min-width: 960px)', () => {
        ScrollTrigger.create({
          start: 20,
          end: 'max',
          onUpdate: (self) => {
            setIsScrolled(self.scroll() > 20);
          },
        });

        const bgParX = gsap.quickTo('.hero-photo-bg', 'x', { duration: 0.9, ease: 'power3.out' });
        const bgParY = gsap.quickTo('.hero-photo-bg', 'y', { duration: 0.9, ease: 'power3.out' });
        const titleParX = gsap.quickTo('.hero-title-par', 'x', { duration: 0.85, ease: 'power3.out' });
        const titleParY = gsap.quickTo('.hero-title-par', 'y', { duration: 0.85, ease: 'power3.out' });
        const fgParX = gsap.quickTo('.hero-photo-fg', 'x', { duration: 0.75, ease: 'power3.out' });
        const fgParY = gsap.quickTo('.hero-photo-fg', 'y', { duration: 0.75, ease: 'power3.out' });

        const onHeroMouseMove = (e) => {
          if (heroProgressRef.current > 0.12) {
            bgParX(0); bgParY(0);
            titleParX(0); titleParY(0);
            fgParX(0); fgParY(0);
            return;
          }
          const nx = (e.clientX / window.innerWidth - 0.5) * 2;
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          bgParX(nx * -4);
          bgParY(ny * -3);
          titleParX(nx * -10);
          titleParY(ny * -6);
          fgParX(nx * 9);
          fgParY(ny * 6);
        };

        window.addEventListener('mousemove', onHeroMouseMove, { passive: true });
        cleanupMouseMove = () => window.removeEventListener('mousemove', onHeroMouseMove);

        const heroTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.hero-stage',
            start: 'top top',
            end: '+=90%',
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              heroProgressRef.current = self.progress;
              if (self.progress > 0.12) {
                bgParX(0); bgParY(0);
                titleParX(0); titleParY(0);
                fgParX(0); fgParY(0);
              }
            },
          },
        });

        heroTl
          // Kinetic word split: "Long" & "Sơn" part cleanly outward above the boat wake while sinking behind trees
          .fromTo(
            '.hero-word-left',
            { xPercent: 0 },
            { xPercent: -12, ease: 'power2.inOut', duration: 0.58, immediateRender: false },
            0
          )
          .fromTo(
            '.hero-word-right',
            { xPercent: 0 },
            { xPercent: 12, ease: 'power2.inOut', duration: 0.58, immediateRender: false },
            0
          )
          .fromTo(
            '.hero-title-depth',
            { yPercent: 0, opacity: 1 },
            { yPercent: 115, opacity: 0.08, ease: 'power2.inOut', duration: 0.62, immediateRender: false },
            0
          )
          .fromTo(
            '.hero-title-reflection',
            { opacity: 0.16, yPercent: 0 },
            { opacity: 0, yPercent: -24, ease: 'power2.in', duration: 0.45, immediateRender: false },
            0
          )
          // Foreground treeline, river boat & rippling water glide subtly closer while sky stays calm
          .fromTo(
            '.hero-photo-bg',
            { scale: 1.03 },
            { scale: 1.06, ease: 'none', duration: 0.9 },
            0
          )
          .fromTo(
            ['.hero-photo-fg', '.hero-photo-water'],
            { scale: 1.03 },
            { scale: 1.12, ease: 'none', duration: 0.9 },
            0
          )
          // Bottom editorial bar swaps out smoothly for the 3 highlights
          .fromTo(
            '.hero-intro-footer',
            { opacity: 1, y: 0 },
            { opacity: 0, y: 12, ease: 'power1.in', duration: 0.28, immediateRender: false },
            0
          )
          .fromTo(
            '.hero-expanded-stage',
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.38 },
            0.34
          )
          .fromTo(
            '.hero-paper-rise',
            { opacity: 0 },
            { opacity: 1, ease: 'power1.inOut', duration: 0.34, immediateRender: false },
            0.56
          );

        // ACT 3 DESKTOP: Entrance reveal for Chapter 0 + Curtain wipe transitions
        gsap.fromTo(
          '.story-photo-layer[data-layer="0"]',
          { clipPath: 'inset(10% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: '.story-split',
              start: 'top 86%',
              end: 'top 25%',
              scrub: true,
            },
          }
        );

        gsap.fromTo(
          '.story-photo-layer[data-layer="0"] img',
          { scale: 1.08 },
          {
            scale: 1.0,
            ease: 'none',
            scrollTrigger: {
              trigger: '.story-split',
              start: 'top 86%',
              end: 'top 20%',
              scrub: true,
            },
          }
        );

        ScrollTrigger.create({
          trigger: '.story-split',
          start: 'top 65%',
          end: 'bottom 35%',
          onEnter: () => setIsJourneyWashVisible(true),
          onLeave: () => setIsJourneyWashVisible(false),
          onEnterBack: () => setIsJourneyWashVisible(true),
          onLeaveBack: () => setIsJourneyWashVisible(false),
        });

        STORY_CHAPTERS.forEach((chapter, idx) => {
          const stepSelector = `.story-step[data-index="${idx}"]`;

          ScrollTrigger.create({
            trigger: stepSelector,
            start: 'top 55%',
            end: 'bottom 55%',
            onEnter: () => {
              setActiveChapterIdx(idx);
              gsap.to(rootRef.current, {
                backgroundColor: chapter.bgTone,
                duration: 0.75,
                overwrite: 'auto',
              });
            },
            onEnterBack: () => {
              setActiveChapterIdx(idx);
              gsap.to(rootRef.current, {
                backgroundColor: chapter.bgTone,
                duration: 0.75,
                overwrite: 'auto',
              });
            },
            onLeaveBack:
              idx === 0
                ? () => {
                    setActiveChapterIdx(0);
                    gsap.to(rootRef.current, {
                      backgroundColor: '#F5F1E8',
                      duration: 0.75,
                      overwrite: 'auto',
                    });
                  }
                : undefined,
          });

          if (idx > 0) {
            const layerSelector = `.story-photo-layer[data-layer="${idx}"]`;
            gsap.fromTo(
              layerSelector,
              { clipPath: 'inset(100% 0% 0% 0%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                ease: 'none',
                scrollTrigger: {
                  trigger: stepSelector,
                  start: 'top 84%',
                  end: 'top 30%',
                  scrub: true,
                },
              }
            );

            gsap.fromTo(
              `${layerSelector} img`,
              { scale: 1.12 },
              {
                scale: 1.0,
                ease: 'none',
                scrollTrigger: {
                  trigger: stepSelector,
                  start: 'top 84%',
                  end: 'top 25%',
                  scrub: true,
                },
              }
            );
          }
        });

        // ACT 4 DESKTOP: Pinned horizontal boat-drift gallery + subtle velocity wave drift
        const track = document.querySelector('.gallery-track');
        if (track) {
          const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
          const skewSetter = gsap.quickTo(track, 'skewX', {
            duration: 0.45,
            ease: 'power3.out',
          });
          let skewResetTimer = null;

          const horizontalTween = gsap.to(track, {
            x: () => -getDistance(),
            ease: 'none',
            scrollTrigger: {
              trigger: '.gallery-pin-section',
              pin: true,
              scrub: 1,
              start: 'top top',
              end: () => `+=${getDistance()}`,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (galleryFillRef.current) {
                  galleryFillRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
                }
                const clampedSkew = Math.max(-0.85, Math.min(0.85, self.getVelocity() / -2000));
                skewSetter(clampedSkew);
                if (skewResetTimer) clearTimeout(skewResetTimer);
                skewResetTimer = setTimeout(() => skewSetter(0), 120);
              },
              onLeave: () => skewSetter(0),
              onLeaveBack: () => skewSetter(0),
            },
          });

          gsap.utils.toArray('.gallery-photo-img').forEach((imgEl) => {
            gsap.fromTo(
              imgEl,
              { xPercent: -5 },
              {
                xPercent: 5,
                ease: 'none',
                scrollTrigger: {
                  trigger: imgEl.closest('.gallery-panel'),
                  containerAnimation: horizontalTween,
                  start: 'left right',
                  end: 'right left',
                  scrub: true,
                },
              }
            );
          });
        }
      });

      ScrollTrigger.create({
        trigger: '.heritage-quote-section',
        start: 'top 65%',
        onEnter: () => {
          setIsTwilight(false);
          gsap.to(rootRef.current, {
            backgroundColor: '#F5F1E8',
            duration: 0.75,
            overwrite: 'auto',
          });
        },
        onEnterBack: () => {
          setIsTwilight(false);
          gsap.to(rootRef.current, {
            backgroundColor: '#F5F1E8',
            duration: 0.75,
            overwrite: 'auto',
          });
        },
      });

      // 5. Act 5: Word-by-word ink reveal scrubbed to scroll
      gsap.fromTo(
        '.quote-word',
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.06,
          ease: 'none',
          scrollTrigger: {
            trigger: '.heritage-quote-section',
            start: 'top 72%',
            end: 'bottom 48%',
            scrub: 0.5,
          },
        }
      );

      // 6. Act 6: Twilight window covers the Sunset Cinema frame
      ScrollTrigger.create({
        trigger: '.sunset-section',
        start: 'top 62%',
        end: 'bottom 16%',
        onEnter: () => {
          setIsTwilight(true);
          gsap.to(rootRef.current, {
            backgroundColor: '#1A1512',
            duration: 0.85,
            overwrite: 'auto',
          });
        },
        onLeave: () => {
          setIsTwilight(false);
          gsap.to(rootRef.current, {
            backgroundColor: '#EFE9DC',
            duration: 0.85,
            overwrite: 'auto',
          });
        },
        onEnterBack: () => {
          setIsTwilight(true);
          gsap.to(rootRef.current, {
            backgroundColor: '#1A1512',
            duration: 0.85,
            overwrite: 'auto',
          });
        },
        onLeaveBack: () => {
          setIsTwilight(false);
          gsap.to(rootRef.current, {
            backgroundColor: '#F5F1E8',
            duration: 0.8,
            overwrite: 'auto',
          });
        },
      });

      const sunsetStartClip =
        window.innerWidth >= 960 ? 'inset(10% 9% 10% 9%)' : 'inset(3% 0% 3% 0%)';
      gsap.fromTo(
        '.sunset-frame',
        { clipPath: sunsetStartClip },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: '.sunset-section',
            start: 'top 80%',
            end: 'top 14%',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        '.sunset-photo',
        { scale: 1.14 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.sunset-section',
            start: 'top 80%',
            end: 'bottom bottom',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        '.sunset-caption-reveal',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.sunset-caption-reveal',
            start: 'top 86%',
            once: true,
          },
        }
      );

      // 7. Cartographic Atlas reveal
      gsap.fromTo(
        '.atlas-reveal',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.atlas-section',
            start: 'top 76%',
            once: true,
          },
        }
      );

      // 8. Footer archival print parallax & postmark stamp press
      gsap.fromTo(
        '.postcard-print--front',
        { y: 24, rotate: -4.5 },
        {
          y: -14,
          rotate: -2.2,
          ease: 'none',
          scrollTrigger: {
            trigger: '.monograph-footer',
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        '.postmark-seal',
        { scale: 1.16, opacity: 0, rotate: -18 },
        {
          scale: 1,
          opacity: 0.84,
          rotate: -11,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.monograph-footer',
            start: 'top 72%',
            once: true,
          },
        }
      );
    }, rootRef);

    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    const handleRefresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', handleRefresh);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(handleRefresh);
    }

    return () => {
      tourStopRef.current?.();
      if (socialNoticeTimerRef.current) clearTimeout(socialNoticeTimerRef.current);
      window.removeEventListener('load', handleRefresh);
      if (cleanupMouseMove) cleanupMouseMove();
      ctx.revert();
      if (rafCallback) gsap.ticker.remove(rafCallback);
      if (lenis) lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!surveyModalOpen && !mobileNavOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSurveyModalOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [surveyModalOpen, mobileNavOpen]);

  // Dong bo metadata anh thuc dia tu /images/archive/manifest.json neu da ton tai
  useEffect(() => {
    let cancelled = false;
    fetch('/images/archive/manifest.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        const list = Array.isArray(data) ? data : Array.isArray(data.items) ? data.items : [];
        if (!list.length) return;
        setArchiveItems((prev) =>
          prev.map((item) => {
            const filename = item.image.split('/').pop();
            const match = list.find(
              (entry) =>
                entry.filename === filename ||
                entry.file === filename ||
                (typeof entry.path === 'string' && entry.path.endsWith(filename))
            );
            if (!match) return item;
            return {
              ...item,
              era: match.era || item.era,
              title: match.title || item.title,
              caption: match.caption || match.description || item.caption,
              credit:
                match.author && match.license
                  ? `${match.author} · ${match.license}`
                  : match.license
                    ? `${match.source || 'Wikimedia Commons'} · ${match.license}`
                    : match.credit || item.credit,
              sourceUrl: match.sourceUrl || match.source_url || match.url || item.sourceUrl,
            };
          })
        );
      })
      .catch(() => {
        // Giu nguyen ARCHIVE_CONTACT_SHEET mac dinh khi chua co manifest
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Cap nhat thuoc thuy trieu (scroll progress & chuong hien tai) tren desktop
  useEffect(() => {
    let ticking = false;
    const updateTide = () => {
      ticking = false;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const y = window.scrollY;
      const progress = Math.max(0, Math.min(1, y / maxScroll));
      setScrollProgress(progress);

      let current = 'top';
      const anchor = y + window.innerHeight * 0.36;
      for (const stop of TIDE_STOPS) {
        if (stop.id === 'top') continue;
        const el = document.getElementById(stop.id);
        if (el) {
          const top = el.getBoundingClientRect().top + y;
          if (anchor >= top) current = stop.id;
        }
      }
      setActiveTideId(current);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateTide);
      }
    };

    updateTide();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Dieu khien lightbox bang ban phim
  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setLightboxIdx(null);
      if (event.key === 'ArrowRight') {
        setLightboxIdx((idx) => (idx === null ? null : (idx + 1) % archiveItems.length));
      }
      if (event.key === 'ArrowLeft') {
        setLightboxIdx((idx) =>
          idx === null ? null : (idx - 1 + archiveItems.length) % archiveItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, archiveItems.length]);

  const handleSocialClick = (event, item) => {
    if (!item.href || item.href === '#') {
      event.preventDefault();
      setSocialNotice(`Liên kết ${item.label} hiện chưa được gắn URL chính thức.`);
      if (socialNoticeTimerRef.current) clearTimeout(socialNoticeTimerRef.current);
      socialNoticeTimerRef.current = setTimeout(() => setSocialNotice(''), 3200);
    }
  };

  const isNavLight = isHeroOverNav || isTwilight;
  const activeTide = TIDE_STOPS.find((s) => s.id === activeTideId) || TIDE_STOPS[0];
  const activeArchive = lightboxIdx !== null ? archiveItems[lightboxIdx] : null;
  const tideLevelMeters = (0.8 + scrollProgress * 2.5).toFixed(1);

  return (
    <div
      ref={rootRef}
      className={`island-story ${isTwilight ? 'is-twilight' : ''}`}
    >
      {/* Subtle tactile paper/film grain */}
      <div className="film-grain" aria-hidden="true" />

      {/* Thuoc Thuy Trieu: Scroll Progress Indicator (desktop >= 1024px) */}
      <aside
        className={`tide-gauge ${isNavLight ? 'is-light' : ''} ${scrollProgress > 0.04 ? 'is-active' : ''}`}
        aria-label="Thước thủy triều điều hướng hành trình"
      >
        <div className="tide-gauge__readout">
          <span className="tide-gauge__meters">{tideLevelMeters} m</span>
          <span className="tide-gauge__chapter">{activeTide.label}</span>
        </div>
        <div className="tide-gauge__rail">
          <div
            className="tide-gauge__fill"
            style={{ transform: `scaleY(${scrollProgress.toFixed(4)})` }}
          />
          {TIDE_STOPS.slice(1).map((stop, idx) => {
            const topPct = ((idx + 0.5) / (TIDE_STOPS.length - 1)) * 100;
            const isCurrent = activeTideId === stop.id;
            return (
              <button
                key={stop.id}
                type="button"
                className={`tide-gauge__mark ${isCurrent ? 'is-current' : ''}`}
                style={{ top: `${topPct}%` }}
                onClick={() => scrollToSection(stop.id)}
                title={`${stop.label} (${stop.depth})`}
                aria-label={`Đi tới ${stop.label}`}
              >
                <span className="tide-gauge__tooltip">{stop.label}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Top Bar: Logo Đoàn - Hội + Cụm text Long Sơn · Du lịch cộng đồng */}
      {mobileNavOpen && (
        <div
          className="editorial-nav__backdrop"
          aria-hidden="true"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <header className={`editorial-nav ${isNavLight ? 'is-light' : ''} ${isScrolled ? 'is-scrolled' : ''} ${mobileNavOpen ? 'is-menu-open' : ''}`}>
        <button
          ref={navBrandRef}
          type="button"
          className="editorial-nav__brand is-visible"
          onClick={() => scrollToSection('top')}
          aria-label="Long Sơn — Du lịch cộng đồng, về đầu trang"
        >
          <span className="editorial-nav__logos" aria-hidden="true">
            <img src="/images/logo-doan.png" alt="" />
            <img src="/images/logo-hoi.png" alt="" />
          </span>
          <span className="editorial-nav__brand-text">
            <strong>Long Sơn</strong>
            <small>Du lịch cộng đồng</small>
          </span>
        </button>

        <div className="editorial-nav__right">
          <nav
            className={`editorial-nav__links ${mobileNavOpen ? 'is-open' : ''}`}
            aria-label="Điều hướng chính"
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="nav-link-btn"
                onClick={() => scrollToSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <a
            href="/ban-do/"
            className="nav-link-btn nav-link-btn--map"
            title="Mở bản đồ số các điểm đến trên đảo"
          >
            Bản đồ số
          </a>

          <button
            type="button"
            className="editorial-nav__menu-btn"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-expanded={mobileNavOpen}
            aria-label={mobileNavOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
          >
            {mobileNavOpen ? <X size={18} strokeWidth={1.8} /> : <Menu size={18} strokeWidth={1.8} />}
          </button>
        </div>
      </header>

      {/* =====================================================================
          ACT 1: FULL-BLEED 100VW 3-LAYER HORIZON DEPTH CINEMA
         ===================================================================== */}
      <section
        ref={heroStageRef}
        className="hero-stage"
        aria-label="Xã đảo Long Sơn"
      >
        {/* SVG Water Ripple Filter (animated gently only while Hero is in viewport) */}
        <svg className="hero-svg-defs" aria-hidden="true">
          <defs>
            <filter id="riverRipple" x="-5%" y="-10%" width="110%" height="120%">
              <feTurbulence
                id="riverRippleTurb"
                type="fractalNoise"
                baseFrequency="0.008 0.042"
                numOctaves="2"
                seed="5"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="11"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>

        {/* Full-bleed 3-Plane Depth Viewport: Sky -> Giant Long Son -> Masked Foreground Trees -> Rippling Water */}
        <div className="hero-cinema-layer">
          <div className="hero-cinema-enter">
            <img
              src="/images/hero-river.jpg"
              alt="Ghe gỗ rẽ sóng trên dòng sông rộng tại xã đảo Long Sơn"
              className="hero-photo hero-photo-bg"
            />

            {/* Slow drifting volumetric sunbeam, high clouds & distant plane behind title */}
            <div className="hero-sunbeam" aria-hidden="true" />
            <div className="hero-cloud-drift" aria-hidden="true" />
            {/* Subtle inverse contrast glaze behind Long Son on bright cumulus clouds */}
            <div className="hero-title-backdrop" aria-hidden="true" />

            {/* Distant airplane & coastal bird flock flying diagonally behind "Long Sơn" (z-index 1) */}
            <div className="hero-sky-plane" aria-hidden="true">
              <span className="hero-sky-plane__trail" />
              <svg viewBox="0 0 24 24" className="hero-sky-plane__icon">
                <path d="M21 15.5v-1.8l-7.8-4.8V3.6c0-.8-.6-1.4-1.2-1.4s-1.2.6-1.2 1.4v5.3L3 13.7v1.8l7.8-2.4v5.1l-2 1.5V21l3.2-.9 3.2.9v-1.3l-2-1.5v-5.1l7.8 2.4z" />
              </svg>
            </div>
            <div className="hero-sky-flock" aria-hidden="true">
              {SKY_FLOCK.map((bird) => (
                <svg
                  key={bird.id}
                  viewBox="0 0 32 16"
                  className="hero-sky-bird"
                  style={{
                    left: `${bird.x}px`,
                    top: `${bird.y}px`,
                    '--bird-scale': bird.scale,
                    '--wing-delay': bird.delay,
                    '--wing-speed': bird.speed,
                  }}
                >
                  <path
                    className="hero-sky-bird__wings"
                    d="M2 10 Q9 2 16 9 Q23 2 30 10 Q23 6 16 11 Q9 6 2 10 Z"
                  />
                </svg>
              ))}
            </div>
            <div className="hero-cloud-shadow" aria-hidden="true" />
            <div className="hero-morning-mist" aria-hidden="true" />

            {/* Layer 2: Giant Luminous Ivory Title rising from behind the island treeline */}
            <div className="hero-title-depth">
              <div className="hero-title-par">
                <h1 className="hero-title">
                  <span className="hero-word-left">Long</span>{' '}
                  <span className="hero-word-right">Sơn</span>
                </h1>
              </div>
            </div>

            {/* Layer 3: Pixel-accurate Foreground Trees, Stilt Houses & River Boat */}
            <img
              src="/images/hero-river-fg.png"
              alt=""
              aria-hidden="true"
              className="hero-photo hero-photo-fg"
            />

            {/* Layer 4: Real masked river surface with living SVG wave displacement */}
            <img
              src="/images/hero-river.jpg"
              alt=""
              aria-hidden="true"
              className="hero-photo hero-photo-water"
            />

            {/* Subtle sunlit shimmer gliding along the diagonal boat wake */}
            <div className="hero-wake-glint" aria-hidden="true" />

            {/* Rippling inverted reflection of Long Son on the water */}
            <div className="hero-title-reflection" aria-hidden="true">
              Long Sơn
            </div>

            <div className="hero-cinema-scrim" aria-hidden="true" />
          </div>

          {/* Clean Bottom Bar on Arrival */}
          <div className="hero-intro-footer">
            <div className="hero-bottom-enter hero-intro-footer__inner">
              <p className="hero-intro-tagline">
                Xã đảo · TP. Hồ Chí Minh — Hai giờ rời phố thị qua cầu Chà Và về miền nhà gỗ cổ, rừng đước và bè hàu nổi.
              </p>
              <button
                type="button"
                className="hero-explore-btn"
                onClick={handleHeroExplore}
              >
                <span>Khám phá</span>
                <svg
                  className="hero-explore-btn__icon"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 2.5V13M8 13L3.75 8.75M8 13L12.25 8.75"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Revealed on Scroll: 3 Island Highlights over calm emerald water */}
          <div className="hero-expanded-stage">
            <div className="hero-highlights-bar">
              {HERO_HIGHLIGHTS.map((item) => (
                <button
                  key={item.num}
                  type="button"
                  className="hero-highlight-item"
                  onClick={() => scrollToSection(item.target)}
                >
                  <span className="hero-highlight-num">{item.num}</span>
                  <span className="hero-highlight-text">
                    <strong>{item.title}</strong>
                    <span>{item.sub}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          {/* Feathered warm-paper floor rising smoothly into Act 2 */}
          <div className="hero-paper-rise" aria-hidden="true" />
        </div>
      </section>

      {/* CONTINUOUS MARAUDER'S MAP BAREFOOT WALK STAGE: ACT 2 (ESSAY) -> ALL OF ACT 3 */}
      <div className="journey-walk-stage">
        <div className="hero-mobile-highlights" aria-label="Điểm nhấn khám phá nhanh trên đảo">
          {HERO_HIGHLIGHTS.map((item) => (
            <button
              key={`mob-hl-${item.num}`}
              type="button"
              className="hero-mobile-highlight-card"
              onClick={() => scrollToSection(item.target)}
            >
              <span className="hero-highlight-num">{item.num}</span>
              <span className="hero-mobile-highlight-card__body">
                <strong>{item.title}</strong>
                <span>{item.sub}</span>
              </span>
            </button>
          ))}
        </div>

        <BarefootTrail variant="journey" stageSelector=".journey-walk-stage" />

        {/* ACT 2: OPENING LITERARY ESSAY */}
        <section id="opening-essay" className="opening-essay">
          <div className="opening-essay-stage">
            <div className="essay-inner">
              <span className="chapter-time essay-reveal">Cửa sông Chà Và</span>
              <p className="essay-lead essay-reveal">
                Vừa qua hết dốc cầu Chà Và, tiếng còi xe Quốc lộ 51 lùi hẳn lại phía sau,
                nhường chỗ cho mùi gió mặn và mặt sông trải rộng.
              </p>
              <p className="essay-body essay-reveal">
                Long Sơn không có những con đường biển chen chúc khách sạn cao tầng. Ở đây,
                nhịp sống của cả hòn đảo neo vào ba điều giản dị: mái ngói âm dương dưới
                chân núi Nứa, dải rừng đước xanh thẫm ven sông, và những nhà bè nuôi hàu
                bập bềnh theo con nước lớn ròng mỗi ngày.
              </p>
            </div>
          </div>
        </section>

        {/* ACT 3: CLEAN UNOBSTRUCTED STICKY SPLIT SCROLLYTELLING */}
        <section className="story-split" aria-label="Hành trình trong ngày trên đảo">
          <div
            className="ambient-time-wash"
            style={{
              opacity: isJourneyWashVisible ? 0.5 : 0,
              background: `radial-gradient(circle at 24% 38%, ${activeChapter.washColor}, transparent 62%)`,
            }}
            aria-hidden="true"
          />

          <div className="story-visual-col" aria-hidden="true">
            <div className="story-sticky-frame">
              {STORY_CHAPTERS.map((chapter, idx) => (
                <figure
                  key={chapter.id}
                  data-layer={idx}
                  className="story-photo-layer"
                  style={{ zIndex: idx + 1 }}
                >
                  <img src={chapter.image} alt={chapter.title} />
                  <figcaption>{chapter.imageCaption}</figcaption>
                </figure>
              ))}

              {/* Floating tactile archival Polaroid inset print synced to active chapter */}
              {STORY_CHAPTERS.map((chapter, idx) => (
                chapter.insetImage ? (
                  <figure
                    key={`inset-${chapter.id}`}
                    className={`story-inset-polaroid story-inset-polaroid--${idx} ${
                      activeChapterIdx === idx ? 'is-active' : ''
                    }`}
                    aria-hidden={activeChapterIdx !== idx}
                  >
                    <div className="story-inset-polaroid__tape" aria-hidden="true" />
                    <img src={chapter.insetImage} alt={chapter.insetCaption || chapter.title} />
                    <figcaption>{chapter.insetCaption}</figcaption>
                  </figure>
                ) : null
              ))}
            </div>
          </div>

          <div className="story-steps-col">
            {STORY_CHAPTERS.map((chapter, idx) => (
              <article
                key={chapter.id}
                id={`chapter-${chapter.id}`}
                data-index={idx}
                className={`story-step ${activeChapterIdx === idx ? 'is-focused' : 'is-dimmed'}`}
              >
                <div className="story-step__meta">
                  <span className="story-step__time">{chapter.time}</span>
                  <span className="story-step__sep" aria-hidden="true">·</span>
                  <span className="story-step__tide">{chapter.tide}</span>
                </div>

                <p className="story-step__place">{chapter.place}</p>
                <h2 className="story-step__title">{chapter.title}</h2>

                <figure className="story-mobile-photo">
                  <img src={chapter.image} alt={chapter.title} loading="lazy" />
                  <figcaption>{chapter.imageCaption}</figcaption>
                </figure>

                {chapter.paragraphs.map((text, pIdx) => (
                  <p key={pIdx} className="story-step__prose">
                    {text}
                  </p>
                ))}

                <p className="story-step__footnote">{chapter.footnote}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* ACT 3B: 3D MULTI-PLANE PARALLAX HISTORICAL TIMELINE */}
      <HistoryStage onScrollToY={scrollToY} />

      {/* ACT 4: PINNED HORIZONTAL BOAT-DRIFT GALLERY & TRADITIONAL PRINTED PAPER MENU */}
      <section
        id="act-gallery"
        className="gallery-pin-section"
        aria-label="Làng bè và hương vị trên đảo"
      >
        <div className="gallery-intro-strip">
          <div className="gallery-intro-head">
            <div>
              <span className="chapter-time">Làng bè sông Chà Và</span>
              <h2 className="gallery-heading">Vị mặn sông nước và nếp đảo cũ</h2>
            </div>
            <div className="gallery-progress-track" aria-hidden="true">
              <div ref={galleryFillRef} className="gallery-progress-fill" />
            </div>
          </div>
        </div>

        <div className="gallery-viewport">
          <div className="gallery-track">
            {HORIZONTAL_GALLERY.map((panel) => {
              if (panel.type === 'menu') {
                return (
                  <div key={panel.id} className="gallery-panel gallery-panel--paper-menu">
                    <span className="paper-menu__kicker">{panel.kicker}</span>
                    <h3 className="paper-menu__title">{panel.title}</h3>
                    <ul className="paper-menu__list">
                      {panel.items.map((item) => (
                        <li key={item.name}>
                          <span className="paper-menu__dish">{item.name}</span>
                          <span className="paper-menu__dots" aria-hidden="true" />
                          <span className="paper-menu__price">{item.price}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="paper-menu__note">{panel.tip}</p>
                  </div>
                );
              }

              return (
                <figure
                  key={panel.id}
                  className={`gallery-panel gallery-panel--photo is-${panel.aspect}`}
                >
                  <div className="gallery-photo-mask">
                    <img
                      src={panel.image}
                      alt={panel.title}
                      className="gallery-photo-img"
                    />
                  </div>
                  <figcaption className="panel-caption">
                    <span className="panel-kicker">{panel.kicker}</span>
                    <h3>{panel.title}</h3>
                    <p>{panel.caption}</p>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>

      {/* ACT 4B: ONG KINH TU LIEU THUC DIA (ARCHIVAL CONTACT SHEET & LIGHTBOX) */}
      <section
        id="archive-lens"
        className="archive-lens-section"
        aria-label="Ống kính tư liệu thực địa xã đảo Long Sơn"
      >
        <div className="archive-lens-inner">
          <div className="archive-lens-header">
            <div>
              <span className="chapter-time">Ống kính tư liệu thực địa</span>
              <h2 className="archive-lens-title">Sáu khung hình lưu giữ hồn đất đảo</h2>
            </div>
            <p className="archive-lens-sub">
              Tuyển chọn ảnh tư liệu thực địa về khảo cổ Óc Eo, ghe gỗ Nam Bộ, Nhà Lớn,
              làng bè Chà Và và hệ sinh thái rừng ngập mặn. Nhấp từng khung phim để xem lớn và đọc chú thích nguồn.
            </p>
          </div>

          <div className="archive-contact-grid">
            {archiveItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className="archive-frame-card"
                onClick={() => setLightboxIdx(idx)}
                aria-label={`Xem ảnh tư liệu: ${item.title}`}
              >
                <div className="archive-frame-card__head">
                  <span className="archive-frame-card__code">{item.frame}</span>
                  <span className="archive-frame-card__era">{item.era}</span>
                </div>
                <div className="archive-frame-card__media">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    onError={(event) => {
                      if (item.fallbackImage && !event.currentTarget.dataset.fallback) {
                        event.currentTarget.dataset.fallback = '1';
                        event.currentTarget.src = item.fallbackImage;
                      }
                    }}
                  />
                  <span className="archive-frame-card__zoom" aria-hidden="true">
                    <Maximize2 size={14} strokeWidth={1.8} />
                  </span>
                </div>
                <div className="archive-frame-card__body">
                  <h3>{item.title}</h3>
                  <p>{item.credit}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ACT 5: WORD-BY-WORD CULTURAL STILLNESS + BAREFOOT RIVERBANK DESCENT */}
      <section className="heritage-quote-section" aria-label="Nhịp sống xã đảo">
        <div className="heritage-quote-stage">
          <BarefootTrail variant="quote" stageSelector=".heritage-quote-stage" />

          <div className="heritage-quote-inner">
            <p className="heritage-quote">
              {quoteWords.map((word, idx) => (
                <span key={idx} className="quote-word">
                  {word}{' '}
                </span>
              ))}
            </p>
            <span className="heritage-quote-source">Xã đảo Long Sơn</span>
          </div>
        </div>
      </section>

      {/* ACT 6: TWILIGHT ATMOSPHERE SHIFT & FULL-BLEED SUNSET */}
      <section
        id="act-sunset"
        className="sunset-section"
        aria-label="Hoàng hôn trên sông Chà Và"
      >
        <div className="sunset-frame">
          <img
            src="/images/sunset-rafts.jpg"
            alt="Hoàng hôn ánh đồng buông xuống dãy nhà bè ven sông"
            className="sunset-photo"
          />
          <div className="sunset-vignette" aria-hidden="true" />

          <div className="sunset-overlay sunset-caption-reveal">
            <div className="sunset-overlay__left">
              <span className="sunset-kicker">Hoàng hôn trên sông Chà Và</span>
              <h2>
                Nước đầy lòng sông,
                <br />
                đèn nhà bè bắt đầu lên.
              </h2>
            </div>

            <div className="sunset-overlay__right">
              <p>
                Khi mặt trời khuất sau triền núi Nứa, mặt nước sông Chà Và chuyển sang
                sắc đồng trầm lắng. Một ngày trên đảo khép lại bằng nồi cháo hàu nóng
                hổi giữa tiếng sóng vỗ nhẹ dưới sàn gỗ.
              </p>
              <div className="sunset-moments">
                <span>17:30 · Đỉnh triều lên</span>
                <span>18:15 · Cháo hàu nóng trên bè</span>
                <span>19:00 · Qua cầu Chà Và về phố</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACT 7: CARTOGRAPHIC ROUTE ATLAS & PRINT TIMETABLE */}
      <section
        id="act-wayfinding"
        className="atlas-section"
        aria-label="Bản đồ đường ra đảo Long Sơn và nhật trình một ngày"
      >
        <div className="atlas-inner">
          <div className="atlas-header atlas-reveal">
            <div>
              <span className="chapter-time">Bản đồ đường ra đảo</span>
              <h2 className="atlas-title">Hai giờ xuôi về cửa sông Chà Và</h2>
            </div>

            <div className="atlas-route-toggle" role="tablist" aria-label="Chọn tuyến đường">
              {Object.entries(TRAVEL_ROUTES).map(([key, route], index) => (
                <span key={key} className="atlas-toggle-item">
                  {index > 0 && <span className="atlas-toggle-slash" aria-hidden="true">/</span>}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={vehicle === key}
                    className={`atlas-toggle-btn ${vehicle === key ? 'is-active' : ''}`}
                    onClick={() => setVehicle(key)}
                  >
                    <span className="atlas-toggle-name">Đi {route.label}</span>
                    <span className="atlas-toggle-sub">
                      {route.distance} · {route.duration}
                    </span>
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="atlas-spread atlas-reveal">
            <div className="atlas-map-col">
              <LongSonRouteMap
                vehicle={vehicle}
                spots={MAP_ISLAND_SPOTS}
                activeSpotId={activeSpotId}
                onSelectSpot={setActiveSpotId}
              />

              <div className="atlas-route-marginalia">
                <p className="atlas-route-lead">{activeRoute.note}</p>
                <ol className="atlas-waypoints">
                  {activeRoute.stops.map((stop) => (
                    <li key={stop.title}>
                      <span className="waypoint-time">{stop.time}</span>
                      <strong>{stop.title}</strong>
                      <span className="waypoint-detail">{stop.detail}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <aside className="atlas-dossier" aria-label="Chi tiết điểm dừng trên đảo">
              <div className="dossier-tabs">
                {MAP_ISLAND_SPOTS.map((spot) => (
                  <button
                    key={spot.id}
                    type="button"
                    className={`dossier-tab ${spot.id === activeSpot.id ? 'is-active' : ''}`}
                    onClick={() => setActiveSpotId(spot.id)}
                  >
                    <span className="dossier-tab__num">{spot.num}</span>
                    <span>{spot.name.replace(' Long Sơn', '').replace('Bến đò & ', '').replace('Đường đê ', '')}</span>
                  </button>
                ))}
              </div>

              <figure className="dossier-photo-frame">
                <img src={activeSpot.image} alt={activeSpot.name} />
              </figure>

              <div className="dossier-body">
                <span className="dossier-distance">{activeSpot.distanceFromBridge}</span>
                <h3 className="dossier-title">{activeSpot.name}</h3>
                <p className="dossier-area">{activeSpot.area}</p>
                <p className="dossier-tip">{activeSpot.tip}</p>

                <div className="dossier-links">
                  <a href={`/ban-do/#dia-diem/${activeSpot.mapSlug}`} className="dossier-maps-link">
                    <span>Xem trên Sa bàn số 3D</span>
                    <span aria-hidden="true">→</span>
                  </a>
                  <a
                    href={activeSpot.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dossier-maps-link"
                  >
                    <span>Chỉ đường Google Maps</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </aside>
          </div>

          {/* Sa Ban So 3D Preview Callout */}
          <div className="diorama-callout atlas-reveal">
            <div className="diorama-callout__badge">
              <Compass size={16} strokeWidth={1.7} aria-hidden="true" />
              <span>Trải nghiệm tương tác mới</span>
            </div>
            <div className="diorama-callout__text">
              <h3>Sa bàn số 3D &amp; Ánh sáng hoàng hôn Chà Và</h3>
              <p>
                Xoay 360° quanh mô hình Nhà Lớn, Giồng Lớn, làng bè nổi, núi Nứa, rừng đước
                có đàn cò bay và cầu Chà Và lên đèn lúc chiều buông.
              </p>
            </div>
            <a href="/ban-do/" className="diorama-callout__cta">
              <span>Mở Sa bàn số 3D</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="print-timetable atlas-reveal">
            <div className="timetable-main">
              <span className="chapter-time">Nhật trình gợi ý trong ngày</span>
              <dl className="timetable-rows">
                {DAY_ITINERARY.map((slot) => (
                  <div key={slot.time} className="timetable-row">
                    <dt className="timetable-hour">{slot.time}</dt>
                    <dd className="timetable-desc">
                      <strong>{slot.title}</strong>
                      <span>{slot.detail}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="timetable-notes">
              <span className="chapter-time">Ghi chú trước chuyến đi</span>
              <div className="field-notes-list">
                {ISLAND_PRACTICAL_NOTES.map((note) => (
                  <div key={note.label} className="field-note-entry">
                    <h3>{note.label}</h3>
                    <p>{note.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACT 7B: VERIFIED WIKIPEDIA, DINING & SCENIC CHECK-IN GUIDE */}
      <WikiGuideSection />

      {/* ACT 8: ARCHIVAL POSTCARD & POSTMARK MONOGRAPH CLOSING SPREAD */}
      <footer className="monograph-footer">
        <div className="monograph-footer__inner">
          <div className="monograph-double-rule" aria-hidden="true" />

          <div className="monograph-spread">
            <div className="postcard-composition" aria-hidden="true">
              <figure className="postcard-print postcard-print--back">
                <img src="/images/hero-river.jpg" alt="" />
                <figcaption>Sông Chà Và · Sáng nước ròng</figcaption>
              </figure>

              <figure className="postcard-print postcard-print--front">
                <img src="/images/nha-lon.jpg" alt="" />
                <figcaption>Nhà Lớn · Chân núi Nứa</figcaption>
              </figure>

              <svg viewBox="0 0 160 160" className="postmark-seal">
                <defs>
                  <path
                    id="sealCircleTop"
                    d="M 24,80 A 56,56 0 1,1 136,80 A 56,56 0 1,1 24,80"
                  />
                </defs>
                <circle cx="80" cy="80" r="72" fill="none" stroke="#9C422B" strokeWidth="1.6" />
                <circle cx="80" cy="80" r="67" fill="none" stroke="#9C422B" strokeWidth="0.75" strokeDasharray="3 2" />
                <circle cx="80" cy="80" r="44" fill="none" stroke="#9C422B" strokeWidth="1" />
                <text fill="#9C422B" fontSize="9.2" fontWeight="500" letterSpacing="2.4">
                  <textPath href="#sealCircleTop" startOffset="6%">
                    XÃ ĐẢO LONG SƠN · TP. HỒ CHÍ MINH ·
                  </textPath>
                </text>
                <line x1="40" y1="68" x2="120" y2="68" stroke="#9C422B" strokeWidth="0.85" />
                <text
                  x="80"
                  y="83"
                  textAnchor="middle"
                  fill="#9C422B"
                  fontSize="11"
                  fontFamily="Newsreader, Georgia, serif"
                  fontStyle="italic"
                  letterSpacing="0.8"
                >
                  Sông Chà Và
                </text>
                <line x1="40" y1="92" x2="120" y2="92" stroke="#9C422B" strokeWidth="0.85" />
                <path
                  d="M 58 103 Q 69 99, 80 103 T 102 103"
                  fill="none"
                  stroke="#9C422B"
                  strokeWidth="1"
                />
              </svg>
            </div>

            <div className="monograph-closing">
              <span className="chapter-time">Bên kia nhịp cầu Chà Và</span>
              <h2 className="monograph-closing__headline">
                Một buổi sáng rời phố,
                <br />
                trưa ngồi nghe sóng vỗ dưới sàn bè.
              </h2>
              <p className="monograph-closing__prose">
                Long Sơn không dành cho những chuyến đi vội. Chỉ cần một ngày cuối tuần
                nắng ráo, ghé khoảng sân gạch tàu Nhà Lớn lúc gió còn mát, ra giữa dòng
                Chà Và ăn mẻ hàu vừa kéo khỏi lồng, rồi thong thả về lại Sài Gòn khi
                ánh chiều buông xuống rừng đước.
              </p>

              <nav className="monograph-inline-index" aria-label="Mục lục các chương">
                <button type="button" onClick={() => scrollToSection('history-timeline')}>
                  Lịch sử Long Sơn
                </button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('chapter-nha-lon')}>
                  Nhà Lớn 1910
                </button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('chapter-be-hau')}>
                  Làng bè Chà Và
                </button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('chapter-rung-duoc')}>
                  Rừng đước ngập mặn
                </button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('act-gallery')}>
                  Thực đơn nhà bè
                </button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('archive-lens')}>
                  Tư liệu thực địa
                </button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('act-sunset')}>
                  Hoàng hôn
                </button>
              </nav>

              <div className="monograph-actions">
                <div className="monograph-action-group">
                  <a href="/ban-do/" className="monograph-primary-link">
                    <span>Khám phá Sa bàn số 3D &amp; Hoàng hôn</span>
                    <span aria-hidden="true">→</span>
                  </a>
                  {/* Diem den: cau Cha Va, cua ngo vao dao (toa do OpenStreetMap way 241414214) */}
                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=10.451889,107.117724"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="monograph-primary-link"
                  >
                    <span>Dẫn đường Google Maps đến đảo</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>

                <button
                  type="button"
                  className="monograph-top-link"
                  onClick={() => scrollToSection('top')}
                >
                  <span>Đọc lại từ đầu trang</span>
                  <span aria-hidden="true">↑</span>
                </button>
              </div>

              <div className="monograph-connect">
                <div className="monograph-connect__channels">
                  <span className="monograph-connect__label">Kết nối &amp; Khảo sát ý kiến</span>
                  <div className="social-links-row">
                    {SOCIAL_LINKS.map((item) => {
                      const isPlaceholder = !item.href || item.href === '#';
                      return (
                        <a
                          key={item.id}
                          href={item.href || '#'}
                          target={isPlaceholder ? undefined : '_blank'}
                          rel={isPlaceholder ? undefined : 'noopener noreferrer'}
                          className="social-link-btn"
                          title={isPlaceholder ? `${item.label} (chưa gắn liên kết)` : item.label}
                          aria-label={item.label}
                          onClick={(event) => handleSocialClick(event, item)}
                        >
                          <SocialIcon id={item.id} />
                          <span>{item.label}</span>
                        </a>
                      );
                    })}

                    <button
                      type="button"
                      className="social-link-btn social-link-btn--survey"
                      onClick={() => setSurveyModalOpen(true)}
                    >
                      <QrCode size={15} strokeWidth={1.9} aria-hidden="true" />
                      <span>Khảo sát ý kiến</span>
                    </button>
                  </div>
                  {socialNotice && (
                    <p className="social-links-notice" role="status">
                      {socialNotice}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  className="survey-qr-card"
                  onClick={() => setSurveyModalOpen(true)}
                  aria-label="Mở mã QR khảo sát ý kiến du khách"
                >
                  <img src="/images/khao-sat-qr.png" alt="Mã QR khảo sát ý kiến" />
                  <span className="survey-qr-card__text">
                    <strong>Quét mã QR</strong>
                    <span>Khảo sát ý kiến</span>
                    <small>Nhấp để phóng to ↗</small>
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="monograph-colophon">
            <span>Long Sơn — Du lịch cộng đồng · Tư liệu ảnh thực địa: Wikimedia Commons &amp; Unsplash</span>
            <span className="monograph-colophon__copyright">
              © 2026 Thiết kế bởi Đoàn - Hội Trường Cao đẳng Công nghệ Thủ Đức
            </span>
          </div>
        </div>
      </footer>

      {activeArchive && (
        <div
          className="archive-lightbox-backdrop"
          onClick={() => setLightboxIdx(null)}
          role="presentation"
          data-lenis-prevent
        >
          <div
            className="archive-lightbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="archiveLightboxTitle"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="archive-lightbox__close"
              onClick={() => setLightboxIdx(null)}
              aria-label="Đóng ảnh tư liệu"
            >
              <X size={20} strokeWidth={1.8} />
            </button>

            <div className="archive-lightbox__media">
              <img
                src={activeArchive.image}
                alt={activeArchive.title}
                onError={(event) => {
                  if (activeArchive.fallbackImage && !event.currentTarget.dataset.fallback) {
                    event.currentTarget.dataset.fallback = '1';
                    event.currentTarget.src = activeArchive.fallbackImage;
                  }
                }}
              />
            </div>

            <div className="archive-lightbox__meta">
              <div className="archive-lightbox__tags">
                <span>{activeArchive.frame}</span>
                <span>·</span>
                <span>{activeArchive.era}</span>
              </div>
              <h2 id="archiveLightboxTitle">{activeArchive.title}</h2>
              <p className="archive-lightbox__caption">{activeArchive.caption}</p>
              <div className="archive-lightbox__credit">
                {activeArchive.sourceUrl ? (
                  <a href={activeArchive.sourceUrl} target="_blank" rel="noopener noreferrer">
                    Nguồn: {activeArchive.credit} ↗
                  </a>
                ) : (
                  <span>Nguồn: {activeArchive.credit}</span>
                )}
              </div>

              <div className="archive-lightbox__nav">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((idx) => (idx - 1 + archiveItems.length) % archiveItems.length)
                  }
                  aria-label="Ảnh trước"
                >
                  <ChevronLeft size={18} />
                  <span>Trước</span>
                </button>
                <span className="archive-lightbox__counter">
                  {String(lightboxIdx + 1).padStart(2, '0')} / {String(archiveItems.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((idx) => (idx + 1) % archiveItems.length)}
                  aria-label="Ảnh sau"
                >
                  <span>Sau</span>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {surveyModalOpen && (
        <div
          className="survey-qr-modal-backdrop"
          onClick={() => setSurveyModalOpen(false)}
          role="presentation"
          data-lenis-prevent
        >
          <div
            className="survey-qr-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="surveyQrTitle"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="survey-qr-modal__close"
              onClick={() => setSurveyModalOpen(false)}
              aria-label="Đóng mã QR khảo sát"
            >
              <X size={18} strokeWidth={1.9} />
            </button>
            <span className="survey-qr-modal__kicker">
              Đoàn – Hội Trường Cao đẳng Công nghệ Thủ Đức
            </span>
            <h2 id="surveyQrTitle" className="survey-qr-modal__title">
              Khảo sát ý kiến du khách
            </h2>
            <p className="survey-qr-modal__desc">
              Dùng camera điện thoại hoặc Zalo quét mã QR bên dưới để tham gia khảo sát.
            </p>
            <div className="survey-qr-modal__frame">
              <img src="/images/khao-sat-qr.png" alt="Mã QR khảo sát ý kiến Long Sơn" />
            </div>
          </div>
        </div>
      )}

      <ChatAssistant revealAfterHero />
    </div>
  );
}
