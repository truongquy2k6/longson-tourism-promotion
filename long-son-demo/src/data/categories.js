// Danh muc dia diem cua ban do so Long Son.
// File thuan du lieu (khong import React) vi duoc dung chung boi:
//   - trang ban do (src/map/components/CategoryIcon.jsx gan them icon),
//   - chatbot o trinh duyet va o server (src/chatbot/core.js).
// Doi slug thi phai sua ca public/data/destinations.json va CATEGORY_SVG_PATHS trong TravelMap.jsx.
export const CATEGORIES = {
  'di-tich-tam-linh': {
    label: 'Di tích & Tâm linh',
    color: '#9C422B',
    softBg: '#F4E4DE',
  },
  'lang-be-am-thuc': {
    label: 'Làng bè & Ẩm thực',
    color: '#B4682F',
    softBg: '#F6EBDD',
  },
  'sinh-thai-canh-quan': {
    label: 'Sinh thái & Cảnh quan',
    color: '#2F6649',
    softBg: '#E2EFE7',
  },
  'cau-ngam-canh': {
    label: 'Cầu & Ngắm cảnh',
    color: '#2C5468',
    softBg: '#E2ECF1',
  },
  'an-uong': {
    label: 'Ăn uống & Quán ngon',
    color: '#C45E1F',
    softBg: '#FAECE0',
  },
  'check-in': {
    label: 'Check-in & Chụp ảnh',
    color: '#A63A58',
    softBg: '#F9E6EC',
  },
};

export const DEFAULT_CATEGORY = 'di-tich-tam-linh';

export function getCategoryLabel(category) {
  return CATEGORIES[category]?.label || 'Điểm đến';
}
