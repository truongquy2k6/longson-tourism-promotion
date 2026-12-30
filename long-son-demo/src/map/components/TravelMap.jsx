import { tr } from "../../i18n";
import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  BOUNDARY_URL,
  MAP_HOME_BOUNDS,
  MAP_MAX_BOUNDS,
  TIME_OF_DAY_PALETTES,
  applyMapTimeOfDayTheme,
  buildEditorialMapStyle,
} from '../styles/mapTheme';
import { buildItineraryArcData } from '../services/itineraryStore';
import { buildJourneyLine } from '../services/journeyLine';
import { clusterDestinations } from '../services/clusterUtils';
import { createLongSon3DLayer } from '../services/map3dLayer';
import { getCategoryMeta } from './CategoryIcon';

let pmtilesProtocolRegistered = false;

// Duoi muc zoom nay chi hien nhan cua ghim dang chon/trong lich trinh/dang hover (tranh chong nhan).
const OVERVIEW_ZOOM = 14.3;
const HOME_PADDING = { top: 102, right: 36, bottom: 54, left: 36 };

function getResponsiveHomePadding() {
  if (typeof window !== 'undefined' && window.innerWidth <= 720) {
    return { top: 132, right: 18, bottom: 68, left: 18 };
  }
  return HOME_PADDING;
}

function getResponsiveFocusOffset(active3D) {
  if (typeof window !== 'undefined' && window.innerWidth <= 720) {
    return [0, -72];
  }
  return [56, active3D ? 68 : 40];
}

// Icon lucide (Landmark, Fish, Trees, Sunset, Utensils, Camera) ve truc tiep trong ghim DOM.
const CATEGORY_SVG_PATHS = {
  'di-tich-tam-linh':
    '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
  'lang-be-am-thuc':
    '<path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/><path d="M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4"/><path d="m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98"/>',
  'sinh-thai-canh-quan':
    '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>',
  'cau-ngam-canh':
    '<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
  'an-uong':
    '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  'check-in':
    '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
};

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Procedural canvas water wave & stipple pattern for coastal diorama texture
function createWaterStippleImage() {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(72, 116, 120, 0.16)';
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';

  const drawWave = (ox, oy, w) => {
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.quadraticCurveTo(ox + w * 0.25, oy - 2.2, ox + w * 0.5, oy);
    ctx.quadraticCurveTo(ox + w * 0.75, oy + 2.2, ox + w, oy);
    ctx.stroke();
  };

  drawWave(10, 22, 26);
  drawWave(54, 46, 28);
  drawWave(18, 74, 24);

  ctx.strokeStyle = 'rgba(250, 248, 242, 0.26)';
  ctx.beginPath();
  ctx.moveTo(12, 24.5);
  ctx.lineTo(34, 24.5);
  ctx.moveTo(56, 48.5);
  ctx.lineTo(80, 48.5);
  ctx.stroke();

  ctx.fillStyle = 'rgba(70, 112, 116, 0.12)';
  [
    [44, 16],
    [82, 20],
    [14, 48],
    [40, 62],
    [74, 80],
    [52, 88],
  ].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 1, 0, Math.PI * 2);
    ctx.fill();
  });

  return ctx.getImageData(0, 0, size, size);
}

// Elliptical topographic contour rings around Nui Nua + island diorama labels
function buildNuiNuaCartographyGeoJSON() {
  const cx = 107.090508;
  const cy = 10.455012;
  const makeRing = (rx, ry, wobbleAmp = 0.04, seed = 0) => {
    const pts = [];
    const steps = 40;
    for (let i = 0; i <= steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const w =
        1 + wobbleAmp * Math.sin(a * 3 + seed) + wobbleAmp * 0.6 * Math.cos(a * 5 - seed);
      pts.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]);
    }
    return pts;
  };

  return {
    contours: {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { tier: 'outer' },
          geometry: { type: 'Polygon', coordinates: [makeRing(0.0056, 0.0076, 0.06, 0.5)] },
        },
        {
          type: 'Feature',
          properties: { tier: 'mid' },
          geometry: { type: 'Polygon', coordinates: [makeRing(0.0038, 0.0052, 0.05, 1.1)] },
        },
        {
          type: 'Feature',
          properties: { tier: 'inner' },
          geometry: { type: 'Polygon', coordinates: [makeRing(0.0021, 0.0029, 0.04, 1.9)] },
        },
      ],
    },
    labels: {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { title: 'Vịnh Gành Rái', kind: 'sea' },
          geometry: { type: 'Point', coordinates: [107.068, 10.436] },
        },
        {
          type: 'Feature',
          properties: { title: tr("Sông Chà Và"), kind: 'river' },
          geometry: { type: 'Point', coordinates: [107.1165, 10.4455] },
        },
        {
          type: 'Feature',
          properties: { title: 'XÃ ĐẢO LONG SƠN', kind: 'island' },
          geometry: { type: 'Point', coordinates: [107.0885, 10.4395] },
        },
        {
          type: 'Feature',
          properties: { title: 'Đảo Gò Găng', kind: 'subisland' },
          geometry: { type: 'Point', coordinates: [107.129, 10.438] },
        },
        {
          type: 'Feature',
          properties: { title: '▲ Núi Nứa (Bà Trao) · 183m', kind: 'peak' },
          geometry: { type: 'Point', coordinates: [107.0905, 10.4552] },
        },
      ],
    },
  };
}

