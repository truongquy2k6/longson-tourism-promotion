// A visual connection between stops. This is a story route, not a road route.
export function buildJourneyLine(items) {
  const points = items.filter((p) => Number.isFinite(p.lng) && Number.isFinite(p.lat)).map((p) => [p.lng, p.lat]);
  if (points.length < 2) return { type: 'FeatureCollection', features: [] };
  const coordinates = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[Math.max(0, i - 1)], b = points[i];
    const c = points[i + 1], d = points[Math.min(points.length - 1, i + 2)];
    for (let j = 0; j < 24; j += 1) {
      const t = j / 24, t2 = t * t, t3 = t2 * t;
      coordinates.push([0, 1].map((k) => .5 * (2 * b[k] + (-a[k] + c[k]) * t +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t3)));
    }
  }
  coordinates.push(points[points.length - 1]);
  return { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } }] };
}
