import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  BOUNDARY_URL,
  MAP_HOME_BOUNDS,
  MAP_MAX_BOUNDS,
  TIME_OF_DAY_MODES,
  TIME_OF_DAY_PALETTES,
  applyMapTimeOfDayTheme,
  buildEditorialMapStyle,
} from '../styles/mapTheme';
import { buildItineraryArcData } from '../services/itineraryStore';
import { clusterDestinations } from '../services/clusterUtils';
import { createLongSon3DLayer } from '../services/map3dLayer';
import { getCategoryMeta } from './CategoryIcon';

let pmtilesProtocolRegistered = false;

// Duoi muc zoom nay chi hien nhan cua ghim dang chon/trong lich trinh/dang hover (tranh chong nhan).
const OVERVIEW_ZOOM = 14.2;
const HOME_PADDING = { top: 128, right: 64, bottom: 64, left: 64 };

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

// Procedural canvas water wave & stipple pattern for antique nautical chart feel
function createWaterStippleImage() {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);

  // Subtle nautical wave curves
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

  // Soft white shimmer highlight under waves
  ctx.strokeStyle = 'rgba(250, 248, 242, 0.25)';
  ctx.beginPath();
  ctx.moveTo(12, 24.5);
  ctx.lineTo(34, 24.5);
  ctx.moveTo(56, 48.5);
  ctx.lineTo(80, 48.5);
  ctx.stroke();

  // Fine antique chart stipple dots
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

// Build smooth elliptical topographic contour rings around Nui Nua for 2D/3D nautical chart
function buildNuiNuaCartographyGeoJSON() {
  const cx = 107.090508;
  const cy = 10.455012;
  const makeRing = (rx, ry, wobbleAmp = 0.04, seed = 0) => {
    const pts = [];
    const steps = 40;
    for (let i = 0; i <= steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const w = 1 + wobbleAmp * Math.sin(a * 3 + seed) + wobbleAmp * 0.6 * Math.cos(a * 5 - seed);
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
          geometry: { type: 'Polygon', coordinates: [makeRing(0.0052, 0.0072, 0.06, 0.5)] },
        },
        {
          type: 'Feature',
          properties: { tier: 'mid' },
          geometry: { type: 'Polygon', coordinates: [makeRing(0.0036, 0.005, 0.05, 1.1)] },
        },
        {
          type: 'Feature',
          properties: { tier: 'inner' },
          geometry: { type: 'Polygon', coordinates: [makeRing(0.002, 0.0028, 0.04, 1.9)] },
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
          properties: { title: 'Sông Chà Và', kind: 'river' },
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
          properties: { title: '▲ Đỉnh Núi Nứa · 183m', kind: 'peak' },
          geometry: { type: 'Point', coordinates: [107.0905, 10.4552] },
        },
      ],
    },
  };
}

