import { tr } from "./i18n";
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
import IslandPrologue from './components/IslandPrologue';
import LanguageSwitch from './components/LanguageSwitch';
import { CinematicHero } from './components/CinematicIntro';
import { ChapterNotes, TripBuilder, HeritageSources } from './components/StoryExtras';
import { LandscapeIntro, OysterStory } from './components/IslandFieldSections';
import FieldMotion from './components/FieldMotion';
import JourneyAtlas from './components/JourneyAtlas';
import { ISLAND_JOURNEY } from './data/islandJourney';
import './components/IslandArtDirection.css';

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { id: 'canh-quan', label: tr("Cảnh quan") },
  { id: 'tu-be-den-ban', label: tr("Ẩm thực") },
  { id: 'lich-trinh-ca-nhan', label: tr("Lịch trình") },
  { id: 'history-timeline', label: tr("Lịch sử") },
  { id: 'chapter-nha-lon', label: tr("Nhà Lớn") },
  { id: 'chapter-be-hau', label: tr("Làng bè") },
  { id: 'chapter-rung-duoc', label: tr("Rừng đước") },
  { id: 'archive-lens', label: tr("Tư liệu") },
  { id: 'act-wayfinding', label: tr("Đường đi") },
  { id: 'cam-nang-wiki', label: tr("Ăn uống & Check-in") },
];

const TIDE_STOPS = [
  { id: 'top', label: tr("Đầu trang"), depth: '0.8 m' },
  { id: 'opening-essay', label: tr("Cửa sông Chà Và"), depth: '1.2 m' },
  { id: 'canh-quan', label: tr("Cảnh quan"), depth: '' },
  { id: 'chapter-nha-lon', label: tr("Nhà Lớn 1910"), depth: '1.8 m' },
  { id: 'chapter-be-hau', label: tr("Làng bè"), depth: '2.6 m' },
  { id: 'chapter-rung-duoc', label: tr("Rừng đước"), depth: '3.1 m' },
  { id: 'history-timeline', label: tr("Biên niên sử"), depth: '2.9 m' },
  { id: 'tu-be-den-ban', label: tr("Từ bè đến bàn ăn"), depth: '' },
  { id: 'act-gallery', label: tr("Ẩm thực bè"), depth: '2.4 m' },
  { id: 'archive-lens', label: tr("Tư liệu thực địa"), depth: '2.1 m' },
  { id: 'act-sunset', label: tr("Hoàng hôn"), depth: '3.3 m' },
  { id: 'lich-trinh-ca-nhan', label: tr("Lịch trình"), depth: '' },
  { id: 'act-wayfinding', label: tr("Đường đi"), depth: '1.6 m' },
];

const SKY_FLOCK = [
  { id: 'b1', x: 0, y: 12, scale: 1.0, delay: '0s', speed: '1.8s' },
  { id: 'b2', x: 24, y: 4, scale: 0.88, delay: '-0.65s', speed: '2.05s' },
  { id: 'b3', x: 46, y: 18, scale: 0.92, delay: '-1.15s', speed: '1.9s' },
  { id: 'b4', x: 64, y: 8, scale: 0.76, delay: '-0.35s', speed: '2.2s' },
  { id: 'b5', x: 84, y: 20, scale: 0.72, delay: '-1.5s', speed: '2.1s' },
];