function createMarkerNode(item, isSelected, indexNumber, journeyNumber = null) {
  const { color } = getCategoryMeta(item.category);
  const svgPaths =
    CATEGORY_SVG_PATHS[item.category] ||
    '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>';

  const wrapper = document.createElement('button');
  wrapper.type = 'button';
    wrapper.className = `editorial-pin ${isSelected ? 'is-selected' : ''} ${journeyNumber ? 'is-journey-stop' : ''} ${journeyNumber === 3 ? 'is-journey-east' : ''}`;
  wrapper.setAttribute('aria-label', item.name);
  wrapper.style.setProperty('--pin-color', color);

    const formattedIndex = String(journeyNumber || indexNumber).padStart(2, '0');
  wrapper.innerHTML = `
    <span class="editorial-pin__pulse"></span>
    <span class="editorial-pin__badge">
      <svg class="editorial-pin__icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        ${svgPaths}
      </svg>
      <span class="editorial-pin__medallion-num">${journeyNumber ? String(journeyNumber).padStart(2, '0') : formattedIndex}</span>
    </span>
    <span class="editorial-pin__tick" aria-hidden="true"></span>
    <span class="editorial-pin__route-step" aria-hidden="true"></span>
    <span class="editorial-pin__checkin-mark" aria-hidden="true">✓</span>
    <span class="editorial-pin__label">
      <span class="editorial-pin__index">${formattedIndex}</span>
      <span class="editorial-pin__name">${escapeHtml(item.name)}</span>
    </span>
  `;

  return wrapper;
}

// Original Signature Editorial Brass-Pin & Archival Postcard Flag floating above selected 3D landmark
const ARCHIVE_PHOTO_FALLBACKS = {
  'nha-lon-long-son': '/images/archive/nha-lon-tu-lieu.jpg',
  'di-chi-giong-lon': '/images/archive/oc-eo-tu-lieu.jpg',
  'lang-be-song-cha-va': '/images/archive/lang-be-tu-lieu.jpg',
  'nui-nua': '/images/archive/dao-long-son-tu-lieu.jpg',
  'rung-duoc-ngap-man': '/images/archive/rung-duoc-tu-lieu.jpg',
  'cau-cha-va': '/images/archive/dao-long-son-tu-lieu.jpg',
  'cau-ba-nanh': '/images/archive/rung-duoc-tu-lieu.jpg',
  'rach-gia': '/images/mangrove-roots.jpg',
  'lang-be-ben-da': '/images/archive/ghe-bau-tu-lieu.jpg',
  'cau-go-gang': '/images/archive/dao-long-son-tu-lieu.jpg',
  'bun-rieu-6-tong': '/images/oyster-dish.jpg',
  'son-thuy-ngu-quan': '/images/be-hau.jpg',
  'oc-ben': '/images/oyster-dish.jpg',
  'lang-be-go-gang': '/images/archive/lang-be-tu-lieu.jpg',
  'be-ca-nam-thang': '/images/archive/ghe-bau-tu-lieu.jpg',
  'long-son-co-tu': '/images/nha-lon-gate.jpg',
  'dinh-long-son': '/images/archive/nha-lon-tu-lieu.jpg',
  'den-tho-liet-si-long-son': '/images/nha-lon.jpg',
};

function createPostcardFlagNode(item, indexNumber, onOpen, onOrbit) {
  const meta = getCategoryMeta(item.category);
  const formattedIndex = String(indexNumber).padStart(2, '0');
  const kicker = `${formattedIndex} · ${item.categoryLabel || meta.label}`;
  const thumbSrc =
    item.coverImage && item.coverImage !== '/covers/longson-default.svg'
      ? item.coverImage
      : ARCHIVE_PHOTO_FALLBACKS[item.id] || '/covers/longson-default.svg';

  const el = document.createElement('div');
  el.className = 'brass-flag';
  el.style.setProperty('--flag-color', meta.color);
  el.innerHTML = `
    <div class="brass-flag__card">
      <span class="brass-flag__ribbon" aria-hidden="true"></span>
      <span class="brass-flag__rivet" aria-hidden="true"></span>
      <div class="brass-flag__body">
        <button type="button" class="brass-flag__thumb-btn" aria-label="Đọc hồ sơ ${escapeHtml(item.name)}">
          <img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(item.name)}" />
        </button>
        <div class="brass-flag__meta">
          <span class="brass-flag__kicker">${escapeHtml(kicker)}</span>
          <strong class="brass-flag__title">${escapeHtml(item.name)}</strong>
          <div class="brass-flag__actions">
            <button type="button" class="brass-flag__btn brass-flag__btn--orbit" aria-label="Xoay 360 độ quanh ${escapeHtml(item.name)}">
              <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>
              </svg>
              <span>Xoay 360°</span>
            </button>
            <button type="button" class="brass-flag__btn brass-flag__btn--open" aria-label="Mở hồ sơ ${escapeHtml(item.name)}">
              <span>Hồ sơ →</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    <span class="brass-flag__stem" aria-hidden="true">
      <span class="brass-flag__tip"></span>
    </span>
  `;

  const img = el.querySelector('img');
  if (img) {
    img.addEventListener('error', () => {
      img.src = '/covers/longson-default.svg';
    });
  }

  const openTriggers = el.querySelectorAll('.brass-flag__thumb-btn, .brass-flag__btn--open');
  openTriggers.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      if (onOpen) onOpen(item.id);
    });
  });

  const orbitBtn = el.querySelector('.brass-flag__btn--orbit');
  if (orbitBtn) {
    orbitBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      if (onOrbit) onOrbit(item);
    });
  }

  return el;
}

function createDraftPinNode() {
  const el = document.createElement('div');
  el.className = 'draft-pin';
  el.innerHTML = `
    <span class="draft-pin__ring"></span>
    <span class="draft-pin__core"></span>
    <span class="draft-pin__caption">Điểm đang chọn</span>
  `;
  return el;
}

function createRouteArrowImage() {
  const size = 28;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.translate(size / 2, size / 2);
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(7, 6);
  ctx.lineTo(0, 2.5);
  ctx.lineTo(-7, 6);
  ctx.closePath();

  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#F5F1E8';
  ctx.stroke();

  ctx.fillStyle = '#9C422B';
  ctx.fill();

  return ctx.getImageData(0, 0, size, size);
}

