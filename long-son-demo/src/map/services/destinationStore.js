// Du lieu dia diem cua ban do so, chay hoan toan tren trinh duyet.
// - Nguon goc: /data/destinations.json (cung file chatbot tren server doc).
// - Che do Admin sua/them/xoa thi luu ban sua vao localStorage CUA TRINH DUYET DO (khong gui len server).
//   Chua sua gi thi luon doc file goc, nen cap nhat destinations.json la nguoi xem thay ngay.
import { CATEGORIES, DEFAULT_CATEGORY, getCategoryLabel } from '../../data/categories.js';
import { MAP_ANCHOR } from '../styles/mapTheme';

const SEED_URL = '/data/destinations.json';
const STORAGE_KEY = 'longson_destinations_v1';
const DEFAULT_COVER = '/covers/longson-default.svg';
const DEFAULT_ADDRESS = 'Xã Long Sơn, TP. Hồ Chí Minh';

// Cac truong tinh toan, khong luu va khong xuat ra JSON.
const DERIVED_FIELDS = ['categoryLabel', 'distanceKm', 'distanceLabel', 'readingTime'];

function toSlug(input) {
  return (
    String(input || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `diem-den-${Date.now()}`
  );
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Khoang cach duong chim bay toi cau Cha Va.
function formatDistanceLabel(km) {
  if (km < 0.2) return `Ngay ${MAP_ANCHOR.name}`;
  if (km < 1) return `~${Math.round(km * 10) * 100} m từ ${MAP_ANCHOR.name}`;
  return `~${km.toFixed(1).replace('.', ',')} km từ ${MAP_ANCHOR.name}`;
}

function estimateReadingTime(item) {
  const words = [item.shortDesc, ...(item.highlights || []), ...(item.article || []), item.tips]
    .filter(Boolean)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} phút đọc`;
}

function enrichItem(item) {
  const distanceKm = haversineKm(MAP_ANCHOR.lat, MAP_ANCHOR.lng, item.lat, item.lng);
  return {
    ...item,
    categoryLabel: getCategoryLabel(item.category),
    distanceKm: Number(distanceKm.toFixed(3)),
    distanceLabel: formatDistanceLabel(distanceKm),
    readingTime: estimateReadingTime(item),
  };
}

function stripDerived(item) {
  const clean = { ...item };
  for (const key of DERIVED_FIELDS) delete clean[key];
  return clean;
}

function normalizeLines(input, fallback = []) {
  const lines = Array.isArray(input) ? input : String(input || '').split(/\n\s*\n|\n/);
  const cleaned = lines.map((line) => String(line).trim()).filter(Boolean);
  return cleaned.length > 0 ? cleaned : fallback;
}

async function fetchSeedData() {
  const res = await fetch(SEED_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error('Không tải được dữ liệu địa điểm.');
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error('Dữ liệu địa điểm không đúng định dạng.');
  return data;
}

function readLocalEdits() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved?.edited && Array.isArray(saved.items)) return saved;
  } catch {
    // Du lieu hong thi bo qua, doc lai file goc
  }
  return null;
}

async function readAllRaw() {
  const local = readLocalEdits();
  if (local) return local.items;
  return fetchSeedData();
}

function writeAllRaw(items) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ edited: true, savedAt: new Date().toISOString(), items: items.map(stripDerived) })
    );
  } catch {
    throw new Error('Trình duyệt không cho lưu dữ liệu (bộ nhớ đầy hoặc đang ở chế độ ẩn danh).');
  }
}

export function hasLocalEdits() {
  return Boolean(readLocalEdits());
}

export async function listDestinations() {
  const items = await readAllRaw();
  return items.map(enrichItem);
}

export async function getDestinationDetail(idOrSlug) {
  const items = await readAllRaw();
  const found = items.find((item) => item.id === idOrSlug || item.slug === idOrSlug);
  return found ? enrichItem(found) : null;
}

export async function createDestination(payload) {
  const parsedLat = Number(payload.lat);
  const parsedLng = Number(payload.lng);
  if (!payload.name || !String(payload.name).trim()) {
    throw new Error('Vui lòng nhập tên điểm đến.');
  }
  if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng)) {
    throw new Error('Tọa độ vĩ độ / kinh độ không hợp lệ.');
  }
  if (!payload.shortDesc || !String(payload.shortDesc).trim()) {
    throw new Error('Vui lòng nhập mô tả ngắn hiển thị ở thẻ ghim.');
  }

  const items = await readAllRaw();
  const baseSlug = toSlug(payload.name);
  let uniqueSlug = baseSlug;
  let counter = 2;
  while (items.some((item) => item.slug === uniqueSlug || item.id === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  const newItem = {
    id: uniqueSlug,
    slug: uniqueSlug,
    name: String(payload.name).trim(),
    category: CATEGORIES[payload.category] ? payload.category : DEFAULT_CATEGORY,
    address: String(payload.address || DEFAULT_ADDRESS).trim(),
    lat: Number(parsedLat.toFixed(6)),
    lng: Number(parsedLng.toFixed(6)),
    shortDesc: String(payload.shortDesc).trim(),
    coverImage: String(payload.coverImage || DEFAULT_COVER).trim(),
    openingHours: String(payload.openingHours || '').trim(),
    bestTime: String(payload.bestTime || '').trim(),
    highlights: normalizeLines(payload.highlights),
    article: normalizeLines(payload.article, [String(payload.shortDesc).trim()]),
    tips: String(payload.tips || '').trim(),
    sources: [],
    updatedAt: new Date().toISOString(),
  };

  writeAllRaw([...items, newItem]);
  return enrichItem(newItem);
}

export async function updateDestination(id, payload) {
  const items = await readAllRaw();
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) throw new Error('Không tìm thấy điểm đến để cập nhật.');

  const current = items[idx];
  const nextLat = payload.lat !== undefined ? Number(payload.lat) : current.lat;
  const nextLng = payload.lng !== undefined ? Number(payload.lng) : current.lng;
  if (!Number.isFinite(nextLat) || !Number.isFinite(nextLng)) {
    throw new Error('Tọa độ không hợp lệ.');
  }
  const text = (key) => (payload[key] !== undefined ? String(payload[key]).trim() : current[key]);

  const updated = {
    ...stripDerived(current),
    name: text('name'),
    category: CATEGORIES[payload.category] ? payload.category : current.category,
    address: text('address'),
    lat: Number(nextLat.toFixed(6)),
    lng: Number(nextLng.toFixed(6)),
    shortDesc: text('shortDesc'),
    coverImage: String(payload.coverImage || '').trim() || current.coverImage || DEFAULT_COVER,
    openingHours: text('openingHours'),
    bestTime: text('bestTime'),
    highlights:
      payload.highlights !== undefined ? normalizeLines(payload.highlights) : current.highlights,
    article:
      payload.article !== undefined ? normalizeLines(payload.article, current.article) : current.article,
    tips: text('tips'),
    updatedAt: new Date().toISOString(),
  };

  const next = [...items];
  next[idx] = updated;
  writeAllRaw(next);
  return enrichItem(updated);
}

export async function deleteDestination(id) {
  const items = await readAllRaw();
  writeAllRaw(items.filter((item) => item.id !== id));
  return id;
}

// Bo ban sua tren trinh duyet, quay ve file goc.
export async function resetSeedDestinations() {
  localStorage.removeItem(STORAGE_KEY);
  const seed = await fetchSeedData();
  return seed.map(enrichItem);
}

// Xuat du lieu hien tai thanh noi dung file destinations.json (de chep vao long-son-demo/public/data/).
export async function exportDestinationsJson() {
  const items = await readAllRaw();
  return `${JSON.stringify(items.map(stripDerived), null, 2)}\n`;
}
