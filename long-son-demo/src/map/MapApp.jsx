import { localize } from '../i18n';
import { tr } from "../i18n";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Box,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  Layers,
  List,
  LocateFixed,
  Pause,
  Play,
  RotateCw,
  Route,
  Search,
  SlidersHorizontal,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Square,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import LanguageSwitch from '../components/LanguageSwitch';
import TravelMap from './components/TravelMap';
import PopupCard from './components/PopupCard';
import ArticleDrawer from './components/ArticleDrawer';
import AdminStudio from './components/AdminStudio';
import ItineraryPanel from './components/ItineraryPanel';
import CheckInPanel from './components/CheckInPanel';
import ChatAssistant from '../components/ChatAssistant';
import { CATEGORY_CONFIG, CategoryIcon } from './components/CategoryIcon';
import { getDestinationDetail, listDestinations } from './services/destinationStore';
import { loadItineraryIds, saveItineraryIds } from './services/itineraryStore';
import {
  loadCheckIns,
  saveCheckIns,
  toggleCheckInEntry,
  updateCheckInNoteEntry,
} from './services/checkinStore';
import { filterDestinations } from './services/clusterUtils';
import { TIME_OF_DAY_MODES } from './styles/mapTheme';
import JourneyDock from './components/JourneyDock';
import { ISLAND_JOURNEY, readJourneyProgress, recordJourneyStop } from '../data/islandJourney';

const TIME_ICON_MAP = {
  dawn: Sunrise,
  day: Sun,
  sunset: Sunset,
};
const EMPTY_JOURNEY = [];

// Synthesize gentle river surf + soft pentatonic ambient coastal breeze via Web Audio API
function createCoastalAmbientAudio() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 1.1);
  master.connect(ctx.destination);

  // 1. Filtered brown/pink noise gentle river surf
  const bufferDuration = 6;
  const sampleRate = ctx.sampleRate;
  const frameCount = sampleRate * bufferDuration;
  const noiseBuffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = noiseBuffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < frameCount; i += 1) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.025 * white) / 1.025;
    const edgeFade =
      i < 4000 ? i / 4000 : i > frameCount - 4000 ? (frameCount - i) / 4000 : 1;
    data[i] = lastOut * 3.1 * edgeFade;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.loop = true;

  const surfFilter = ctx.createBiquadFilter();
  surfFilter.type = 'lowpass';
  surfFilter.frequency.setValueAtTime(290, ctx.currentTime);
  surfFilter.Q.setValueAtTime(0.65, ctx.currentTime);

  const surfGain = ctx.createGain();
  surfGain.gain.setValueAtTime(0.055, ctx.currentTime);

  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.11, ctx.currentTime);

  const lfoFilterDepth = ctx.createGain();
  lfoFilterDepth.gain.setValueAtTime(125, ctx.currentTime);
  lfo.connect(lfoFilterDepth);
  lfoFilterDepth.connect(surfFilter.frequency);

  const lfoGainDepth = ctx.createGain();
  lfoGainDepth.gain.setValueAtTime(0.026, ctx.currentTime);
  lfo.connect(lfoGainDepth);
  lfoGainDepth.connect(surfGain.gain);

  noiseSource.connect(surfFilter);
  surfFilter.connect(surfGain);
  surfGain.connect(master);

  noiseSource.start();
  lfo.start();

  // 2. Warm airy fifth drone (C3 + G3)
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.setValueAtTime(420, ctx.currentTime);
  const padGain = ctx.createGain();
  padGain.gain.setValueAtTime(0.011, ctx.currentTime);
  padFilter.connect(padGain);
  padGain.connect(master);

  const drones = [130.81, 196.0].map((freq) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.connect(padFilter);
    osc.start();
    return osc;
  });

  // 3. Soft Vietnamese pentatonic breeze chimes + distant river bird trill
  const pentatonic = [261.63, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33];
  let noteStep = 0;

  const playBreezeChime = () => {
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const freq =
      pentatonic[(noteStep * 3 + Math.floor(Math.random() * 2)) % pentatonic.length];
    noteStep += 1;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.022, now + 0.75);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 4.1);

    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + 4.2);
  };

  const chimeTimer = window.setInterval(playBreezeChime, 4400);
  const initialChime = window.setTimeout(playBreezeChime, 600);

  let stopped = false;
  return {
    stop() {
      if (stopped) return;
      stopped = true;
      window.clearInterval(chimeTimer);
      window.clearTimeout(initialChime);
      try {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0.0001, now + 0.22);
      } catch {
        // Ignore ramp errors on closing context
      }
      window.setTimeout(() => {
        try {
          noiseSource.stop();
          lfo.stop();
          drones.forEach((d) => d.stop());
        } catch {
          // Ignore already stopped
        }
        ctx.close().catch(() => {});
      }, 250);
    },
  };
}