function createClusterNode(cluster, hasSelected, hasRouteItem) {
  const wrapper = document.createElement('button');
  wrapper.type = 'button';
  wrapper.className = `cluster-pin ${hasSelected ? 'has-selected' : ''} ${
    hasRouteItem ? 'has-route' : ''
  }`;
  wrapper.setAttribute('aria-label', `${cluster.count} địa điểm trong khu vực`);
  wrapper.title = `${cluster.count} địa điểm`;

  wrapper.innerHTML = `
    <span class="cluster-pin__ring"></span>
    <span class="cluster-pin__badge">${cluster.count}</span>
  `;

  return wrapper;
}

export default function TravelMap({
  destinations,
  allDestinations,
  selectedId,
  mode,
  is3D = true,
  timeOfDay = 'day',
  orbitSignal = 0,
  onTriggerOrbit,
  onToggle3D,
  onChangeTimeOfDay,
  onOpenArticle,
  draftCoords,
  itineraryItems = [],
  journeyItems = [],
  journeyMode = false,
  checkedInIds = [],
  onSelectMarker,
  onPickLocation,
  recenterSignal,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layer3dRef = useRef(null);
  const markersRef = useRef([]);
  const flagMarkerRef = useRef(null);
  const draftMarkerRef = useRef(null);
  const orbitRafRef = useRef(null);
  const modeRef = useRef(mode);
  const is3DRef = useRef(is3D);
  const timeOfDayRef = useRef(timeOfDay);
  const itineraryItemsRef = useRef(itineraryItems);
  const journeyItemsRef = useRef(journeyItems);
  const selectedIdRef = useRef(selectedId);
  const onPickRef = useRef(onPickLocation);
  const onSelectRef = useRef(onSelectMarker);
  const onOpenArticleRef = useRef(onOpenArticle);
  const onTriggerOrbitRef = useRef(onTriggerOrbit);

  const [currentZoom, setCurrentZoom] = useState(13);
  const [bearing, setBearing] = useState(-14);
  const [pitch, setPitch] = useState(is3D ? 48 : 0);
  const [legendOpen, setLegendOpen] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  modeRef.current = mode;
  is3DRef.current = is3D;
  timeOfDayRef.current = timeOfDay;
  itineraryItemsRef.current = itineraryItems;
  journeyItemsRef.current = journeyItems;
  selectedIdRef.current = selectedId;
  onPickRef.current = onPickLocation;
  onSelectRef.current = onSelectMarker;
  onOpenArticleRef.current = onOpenArticle;
  onTriggerOrbitRef.current = onTriggerOrbit;

  const masterList = allDestinations?.length ? allDestinations : destinations;
  const journeyOrder = useMemo(() => new Map(journeyItems.map((item, i) => [item.id, i + 1])), [journeyItems]);

  const cancelOrbit = () => {
    if (orbitRafRef.current) {
      window.cancelAnimationFrame(orbitRafRef.current);
      orbitRafRef.current = null;
    }
  };

  const clusteredEntries = useMemo(() => {
    const preserveIds = new Set(itineraryItems.map((i) => i.id));
    journeyItems.forEach((item) => preserveIds.add(item.id));
    if (selectedId) preserveIds.add(selectedId);
    return clusterDestinations(destinations, mode === 'admin' ? 18 : currentZoom, {
      radiusPx: 38,
      maxClusterZoom: 13.5,
      preserveIds,
    });
  }, [destinations, currentZoom, mode, itineraryItems, selectedId, journeyItems]);

  useEffect(() => {
    if (!containerRef.current) return undefined;

    if (!pmtilesProtocolRegistered) {
      const protocol = new Protocol();
      maplibregl.addProtocol('pmtiles', protocol.tile);
      pmtilesProtocolRegistered = true;
    }

    const origin = window.location.origin;
    const initial3D = is3DRef.current && modeRef.current === 'explore';
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildEditorialMapStyle(origin),
      bounds: MAP_HOME_BOUNDS,
      fitBoundsOptions: {
        padding: getResponsiveHomePadding(),
        pitch: initial3D ? 58 : 0,
        bearing: initial3D ? -16 : 0,
      },
      minZoom: 11.9,
      maxZoom: 17.5,
      maxPitch: 68,
      dragRotate: true,
      pitchWithRotate: true,
      touchZoomRotate: true,
      touchPitch: true,
      antialias: true,
      maxBounds: MAP_MAX_BOUNDS,
      attributionControl: false,
    });

    setCurrentZoom(map.getZoom());
    setBearing(map.getBearing());
    setPitch(map.getPitch());

    map.on('zoomend', () => setCurrentZoom(map.getZoom()));
    map.on('rotate', () => setBearing(map.getBearing()));
    map.on('pitch', () => setPitch(map.getPitch()));
    map.on('dragstart', cancelOrbit);
    map.on('wheel', cancelOrbit);
    map.on('touchstart', cancelOrbit);

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-left'
    );

    map.on('load', () => {
      // 1. Procedural water wave & stipple pattern overlay
      const waterImg = createWaterStippleImage();
      if (waterImg && !map.hasImage('nautical-water-stipple')) {
        map.addImage('nautical-water-stipple', waterImg);
      }
      if (map.getLayer('water') && !map.getLayer('nautical-water-pattern')) {
        const layersList = map.getStyle()?.layers || [];
        const waterIdx = layersList.findIndex((l) => l.id === 'water');
        const afterWaterId = layersList[waterIdx + 1]?.id;
        map.addLayer(
          {
            id: 'nautical-water-pattern',
            type: 'fill',
            source: 'protomaps',
            'source-layer': 'water',
            paint: {
              'fill-pattern': 'nautical-water-stipple',
              'fill-opacity': 0.76,
            },
          },
          afterWaterId
        );
      }

      // 2. Topographic contours on Nui Nua + island diorama labels
      const cartography = buildNuiNuaCartographyGeoJSON();
      const defaultFont =
        map.getStyle()?.layers?.find((l) => l.layout?.['text-font'])?.layout['text-font'] || [
          'Noto Sans Regular',
        ];

      if (!map.getSource('nui-nua-contours')) {
        map.addSource('nui-nua-contours', {
          type: 'geojson',
          data: cartography.contours,
        });
        const firstRoadId = map
          .getStyle()
          ?.layers?.find((l) => l.id.includes('roads') || l.id.includes('highway'))?.id;

        map.addLayer(
          {
            id: 'nui-nua-reserve-fill',
            type: 'fill',
            source: 'nui-nua-contours',
            paint: {
              'fill-color': [
                'match',
                ['get', 'tier'],
                'inner',
                '#A9CE8F',
                'mid',
                '#B6D89D',
                '#C3E0AD',
              ],
              'fill-opacity': 0.48,
            },
          },
          firstRoadId
        );

        map.addLayer(
          {
            id: 'nui-nua-contour-lines',
            type: 'line',
            source: 'nui-nua-contours',
            paint: {
              'line-color': '#6F925D',
              'line-width': 1.15,
              'line-dasharray': [3, 2.5],
              'line-opacity': 0.56,
            },
          },
          firstRoadId
        );
      }

      if (!map.getSource('nautical-chart-labels')) {
        map.addSource('nautical-chart-labels', {
          type: 'geojson',
          data: cartography.labels,
        });
        map.addLayer({
          id: 'nautical-chart-labels-layer',
          type: 'symbol',
          source: 'nautical-chart-labels',
          layout: {
            'text-field': ['get', 'title'],
            'text-font': defaultFont,
            'text-size': [
              'match',
              ['get', 'kind'],
              'sea',
              15.5,
              'island',
              13,
              'river',
              13,
              'subisland',
              12.5,
              11,
            ],
            'text-letter-spacing': [
              'match',
              ['get', 'kind'],
              'island',
              0.2,
              'sea',
              0.05,
              0.03,
            ],
            'text-allow-overlap': false,
          },
          paint: {
            'text-color': [
              'match',
              ['get', 'kind'],
              'sea',
              '#345D61',
              'river',
              '#345D61',
              'peak',
              '#415C37',
              '#463D31',
            ],
            'text-halo-color': [
              'match',
              ['get', 'kind'],
              'sea',
              'rgba(216, 234, 235, 0.85)',
              'river',
              'rgba(216, 234, 235, 0.85)',
              'rgba(244, 236, 224, 0.9)',
            ],
            'text-halo-width': 1.6,
            'text-opacity': 0.88,
          },
        });
      }

      // 3. Ranh gioi xa Long Son (OSM)
      fetch(BOUNDARY_URL)
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
        .then((boundary) => {
          if (!mapRef.current || map.getSource('commune-boundary')) return;
          const ring = boundary.features?.[0]?.geometry?.coordinates?.[0];
          if (!ring) return;
          const [[minLng, minLat], [maxLng, maxLat]] = MAP_MAX_BOUNDS;
          const outer = [
            [minLng - 0.2, minLat - 0.2],
            [maxLng + 0.2, minLat - 0.2],
            [maxLng + 0.2, maxLat + 0.2],
            [minLng - 0.2, maxLat + 0.2],
            [minLng - 0.2, minLat - 0.2],
          ];
          const beforeId = map.getLayer('itinerary-route-casing')
            ? 'itinerary-route-casing'
            : undefined;
          map.addSource('commune-mask', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: { type: 'Polygon', coordinates: [outer, ring] },
            },
          });
          map.addLayer(
            {
              id: 'commune-mask-fill',
              type: 'fill',
              source: 'commune-mask',
              paint: { 'fill-color': '#D8DDD2', 'fill-opacity': 0.72 },
            },
            beforeId
          );
          map.addSource('commune-boundary', { type: 'geojson', data: boundary });
          map.addLayer(
            {
              id: 'commune-boundary-line',
              type: 'line',
              source: 'commune-boundary',
              paint: {
                'line-color': '#9C4E35',
                'line-width': 2.1,
                'line-dasharray': [4, 2.5],
                'line-opacity': 0.72,
              },
            },
            beforeId
          );
          applyMapTimeOfDayTheme(map, timeOfDayRef.current);
        })
        .catch((error) => console.warn('Không tải được ranh giới xã:', error.message));

      // 4. Itinerary route layers
      const arrowImg = createRouteArrowImage();
      if (arrowImg && !map.hasImage('route-arrow')) {
        map.addImage('route-arrow', arrowImg);
      }

      const initialRoute = buildItineraryArcData(
        modeRef.current === 'explore' ? itineraryItemsRef.current : []
      );

      map.addSource('itinerary-route', {
        type: 'geojson',
        data: initialRoute.arcs,
      });

      map.addLayer({
        id: 'itinerary-route-casing',
        type: 'line',
        source: 'itinerary-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#F5F1E8',
          'line-width': 4.5,
          'line-opacity': 0.85,
        },
      });

      map.addLayer({
        id: 'itinerary-route-line',
        type: 'line',
        source: 'itinerary-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#9C422B',
          'line-width': 2.2,
          'line-dasharray': [2.5, 2],
          'line-opacity': 0.88,
        },
      });

      map.addSource('itinerary-route-arrows', {
        type: 'geojson',
        data: initialRoute.arrows,
      });

      map.addLayer({
        id: 'itinerary-route-arrow-layer',
        type: 'symbol',
        source: 'itinerary-route-arrows',
        layout: {
          'icon-image': 'route-arrow',
          'icon-size': 0.9,
          'icon-rotate': ['get', 'bearing'],
          'icon-rotation-alignment': 'map',
          'icon-allow-overlap': true,
          'icon-ignore-placement': true,
        },
      });

      // 4b. Extruded real OSM buildings in 3D mode for island neighborhood depth
      if (!map.getLayer('buildings-3d-extrusion')) {
        const pal = TIME_OF_DAY_PALETTES[timeOfDayRef.current] || TIME_OF_DAY_PALETTES.day;
        const firstLabelId = map.getStyle()?.layers?.find((l) => l.type === 'symbol')?.id;
        map.addLayer(
          {
            id: 'buildings-3d-extrusion',
            type: 'fill-extrusion',
            source: 'protomaps',
            'source-layer': 'buildings',
            minzoom: 12.2,
            paint: {
              'fill-extrusion-color': pal.buildings,
              'fill-extrusion-height': [
                'coalesce',
                ['get', 'height'],
                ['*', ['coalesce', ['get', 'levels'], 2], 4.2],
                8,
              ],
              'fill-extrusion-base': ['coalesce', ['get', 'min_height'], 0],
              'fill-extrusion-opacity': is3DRef.current && modeRef.current === 'explore' ? 0.82 : 0,
              'fill-extrusion-vertical-gradient': true,
            },
          },
          firstLabelId
        );
      }

      // 5. Upgraded Living 3D Island Diorama Layer
      const custom3D = createLongSon3DLayer(timeOfDayRef.current);
      custom3D.setVisible(is3DRef.current && modeRef.current === 'explore');
      layer3dRef.current = custom3D;
      map.addLayer(custom3D);
      map.addSource('island-journey', { type: 'geojson', data: buildJourneyLine(journeyItemsRef.current) });
      map.addLayer({ id: 'island-journey-outline', type: 'line', source: 'island-journey',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#704729', 'line-width': 7, 'line-opacity': .8 } });
      map.addLayer({ id: 'island-journey-line', type: 'line', source: 'island-journey',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': '#f6c65c', 'line-width': 4, 'line-opacity': 1 } });
      applyMapTimeOfDayTheme(map, timeOfDayRef.current);
      setMapReady(true);
    });

    map.on('click', (event) => {
      cancelOrbit();
      if (modeRef.current === 'admin' && onPickRef.current) {
        onPickRef.current({
          lat: Number(event.lngLat.lat.toFixed(6)),
          lng: Number(event.lngLat.lng.toFixed(6)),
        });
      }
    });

    mapRef.current = map;

    return () => {
      cancelOrbit();
      markersRef.current.forEach(({ marker }) => marker.remove());
      markersRef.current = [];
      if (flagMarkerRef.current) {
        flagMarkerRef.current.remove();
        flagMarkerRef.current = null;
      }
      if (draftMarkerRef.current) {
        draftMarkerRef.current.remove();
        draftMarkerRef.current = null;
      }
      layer3dRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Dynamically sync Time-of-Day atmosphere to MapLibre base theme & Three.js lighting rig
  useEffect(() => {
    const map = mapRef.current;
    if (map) {
      applyMapTimeOfDayTheme(map, timeOfDay);
    }
    layer3dRef.current?.setTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  // Update cursor style and 3D camera pitch when switching between Explore 3D/2D and Admin mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    cancelOrbit();
    map.getCanvas().style.cursor = mode === 'admin' ? 'crosshair' : '';
    const active3D = is3D && mode === 'explore';
    layer3dRef.current?.setVisible(active3D);
    if (map.getLayer('buildings-3d-extrusion')) {
      map.setPaintProperty('buildings-3d-extrusion', 'fill-extrusion-opacity', active3D ? 0.82 : 0);
    }
    map.easeTo({
      pitch: active3D ? 58 : 0,
      bearing: active3D ? -16 : 0,
      duration: 650,
    });
  }, [mode, is3D]);

  // Smoothly transition map palette, 3D sun lighting, sunset lanterns & extruded buildings
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    applyMapTimeOfDayTheme(map, timeOfDay);
    layer3dRef.current?.setTimeOfDay(timeOfDay);
    if (map.getLayer('buildings-3d-extrusion')) {
      const pal = TIME_OF_DAY_PALETTES[timeOfDay] || TIME_OF_DAY_PALETTES.day;
      map.setPaintProperty('buildings-3d-extrusion', 'fill-extrusion-color', pal.buildings);
    }
  }, [timeOfDay]);

  // Nut "Toan canh": dua ban do ve khung nhin ca dao
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !recenterSignal) return;
    cancelOrbit();
    const active3D = is3DRef.current && modeRef.current === 'explore';
    map.fitBounds(MAP_HOME_BOUNDS, {
      padding: getResponsiveHomePadding(),
      pitch: active3D ? 58 : 0,
      bearing: active3D ? -16 : 0,
      duration: 780,
    });
  }, [recenterSignal]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.getSource('island-journey')?.setData(buildJourneyLine(journeyItems));
    if (!journeyMode || journeyItems.length < 2 || selectedIdRef.current) return;
    const bounds = new maplibregl.LngLatBounds();
    journeyItems.forEach((item) => bounds.extend([item.lng, item.lat]));
    const mobile = window.innerWidth <= 760;
    const compact = window.innerWidth <= 960;
    map.fitBounds(bounds, {
      padding: compact ? { top: mobile ? 100 : 75, bottom: mobile ? 240 : 280, left: 30, right: 65 }
        : { top: 80, bottom: 75, left: 415, right: 150 },
      pitch: is3DRef.current ? 52 : 0, bearing: is3DRef.current ? -12 : 0, maxZoom: 14.5,
      duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900,
    });
  }, [journeyItems, journeyMode, selectedId, mapReady]);

  // Smooth 360° camera orbit around selected landmark (or island center)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !orbitSignal || modeRef.current !== 'explore') return;
    cancelOrbit();

    const target =
      (selectedId &&
        (masterList.find((d) => d.id === selectedId) ||
          destinations.find((d) => d.id === selectedId))) ||
      null;

    if (!is3DRef.current) {
      layer3dRef.current?.setVisible(true);
    }

    const center = target ? [target.lng, target.lat] : [107.096, 10.455];
    const startBearing = map.getBearing();
    const targetPitch = target ? 58 : 50;
    const targetZoom = target ? Math.max(map.getZoom(), 15.25) : 13.4;

    const orbitOffset =
      target && typeof window !== 'undefined' && window.innerWidth <= 720
        ? [0, -72]
        : target
          ? [48, 52]
          : [0, 0];

    map.easeTo({
      center,
      pitch: targetPitch,
      zoom: targetZoom,
      offset: orbitOffset,
      duration: 420,
    });

    const durationMs = 5200;
    const startTs = performance.now() + 420;

    const step = (now) => {
      if (!mapRef.current || modeRef.current !== 'explore') {
        orbitRafRef.current = null;
        return;
      }
      if (now < startTs) {
        orbitRafRef.current = window.requestAnimationFrame(step);
        return;
      }
      const p = Math.min(1, (now - startTs) / durationMs);
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      mapRef.current.jumpTo({
        center,
        zoom: targetZoom,
        pitch: targetPitch,
        bearing: startBearing + eased * 360,
        offset: orbitOffset,
      });
      if (p < 1) {
        orbitRafRef.current = window.requestAnimationFrame(step);
      } else {
        orbitRafRef.current = null;
      }
    };

    orbitRafRef.current = window.requestAnimationFrame(step);
  }, [orbitSignal]);

  // Fly camera to selected destination
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    cancelOrbit();
    const idx = masterList.findIndex((d) => d.id === selectedId);
    const found = idx >= 0 ? masterList[idx] : destinations.find((d) => d.id === selectedId);
    if (!found) return;

    const active3D = is3DRef.current && modeRef.current === 'explore';
    const isClustered = clusteredEntries.some(
      (entry) =>
        entry.type === 'cluster' &&
        entry.items.some((item) => item.id === selectedId)
    );

    const focusOffset = modeRef.current === 'explore'
      ? (journeyMode && window.innerWidth > 720 ? [-150, -20] : getResponsiveFocusOffset(active3D)) : [0, 0];

    if (active3D || isClustered) {
      map.flyTo({
        center: [found.lng, found.lat],
        zoom: Math.max(map.getZoom(), active3D ? 15.15 : 14.6),
        pitch: active3D ? 60 : 0,
        bearing: active3D ? -16 + ((idx >= 0 ? idx : 0) % 4) * 10 : 0,
        offset: focusOffset,
        duration: active3D ? 1100 : 520,
        essential: true,
      });
    } else {
      map.easeTo({
        center: [found.lng, found.lat],
        offset: focusOffset,
        duration: 450,
      });
    }
  }, [selectedId, destinations, masterList, journeyMode]);

  // Render single pins and auto-grouped cluster pins anchored strictly at center
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach(({ marker }) => marker.remove());
    markersRef.current = [];

    const routeSet = new Set(itineraryItems.map((i) => i.id));
    const masterIndexMap = new Map(masterList.map((item, idx) => [item.id, idx + 1]));

    clusteredEntries.forEach((entry) => {
      if (entry.type === 'cluster') {
        const hasSelected = entry.items.some((i) => i.id === selectedId);
        const hasRouteItem = entry.items.some((i) => routeSet.has(i.id));
        const node = createClusterNode(entry, hasSelected, hasRouteItem);

        node.addEventListener('click', (event) => {
          event.stopPropagation();
          const [[minLng, minLat], [maxLng, maxLat]] = entry.bounds;
          if (Math.abs(maxLng - minLng) < 0.0002 && Math.abs(maxLat - minLat) < 0.0002) {
            map.flyTo({
              center: [entry.lng, entry.lat],
              zoom: Math.max(map.getZoom() + 1.4, 14.8),
              duration: 500,
            });
          } else {
            map.fitBounds(entry.bounds, {
              padding: 95,
              maxZoom: 15.5,
              duration: 520,
            });
          }
        });

        const marker = new maplibregl.Marker({
          element: node,
          anchor: 'center',
        })
          .setLngLat([entry.lng, entry.lat])
          .addTo(map);

        markersRef.current.push({ id: entry.key, isCluster: true, node, marker });
        return;
      }

      const { item, indexNumber } = entry;
      const displayIdx = masterIndexMap.get(item.id) || indexNumber;
      const node = createMarkerNode(item, item.id === selectedId, displayIdx, journeyOrder.get(item.id));
      node.addEventListener('click', (event) => {
        event.stopPropagation();
        cancelOrbit();
        if (onSelectRef.current) {
          onSelectRef.current(item);
        }
      });

      const marker = new maplibregl.Marker({
        element: node,
        anchor: 'center',
      })
        .setLngLat([item.lng, item.lat])
        .addTo(map);
      node.setAttribute('aria-label', item.name);

      markersRef.current.push({ id: item.id, isCluster: false, node, marker });
    });
  }, [clusteredEntries, masterList, journeyOrder]);

  // Update active pin visual state without recreating MapLibre Marker instances
  useEffect(() => {
    const checkedSet = checkedInIds instanceof Set ? checkedInIds : new Set(checkedInIds || []);
    markersRef.current.forEach(({ id, isCluster, node }) => {
      if (!isCluster) {
        node.classList.toggle('is-selected', id === selectedId);
        node.classList.toggle('has-plaque', mode === 'explore' && id === selectedId && !journeyMode);
        node.classList.toggle('is-checked-in', checkedSet.has(id));
      }
    });
  }, [selectedId, mode, clusteredEntries, checkedInIds, journeyMode]);

  // Render Original Editorial Brass-Pin & Archival Postcard Flag above [item.lng, item.lat]
  useEffect(() => {
    const map = mapRef.current;
    if (flagMarkerRef.current) {
      flagMarkerRef.current.remove();
      flagMarkerRef.current = null;
    }
    if (!map || mode !== 'explore' || !selectedId || journeyMode) return undefined;

    const idx = masterList.findIndex((d) => d.id === selectedId);
    const found = idx >= 0 ? masterList[idx] : destinations.find((d) => d.id === selectedId);
    if (!found) return undefined;

    const flagNode = createPostcardFlagNode(
      found,
      idx >= 0 ? idx + 1 : 1,
      (id) => onOpenArticleRef.current?.(id),
      () => onTriggerOrbitRef.current?.()
    );

    const marker = new maplibregl.Marker({
      element: flagNode,
      anchor: 'bottom',
      offset: [0, is3D ? -102 : -24],
    })
      .setLngLat([found.lng, found.lat])
      .addTo(map);

    flagMarkerRef.current = marker;

    return () => {
      marker.remove();
      if (flagMarkerRef.current === marker) {
        flagMarkerRef.current = null;
      }
    };
  }, [selectedId, mode, is3D, destinations, masterList, journeyMode]);

  // Update itinerary connecting curve and numbered route badges on pins
  useEffect(() => {
    const orderMap = new Map();
    itineraryItems.forEach((item, idx) => {
      orderMap.set(item.id, idx + 1);
    });

    markersRef.current.forEach(({ id, isCluster, node }) => {
      if (isCluster) return;
      const stepEl = node.querySelector('.editorial-pin__route-step');
      const orderNum = orderMap.get(id);
      if (stepEl) {
        if (orderNum) {
          stepEl.textContent = String(orderNum);
          node.classList.add('is-in-route');
        } else {
          stepEl.textContent = '';
          node.classList.remove('is-in-route');
        }
      }
    });

    const map = mapRef.current;
    if (!map) return;
    const routeData = buildItineraryArcData(mode === 'explore' ? itineraryItems : []);
    const arcSource = map.getSource('itinerary-route');
    if (arcSource) {
      arcSource.setData(routeData.arcs);
    }
    const arrowSource = map.getSource('itinerary-route-arrows');
    if (arrowSource) {
      arrowSource.setData(routeData.arrows);
    }
  }, [itineraryItems, clusteredEntries, mode]);

  // Render Admin draft location pin when picking coordinates
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (draftMarkerRef.current) {
      draftMarkerRef.current.remove();
      draftMarkerRef.current = null;
    }

    if (mode === 'admin' && draftCoords?.lat && draftCoords?.lng) {
      const marker = new maplibregl.Marker({
        element: createDraftPinNode(),
        anchor: 'center',
      })
        .setLngLat([draftCoords.lng, draftCoords.lat])
        .addTo(map);
      draftMarkerRef.current = marker;
    }
  }, [mode, draftCoords]);

  function handleResetNorth() {
    cancelOrbit();
    mapRef.current?.easeTo({ bearing: 0, duration: 480 });
  }

  function handleRotateBy(deltaDeg) {
    cancelOrbit();
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({ bearing: map.getBearing() + deltaDeg, duration: 420 });
  }

  function handleTogglePitch() {
    cancelOrbit();
    if (mode === 'explore' && onToggle3D) {
      onToggle3D();
      return;
    }
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({ pitch: map.getPitch() > 20 ? 0 : 58, duration: 520 });
  }

  function handleZoomIn() {
    cancelOrbit();
    mapRef.current?.zoomIn({ duration: 280 });
  }

  function handleZoomOut() {
    cancelOrbit();
    mapRef.current?.zoomOut({ duration: 280 });
  }

  const active3D = is3D && mode === 'explore' && pitch > 14;

  return (
    <div
      className={`travel-map-wrapper is-mood-${timeOfDay} ${
        active3D ? 'is-3d-active' : ''
      }`}
    >
      <div
        ref={containerRef}
        className={`travel-map-canvas ${currentZoom < OVERVIEW_ZOOM ? 'is-overview' : ''}`}
      />
      <div className="travel-map-paper-grain" aria-hidden="true" />
      <div className="travel-map-sky-mist" aria-hidden="true" />
      <div className="travel-map-atmosphere-tint" aria-hidden="true" />
      <div className="travel-map-vignette" aria-hidden="true" />

      {/* Right-side Diorama Camera Quick Controls */}
      <div className="nautical-cam-controls" role="group" aria-label={tr("Điều khiển góc nhìn sa bàn")}>
        <button
          type="button"
          className="nautical-cam-btn"
          onClick={handleResetNorth}
          title={tr("Hướng chính Bắc")}
          aria-label={tr("Hướng chính Bắc")}
        >
          <svg
            viewBox="0 0 24 24"
            width="17"
            height="17"
            style={{ transform: `rotate(${-bearing}deg)`, transition: 'transform 0.12s linear' }}
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
            <polygon points="12,3.5 14.6,12 12,10.6 9.4,12" fill="#B84B31" />
            <polygon points="12,20.5 14.6,12 12,13.4 9.4,12" fill="#6F6556" />
          </svg>
        </button>
        <button
          type="button"
          className="nautical-cam-btn nautical-cam-btn--rotate"
          onClick={() => handleRotateBy(-35)}
          title={tr("Xoay trái 35°")}
          aria-label={tr("Xoay trái 35 độ")}
        >
          <span aria-hidden="true" className="nautical-cam-glyph">↺</span>
        </button>
        <button
          type="button"
          className="nautical-cam-btn nautical-cam-btn--rotate"
          onClick={() => handleRotateBy(35)}
          title={tr("Xoay phải 35°")}
          aria-label={tr("Xoay phải 35 độ")}
        >
          <span aria-hidden="true" className="nautical-cam-glyph">↻</span>
        </button>
        <button
          type="button"
          className={`nautical-cam-btn ${pitch > 20 ? 'is-pitched' : ''}`}
          onClick={handleTogglePitch}
          title={tr("Đổi góc nghiêng 3D / Phẳng 2D")}
          aria-label={tr("Đổi góc nghiêng 3D hoặc phẳng")}
        >
          <span className="nautical-cam-label">{pitch > 20 ? '3D' : '2D'}</span>
        </button>
        <button
          type="button"
          className="nautical-cam-btn"
          onClick={handleZoomIn}
          title={tr("Phóng to")}
          aria-label={tr("Phóng to sa bàn")}
        >
          <span aria-hidden="true" className="nautical-cam-glyph">+</span>
        </button>
        <button
          type="button"
          className="nautical-cam-btn"
          onClick={handleZoomOut}
          title={tr("Thu nhỏ")}
          aria-label={tr("Thu nhỏ sa bàn")}
        >
          <span aria-hidden="true" className="nautical-cam-glyph">−</span>
        </button>
      </div>

      {/* Bottom-left Compass Rose & Scale Bar (hidden when field-note card covers bottom-left) */}
      {mode === 'explore' && !selectedId && (
        <div className="nautical-compass-wrap" aria-hidden="true">
          <svg
            className="nautical-compass-svg"
            viewBox="0 0 120 120"
            style={{ transform: `rotate(${-bearing}deg)` }}
          >
            <circle cx="60" cy="60" r="46" fill="none" stroke="#5E7373" strokeWidth="1" opacity="0.55" />
            <circle cx="60" cy="60" r="42" fill="none" stroke="#5E7373" strokeWidth="0.7" strokeDasharray="2 3" opacity="0.5" />
            <circle cx="60" cy="60" r="18" fill="none" stroke="#5E7373" strokeWidth="0.8" opacity="0.45" />
            <polygon points="60,60 83,37 66,57" fill="#5E7373" opacity="0.55" />
            <polygon points="60,60 83,83 63,66" fill="#5E7373" opacity="0.55" />
            <polygon points="60,60 37,83 54,63" fill="#5E7373" opacity="0.55" />
            <polygon points="60,60 37,37 57,54" fill="#5E7373" opacity="0.55" />
            <polygon points="60,10 66,54 60,60" fill="#9C422B" opacity="0.88" />
            <polygon points="60,10 54,54 60,60" fill="#FAF6EC" stroke="#5E7373" strokeWidth="0.8" />
            <polygon points="60,110 66,66 60,60" fill="#FAF6EC" stroke="#5E7373" strokeWidth="0.8" />
            <polygon points="60,110 54,66 60,60" fill="#5E7373" opacity="0.7" />
            <polygon points="110,60 66,54 60,60" fill="#5E7373" opacity="0.7" />
            <polygon points="110,60 66,66 60,60" fill="#FAF6EC" stroke="#5E7373" strokeWidth="0.8" />
            <polygon points="10,60 54,66 60,60" fill="#5E7373" opacity="0.7" />
            <polygon points="10,60 54,54 60,60" fill="#FAF6EC" stroke="#5E7373" strokeWidth="0.8" />
            <circle cx="60" cy="60" r="3.2" fill="#FAF6EC" stroke="#5E7373" strokeWidth="1" />
            <text x="60" y="7.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#7C3725">B</text>
            <text x="60" y="118.5" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#536666">N</text>
            <text x="115.5" y="62.5" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#536666">Đ</text>
            <text x="4.5" y="62.5" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#536666">T</text>
          </svg>
          <div className="nautical-scale-bar">
            <div className="nautical-scale-bar__labels">
              <span>0</span>
              <span>1 km</span>
              <span>2 km</span>
            </div>
            <div className="nautical-scale-bar__segments">
              <span />
              <span />
            </div>
          </div>
        </div>
      )}

      {/* Corner Topographic & Diorama Legend */}
      {mode === 'explore' && (
        <aside
          className={`nautical-legend ${legendOpen ? 'is-open' : 'is-collapsed'}`}
          aria-label={tr("Chú giải địa hình sa bàn")}
        >
          <button
            type="button"
            className="nautical-legend__toggle"
            onClick={() => setLegendOpen((prev) => !prev)}
            aria-expanded={legendOpen}
          >
            <span>{tr("CHÚ GIẢI SA BÀN")}</span>
            <span aria-hidden="true">{legendOpen ? '▾' : '▴'}</span>
          </button>
          {legendOpen && (
            <ul className="nautical-legend__list">
              <li>
                <span className="legend-swatch legend-swatch--highway" />
                <span>{tr("Trục đường chính")}</span>
              </li>
              <li>
                <span className="legend-swatch legend-swatch--minor" />
                <span>{tr("Đường nhánh nội đảo")}</span>
              </li>
              <li>
                <span className="legend-swatch legend-swatch--water" />
                <span>{tr("Sông Chà Và & Vịnh biển")}</span>
              </li>
              <li>
                <span className="legend-swatch legend-swatch--forest" />
                <span>{tr("Núi Nứa & Rừng đước")}</span>
              </li>
              <li>
                <span className="legend-swatch legend-swatch--lantern">●</span>
                <span>{tr("Lên đèn lúc Hoàng hôn")}</span>
              </li>
              <li>
                <span className="legend-swatch legend-swatch--peak">▲</span>
                <span>{tr("Đỉnh Núi Nứa (183m)")}</span>
              </li>
            </ul>
          )}
        </aside>
      )}
    </div>
  );
}