const HERO_HIGHLIGHTS = [
  { num: '01', title: tr("Nhà Lớn 1910"), sub: tr("Quần thể gỗ cổ dưới chân núi Nứa"), target: 'chapter-nha-lon' },
  { num: '02', title: tr("Làng bè Chà Và"), sub: tr("Hàu sữa tươi giữa dòng nước lợ"), target: 'chapter-be-hau' },
  { num: '03', title: tr("Rừng đước ngập mặn"), sub: tr("Rạch nhỏ và bãi phù sa yên ả"), target: 'chapter-rung-duoc' },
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
  const navBrandRef = useRef(null);
  const galleryFillRef = useRef(null);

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
        trigger: '.island-prologue',
        start: 'top 58px',
        onEnter: () => setHeroDark(false),
        onLeaveBack: () => setHeroDark(true),
      });

      if (prefersReducedMotion) {
        gsap.set('.quote-word', { opacity: 1 });
        return;
      }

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
      setIsScrolled(y > 20);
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
  const tideLevelMeters = Math.round(scrollProgress * 100) + '%';

  useEffect(() => {
    const chapter = new URLSearchParams(window.location.search).get('chapter');
    if (!ISLAND_JOURNEY.some((stop) => stop.story === chapter)) return undefined;
    const timer = window.setTimeout(() => scrollToSection(chapter), 250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      ref={rootRef}
      className={`island-story ${isTwilight ? 'is-twilight' : ''}`}
    >
      {/* Subtle tactile paper/film grain */}
      <div className="film-grain" aria-hidden="true" />

      {/* Thuoc Thuy Trieu: Scroll Progress Indicator (desktop >= 1024px) */}
      <aside
        className={`tide-gauge ${isNavLight || ['canh-quan', 'tu-be-den-ban'].includes(activeTideId) ? 'is-light' : ''} ${scrollProgress > 0.04 ? 'is-active' : ''}`}
        aria-label={tr("Tiến độ điều hướng hành trình")}
      >
        <div className="tide-gauge__readout">
          <span className="tide-gauge__meters">{tideLevelMeters}</span>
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
                title={stop.label}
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
          aria-label={tr("Long Sơn — Du lịch cộng đồng, về đầu trang")}
        >
          <span className="editorial-nav__logos" aria-hidden="true">
            <img src="/images/logo-doan.png" alt="" />
            <img src="/images/logo-hoi.png" alt="" />
          </span>
          <span className="editorial-nav__brand-text">
            <strong>Long Sơn</strong>
            <small>{tr("Du lịch cộng đồng")}</small>
          </span>
        </button>

        <div className="editorial-nav__right">
          <LanguageSwitch />
          <nav
            className={`editorial-nav__links ${mobileNavOpen ? 'is-open' : ''}`}
            aria-label={tr("Điều hướng chính")}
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
            title={tr("Mở bản đồ số các điểm đến trên đảo")}
          >{tr("Bản đồ số")}</a>

          <button
            type="button"
            className="editorial-nav__menu-btn"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-expanded={mobileNavOpen}
            aria-label={mobileNavOpen ? tr("Đóng menu điều hướng") : tr("Mở menu điều hướng")}
          >
            {mobileNavOpen ? <X size={18} strokeWidth={1.8} /> : <Menu size={18} strokeWidth={1.8} />}
          </button>
        </div>
      </header>

      <FieldMotion />
      <CinematicHero onExplore={() => scrollToSection('opening-essay')} onChapter={scrollToSection} />

      {/* CONTINUOUS MARAUDER'S MAP BAREFOOT WALK STAGE: ACT 2 (ESSAY) -> ALL OF ACT 3 */}
      <div className="journey-walk-stage">
        <div className="hero-mobile-highlights" aria-label={tr("Điểm nhấn khám phá nhanh trên đảo")}>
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



        <IslandPrologue onExplore={() => scrollToSection('canh-quan')} />

        {/* ACT 3: CLEAN UNOBSTRUCTED STICKY SPLIT SCROLLYTELLING */}
        <LandscapeIntro />
        <JourneyAtlas onStory={scrollToSection} onScrollTo={(top) => {
          tourStopRef.current?.();
          if (lenisRef.current) lenisRef.current.scrollTo(top, { duration: 1.1 });
          else window.scrollTo({ top, behavior: 'smooth' });
        }} />
        <section className="story-split" aria-label={tr("Hành trình trong ngày trên đảo")}>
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
                  <span className="story-photo-stamp" aria-hidden="true">LS / 0{idx + 1} <i /> {chapter.time}</span>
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
                <p className="story-step__folio" aria-hidden="true">LS / 0{idx + 1} · FIELD NOTES</p>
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

                {chapter.paragraphs.slice(0, 2).map((text, pIdx) => (
                  <p key={pIdx} className="story-step__prose">
                    {text}
                  </p>
                ))}
                {chapter.paragraphs.length > 2 && (
                  <details className="story-step__reading" onToggle={() => requestAnimationFrame(() => ScrollTrigger.refresh())}>
                    <summary>{tr("Đọc tiếp ghi chép")} <span aria-hidden="true">＋</span></summary>
                    {chapter.paragraphs.slice(2).map((text, pIdx) => <p key={pIdx} className="story-step__prose">{text}</p>)}
                  </details>
                )}

                <p className="story-step__footnote">{chapter.footnote}</p>
                <ChapterNotes id={chapter.id} />
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* ACT 3B: 3D MULTI-PLANE PARALLAX HISTORICAL TIMELINE */}
      <HistoryStage onScrollToY={scrollToY} />
      <HeritageSources />
      <OysterStory />

      {/* ACT 4: PINNED HORIZONTAL BOAT-DRIFT GALLERY & TRADITIONAL PRINTED PAPER MENU */}
      <section
        id="act-gallery"
        className="gallery-pin-section"
        aria-label={tr("Làng bè và hương vị trên đảo")}
      >
        <div className="gallery-intro-strip">
          <div className="gallery-intro-head">
            <div>
              <span className="chapter-time">{tr("Làng bè sông Chà Và")}</span>
              <h2 className="gallery-heading">{tr("Vị mặn sông nước và nếp đảo cũ")}</h2>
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
        aria-label={tr("Ống kính tư liệu thực địa xã đảo Long Sơn")}
      >
        <div className="archive-lens-inner">
          <div className="archive-lens-header">
            <div>
              <span className="chapter-time">{tr("Ống kính tư liệu thực địa")}</span>
              <h2 className="archive-lens-title">{tr("Sáu khung hình lưu giữ hồn đất đảo")}</h2>
            </div>
            <p className="archive-lens-sub">{tr("Tuyển chọn ảnh tư liệu thực địa về khảo cổ Óc Eo, ghe gỗ Nam Bộ, Nhà Lớn, làng bè Chà Và và hệ sinh thái rừng ngập mặn. Nhấp từng khung phim để xem lớn và đọc chú thích nguồn.")}</p>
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
      <section className="heritage-quote-section" aria-label={tr("Nhịp sống xã đảo")}>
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
            <span className="heritage-quote-source">{tr("Xã đảo Long Sơn")}</span>
          </div>
        </div>
      </section>

      {/* ACT 6: TWILIGHT ATMOSPHERE SHIFT & FULL-BLEED SUNSET */}
      <section
        id="act-sunset"
        className="sunset-section"
        aria-label={tr("Hoàng hôn trên sông Chà Và")}
      >
        <div className="sunset-frame">
          <img
            src="/images/sunset-rafts.jpg"
            alt={tr("Hoàng hôn ánh đồng buông xuống dãy nhà bè ven sông")}
            className="sunset-photo"
          />
          <div className="sunset-vignette" aria-hidden="true" />
          <svg className="sunset-etching" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M-20 ${100+i*17} Q240 ${60+i*17} 490 ${110+i*17} T1020 ${95+i*17}`} />)}
          </svg>

          <div className="sunset-overlay sunset-caption-reveal">
            <div className="sunset-overlay__left">
              <span className="sunset-kicker">{tr("Hoàng hôn trên sông Chà Và")}</span>
              <h2>{tr("Nước đầy lòng sông,")}<br />{tr("đèn nhà bè bắt đầu lên.")}</h2>
            </div>

            <div className="sunset-overlay__right">
              <p>{tr("Khi mặt trời khuất sau triền núi Nứa, mặt nước sông Chà Và chuyển sang sắc đồng trầm lắng. Một ngày trên đảo khép lại bằng nồi cháo hàu nóng hổi giữa tiếng sóng vỗ nhẹ dưới sàn gỗ.")}</p>
              <div className="sunset-moments">
                <span>{tr("17:30 · Ngắm cảnh chiều")}</span>
                <span>{tr("18:15 · Cháo hàu nóng trên bè")}</span>
                <span>{tr("19:00 · Qua cầu Chà Và về phố")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TripBuilder />

      {/* ACT 7: CARTOGRAPHIC ROUTE ATLAS & PRINT TIMETABLE */}
      <section
        id="act-wayfinding"
        className="atlas-section"
        aria-label={tr("Bản đồ đường ra đảo Long Sơn và nhật trình một ngày")}
      >
        <div className="atlas-inner">
          <div className="atlas-header atlas-reveal">
            <div>
              <span className="chapter-time">{tr("Bản đồ đường ra đảo")}</span>
              <h2 className="atlas-title">{tr("Hai giờ xuôi về cửa sông Chà Và")}</h2>
            </div>

            <div className="atlas-route-toggle" role="tablist" aria-label={tr("Chọn tuyến đường")}>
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
                    <span className="atlas-toggle-name">{tr("Đi")} {route.label}</span>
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

            <aside className="atlas-dossier" aria-label={tr("Chi tiết điểm dừng trên đảo")}>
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
                    <span>{tr("Xem trên Sa bàn số 3D")}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                  <a
                    href={activeSpot.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dossier-maps-link"
                  >
                    <span>{tr("Chỉ đường Google Maps")}</span>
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
              <span>{tr("Trải nghiệm tương tác mới")}</span>
            </div>
            <div className="diorama-callout__text">
              <h3>{tr("Sa bàn số 3D & Ánh sáng hoàng hôn Chà Và")}</h3>
              <p>{tr("Xoay 360° quanh mô hình Nhà Lớn, Giồng Lớn, làng bè nổi, núi Nứa, rừng đước có đàn cò bay và cầu Chà Và lên đèn lúc chiều buông.")}</p>
            </div>
            <a href="/ban-do/" className="diorama-callout__cta">
              <span>{tr("Mở Sa bàn số 3D")}</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="print-timetable atlas-reveal">
            <div className="timetable-main">
              <span className="chapter-time">{tr("Nhật trình gợi ý trong ngày")}</span>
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
              <span className="chapter-time">{tr("Ghi chú trước chuyến đi")}</span>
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
                <figcaption>{tr("Sông Chà Và · Sáng nước ròng")}</figcaption>
              </figure>

              <figure className="postcard-print postcard-print--front">
                <img src="/images/nha-lon.jpg" alt="" />
                <figcaption>{tr("Nhà Lớn · Chân núi Nứa")}</figcaption>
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
                  <textPath href="#sealCircleTop" startOffset="6%">{tr("XÃ ĐẢO LONG SƠN · TP. HỒ CHÍ MINH ·")}</textPath>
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
                >{tr("Sông Chà Và")}</text>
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
              <span className="chapter-time">{tr("Bên kia nhịp cầu Chà Và")}</span>
              <h2 className="monograph-closing__headline">{tr("Một buổi sáng rời phố,")}<br />{tr("trưa ngồi nghe sóng vỗ dưới sàn bè.")}</h2>
              <p className="monograph-closing__prose">{tr("Long Sơn không dành cho những chuyến đi vội. Chỉ cần một ngày cuối tuần nắng ráo, ghé khoảng sân gạch tàu Nhà Lớn lúc gió còn mát, ra giữa dòng Chà Và ăn mẻ hàu vừa kéo khỏi lồng, rồi thong thả về lại Sài Gòn khi ánh chiều buông xuống rừng đước.")}</p>

              <nav className="monograph-inline-index" aria-label={tr("Mục lục các chương")}>
                <button type="button" onClick={() => scrollToSection('history-timeline')}>{tr("Lịch sử Long Sơn")}</button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('chapter-nha-lon')}>{tr("Nhà Lớn 1910")}</button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('chapter-be-hau')}>{tr("Làng bè Chà Và")}</button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('chapter-rung-duoc')}>{tr("Rừng đước ngập mặn")}</button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('act-gallery')}>{tr("Thực đơn nhà bè")}</button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('archive-lens')}>{tr("Tư liệu thực địa")}</button>
                <span aria-hidden="true">·</span>
                <button type="button" onClick={() => scrollToSection('act-sunset')}>{tr("Hoàng hôn")}</button>
              </nav>

              <div className="monograph-actions">
                <div className="monograph-action-group">
                  <a href="/ban-do/" className="monograph-primary-link">
                    <span>{tr("Khám phá Sa bàn số 3D & Hoàng hôn")}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                  {/* Diem den: cau Cha Va, cua ngo vao dao (toa do OpenStreetMap way 241414214) */}
                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=10.451889,107.117724"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="monograph-primary-link"
                  >
                    <span>{tr("Dẫn đường Google Maps đến đảo")}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>

                <button
                  type="button"
                  className="monograph-top-link"
                  onClick={() => scrollToSection('top')}
                >
                  <span>{tr("Đọc lại từ đầu trang")}</span>
                  <span aria-hidden="true">↑</span>
                </button>
              </div>

              <div className="monograph-connect">
                <div className="monograph-connect__channels">
                  <span className="monograph-connect__label">{tr("Kết nối & Khảo sát ý kiến")}</span>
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
                      <span>{tr("Khảo sát ý kiến")}</span>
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
                  aria-label={tr("Mở mã QR khảo sát ý kiến du khách")}
                >
                  <img src="/images/khao-sat-qr.png" alt={tr("Mã QR khảo sát ý kiến")} />
                  <span className="survey-qr-card__text">
                    <strong>{tr("Quét mã QR")}</strong>
                    <span>{tr("Khảo sát ý kiến")}</span>
                    <small>{tr("Nhấp để phóng to ↗")}</small>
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
              aria-label={tr("Đóng ảnh tư liệu")}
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
                  <a href={activeArchive.sourceUrl} target="_blank" rel="noopener noreferrer">{tr("Nguồn:")} {activeArchive.credit} ↗
                  </a>
                ) : (
                  <span>{tr("Nguồn:")} {activeArchive.credit}</span>
                )}
              </div>

              <div className="archive-lightbox__nav">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((idx) => (idx - 1 + archiveItems.length) % archiveItems.length)
                  }
                  aria-label={tr("Ảnh trước")}
                >
                  <ChevronLeft size={18} />
                  <span>{tr("Trước")}</span>
                </button>
                <span className="archive-lightbox__counter">
                  {String(lightboxIdx + 1).padStart(2, '0')} / {String(archiveItems.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((idx) => (idx + 1) % archiveItems.length)}
                  aria-label={tr("Ảnh sau")}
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
              aria-label={tr("Đóng mã QR khảo sát")}
            >
              <X size={18} strokeWidth={1.9} />
            </button>
            <span className="survey-qr-modal__kicker">
              Đoàn – Hội Trường Cao đẳng Công nghệ Thủ Đức
            </span>
            <h2 id="surveyQrTitle" className="survey-qr-modal__title">{tr("Khảo sát ý kiến du khách")}</h2>
            <p className="survey-qr-modal__desc">{tr("Dùng camera điện thoại hoặc Zalo quét mã QR bên dưới để tham gia khảo sát.")}</p>
            <div className="survey-qr-modal__frame">
              <img src="/images/khao-sat-qr.png" alt={tr("Mã QR khảo sát ý kiến Long Sơn")} />
            </div>
          </div>
        </div>
      )}

      <ChatAssistant revealAfterHero />
    </div>
  );
}
