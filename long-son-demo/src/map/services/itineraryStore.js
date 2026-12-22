import { haversineKm } from './destinationStore';

const ITINERARY_STORAGE_KEY = 'longson_itinerary_v1';

export function loadItineraryIds(validIdsSet) {
  // Priority 1: Shared itinerary from URL hash (#lich-trinh=id1,id2,id3)
  const hash = window.location.hash || '';
  if (hash.startsWith('#lich-trinh=')) {
    const raw = hash.replace('#lich-trinh=', '');
    const parsed = raw
      .split(',')
      .map((s) => decodeURIComponent(s).trim())
      .filter((id) => id && (!validIdsSet || validIdsSet.has(id)));
    const unique = [...new Set(parsed)];
    saveItineraryIds(unique);
    return { ids: unique, fromShareLink: unique.length > 0 };
  }

  // Priority 2: Saved local itinerary in browser storage
  try {
    const raw = localStorage.getItem(ITINERARY_STORAGE_KEY);
    if (!raw) return { ids: [], fromShareLink: false };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { ids: [], fromShareLink: false };
    const filtered = parsed.filter((id) => !validIdsSet || validIdsSet.has(id));
    return { ids: [...new Set(filtered)], fromShareLink: false };
  } catch {
    return { ids: [], fromShareLink: false };
  }
}

export function saveItineraryIds(ids) {
  try {
    localStorage.setItem(ITINERARY_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota/private mode failures
  }
}

export function computeRouteStats(orderedItems) {
  if (!orderedItems || orderedItems.length < 2) {
    return { totalStraightKm: 0, estimatedLabel: 'Chưa đủ điểm để nối tuyến' };
  }
  let sumKm = 0;
  for (let i = 0; i < orderedItems.length - 1; i += 1) {
    const a = orderedItems[i];
    const b = orderedItems[i + 1];
    sumKm += haversineKm(a.lat, a.lng, b.lat, b.lng);
  }
  // Road factor (~1.25x straight line) for rough street estimation
  const estRoadKm = sumKm * 1.25;
  const label =
    estRoadKm < 1
      ? `Ước tính ~${Math.round(estRoadKm * 1000)} m`
      : `Ước tính ~${estRoadKm.toFixed(1).replace('.', ',')} km`;
  return {
    totalStraightKm: Number(sumKm.toFixed(2)),
    estimatedLabel: label,
  };
}

export function buildItineraryArcData(orderedItems) {
  const empty = {
    arcs: { type: 'FeatureCollection', features: [] },
    arrows: { type: 'FeatureCollection', features: [] },
  };
  if (!orderedItems || orderedItems.length < 2) {
    return empty;
  }

  const arcFeatures = [];
  const arrowFeatures = [];
  const steps = 28;

  for (let i = 0; i < orderedItems.length - 1; i += 1) {
    const a = orderedItems[i];
    const b = orderedItems[i + 1];
    if (a.lat === b.lat && a.lng === b.lng) continue;

    const midLat = (a.lat + b.lat) / 2;
    const cosLat = Math.cos((midLat * Math.PI) / 180) || 1;
    const dx = (b.lng - a.lng) * cosLat;
    const dy = b.lat - a.lat;
    const len = Math.hypot(dx, dy);
    if (len === 0) continue;

    // Always bow upward (positive latitude bias) so hops look like an editorial travel arc
    const nx = dx >= 0 ? -dy / len : dy / len;
    const ny = dx >= 0 ? dx / len : -dx / len;
    const bend = len * 0.22;

    const ctrlLng = (a.lng + b.lng) / 2 + (nx * bend) / cosLat;
    const ctrlLat = (a.lat + b.lat) / 2 + ny * bend;

    const coords = [];
    for (let k = 0; k <= steps; k += 1) {
      const t = k / steps;
      const omt = 1 - t;
      const lng = omt * omt * a.lng + 2 * omt * t * ctrlLng + t * t * b.lng;
      const lat = omt * omt * a.lat + 2 * omt * t * ctrlLat + t * t * b.lat;
      coords.push([lng, lat]);
    }

    arcFeatures.push({
      type: 'Feature',
      properties: { step: i + 1 },
      geometry: {
        type: 'LineString',
        coordinates: coords,
      },
    });

    const apexLng = 0.25 * a.lng + 0.5 * ctrlLng + 0.25 * b.lng;
    const apexLat = 0.25 * a.lat + 0.5 * ctrlLat + 0.25 * b.lat;
    const bearing = (Math.atan2(dx, dy) * 180) / Math.PI;

    arrowFeatures.push({
      type: 'Feature',
      properties: { bearing, step: i + 1 },
      geometry: {
        type: 'Point',
        coordinates: [apexLng, apexLat],
      },
    });
  }

  return {
    arcs: { type: 'FeatureCollection', features: arcFeatures },
    arrows: { type: 'FeatureCollection', features: arrowFeatures },
  };
}

export function buildItineraryLineGeoJson(orderedItems) {
  return buildItineraryArcData(orderedItems).arcs;
}

export function buildShareItineraryUrl(ids) {
  const base = `${window.location.origin}${window.location.pathname}`;
  if (!ids || ids.length === 0) return base;
  return `${base}#lich-trinh=${ids.map(encodeURIComponent).join(',')}`;
}

export function buildGoogleMapsDirectionsUrl(orderedItems) {
  if (!orderedItems || orderedItems.length === 0) return null;
  if (orderedItems.length === 1) {
    const only = orderedItems[0];
    return `https://www.google.com/maps/dir/?api=1&destination=${only.lat},${only.lng}`;
  }

  // Omit origin so Google Maps automatically starts from the user's current GPS location
  const destination = orderedItems[orderedItems.length - 1];
  const waypoints = orderedItems.slice(0, -1);

  const params = new URLSearchParams({
    api: '1',
    destination: `${destination.lat},${destination.lng}`,
  });

  if (waypoints.length > 0) {
    params.set(
      'waypoints',
      waypoints.map((w) => `${w.lat},${w.lng}`).join('|')
    );
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
