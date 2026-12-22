import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Protocol } from 'pmtiles';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  BOUNDARY_URL,
  MAP_HOME_BOUNDS,
  MAP_MAX_BOUNDS,
  buildEditorialMapStyle,
} from '../styles/mapTheme';
import { buildItineraryArcData } from '../services/itineraryStore';
import { clusterDestinations } from '../services/clusterUtils';
import { getCategoryMeta } from './CategoryIcon';

let pmtilesProtocolRegistered = false;

// Duoi muc zoom nay chi hien nhan cua ghim dang chon/trong lich trinh/dang hover (tranh chong nhan).
const OVERVIEW_ZOOM = 14.2;
const HOME_PADDING = { top: 120, right: 50, bottom: 50, left: 50 };

// Icon lucide (Landmark, Fish, Trees, Sunset) ve truc tiep trong ghim DOM.
const CATEGORY_SVG_PATHS = {
  'di-tich-tam-linh':
    '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
  'lang-be-am-thuc':
    '<path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/><path d="M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4"/><path d="m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98"/>',
  'sinh-thai-canh-quan':
    '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>',
  'cau-ngam-canh':
    '<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
};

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
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        ${svgPaths}
      </svg>
    </span>
    <span class="editorial-pin__route-step" aria-hidden="true"></span>
    <span class="editorial-pin__label">
      <span class="editorial-pin__index">${formattedIndex}</span>
      <span class="editorial-pin__name">${escapeHtml(item.name)}</span>
    </span>
  `;

  return wrapper;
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

  // Draw crisp upward-pointing travel chevron with cream halo for map contrast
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

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function TravelMap({
  destinations,
  selectedId,
  mode,
  draftCoords,
  itineraryItems = [],
  onSelectMarker,
  onPickLocation,
  recenterSignal,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const draftMarkerRef = useRef(null);
  const modeRef = useRef(mode);
  const itineraryItemsRef = useRef(itineraryItems);
  const onPickRef = useRef(onPickLocation);
  const onSelectRef = useRef(onSelectMarker);
  const [currentZoom, setCurrentZoom] = useState(13);

  modeRef.current = mode;
  itineraryItemsRef.current = itineraryItems;
  onPickRef.current = onPickLocation;
  onSelectRef.current = onSelectMarker;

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
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildEditorialMapStyle(origin),
      bounds: MAP_HOME_BOUNDS,
      fitBoundsOptions: { padding: HOME_PADDING },
      minZoom: 11.5,
      maxZoom: 17.5,
      maxBounds: MAP_MAX_BOUNDS,
      attributionControl: false,
    });

    setCurrentZoom(map.getZoom());
    map.on('zoomend', () => {
      setCurrentZoom(map.getZoom());
    });

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      'bottom-right'
    );
    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
      'bottom-right'
    );

    map.on('load', () => {
      // Ranh gioi xa Long Son (OSM): lam mo phan ben ngoai + duong vien net dut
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
          const beforeId = map.getLayer('itinerary-route-casing') ? 'itinerary-route-casing' : undefined;
          map.addSource('commune-mask', {
            type: 'geojson',
            data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [outer, ring] } },
          });
          map.addLayer(
            {
              id: 'commune-mask-fill',
              type: 'fill',
              source: 'commune-mask',
              paint: { 'fill-color': '#F5F1E8', 'fill-opacity': 0.5 },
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
                'line-color': '#9C422B',
                'line-width': 1.6,
                'line-dasharray': [3, 3],
                'line-opacity': 0.6,
              },
            },
            beforeId
          );
        })
        .catch((error) => console.warn('Không tải được ranh giới xã:', error.message));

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
      if (draftMarkerRef.current) {
        draftMarkerRef.current.remove();
        draftMarkerRef.current = null;
      }
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update cursor style when switching between Explore and Admin pick mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.getCanvas().style.cursor = mode === 'admin' ? 'crosshair' : '';
  }, [mode]);

  // Nut "Toan dao": dua ban do ve khung nhin ca dao
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !recenterSignal) return;
    map.fitBounds(MAP_HOME_BOUNDS, { padding: HOME_PADDING, duration: 700 });
  }, [recenterSignal]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const found = destinations.find((d) => d.id === selectedId);
    if (!found) return;

    const isClustered = clusteredEntries.some(
      (entry) =>
        entry.type === 'cluster' &&
        entry.items.some((item) => item.id === selectedId)
    );

    if (isClustered) {
      map.flyTo({
        center: [found.lng, found.lat],
        zoom: Math.max(map.getZoom(), 14.6),
        duration: 520,
      });
    } else {
      map.easeTo({
        center: [found.lng, found.lat],
        duration: 450,
      });
    }
  }, [selectedId, destinations]);

  // Render single pins and auto-grouped cluster pins anchored strictly at center
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach(({ marker }) => marker.remove());
    markersRef.current = [];

    const routeSet = new Set(itineraryItems.map((i) => i.id));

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
        // MapLibre ghi de aria-label thanh "Map marker" khi addTo -> dat lai cho trinh doc man hinh
        node.setAttribute('aria-label', `${entry.count} địa điểm trong khu vực`);

        markersRef.current.push({ id: entry.key, isCluster: true, node, marker });
        return;
      }

      const { item, indexNumber } = entry;
      const node = createMarkerNode(item, item.id === selectedId, indexNumber);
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
  }, [clusteredEntries]);

  // Update active pin visual state without recreating MapLibre Marker instances
  useEffect(() => {
    markersRef.current.forEach(({ id, isCluster, node }) => {
      if (!isCluster) {
        node.classList.toggle('is-selected', id === selectedId);
      }
    });
  }, [selectedId]);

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

  return (
    <div
      ref={containerRef}
      className={`travel-map-canvas ${currentZoom < OVERVIEW_ZOOM ? 'is-overview' : ''}`}
    />
  );
}
