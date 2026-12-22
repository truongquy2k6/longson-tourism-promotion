export function normalizeVietnameseText(input) {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function filterDestinations(items, { category = 'all', query = '' } = {}) {
  const normalizedQuery = normalizeVietnameseText(query);

  return (items || []).filter((item) => {
    if (category !== 'all' && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) return true;

    const haystack = normalizeVietnameseText(
      `${item.name} ${item.address} ${item.categoryLabel} ${item.shortDesc} ${(item.highlights || []).join(' ')}`
    );
    return haystack.includes(normalizedQuery);
  });
}

function projectToWorldPixels(lng, lat, zoom) {
  const scale = 256 * Math.pow(2, zoom);
  const clampedLat = Math.max(-85, Math.min(85, lat));
  const sinLat = Math.sin((clampedLat * Math.PI) / 180);
  const x = ((lng + 180) / 360) * scale;
  const y =
    (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

/**
 * Group nearby pins into clusters based on Web Mercator pixel distance at discrete 0.5-zoom buckets.
 * Quantizing zoom prevents cluster flicker during pan and continuous wheel zoom.
 */
export function clusterDestinations(
  items,
  zoom,
  { radiusPx = 46, maxClusterZoom = 15.2, preserveIds = null } = {}
) {
  if (!Array.isArray(items) || items.length === 0) return [];

  if (zoom >= maxClusterZoom || items.length === 1) {
    return items.map((item, idx) => ({
      type: 'single',
      key: item.id,
      item,
      indexNumber: idx + 1,
    }));
  }

  const preserveSet = preserveIds instanceof Set ? preserveIds : new Set(preserveIds || []);
  const bucketZoom = Math.floor(zoom * 2) / 2;
  const radiusSq = radiusPx * radiusPx;
  const points = items.map((item, idx) => ({
    item,
    indexNumber: idx + 1,
    ...projectToWorldPixels(item.lng, item.lat, bucketZoom),
    visited: preserveSet.has(item.id),
  }));

  const results = [];

  // Keep active itinerary stops and selected pin unclustered so route arcs always anchor directly to them
  for (const pt of points) {
    if (pt.visited) {
      results.push({
        type: 'single',
        key: pt.item.id,
        item: pt.item,
        indexNumber: pt.indexNumber,
      });
    }
  }

  for (let i = 0; i < points.length; i += 1) {
    const seed = points[i];
    if (seed.visited) continue;
    seed.visited = true;

    const group = [seed];
    for (let j = i + 1; j < points.length; j += 1) {
      const candidate = points[j];
      if (candidate.visited) continue;
      const dx = candidate.x - seed.x;
      const dy = candidate.y - seed.y;
      if (dx * dx + dy * dy <= radiusSq) {
        candidate.visited = true;
        group.push(candidate);
      }
    }

    if (group.length === 1) {
      results.push({
        type: 'single',
        key: seed.item.id,
        item: seed.item,
        indexNumber: seed.indexNumber,
      });
    } else {
      let sumLat = 0;
      let sumLng = 0;
      let minLat = Infinity;
      let maxLat = -Infinity;
      let minLng = Infinity;
      let maxLng = -Infinity;

      for (const member of group) {
        const { lat, lng } = member.item;
        sumLat += lat;
        sumLng += lng;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
      }

      results.push({
        type: 'cluster',
        key: `cluster-${group.map((g) => g.item.id).join('_')}`,
        count: group.length,
        lat: sumLat / group.length,
        lng: sumLng / group.length,
        bounds: [
          [minLng, minLat],
          [maxLng, maxLat],
        ],
        items: group.map((g) => g.item),
      });
    }
  }

  return results;
}
