import { layers, namedFlavor } from '@protomaps/basemaps';

// Moc tinh khoang cach tren the dia diem: cau Cha Va, cua ngo vao dao tu Quoc lo 51.
// Toa do: OpenStreetMap (way 241414214).
export const MAP_ANCHOR = {
  name: 'cầu Chà Và',
  lat: 10.451889,
  lng: 107.117724,
};

// Khung nhin ban dau: dao chinh Long Son va cau Cha Va.
export const MAP_HOME_BOUNDS = [
  [107.06, 10.44],
  [107.13, 10.478],
];

// Gioi han keo ban do. Rong hon vung da cat tile (scripts/extract-map.mjs: 107.02–107.175, 10.395–10.502)
// de man hinh dien thoai (cao, hep) van thu nho du thay ca dao; phan ngoai vung tile chi la nen giay.
export const MAP_MAX_BOUNDS = [
  [106.99, 10.33],
  [107.205, 10.565],
];

export const PMTILES_URL = '/maps/longson.pmtiles';

// Ranh gioi xa Long Son: OpenStreetMap relation 3610360 (da gian luoc diem).
export const BOUNDARY_URL = '/data/longson-boundary.geojson';

export function buildEditorialMapStyle(origin) {
  const baseLight = namedFlavor('light');

  // Bang mau giay kem cua website Long Son
  const editorialFlavor = {
    ...baseLight,
    background: '#F2EDE3',
    earth: '#F2EDE3',
    park_a: '#DCE5D6',
    park_b: '#D0DDCA',
    hospital: '#ECE4DA',
    industrial: '#E8E2D8',
    school: '#EAE5DA',
    wood_a: '#CFDDC9',
    wood_b: '#C4D5BE',
    pedestrian: '#F7F3EA',
    water: '#C5D6D2',
    buildings: '#E4DCCE',
    highway: '#E2C7A3',
    highway_casing: '#C8A982',
    major_road: '#FFFFFF',
    major_road_casing: '#DCD3C4',
    medium_road: '#FCFBF7',
    medium_road_casing: '#E1D9CD',
    minor_road: '#FAF8F3',
    minor_road_casing: '#E6DFD3',
    other: '#F5F1E8',
    city_label: '#191B19',
    city_label_halo: '#F2EDE3',
    state_label: '#5A5E58',
    state_label_halo: '#F2EDE3',
    subplace_label: '#46524C',
    subplace_label_halo: '#F2EDE3',
    roads_label_minor: '#6B675E',
    roads_label_minor_halo: '#FAF8F3',
    roads_label_major: '#373F3A',
    roads_label_major_halo: '#FFFFFF',
    water_label: '#47706A',
    water_label_halo: '#C5D6D2',
  };

  const generatedLayers = layers('protomaps', editorialFlavor, { lang: 'vi' })
    // Bo icon POI cua nen ban do de cac ghim du lich noi bat; bo bien so duong (can file sprite ngoai).
    // Ten duong van hien thi.
    .filter((layer) => !layer.id.startsWith('pois') && !layer.id.includes('shield'));

  return {
    version: 8,
    glyphs: 'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf',
    sources: {
      protomaps: {
        type: 'vector',
        url: `pmtiles://${origin}${PMTILES_URL}`,
        attribution:
          '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://protomaps.com" target="_blank" rel="noopener">Protomaps</a>',
      },
    },
    layers: generatedLayers,
  };
}
