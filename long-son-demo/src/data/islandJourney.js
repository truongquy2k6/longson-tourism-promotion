import { language } from '../i18n';

export const ISLAND_JOURNEY = [
  {
    id: 'di-chi-giong-lon', story: 'history-timeline', image: '/images/archive/oc-eo-tu-lieu.jpg',
    name: ['Giồng Lớn', 'Giong Lon'], theme: ['Dấu tích khảo cổ', 'Archaeological heritage'],
    description: ['Mở đầu bằng những dấu tích khảo cổ trên giồng cát, nơi câu chuyện về cư dân xưa được lưu giữ qua các hiện vật.', 'Begin with archaeological traces on the sand ridge, where artifacts tell of earlier communities.'],
    caption: ['Hiện vật Óc Eo · Ảnh minh họa · Gary Todd / CC0', 'Oc Eo artifact · Illustrative image · Gary Todd / CC0'],
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Oc_Eo_Culture_Gold_Jewelry_01.jpg',
  },
  {
    id: 'nha-lon-long-son', story: 'chapter-nha-lon', image: '/images/places/nha-ngoi-ls.jpg',
    name: ['Nhà Lớn', 'Nha Lon'], theme: ['Kiến trúc cộng đồng', 'Community architecture'],
    description: ['Theo những mái ngói và hành lang gỗ dưới chân núi Nứa để tìm hiểu không gian sinh hoạt của cộng đồng Long Sơn.', 'Follow tiled roofs and wooden corridors beneath Nua Mountain to discover Long Son’s community heritage.'],
    caption: ['Hành lang Nhà Lớn · trungydang / CC BY 3.0', 'Nha Lon corridor · trungydang / CC BY 3.0'],
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Nha_ngoi_Long_son-_baria_vung_tau_-_panoramio.jpg',
  },
  {
    id: 'lang-be-song-cha-va', story: 'chapter-be-hau', image: '/images/archive/lang-be-tu-lieu.jpg',
    name: ['Làng bè Chà Và', 'Cha Va floating village'], theme: ['Nhịp sống sông nước', 'Life on the river'],
    description: ['Ra giữa dòng nước lợ, ngắm những nhà bè và tìm hiểu nghề nuôi thủy sản theo nhịp thủy triều.', 'Head toward the brackish river to discover floating homes and aquaculture shaped by the tides.'],
    caption: ['Làng bè Long Sơn · Bùi Thụy Đào Nguyên / CC BY-SA 3.0', 'Long Son floating village · Bùi Thụy Đào Nguyên / CC BY-SA 3.0'],
    creditUrl: 'https://commons.wikimedia.org/wiki/File:B%C3%A8_c%C3%A1_Long_S%C6%A1n.jpg',
  },
  {
    id: 'rung-duoc-ngap-man', story: 'chapter-rung-duoc', image: '/images/archive/rung-duoc-tu-lieu.jpg',
    name: ['Rừng đước', 'Mangrove forest'], theme: ['Sinh thái cửa sông', 'Estuary ecology'],
    description: ['Khép lại ở dải rừng ngập mặn, nơi rễ đước và bãi phù sa dần hiện ra khi nước ròng.', 'Finish in the mangroves, where roots and mudflats emerge as the tide falls.'],
    caption: ['Rừng Sác · Ảnh minh họa · Lưu Ly / CC BY 3.0', 'Rung Sac · Illustrative image · Lưu Ly / CC BY 3.0'],
    creditUrl: 'https://commons.wikimedia.org/wiki/File:R%E1%BB%ABng_S%C3%A1c_-_1.jpg',
  },
];

export const journeyText = (value) => Array.isArray(value) ? value[language === 'en' ? 1 : 0] : value;
const STORAGE_KEY = 'longson_journey_explored_v1';

export function readJourneyProgress() {
  try {
    const ids = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(ids) ? ids.filter((id) => ISLAND_JOURNEY.some((stop) => stop.id === id)) : [];
  } catch { return []; }
}

export function recordJourneyStop(id) {
  const ids = [...new Set([...readJourneyProgress(), id])];
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ids)); } catch { /* Storage may be unavailable. */ }
  return ids;
}

export function journeyMapUrl(id) {
  return `/ban-do/?journey=${encodeURIComponent(id)}`;
}

export function journeyStoryUrl(stop) {
  return `/?chapter=${encodeURIComponent(stop.story)}`;
}
