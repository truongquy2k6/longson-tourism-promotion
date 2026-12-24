import { layers, namedFlavor } from '@protomaps/basemaps';

// Moc tinh khoang cach tren the dia diem: cau Cha Va, cua ngo vao dao tu Quoc lo 51.
// Toa do: OpenStreetMap (way 241414214).
export const MAP_ANCHOR = {
  name: 'cầu Chà Và',
  lat: 10.451889,
  lng: 107.117724,
};

// Khung nhin ban dau: bam sat vung loi xa dao Long Son (Giong Lon - Nui Nua - Nha Lon - Cau Cha Va - Rung duoc).
export const MAP_HOME_BOUNDS = [
  [107.064, 10.443],
  [107.127, 10.4785],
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

// Ba sac thai anh sang va khi quyen cho Sa ban so Long Son
export const TIME_OF_DAY_MODES = [
  {
    id: 'dawn',
    label: 'Bình minh',
    shortLabel: 'Bình minh',
    caption: 'Sương sớm hồng nhạt trên vịnh Gành Rái',
  },
  {
    id: 'day',
    label: 'Nắng sớm',
    shortLabel: 'Nắng sớm',
    caption: 'Nắng trong ven triền Đông núi Nứa',
  },
  {
    id: 'sunset',
    label: 'Hoàng hôn Chà Và',
    shortLabel: 'Hoàng hôn',
    caption: 'Lên đèn Nhà Lớn, cầu & làng bè sông Chà Và',
  },
];

export const TIME_OF_DAY_PALETTES = {
  dawn: {
    earth: '#DCD5CA',
    water: '#94B4C2',
    parkA: '#ADC6A0',
    parkB: '#9EBA91',
    sand: '#E2CEB1',
    buildings: '#CEBC9F',
    highway: '#DEB989',
    highwayCasing: '#8E6F49',
    major: '#DFBF93',
    minor: '#E7DED0',
    mask: '#D4CEC4',
    shoreInner: 'rgba(42, 86, 102, 0.36)',
    shoreMid: 'rgba(42, 86, 102, 0.22)',
    shoreOuter: 'rgba(42, 86, 102, 0.12)',
    contourFillInner: '#8AB578',
    contourFillMid: '#9CC488',
    contourFillOuter: '#AFD29C',
    waterPatternOpacity: 0.78,
  },
  day: {
    earth: '#D8DFC3',
    water: '#8CC0C8',
    parkA: '#A8CA8F',
    parkB: '#99BF7F',
    sand: '#E5D2AE',
    buildings: '#D1BC9D',
    highway: '#E0BA84',
    highwayCasing: '#8E6E46',
    major: '#E3C190',
    minor: '#E8DEC8',
    mask: '#D8DDD2',
    shoreInner: 'rgba(32, 92, 102, 0.38)',
    shoreMid: 'rgba(32, 92, 102, 0.22)',
    shoreOuter: 'rgba(32, 92, 102, 0.12)',
    contourFillInner: '#84B56C',
    contourFillMid: '#98C47E',
    contourFillOuter: '#ADD293',
    waterPatternOpacity: 0.85,
  },
  sunset: {
    earth: '#C9AC85',
    water: '#5D7F8E',
    parkA: '#89A372',
    parkB: '#7B9565',
    sand: '#CBA87F',
    buildings: '#B89672',
    highway: '#D29E63',
    highwayCasing: '#7A5934',
    major: '#D4A56D',
    minor: '#CBB18E',
    mask: '#BAA186',
    shoreInner: 'rgba(246, 194, 126, 0.38)',
    shoreMid: 'rgba(36, 62, 74, 0.26)',
    shoreOuter: 'rgba(30, 52, 64, 0.15)',
    contourFillInner: '#6D8C56',
    contourFillMid: '#7D9D65',
    contourFillOuter: '#8EAD75',
    waterPatternOpacity: 0.68,
  },
};

export function buildEditorialMapStyle(origin) {
  const baseLight = namedFlavor('light');

  // Bang mau sa ban dao xanh nhiet doi (Lush Tropical Island Diorama):
  // - Dat lien xanh co vang am (#D8DFC3), rung xanh luc bao (#A8CA8F), nuoc vinh ngoc bich (#8CC0C8)
  // - Truc duong chinh mau cat vang (#E0BA84 / vien #8E6E46), khong con mang trang nhat
  const nauticalFlavor = {
    ...baseLight,
    background: '#D8DFC3',
    earth: '#D8DFC3',
    park_a: '#A8CA8F',
    park_b: '#99BF7F',
    wood_a: '#9EC286',
    wood_b: '#8EB576',
    scrub_a: '#B4D09B',
    scrub_b: '#A5C48B',
    farmland: '#D0DCB6',
    sand: '#E5D2AE',
    beach: '#E5D2AE',
    glacier: '#D5E5E7',
    hospital: '#DED3BE',
    industrial: '#D8BC98',
    school: '#DDD3BE',
    pedestrian: '#E8DEC8',
    pier: '#D6C5A9',
    water: '#8CC0C8',
    buildings: '#D1BC9D',
    buildings_outline: '#B79F7F',

    // Protomaps v5 road, casing, bridge & tunnel keys
    highway: '#E0BA84',
    highway_casing: '#8E6E46',
    highway_casing_early: '#8E6E46',
    highway_casing_late: '#8E6E46',
    major: '#E3C190',
    major_road: '#E3C190',
    major_road_casing: '#967750',
    major_casing_early: '#967750',
    major_casing_late: '#967750',
    link: '#E5C99E',
    link_casing: '#A4855D',
    medium_road: '#E5D6B8',
    medium_road_casing: '#B7A282',
    minor_a: '#E8DEC8',
    minor_b: '#E8DEC8',
    minor_road: '#E8DEC8',
    minor_service: '#E3D9C3',
    minor_casing: '#C2B397',
    minor_road_casing: '#C2B397',
    minor_service_casing: '#CBBBA0',
    other: '#E5DCCA',

    bridges_highway: '#E0BA84',
    bridges_major: '#E3C190',
    bridges_link: '#E5C99E',
    bridges_minor: '#E8DEC8',
    bridges_other: '#E8DEC8',
    bridges_highway_casing: '#8E6E46',
    bridges_major_casing: '#967750',
    bridges_link_casing: '#A4855D',
    bridges_minor_casing: '#C2B397',
    bridges_other_casing: '#C2B397',

    tunnel_highway: '#D5B07E',
    tunnel_major: '#D8B687',
    tunnel_link: '#DCC096',
    tunnel_minor: '#DDD2BC',
    tunnel_other: '#DDD2BC',

    city_label: '#22211A',
    city_label_halo: '#E7ECD9',
    state_label: '#474A3D',
    state_label_halo: '#E7ECD9',
    subplace_label: '#46493B',
    subplace_label_halo: '#E7ECD9',
    roads_label_minor: '#5C503F',
    roads_label_minor_halo: '#EFE8D6',
    roads_label_major: '#362B1E',
    roads_label_major_halo: '#F2EAD9',
    water_label: '#244E56',
    water_label_halo: '#B7D9DE',
    ocean_label: '#244E56',
    ocean_label_halo: '#B7D9DE',
    peak_label: '#2F4D26',
    peak_label_halo: '#E2EBD6',
  };

  const baseLayers = layers('protomaps', nauticalFlavor, { lang: 'vi' })
    .filter((layer) => !layer.id.startsWith('pois') && !layer.id.includes('shield'))
    .map((layer) => {
      if (layer.type === 'line' && layer.id.includes('roads_minor')) {
        return {
          ...layer,
          paint: {
            ...layer.paint,
            'line-opacity': 0.72,
          },
        };
      }
      return layer;
    });

  // Chen 3 duong dang sau ven bo (coastal bathymetry / shoreline depth lines) quanh Long Son & Go Gang
  const generatedLayers = [];
  for (const layer of baseLayers) {
    generatedLayers.push(layer);
    if (layer.id === 'water') {
      generatedLayers.push(
        {
          id: 'coastal-shoreline-inner',
          type: 'line',
          source: 'protomaps',
          'source-layer': 'water',
          paint: {
            'line-color': TIME_OF_DAY_PALETTES.day.shoreInner,
            'line-width': 1.15,
            'line-offset': 1.2,
          },
        },
        {
          id: 'coastal-shoreline-mid',
          type: 'line',
          source: 'protomaps',
          'source-layer': 'water',
          paint: {
            'line-color': TIME_OF_DAY_PALETTES.day.shoreMid,
            'line-width': 0.95,
            'line-offset': 4.2,
            'line-dasharray': [4, 2.5],
          },
        },
        {
          id: 'coastal-shoreline-outer',
          type: 'line',
          source: 'protomaps',
          'source-layer': 'water',
          paint: {
            'line-color': TIME_OF_DAY_PALETTES.day.shoreOuter,
            'line-width': 0.85,
            'line-offset': 8.2,
          },
        }
      );
    }
  }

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

// Cap nhat muot mau nen ban do, mat nuoc, duong ven bo theo sac thai Binh minh / Nang som / Hoang hon
export function applyMapTimeOfDayTheme(map, timeOfDay = 'day') {
  if (!map || !map.isStyleLoaded()) return;
  const pal = TIME_OF_DAY_PALETTES[timeOfDay] || TIME_OF_DAY_PALETTES.day;
  const styleLayers = map.getStyle()?.layers || [];

  const safePaint = (layerId, prop, val) => {
    if (map.getLayer(layerId)) {
      try {
        map.setPaintProperty(layerId, prop, val);
      } catch {
        // Ignore paint transition mismatch on unloaded layers
      }
    }
  };

  for (const lyr of styleLayers) {
    const id = lyr.id;
    if (lyr.type === 'background') {
      safePaint(id, 'background-color', pal.earth);
    } else if (id === 'earth') {
      safePaint(id, 'fill-color', pal.earth);
    } else if (id === 'water') {
      safePaint(id, 'fill-color', pal.water);
    } else if (
      lyr.type === 'fill' &&
      (id.includes('park') || id.includes('wood') || id.includes('scrub'))
    ) {
      safePaint(id, 'fill-color', id.endsWith('_b') ? pal.parkB : pal.parkA);
    } else if (lyr.type === 'fill' && (id.includes('sand') || id.includes('beach'))) {
      safePaint(id, 'fill-color', pal.sand);
    } else if (lyr.type === 'fill' && id.includes('buildings')) {
      safePaint(id, 'fill-color', pal.buildings);
    } else if (lyr.type === 'line' && id.includes('highway') && id.includes('casing')) {
      safePaint(id, 'line-color', pal.highwayCasing);
    } else if (lyr.type === 'line' && id.includes('highway')) {
      safePaint(id, 'line-color', pal.highway);
    } else if (lyr.type === 'line' && id.includes('major') && !id.includes('casing')) {
      safePaint(id, 'line-color', pal.major);
    } else if (lyr.type === 'line' && id.includes('minor') && !id.includes('casing')) {
      safePaint(id, 'line-color', pal.minor);
    }
  }

  safePaint('coastal-shoreline-inner', 'line-color', pal.shoreInner);
  safePaint('coastal-shoreline-mid', 'line-color', pal.shoreMid);
  safePaint('coastal-shoreline-outer', 'line-color', pal.shoreOuter);
  safePaint('commune-mask-fill', 'fill-color', pal.mask);
  safePaint('nautical-water-pattern', 'fill-opacity', pal.waterPatternOpacity);
  safePaint('nui-nua-reserve-fill', 'fill-color', [
    'match',
    ['get', 'tier'],
    'inner',
    pal.contourFillInner,
    'mid',
    pal.contourFillMid,
    pal.contourFillOuter,
  ]);
}
