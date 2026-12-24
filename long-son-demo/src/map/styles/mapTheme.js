import { layers, namedFlavor } from '@protomaps/basemaps';

// Moc tinh khoang cach tren the dia diem: cau Cha Va, cua ngo vao dao tu Quoc lo 51.
// Toa do: OpenStreetMap (way 241414214).
export const MAP_ANCHOR = {
  name: 'cầu Chà Và',
  lat: 10.451889,
  lng: 107.117724,
};

// Khung nhin ban dau: dao chinh Long Son, vinh Ganh Rai, cau Ba Nanh va cau Cha Va.
export const MAP_HOME_BOUNDS = [
  [107.055, 10.436],
  [107.136, 10.483],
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
    earth: '#F1E8E2',
    water: '#B8CDD5',
    parkA: '#C2DAB6',
    parkB: '#B8D3AA',
    sand: '#ECDEC8',
    buildings: '#E3D7C8',
    highway: '#E2C59E',
    highwayCasing: '#A18460',
    major: '#E5C9A4',
    minor: '#ECE3DA',
    mask: '#F1E8E2',
    shoreInner: 'rgba(66, 108, 122, 0.3)',
    shoreMid: 'rgba(66, 108, 122, 0.17)',
    shoreOuter: 'rgba(66, 108, 122, 0.09)',
    contourFillInner: '#A2C88E',
    contourFillMid: '#B1D39C',
    contourFillOuter: '#C0DCAC',
    waterPatternOpacity: 0.72,
  },
  day: {
    earth: '#F4ECE0',
    water: '#BED7D8',
    parkA: '#C9E1B8',
    parkB: '#C0DBA9',
    sand: '#EFE2C8',
    buildings: '#E5DAC8',
    highway: '#E4C69B',
    highwayCasing: '#A5875E',
    major: '#E6CAA1',
    minor: '#EFE7D8',
    mask: '#F4ECE0',
    shoreInner: 'rgba(58, 108, 114, 0.3)',
    shoreMid: 'rgba(58, 108, 114, 0.17)',
    shoreOuter: 'rgba(58, 108, 114, 0.09)',
    contourFillInner: '#A9CE8F',
    contourFillMid: '#B6D89D',
    contourFillOuter: '#C3E0AD',
    waterPatternOpacity: 0.76,
  },
  sunset: {
    earth: '#DEC5A8',
    water: '#7896A3',
    parkA: '#9BB689',
    parkB: '#8FA97D',
    sand: '#D8BC98',
    buildings: '#CFB394',
    highway: '#D9AE79',
    highwayCasing: '#8A6943',
    major: '#DCB584',
    minor: '#D5BEA2',
    mask: '#DEC5A8',
    shoreInner: 'rgba(246, 194, 126, 0.32)',
    shoreMid: 'rgba(52, 82, 94, 0.22)',
    shoreOuter: 'rgba(46, 74, 86, 0.12)',
    contourFillInner: '#7F9E6B',
    contourFillMid: '#8DAA79',
    contourFillOuter: '#9BB587',
    waterPatternOpacity: 0.58,
  },
};

export function buildEditorialMapStyle(origin) {
  const baseLight = namedFlavor('light');

  // Bang mau sa ban thu cong (Warm Handcrafted Island Diorama):
  // - Nen giay am (#F4ECE0), nuoc vinh xanh ngoc celadon (#BED7D8), rung xanh sage (#C5DFB4)
  // - Truc duong chinh mau cat vang ochre (#E4C69B / vien #A5875E), duong nhanh diu (#EFE7D8), 0 #fff
  const nauticalFlavor = {
    ...baseLight,
    background: '#F4ECE0',
    earth: '#F4ECE0',
    park_a: '#C9E1B8',
    park_b: '#C0DBA9',
    wood_a: '#C5DFB4',
    wood_b: '#BAD8A6',
    scrub_a: '#CCE3BC',
    scrub_b: '#C2DCB0',
    farmland: '#ECE6D2',
    sand: '#EFE2C8',
    beach: '#EFE2C8',
    glacier: '#E9F1F0',
    hospital: '#EFE5D6',
    industrial: '#EAD2B5',
    school: '#ECE3D3',
    pedestrian: '#EFE7D8',
    pier: '#E5DAC6',
    water: '#BED7D8',
    buildings: '#E5DAC8',
    buildings_outline: '#D3C5AF',

    // Protomaps v5 road, casing, bridge & tunnel keys (zero stark #ffffff stripes)
    highway: '#E4C69B',
    highway_casing: '#A5875E',
    highway_casing_early: '#A5875E',
    highway_casing_late: '#A5875E',
    major: '#E6CAA1',
    major_road: '#E6CAA1',
    major_road_casing: '#AB8E66',
    major_casing_early: '#AB8E66',
    major_casing_late: '#AB8E66',
    link: '#E9D2AF',
    link_casing: '#B89D76',
    medium_road: '#EBE0CC',
    medium_road_casing: '#C7B69B',
    minor_a: '#EFE7D8',
    minor_b: '#EFE7D8',
    minor_road: '#EFE7D8',
    minor_service: '#F1EAE0',
    minor_casing: '#DACDB8',
    minor_road_casing: '#DACDB8',
    minor_service_casing: '#E2D7C5',
    other: '#EFE7D8',

    bridges_highway: '#E4C69B',
    bridges_major: '#E6CAA1',
    bridges_link: '#E9D2AF',
    bridges_minor: '#EFE7D8',
    bridges_other: '#EFE7D8',
    bridges_highway_casing: '#A5875E',
    bridges_major_casing: '#AB8E66',
    bridges_link_casing: '#B89D76',
    bridges_minor_casing: '#DACDB8',
    bridges_other_casing: '#DACDB8',

    tunnel_highway: '#DFC39A',
    tunnel_major: '#E2C8A2',
    tunnel_link: '#E6CFAF',
    tunnel_minor: '#EBE2D2',
    tunnel_other: '#EBE2D2',

    city_label: '#25211B',
    city_label_halo: '#F4ECE0',
    state_label: '#575145',
    state_label_halo: '#F4ECE0',
    subplace_label: '#5A5245',
    subplace_label_halo: '#F4ECE0',
    roads_label_minor: '#6B5D4D',
    roads_label_minor_halo: '#F4ECE0',
    roads_label_major: '#3D3123',
    roads_label_major_halo: '#F6EFE3',
    water_label: '#3C6669',
    water_label_halo: '#D7E8E9',
    ocean_label: '#3C6669',
    ocean_label_halo: '#D7E8E9',
    peak_label: '#46613C',
    peak_label_halo: '#F4ECE0',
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
