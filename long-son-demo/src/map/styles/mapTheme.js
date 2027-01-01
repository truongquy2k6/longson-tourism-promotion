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
    earth: '#EAE5D9',
    water: '#A7C0C0',
    parkA: '#B9C8AA',
    parkB: '#A9BC9B',
    sand: '#E4D9C6',
    buildings: '#D5CCBE',
    highway: '#D4B990',
    highwayCasing: '#978269',
    major: '#D7C3A2',
    minor: '#DDD8CC',
    mask: '#E4E0D5',
    shoreInner: 'rgba(44, 86, 91, 0.32)',
    shoreMid: 'rgba(44, 86, 91, 0.18)',
    shoreOuter: 'rgba(44, 86, 91, 0.09)',
    contourFillInner: '#829777',
    contourFillMid: '#96A989',
    contourFillOuter: '#ACBCA0',
    waterPatternOpacity: 0.56,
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

  // Warm architectural atlas palette with muted estuary water, sage land, and brass road accents.
  const nauticalFlavor = {
    ...baseLight,
    background: '#EAE5D9',
    earth: '#EAE5D9',
    park_a: '#B9C8AA',
    park_b: '#A9BC9B',
    wood_a: '#AABEA0',
    wood_b: '#96AD8D',
    scrub_a: '#C2CBB5',
    scrub_b: '#B5C1A8',
    farmland: '#D8D8C6',
    sand: '#E4D9C6',
    beach: '#E4D9C6',
    glacier: '#D9E3E1',
    hospital: '#DFD8CC',
    industrial: '#D8CBB7',
    school: '#E0D9CE',
    pedestrian: '#DDD8CC',
    pier: '#D1C4AF',
    water: '#A7C0C0',
    buildings: '#D5CCBE',
    buildings_outline: '#B8AD9E',

    // Protomaps v5 road, casing, bridge & tunnel keys
    highway: '#D4B990',
    highway_casing: '#978269',
    highway_casing_early: '#978269',
    highway_casing_late: '#978269',
    major: '#D7C3A2',
    major_road: '#D7C3A2',
    major_road_casing: '#9B8A72',
    major_casing_early: '#9B8A72',
    major_casing_late: '#9B8A72',
    link: '#DCC9AA',
    link_casing: '#AA997F',
    medium_road: '#DED5C3',
    medium_road_casing: '#B7AB96',
    minor_a: '#DDD8CC',
    minor_b: '#DDD8CC',
    minor_road: '#DDD8CC',
    minor_service: '#D7D1C4',
    minor_casing: '#C4BBAA',
    minor_road_casing: '#C4BBAA',
    minor_service_casing: '#C7BDAC',
    other: '#DAD5C9',

    bridges_highway: '#D4B990',
    bridges_major: '#D7C3A2',
    bridges_link: '#DCC9AA',
    bridges_minor: '#DDD8CC',
    bridges_other: '#DDD8CC',
    bridges_highway_casing: '#978269',
    bridges_major_casing: '#9B8A72',
    bridges_link_casing: '#AA997F',
    bridges_minor_casing: '#C4BBAA',
    bridges_other_casing: '#C4BBAA',

    tunnel_highway: '#CEB48D',
    tunnel_major: '#D3BE9E',
    tunnel_link: '#D9C7A9',
    tunnel_minor: '#D8D2C4',
    tunnel_other: '#D8D2C4',

    city_label: '#22211A',
    city_label_halo: '#F4F0E7',
    state_label: '#474A3D',
    state_label_halo: '#F4F0E7',
    subplace_label: '#46493B',
    subplace_label_halo: '#F4F0E7',
    roads_label_minor: '#5C503F',
    roads_label_minor_halo: '#F4F0E7',
    roads_label_major: '#362B1E',
    roads_label_major_halo: '#F4F0E7',
    water_label: '#3F6465',
    water_label_halo: '#D9E5E2',
    ocean_label: '#3F6465',
    ocean_label_halo: '#D9E5E2',
    peak_label: '#4B6546',
    peak_label_halo: '#E6E9DD',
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
