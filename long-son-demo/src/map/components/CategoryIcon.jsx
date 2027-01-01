import { tr } from "../../i18n";
import { Camera, Fish, Landmark, MapPin, Sunset, Trees, Utensils } from 'lucide-react';
import { CATEGORIES } from '../../data/categories.js';

const CATEGORY_ICONS = {
  'di-tich-tam-linh': Landmark,
  'lang-be-am-thuc': Fish,
  'sinh-thai-canh-quan': Trees,
  'cau-ngam-canh': Sunset,
  'an-uong': Utensils,
  'check-in': Camera,
};

// Nhan + mau lay tu src/data/categories.js (dung chung voi chatbot), icon gan them o day.
export const CATEGORY_CONFIG = Object.fromEntries(
  Object.entries(CATEGORIES).map(([key, meta]) => [key, { ...meta, label: tr(meta.label), Icon: CATEGORY_ICONS[key] || MapPin }])
);

// Anh co san trong public/ de chon lam anh bia trong che do Admin.
export const COVER_PRESETS = [
  { label: 'Ảnh mặc định Long Sơn', value: '/covers/longson-default.svg' },
  { label: tr("Nhà Lớn Long Sơn"), value: '/images/nha-lon.jpg' },
  { label: 'Cổng tam quan Nhà Lớn', value: '/images/nha-lon-gate.jpg' },
  { label: 'Làng bè hàu sông Chà Và', value: '/images/be-hau.jpg' },
  { label: 'Hàu sữa nướng', value: '/images/oyster-dish.jpg' },
  { label: tr("Rừng đước ngập mặn"), value: '/images/rung-duoc.jpg' },
  { label: 'Rễ đước khi nước ròng', value: '/images/mangrove-roots.jpg' },
  { label: 'Hoàng hôn trên bè', value: '/images/sunset-rafts.jpg' },
  { label: 'Sông nước Long Sơn', value: '/images/hero-river.jpg' },
  { label: 'Nhà Lớn Long Sơn (Wikipedia)', value: '/images/places/nha-lon-wiki.jpg' },
  { label: 'Hành lang ngói âm dương (Commons)', value: '/images/places/nha-ngoi-ls.jpg' },
  { label: 'Làng bè nhìn từ cầu Gò Găng (Commons)', value: '/images/places/cau-go-gang.jpg' },
  { label: 'Thuyền gỗ & nhà bè Long Sơn (Commons)', value: '/images/places/huyen-dao-pan.jpg' },
  { label: 'Đường vào đảo Long Sơn (Commons)', value: '/images/places/long-son-island.jpg' },
  { label: 'Cầu đường bộ Long Sơn (Commons)', value: '/images/places/cau-long-son.jpg' },
  { label: 'Minh họa Bún riêu (Commons)', value: '/images/places/bun-rieu.jpg' },
  { label: 'Minh họa Ruộng muối Sa Huỳnh (Commons)', value: '/images/places/muoi-sa-huynh.jpg' },
  { label: 'Minh họa Thuyền cá VN (Commons)', value: '/images/places/fishing-boats-vn.jpg' },
];

export function getCategoryMeta(category) {
  return (
    CATEGORY_CONFIG[category] || {
      label: tr('Điểm đến'),
      color: '#23392F',
      softBg: '#E4E9E3',
      Icon: MapPin,
    }
  );
}

export function CategoryIcon({ category, size = 16, className = '' }) {
  const { Icon } = getCategoryMeta(category);
  return <Icon size={size} strokeWidth={1.85} className={className} />;
}