function createMarkerNode(item, isSelected, indexNumber) {
  const { color } = getCategoryMeta(item.category);
  const svgPaths =
    CATEGORY_SVG_PATHS[item.category] ||
    '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>';

  const wrapper = document.createElement('button');
  wrapper.type = 'button';
  wrapper.className = `editorial-pin ${isSelected ? 'is-selected' : ''}`;
  wrapper.setAttribute('aria-label', item.name);
  wrapper.style.setProperty('--pin-color', color);

  const formattedIndex = String(indexNumber).padStart(2, '0');
  wrapper.innerHTML = `
    <span class="editorial-pin__pulse"></span>
    <span class="editorial-pin__badge">
      <svg class="editorial-pin__icon" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        ${svgPaths}
      </svg>
      <span class="editorial-pin__medallion-num">${formattedIndex}</span>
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

// Floating 3D Shield Photo Plaque anchored above selected destination in Explore mode
function createFloatingPlaqueNode(item, indexNumber, onOpen) {
  const meta = getCategoryMeta(item.category);
  const formattedIndex = String(indexNumber).padStart(2, '0');
  const kicker = `${formattedIndex} · ${item.categoryLabel || meta.label}`;

  const el = document.createElement('div');
  el.className = 'nautical-plaque';
  el.innerHTML = `
    <button type="button" class="nautical-plaque__trigger" aria-label="Khám phá chi tiết ${escapeHtml(item.name)}">
      <div class="nautical-plaque__shield">
        <div class="nautical-plaque__shield-inner">
          <img src="${escapeHtml(item.coverImage || '/covers/longson-default.svg')}" alt="${escapeHtml(item.name)}" />
        </div>
      </div>
      <div class="nautical-plaque__banner">
        <span class="nautical-plaque__kicker">${escapeHtml(kicker)}</span>
        <strong class="nautical-plaque__title">${escapeHtml(item.name)}</strong>
      </div>
      <span class="nautical-plaque__cta">KHÁM PHÁ</span>
      <span class="nautical-plaque__stem" aria-hidden="true"></span>
    </button>
  `;

  const img = el.querySelector('img');
  if (img) {
    img.addEventListener('error', () => {
      img.src = '/covers/longson-default.svg';
    });
  }

  const btn = el.querySelector('.nautical-plaque__trigger');
  if (btn) {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      if (onOpen) onOpen(item.id);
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
  onToggle3D,
  timeOfDay = 'day',
  onChangeTimeOfDay,
  onOpenArticle,
  draftCoords,
  itineraryItems = [],
  checkedInIds = [],
  onSelectMarker,
  onPickLocation,
  recenterSignal,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layer3dRef = useRef(null);
  const markersRef = useRef([]);
  const plaqueMarkerRef = useRef(null);
  const draftMarkerRef = useRef(null);
  const modeRef = useRef(mode);
  const is3DRef = useRef(is3D);
  const timeOfDayRef = useRef(timeOfDay);
  const itineraryItemsRef = useRef(itineraryItems);
  const onPickRef = useRef(onPickLocation);
  const onSelectRef = useRef(onSelectMarker);
  const onOpenArticleRef = useRef(onOpenArticle);

  const [currentZoom, setCurrentZoom] = useState(13);
  const [bearing, setBearing] = useState(-14);
  const [pitch, setPitch] = useState(is3D ? 48 : 0);
  const [legendOpen, setLegendOpen] = useState(true);

  modeRef.current = mode;
  is3DRef.current = is3D;
  timeOfDayRef.current = timeOfDay;
  itineraryItemsRef.current = itineraryItems;
  onPickRef.current = onPickLocation;
  onSelectRef.current = onSelectMarker;
  onOpenArticleRef.current = onOpenArticle;

  const masterList = allDestinations?.length ? allDestinations : destinations;

  const clusteredEntries = useMemo(() => {
    const preserveIds = new Set(itineraryItems.map((i) => i.id));
    if (selectedId) preserveIds.add(selectedId);
    return clusterDestinations(destinations, mode === 'admin' ? 18 : currentZoom, {
      radiusPx: 38,
      maxClusterZoom: 13.5,
      preserveIds,
    });
  }, [destinations, currentZoom, mode, itineraryItems, selectedId]);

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
        padding: HOME_PADDING,
        pitch: initial3D ? 48 : 0,
        bearing: initial3D ? -14 : 0,
      },
      minZoom: 11.5,
      maxZoom: 17.5,
      maxPitch: 66,
      dragRotate: true,
      pitchWithRotate: true,
      antialias: true,
      maxBounds: MAP_MAX_BOUNDS,
      attributionControl: false,
    });

    setCurrentZoom(map.getZoom());
    setBearing(map.getBearing());
    setPitch(map.getPitch());

    map.on('zoomend', () => {
      setCurrentZoom(map.getZoom());
    });
    map.on('rotate', () => {
      setBearing(map.getBearing());
    });
    map.on('pitch', () => {
      setPitch(map.getPitch());
    });

    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-left'
    );

    map.on('load', () => {
      // 1. Procedural canvas water wave & stipple pattern overlay on water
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
              'fill-opacity': 0.75,
            },
          },
          afterWaterId
        );
      }

      // 2. Nautical topographic contours on Nui Nua + chart sea/island labels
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
              'line-color': '#7A9B68',
              'line-width': 1.1,
              'line-dasharray': [3, 2.5],
              'line-opacity': 0.52,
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
              16,
              'island',
              13,
              'river',
              13.5,
              'subisland',
              13,
              11,
            ],
            'text-letter-spacing': [
              'match',
              ['get', 'kind'],
              'island',
              0.22,
              'sea',
              0.06,
              0.04,
            ],
            'text-allow-overlap': false,
          },
          paint: {
            'text-color': [
              'match',
              ['get', 'kind'],
              'sea',
              '#3E676B',
              'river',
              '#3E676B',
              'peak',
              '#48633E',
              '#4A4134',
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
            'text-opacity': 0.86,
          },
        });
      }

      // 3. Ranh gioi xa Long Son (OSM): lam mo nhe phan ngoai + duong vien hai do net dut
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
              paint: { 'fill-color': '#F4ECE0', 'fill-opacity': 0.44 },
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
                'line-width': 1.4,
                'line-dasharray': [3, 3],
                'line-opacity': 0.52,
              },
            },
            beforeId
          );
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
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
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
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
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

      // 5. Storybook 3D layer
      const custom3D = createLongSon3DLayer(timeOfDayRef.current);
      custom3D.setVisible(is3DRef.current && modeRef.current === 'explore');
      layer3dRef.current = custom3D;
      map.addLayer(custom3D);
      applyMapTimeOfDayTheme(map, timeOfDayRef.current);
    });

    map.on('click', (event) => {
      if (modeRef.current === 'admin' && onPickRef.current) {
        onPickRef.current({
          lat: Number(event.lngLat.lat.toFixed(6)),
          lng: Number(event.lngLat.lng.toFixed(6)),
        });
      }
    });

    mapRef.current = map;

    return () => {
      markersRef.current.forEach(({ marker }) => marker.remove());
      markersRef.current = [];
      if (plaqueMarkerRef.current) {
        plaqueMarkerRef.current.remove();
        plaqueMarkerRef.current = null;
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

  // Update cursor style and 3D camera pitch when switching between Explore 3D/2D and Admin mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.getCanvas().style.cursor = mode === 'admin' ? 'crosshair' : '';
    const active3D = is3D && mode === 'explore';
    layer3dRef.current?.setVisible(active3D);
    if (map.getLayer('buildings-3d-extrusion')) {
      map.setPaintProperty('buildings-3d-extrusion', 'fill-extrusion-opacity', active3D ? 0.82 : 0);
    }
    map.easeTo({
      pitch: active3D ? 52 : 0,
      bearing: active3D ? -14 : 0,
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
    const active3D = is3DRef.current && modeRef.current === 'explore';
    map.fitBounds(MAP_HOME_BOUNDS, {
      padding: HOME_PADDING,
      pitch: active3D ? 48 : 0,
      bearing: active3D ? -14 : 0,
      duration: 780,
    });
  }, [recenterSignal]);

  // Fly camera to selected destination
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const idx = masterList.findIndex((d) => d.id === selectedId);
    const found = idx >= 0 ? masterList[idx] : destinations.find((d) => d.id === selectedId);
    if (!found) return;

    const active3D = is3DRef.current && modeRef.current === 'explore';
    const isClustered = clusteredEntries.some(
      (entry) =>
        entry.type === 'cluster' &&
        entry.items.some((item) => item.id === selectedId)
    );

    if (active3D || isClustered) {
      map.flyTo({
        center: [found.lng, found.lat],
        zoom: Math.max(map.getZoom(), active3D ? 15.15 : 14.6),
        pitch: active3D ? 56 : 0,
        bearing: active3D ? -16 + ((idx >= 0 ? idx : 0) % 4) * 10 : 0,
        offset: modeRef.current === 'explore' ? [60, 70] : [0, 0],
        duration: active3D ? 1150 : 520,
        essential: true,
      });
    } else {
      map.easeTo({
        center: [found.lng, found.lat],
        offset: modeRef.current === 'explore' ? [60, 40] : [0, 0],
        duration: 450,
      });
    }
  }, [selectedId, destinations, masterList]);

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
        node.setAttribute('aria-label', `${entry.count} địa điểm trong khu vực`);

        markersRef.current.push({ id: entry.key, isCluster: true, node, marker });
        return;
      }

      const { item, indexNumber } = entry;
      const displayIdx = masterIndexMap.get(item.id) || indexNumber;
      const node = createMarkerNode(item, item.id === selectedId, displayIdx);
      node.addEventListener('click', (event) => {
        event.stopPropagation();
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
  }, [clusteredEntries, masterList]);

  // Update active pin visual state without recreating MapLibre Marker instances
  useEffect(() => {
    const checkedSet = checkedInIds instanceof Set ? checkedInIds : new Set(checkedInIds || []);
    markersRef.current.forEach(({ id, isCluster, node }) => {
      if (!isCluster) {
        node.classList.toggle('is-selected', id === selectedId);
        node.classList.toggle('has-plaque', mode === 'explore' && id === selectedId);
        node.classList.toggle('is-checked-in', checkedSet.has(id));
      }
    });
  }, [selectedId, mode, clusteredEntries, checkedInIds]);

  // Render Selected Destination Floating 3D Shield Photo Plaque above [item.lng, item.lat] in Explore mode
  useEffect(() => {
    const map = mapRef.current;
    if (plaqueMarkerRef.current) {
      plaqueMarkerRef.current.remove();
      plaqueMarkerRef.current = null;
    }
    if (!map || mode !== 'explore' || !selectedId) return undefined;

    const idx = masterList.findIndex((d) => d.id === selectedId);
    const found = idx >= 0 ? masterList[idx] : destinations.find((d) => d.id === selectedId);
    if (!found) return undefined;

    const plaqueNode = createFloatingPlaqueNode(
      found,
      idx >= 0 ? idx + 1 : 1,
      (id) => onOpenArticleRef.current?.(id)
    );

    const marker = new maplibregl.Marker({
      element: plaqueNode,
      anchor: 'bottom',
      offset: [0, is3D ? -96 : -22],
    })
      .setLngLat([found.lng, found.lat])
      .addTo(map);

    plaqueMarkerRef.current = marker;

    return () => {
      marker.remove();
      if (plaqueMarkerRef.current === marker) {
        plaqueMarkerRef.current = null;
      }
    };
  }, [selectedId, mode, is3D, destinations, masterList]);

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

  // Camera quick-control actions
  function handleResetNorth() {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({ bearing: 0, duration: 480 });
  }

  function handleRotateBy(deltaDeg) {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({ bearing: map.getBearing() + deltaDeg, duration: 420 });
  }

  function handleTogglePitch() {
    if (mode === 'explore' && onToggle3D) {
      onToggle3D();
      return;
    }
    const map = mapRef.current;
    if (!map) return;
    const nextPitch = map.getPitch() > 20 ? 0 : 52;
    map.easeTo({ pitch: nextPitch, duration: 520 });
  }

  function handleZoomIn() {
    mapRef.current?.zoomIn({ duration: 280 });
  }

  function handleZoomOut() {
    mapRef.current?.zoomOut({ duration: 280 });
  }

  const active3D = is3D && mode === 'explore' && pitch > 14;

  return (
    <div className={`travel-map-wrapper ${active3D ? 'is-3d-active' : ''}`}>
      <div
        ref={containerRef}
        className={`travel-map-canvas ${currentZoom < OVERVIEW_ZOOM ? 'is-overview' : ''}`}
      />
      <div className="travel-map-paper-grain" aria-hidden="true" />
      <div className="travel-map-sky-mist" aria-hidden="true" />
      <div className="travel-map-vignette" aria-hidden="true" />

      {/* Time-of-day atmospheric lighting selector (Bình minh · Nắng sớm · Hoàng hôn) */}
      {mode === 'explore' && onChangeTimeOfDay && (
        <div className="nautical-time-bar" role="group" aria-label="Ánh sáng sa bàn 3D">
          {TIME_OF_DAY_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`nautical-time-btn ${timeOfDay === m.id ? 'is-active' : ''}`}
              onClick={() => onChangeTimeOfDay(m.id)}
              title={m.caption}
              aria-pressed={timeOfDay === m.id}
            >
              <span>{m.shortLabel}</span>
            </button>
          ))}
        </div>
      )}

      {/* Right-side Nautical Camera Quick Controls */}
      <div className="nautical-cam-controls" role="group" aria-label="Điều khiển góc nhìn hải đồ">
        <button
          type="button"
          className="nautical-cam-btn"
          onClick={handleResetNorth}
          title="Hướng chính Bắc"
          aria-label="Hướng chính Bắc"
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
          className="nautical-cam-btn"
          onClick={() => handleRotateBy(-35)}
          title="Xoay trái 35°"
          aria-label="Xoay trái 35 độ"
        >
          <span aria-hidden="true" className="nautical-cam-glyph">↺</span>
        </button>
        <button
          type="button"
          className="nautical-cam-btn"
          onClick={() => handleRotateBy(35)}
          title="Xoay phải 35°"
          aria-label="Xoay phải 35 độ"
        >
          <span aria-hidden="true" className="nautical-cam-glyph">↻</span>
        </button>
        <button
          type="button"
          className={`nautical-cam-btn ${pitch > 20 ? 'is-pitched' : ''}`}
          onClick={handleTogglePitch}
          title="Đổi góc nghiêng 3D / Hải đồ phẳng"
          aria-label="Đổi góc nghiêng 3D hoặc phẳng"
        >
          <span className="nautical-cam-label">{pitch > 20 ? '3D' : '2D'}</span>
        </button>
        <button
          type="button"
          className="nautical-cam-btn"
          onClick={handleZoomIn}
          title="Phóng to"
          aria-label="Phóng to bản đồ"
        >
          <span aria-hidden="true" className="nautical-cam-glyph">+</span>
        </button>
        <button
          type="button"
          className="nautical-cam-btn"
          onClick={handleZoomOut}
          title="Thu nhỏ"
          aria-label="Thu nhỏ bản đồ"
        >
          <span aria-hidden="true" className="nautical-cam-glyph">−</span>
        </button>
      </div>

      {/* Bottom-left Vintage SVG Compass Rose (shown when no PopupCard covers bottom-left) */}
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
            {/* Minor diagonal star rays */}
            <polygon points="60,60 83,37 66,57" fill="#5E7373" opacity="0.55" />
            <polygon points="60,60 83,37 63,54" fill="none" stroke="#5E7373" strokeWidth="0.7" opacity="0.55" />
            <polygon points="60,60 83,83 63,66" fill="#5E7373" opacity="0.55" />
            <polygon points="60,60 37,83 54,63" fill="#5E7373" opacity="0.55" />
            <polygon points="60,60 37,37 57,54" fill="#5E7373" opacity="0.55" />
            {/* Major cardinal star points */}
            <polygon points="60,10 66,54 60,60" fill="#9C422B" opacity="0.85" />
            <polygon points="60,10 54,54 60,60" fill="#FAF6EC" stroke="#5E7373" strokeWidth="0.8" />
            <polygon points="60,110 66,66 60,60" fill="#FAF6EC" stroke="#5E7373" strokeWidth="0.8" />
            <polygon points="60,110 54,66 60,60" fill="#5E7373" opacity="0.7" />
            <polygon points="110,60 66,54 60,60" fill="#5E7373" opacity="0.7" />
            <polygon points="110,60 66,66 60,60" fill="#FAF6EC" stroke="#5E7373" strokeWidth="0.8" />
            <polygon points="10,60 54,66 60,60" fill="#5E7373" opacity="0.7" />
            <polygon points="10,60 54,54 60,60" fill="#FAF6EC" stroke="#5E7373" strokeWidth="0.8" />
            <circle cx="60" cy="60" r="3.2" fill="#FAF6EC" stroke="#5E7373" strokeWidth="1" />
            <text x="60" y="7.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#7C3725">
              B
            </text>
            <text x="60" y="118.5" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#536666">
              N
            </text>
            <text x="115.5" y="62.5" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#536666">
              Đ
            </text>
            <text x="4.5" y="62.5" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#536666">
              T
            </text>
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

      {/* Corner Nautical Topographic Legend (Chú giải địa hình) */}
      {mode === 'explore' && (
        <aside
          className={`nautical-legend ${legendOpen ? 'is-open' : 'is-collapsed'}`}
          aria-label="Chú giải địa hình hải đồ"
        >
          <button
            type="button"
            className="nautical-legend__toggle"
            onClick={() => setLegendOpen((prev) => !prev)}
            aria-expanded={legendOpen}
          >
            <span>CHÚ GIẢI ĐỊA HÌNH</span>
            <span aria-hidden="true">{legendOpen ? '▾' : '▴'}</span>
          </button>
          {legendOpen && (
            <ul className="nautical-legend__list">
              <li>
                <span className="legend-swatch legend-swatch--highway" />
                <span>Trục đường chính</span>
              </li>
              <li>
                <span className="legend-swatch legend-swatch--minor" />
                <span>Đường nhánh nội đảo</span>
              </li>
              <li>
                <span className="legend-swatch legend-swatch--water" />
                <span>Sông ngòi &amp; Vịnh biển</span>
              </li>
              <li>
                <span className="legend-swatch legend-swatch--forest" />
                <span>Rừng Núi Nứa &amp; Đước</span>
              </li>
              <li>
                <span className="legend-swatch legend-swatch--port" />
                <span>Cảng &amp; Khu công nghiệp</span>
              </li>
              <li>
                <span className="legend-swatch legend-swatch--peak">▲</span>
                <span>Đỉnh núi (Núi Nứa 183m)</span>
              </li>
            </ul>
          )}
        </aside>
      )}
    </div>
  );
}