export default function MapApp() {
  const [destinations, setDestinations] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [mode, setMode] = useState('explore'); // 'explore' | 'admin'
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedSummary, setSelectedSummary] = useState(null);
  const [articleDetail, setArticleDetail] = useState(null);
  const [articleLoading, setArticleLoading] = useState(false);
  const [pickedCoords, setPickedCoords] = useState(null);
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [orbitSignal, setOrbitSignal] = useState(0);
  const [timeOfDay, setTimeOfDay] = useState('day'); // 'dawn' | 'day' | 'sunset'
  const [showDirectory, setShowDirectory] = useState(false);
  const [itineraryIds, setItineraryIds] = useState([]);
  const [showItinerary, setShowItinerary] = useState(false);
  const [checkIns, setCheckIns] = useState({});
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [is3D, setIs3D] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [tourPaused, setTourPaused] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);

  const [hideUi, setHideUi] = useState(false);
  const [journeyMode, setJourneyMode] = useState(() => !window.location.hash.startsWith('#dia-diem/'));
  const [journeyProgress, setJourneyProgress] = useState(readJourneyProgress);
  const soundRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 'Escape' && hideUi) {
        setHideUi(false);
      } else if ((event.key === 'h' || event.key === 'H') && mode === 'explore' && !articleDetail) {
        setHideUi((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hideUi, mode, articleDetail]);

  const stopAmbientSound = useCallback(() => {
    if (soundRef.current) {
      soundRef.current.stop();
      soundRef.current = null;
    }
    setSoundOn(false);
  }, []);

  const handleToggleSound = useCallback(() => {
    if (soundRef.current) {
      stopAmbientSound();
      return;
    }
    const engine = createCoastalAmbientAudio();
    if (engine) {
      soundRef.current = engine;
      setSoundOn(true);
    }
  }, [stopAmbientSound]);

  useEffect(() => {
    return () => {
      if (soundRef.current) {
        soundRef.current.stop();
        soundRef.current = null;
      }
    };
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      const items = localize(await listDestinations());
      setDestinations(items);
      setLoadError('');
      return items;
    } catch (error) {
      setLoadError(error.message || 'Không tải được dữ liệu địa điểm.');
      return [];
    }
  }, []);

  const openArticle = useCallback(async (idOrSlug) => {
    setTourActive(false);
    setArticleLoading(true);
    try {
      const detail = localize(await getDestinationDetail(idOrSlug));
      if (!detail) return;
      setArticleDetail(detail);
      setSelectedSummary(detail);
      window.history.replaceState(null, '', `#dia-diem/${detail.slug}`);
    } finally {
      setArticleLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData().then((items) => {
      const validIds = new Set(items.map((item) => item.id));
      const { ids, fromShareLink } = loadItineraryIds(validIds);
      setItineraryIds(ids);
      setCheckIns(loadCheckIns(validIds));
      if (fromShareLink) {
        setShowItinerary(true);
      }

      const hash = window.location.hash;
      const journeyId = new URLSearchParams(window.location.search).get('journey');
      if (ISLAND_JOURNEY.some((stop) => stop.id === journeyId)) {
        const stop = items.find((item) => item.id === journeyId);
        if (stop) { setJourneyMode(true); setSelectedSummary(stop); }
      }
      if (hash.startsWith('#dia-diem/')) {
        const slug = hash.replace('#dia-diem/', '').trim();
        if (slug) {
          openArticle(slug);
        }
      }
    });
  }, [loadInitialData, openArticle]);

  const filteredDestinations = useMemo(
    () =>
      filterDestinations(destinations, {
        category: activeCategory,
        query: searchQuery,
      }),
    [destinations, activeCategory, searchQuery]
  );

  const journeyItems = useMemo(() => ISLAND_JOURNEY.map((stop) =>
    destinations.find((item) => item.id === stop.id)).filter(Boolean), [destinations]);
  const journeyStops = useMemo(() => ISLAND_JOURNEY.filter((stop) =>
    journeyItems.some((item) => item.id === stop.id)), [journeyItems]);

  useEffect(() => {
    if (journeyMode && selectedSummary && ISLAND_JOURNEY.some((stop) => stop.id === selectedSummary.id)) {
      setJourneyProgress(recordJourneyStop(selectedSummary.id));
    }
  }, [journeyMode, selectedSummary]);

  function changeJourneyMode(enabled) {
    setTourActive(false);
    setJourneyMode(enabled);
    setSelectedSummary(null);
    setActiveCategory('all');
    setSearchQuery('');
    setRecenterSignal((n) => n + 1);
  }

  function selectJourneyStop(id) {
    const item = journeyItems.find((stop) => stop.id === id);
    if (!item) return;
    setTourActive(false);
    setShowDirectory(false);
    setShowItinerary(false);
    setShowCheckIn(false);
    setSelectedSummary(item);
  }

  const itineraryItems = useMemo(() => {
    const byId = new Map(destinations.map((item) => [item.id, item]));
    return itineraryIds.map((id) => byId.get(id)).filter(Boolean);
  }, [destinations, itineraryIds]);

  const checkedInIds = useMemo(
    () => destinations.filter((item) => Boolean(checkIns[item.id])).map((item) => item.id),
    [destinations, checkIns]
  );

  const tourList = journeyMode ? journeyItems : filteredDestinations.length > 0 ? filteredDestinations : destinations;

  const selectedIndexNumber = useMemo(() => {
    if (!selectedSummary) return null;
    const idx = destinations.findIndex((d) => d.id === selectedSummary.id);
    return idx >= 0 ? idx + 1 : null;
  }, [destinations, selectedSummary]);

  const activeTimeMeta = useMemo(
    () => TIME_OF_DAY_MODES.find((m) => m.id === timeOfDay) || TIME_OF_DAY_MODES[1],
    [timeOfDay]
  );

  useEffect(() => {
    if (!tourActive || tourPaused || mode !== 'explore' || !tourList.length) return undefined;
    const safeIdx = tourIndex % tourList.length;
    setSelectedSummary(tourList[safeIdx]);

    const timer = window.setTimeout(() => {
      if (safeIdx + 1 >= tourList.length) {
        setTourActive(false);
        setTourPaused(false);
        setTourIndex(0);
        setSelectedSummary(null);
        setRecenterSignal((n) => n + 1);
      } else {
        setTourIndex(safeIdx + 1);
      }
    }, 4500);

    return () => window.clearTimeout(timer);
  }, [tourActive, tourPaused, tourIndex, mode, tourList]);

  function startOrStopTour() {
    if (tourActive) {
      setTourActive(false);
      setTourPaused(false);
      return;
    }
    if (!tourList.length) return;
    setIs3D(true);
    setShowDirectory(false);
    setShowItinerary(false);
    setShowCheckIn(false);
    setTourIndex(0);
    setTourPaused(false);
    setTourActive(true);
    setSelectedSummary(tourList[0]);
  }

  function stepTour(delta) {
    if (!tourList.length) return;
    const nextIdx = (tourIndex + delta + tourList.length) % tourList.length;
    setTourIndex(nextIdx);
    setSelectedSummary(tourList[nextIdx]);
  }

  function handleTriggerOrbit(item) {
    setTourActive(false);
    setIs3D(true);
    if (item && item.id !== selectedSummary?.id) {
      setSelectedSummary(item);
    }
    setOrbitSignal((n) => n + 1);
  }

  function updateItinerary(nextIds) {
    setItineraryIds(nextIds);
    saveItineraryIds(nextIds);
  }

  function updateCheckIns(nextCheckIns) {
    setCheckIns(nextCheckIns);
    saveCheckIns(nextCheckIns);
  }

  function handleToggleCheckIn(id) {
    updateCheckIns(toggleCheckInEntry(checkIns, id));
  }

  function handleUpdateCheckInNote(id, note) {
    updateCheckIns(updateCheckInNoteEntry(checkIns, id, note));
  }

  function handleResetCheckIns() {
    updateCheckIns({});
  }

  function handleToggleItinerary(id) {
    if (itineraryIds.includes(id)) {
      updateItinerary(itineraryIds.filter((itemId) => itemId !== id));
    } else {
      updateItinerary([...itineraryIds, id]);
    }
  }

  function handleMoveItinerary(fromIndex, toIndex) {
    if (toIndex < 0 || toIndex >= itineraryIds.length) return;
    const next = [...itineraryIds];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    updateItinerary(next);
  }

  function handleCloseArticle() {
    setArticleDetail(null);
    if (window.location.hash.startsWith('#dia-diem/')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }

  function handleSwitchMode(nextMode) {
    setMode(nextMode);
    if (nextMode === 'admin') {
      setTourActive(false);
      stopAmbientSound();
      setArticleDetail(null);
      setShowDirectory(false);
      setShowItinerary(false);
      setShowCheckIn(false);
    } else {
      setPickedCoords(null);
    }
  }

  async function handleAdminSaved(savedItem) {
    const items = await loadInitialData();
    const validIds = new Set(items.map((item) => item.id));
    updateItinerary(itineraryIds.filter((id) => validIds.has(id)));
    const nextCheckIns = Object.fromEntries(
      Object.entries(checkIns).filter(([id]) => validIds.has(id))
    );
    updateCheckIns(nextCheckIns);
    setSelectedSummary(savedItem);
  }

  async function handleAdminDeleted(deletedId) {
    await loadInitialData();
    updateItinerary(itineraryIds.filter((id) => id !== deletedId));
    if (checkIns[deletedId]) {
      const nextCheckIns = { ...checkIns };
      delete nextCheckIns[deletedId];
      updateCheckIns(nextCheckIns);
    }
    if (selectedSummary?.id === deletedId) {
      setSelectedSummary(null);
    }
  }

  return (
    <div
      className={`app-shell app-shell--mood-${timeOfDay} ${hideUi ? 'is-clean-map' : ''}`}
    >
      {hideUi && mode === 'explore' && (
        <button
          type="button"
          className="clean-map-restore-btn"
          onClick={() => setHideUi(false)}
          title={tr("Hiện lại các thanh điều khiển (phím H hoặc Esc)")}
        >
          <Eye size={14} strokeWidth={2} />
          <span>{tr("Hiện giao diện")}</span>
        </button>
      )}
      {/* Signature Top Command Bar — Đoàn – Hội CĐ Công nghệ Thủ Đức · Sa bàn số Long Sơn */}
      <header className="command-bar">
        <div className="command-bar__brand">
          <div className="command-bar__emblems" aria-hidden="true">
            <img src="/images/logo-doan.png" alt="" />
            <img src="/images/logo-hoi.png" alt="" />
          </div>
          <LanguageSwitch />
          <div className="command-bar__titles">
            <h1 className="command-bar__title">{tr("Sa bàn số Long Sơn")}</h1>
            <span className="command-bar__subtitle">{tr("Du lịch cộng đồng ·")} {destinations.length || 6} {tr("không gian di sản & sinh thái")}</span>
          </div>
          <a
            className="command-bar__back"
            href="/"
            title={tr("Về trang kể chuyện Long Sơn")}
          >
            <ArrowLeft size={13} strokeWidth={2.1} />
            <span className="hide-xs">{tr("Về trang kể chuyện")}</span>
          </a>
        </div>

        <div className="command-bar__right">
          <div className="mode-switch" role="tablist" aria-label={tr("Chế độ sử dụng")}>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'explore'}
              className={`mode-switch__btn ${mode === 'explore' ? 'is-active' : ''}`}
              onClick={() => handleSwitchMode('explore')}
            >
              <Layers size={13} strokeWidth={2} />
              <span>{tr("Khám phá")}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'admin'}
              className={`mode-switch__btn ${mode === 'admin' ? 'is-active' : ''}`}
              onClick={() => handleSwitchMode('admin')}
            >
              <ShieldCheck size={13} strokeWidth={2} />
              <span>
                <span className="hide-xs">{tr("Quản trị")} </span>Admin
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className={`workspace ${mode === 'admin' ? 'is-admin-mode' : ''}`}>
        {mode === 'admin' && (
          <AdminStudio
            destinations={destinations}
            pickedCoords={pickedCoords}
            onClearPickedCoords={() => setPickedCoords(null)}
            onFocusDestination={(item) => setSelectedSummary(item)}
            onSaved={handleAdminSaved}
            onDeleted={handleAdminDeleted}
          />
        )}

        <section className={`map-stage ${journeyMode && mode === 'explore' ? 'is-journey-mode' : ''}`} aria-label={tr("Sa bàn số tương tác 3D Long Sơn")}>
          {mode === 'explore' && (
            <div className="diorama-toolbar">
              <div className="diorama-toolbar__left">
                <div className="search-wrap">
                  <div className="search-box">
                    <Search size={14} strokeWidth={2} className="search-box__icon" />
                    <input
                      type="search"
                      className="search-box__input"
                      placeholder={tr("Tìm địa điểm, di tích, làng bè...")}
                      value={searchQuery}
                      onFocus={() => setSearchFocused(true)}
                      onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        if (e.target.value.trim()) { setJourneyMode(false); setSelectedSummary(null); }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && filteredDestinations.length > 0) {
                          setSelectedSummary(filteredDestinations[0]);
                          setSearchFocused(false);
                        }
                      }}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="search-box__clear"
                        onClick={() => setSearchQuery('')}
                        aria-label={tr("Xóa tìm kiếm")}
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  {searchFocused && searchQuery.trim() && (
                    <div
                      className="search-dropdown"
                      role="listbox"
                      aria-label={tr("Kết quả tìm kiếm")}
                    >
                      {filteredDestinations.length === 0 ? (
                        <div className="search-dropdown__empty">{tr("Không tìm thấy địa điểm khớp \"")}{searchQuery.trim()}"
                        </div>
                      ) : (
                        filteredDestinations.slice(0, 6).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            className="search-dropdown__item"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setSelectedSummary(item);
                              setSearchFocused(false);
                            }}
                          >
                            <CategoryIcon category={item.category} size={13} />
                            <span className="search-dropdown__text">
                              <strong>{item.name}</strong>
                              <small>{item.address}</small>
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                <button type="button" className={`journey-mode-toggle ${journeyMode ? 'is-active' : ''}`}
                  aria-pressed={journeyMode} onClick={() => changeJourneyMode(!journeyMode)}>
                  <Route size={15} /> {tr('Tuyến gợi ý')}
                </button>
                <details className="journey-settings">
                  <summary><SlidersHorizontal size={15} /> {tr('Góc nhìn')}</summary>
                  <div className="journey-settings__panel">
                    <div className="journey-settings__label">{tr('Chế độ ánh sáng thời gian trên sa bàn')}</div>
                    {TIME_OF_DAY_MODES.map((m) => {
                      const Icon = TIME_ICON_MAP[m.id] || Sun;
                      return <button type="button" key={m.id} aria-pressed={timeOfDay === m.id}
                        onClick={() => setTimeOfDay(m.id)}><Icon size={15} /> {tr(m.label)}</button>;
                    })}
                    <button type="button" aria-pressed={is3D} onClick={() => setIs3D((v) => !v)}>
                      <Box size={15} /> {is3D ? '3D' : '2D'}
                    </button>
                    <button type="button" aria-pressed={soundOn} onClick={handleToggleSound}>
                      {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />} {tr('Âm thanh sông nước')}
                    </button>
                    <button type="button" onClick={(event) => {
                      startOrStopTour();
                      event.currentTarget.closest('details').open = false;
                    }}>{tourActive ? <Square size={15} /> : <Play size={15} />} {tourActive ? tr('Dừng bay') : tr('Bay quanh đảo')}</button>
                  </div>
                </details>

                <div className="filter-strip" role="group" aria-label={tr("Lọc theo chủ đề")}>
                  <button
                    type="button"
                    className={`filter-pill ${activeCategory === 'all' ? 'is-active' : ''}`}
                    onClick={() => setActiveCategory('all')}
                  >
                    <Compass size={12} strokeWidth={2} />
                    <span>{tr("Tất cả (")}{destinations.length})</span>
                  </button>
                  {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => {
                    const count = destinations.filter((d) => d.category === key).length;
                    if (count === 0) return null;
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`filter-pill ${activeCategory === key ? 'is-active' : ''}`}
                        onClick={() => setActiveCategory(key)}
                      >
                        <CategoryIcon category={key} size={12} />
                        <span>
                          {cfg.label} ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="map-utility-btns">
                <button
                  type="button"
                  className="utility-btn"
                  onClick={() => {
                    setShowDirectory(false);
                    setShowItinerary(false);
                    setShowCheckIn(false);
                    setHideUi(true);
                  }}
                  title={tr("Ẩn toàn bộ thanh công cụ để xem bản đồ rõ nhất (phím H)")}
                >
                  <EyeOff size={13} strokeWidth={2} />
                  <span className="hide-xs">{tr("Ẩn giao diện")}</span>
                </button>
                <button
                  type="button"
                  className="utility-btn"
                  onClick={() => {
                    setTourActive(false);
                    setSelectedSummary(null);
                    setRecenterSignal((n) => n + 1);
                  }}
                  title={tr("Đưa sa bàn về góc nhìn toàn đảo")}
                >
                  <LocateFixed size={13} strokeWidth={2} />
                  <span className="hide-xs">{tr("Toàn đảo")}</span>
                </button>
                <button
                  type="button"
                  className="utility-btn"
                  onClick={() => handleTriggerOrbit(selectedSummary)}
                  title={tr("Xoay 360° quanh điểm đang chọn (hoặc toàn đảo)")}
                >
                  <RotateCw size={13} strokeWidth={2} />
                  <span className="hide-xs">Xoay 360°</span>
                </button>
                <button
                  type="button"
                  className={`utility-btn ${showCheckIn ? 'is-active' : ''} ${
                    checkedInIds.length > 0 ? 'has-checkin-count' : ''
                  }`}
                  onClick={() => {
                    setShowDirectory(false);
                    setShowItinerary(false);
                    setShowCheckIn((prev) => !prev);
                  }}
                >
                  <BadgeCheck size={14} strokeWidth={1.9} />
                  <span>
                    Check-in {checkedInIds.length > 0 ? `(${checkedInIds.length}/${destinations.length})` : ''}
                  </span>
                </button>
                <button
                  type="button"
                  className={`utility-btn ${showItinerary ? 'is-active' : ''} ${
                    itineraryItems.length > 0 ? 'has-route-count' : ''
                  }`}
                  onClick={() => {
                    setShowDirectory(false);
                    setShowCheckIn(false);
                    setShowItinerary((prev) => !prev);
                  }}
                >
                  <Route size={13} strokeWidth={2} />
                  <span>{tr("Lịch trình")} {itineraryItems.length > 0 ? `(${itineraryItems.length})` : ''}
                  </span>
                </button>
                <button
                  type="button"
                  className={`utility-btn ${showDirectory ? 'is-active' : ''}`}
                  onClick={() => {
                    setShowItinerary(false);
                    setShowCheckIn(false);
                    setShowDirectory((prev) => !prev);
                  }}
                >
                  <List size={13} strokeWidth={2} />
                  <span>{tr("Mục lục")}</span>
                </button>
              </div>
            </div>
          )}

          {mode === 'explore' && showDirectory && (
            <aside className="directory-popover" aria-label={tr("Mục lục điểm đến")}>
              <div className="directory-popover__header">
                <span>{destinations.length} {tr("không gian trên sa bàn")}</span>
                <div className="directory-popover__header-right">
                  <small>{filteredDestinations.length} {tr("điểm")}</small>
                  <button
                    type="button"
                    className="icon-btn directory-popover__close"
                    onClick={() => setShowDirectory(false)}
                    aria-label={tr("Đóng mục lục điểm đến")}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
              <ul className="directory-popover__list">
                {filteredDestinations.map((item, idx) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`directory-item ${
                        selectedSummary?.id === item.id ? 'is-selected' : ''
                      }`}
                      onClick={() => {
                        setSelectedSummary(item);
                        setShowDirectory(false);
                      }}
                    >
                      <span className="directory-item__num">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="directory-item__body">
                        <strong>{item.name}</strong>
                        <small>
                          {item.categoryLabel} · {item.distanceLabel}
                        </small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          {mode === 'explore' && (
            <ItineraryPanel
              items={itineraryItems}
              isOpen={showItinerary}
              onClose={() => setShowItinerary(false)}
              onSelectItem={(item) => setSelectedSummary(item)}
              onMoveItem={handleMoveItinerary}
              onRemoveItem={(id) => updateItinerary(itineraryIds.filter((i) => i !== id))}
              onClearAll={() => {
                updateItinerary([]);
                if (window.location.hash.startsWith('#lich-trinh=')) {
                  window.history.replaceState(null, '', window.location.pathname);
                }
              }}
            />
          )}

          {mode === 'explore' && (
            <CheckInPanel
              destinations={destinations}
              checkIns={checkIns}
              isOpen={showCheckIn}
              onClose={() => setShowCheckIn(false)}
              onSelectItem={(item) => setSelectedSummary(item)}
              onToggleCheckIn={handleToggleCheckIn}
              onUpdateNote={handleUpdateCheckInNote}
              onResetAll={handleResetCheckIns}
            />
          )}

          {loadError && (
            <div className="map-load-error" role="alert">
              {loadError} {tr("Hãy tải lại trang.")}</div>
          )}

          <TravelMap
            destinations={mode === 'explore' ? (journeyMode ? journeyItems : filteredDestinations) : destinations}
            allDestinations={destinations}
            journeyItems={journeyMode && mode === 'explore' ? journeyItems : EMPTY_JOURNEY}
            journeyMode={journeyMode && mode === 'explore'}
            selectedId={selectedSummary?.id || null}
            mode={mode}
            is3D={is3D}
            timeOfDay={timeOfDay}
            orbitSignal={orbitSignal}
            onTriggerOrbit={() => handleTriggerOrbit(selectedSummary)}
            onToggle3D={() => setIs3D((prev) => !prev)}
            onChangeTimeOfDay={setTimeOfDay}
            onOpenArticle={openArticle}
            draftCoords={pickedCoords}
            itineraryItems={itineraryItems}
            checkedInIds={checkedInIds}
            onSelectMarker={(item) => {
              setTourActive(false);
              if (window.innerWidth <= 760) {
                setShowDirectory(false);
                setShowItinerary(false);
                setShowCheckIn(false);
              }
              setSelectedSummary(item);
            }}
            onPickLocation={(coords) => setPickedCoords(coords)}
            recenterSignal={recenterSignal}
          />

          {mode === 'explore' && tourActive && tourList.length > 0 && (
            <div className="tour-banner" role="region" aria-label={tr("Điều khiển bay quanh đảo 3D")}>
              <span className="tour-banner__label">{tr("Chặng")} {(tourIndex % tourList.length) + 1}/{tourList.length} ·{' '}
                <strong>{tourList[tourIndex % tourList.length]?.name}</strong>
              </span>
              <div className="tour-banner__actions">
                <button type="button" onClick={() => stepTour(-1)} aria-label={tr("Điểm trước")}>
                  <SkipBack size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setTourPaused((p) => !p)}
                  aria-label={tourPaused ? tr("Tiếp tục bay") : tr("Tạm dừng")}
                >
                  {tourPaused ? <Play size={14} /> : <Pause size={14} />}
                </button>
                <button type="button" onClick={() => stepTour(1)} aria-label={tr("Điểm tiếp theo")}>
                  <SkipForward size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setTourActive(false)}
                  aria-label={tr("Dừng hành trình")}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {mode === 'explore' && !journeyMode && !tourActive && !selectedSummary && (
            <div className="map-3d-hint" aria-hidden="true">
              {tr(activeTimeMeta.caption)} {tr("· Kéo để bay · Chuột phải để xoay 360°")}</div>
          )}

          {/* Bottom-center quick directory pill matching reference nautical chart */}
          {mode === 'explore' && !journeyMode && (
            <button
              type="button"
              className={`nautical-bottom-dock ${showDirectory ? 'is-active' : ''}`}
              onClick={() => {
                setShowItinerary(false);
                setShowCheckIn(false);
                setShowDirectory((prev) => !prev);
              }}
            >
              <ChevronUp size={13} strokeWidth={2.2} />
              <span>{tr("ĐỊA ĐIỂM ·")} {filteredDestinations.length}</span>
            </button>
          )}

          {mode === 'explore' && journeyMode && !tourActive && (
            <JourneyDock stops={journeyStops} selectedId={selectedSummary?.id} explored={journeyProgress}
              onSelect={selectJourneyStop} onShowAll={() => changeJourneyMode(false)} />
          )}

          {mode === 'explore' && (
            <PopupCard
              item={selectedSummary}
              indexNumber={selectedIndexNumber}
              itineraryIndex={
                selectedSummary ? itineraryIds.indexOf(selectedSummary.id) : -1
              }
              checkInEntry={selectedSummary ? checkIns[selectedSummary.id] || null : null}
              onClose={() => setSelectedSummary(null)}
              onOpenArticle={openArticle}
              onToggleItinerary={handleToggleItinerary}
              onOrbit360={handleTriggerOrbit}
              onToggleCheckIn={handleToggleCheckIn}
              journeyStops={journeyStops}
              journeyIndex={journeyMode ? journeyStops.findIndex((stop) => stop.id === selectedSummary?.id) : -1}
              onJourneyStep={(delta) => {
                const index = journeyStops.findIndex((stop) => stop.id === selectedSummary?.id);
                const next = journeyStops[index + delta];
                if (next) selectJourneyStop(next.id);
              }}
            />
          )}
        </section>
      </main>

      <ArticleDrawer
        article={articleDetail}
        loading={articleLoading}
        itineraryIndex={articleDetail ? itineraryIds.indexOf(articleDetail.id) : -1}
        checkInEntry={articleDetail ? checkIns[articleDetail.id] || null : null}
        onClose={handleCloseArticle}
        onToggleItinerary={handleToggleItinerary}
        onToggleCheckIn={handleToggleCheckIn}
        onUpdateCheckInNote={handleUpdateCheckInNote}
      />
      <ChatAssistant destinations={destinations} />
    </div>
  );
}
