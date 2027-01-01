import { localize } from '../i18n';
const RAW_STORY_CHAPTERS = [
  {
    id: 'nha-lon',
    time: '08:30',
    tide: 'Buổi sáng · Di sản',
    place: 'Nhà Lớn Long Sơn · Chân Núi Nứa',
    title: 'Hàng cột gỗ lim và khoảng sân gạch tàu',
    bgTone: '#F4EFE6',
    washColor: 'rgba(218, 178, 118, 0.24)',
    image: '/images/places/nha-ngoi-ls.jpg',
    imageCaption: 'Hành lang mái ngói Nhà Lớn Long Sơn · trungydang / CC BY 3.0',
    insetImage: '/images/nha-lon-gate.jpg',
    insetCaption: 'Cổng tam quan dưới chân núi Nứa',
    paragraphs: [
      'Nắng sớm chưa kịp gắt thì khoảng sân trước Nhà Lớn đã quét sạch bóng. Quần thể rộng gần hai hecta nép mình dưới triền Đông núi Nứa, nối liền nhau bằng những mái ngói âm dương nhuốm màu thời gian và dãy cột cao đều tăm tắp.',
      'Người dân trên đảo gọi nơi này bằng hai tiếng thân thương: Đền Ông Trần. Không hàng quán chèo kéo, không vé vào cổng — chỉ có mùi nhang trầm thoang thoảng và nếp sống cộng đồng giữ nguyên vẹn suốt hơn một thế kỷ.',
      "Nhìn toàn cảnh, các nếp nhà nối tiếp nhau quanh sân và hành lang. Nhà Lớn được cộng đồng đạo Ông Trần xây dựng trong giai đoạn 1910–1929; bên cạnh không gian thờ tự còn có những hạng mục dành cho sinh hoạt chung.",
      "Hãy dành một lúc nhìn lên những đường mái rồi trở lại khoảng sân. Bố cục nhiều lớp và các chi tiết chạm gỗ là những điểm đáng quan sát khi tìm hiểu kiến trúc Nam Bộ."
    ],
    footnote: 'Trang phục kín đáo, bước chân nhẹ và giữ yên lặng khi đi qua khu chánh điện.',
  },
  {
    id: 'be-hau',
    time: '12:00',
    tide: 'Buổi trưa · Làng bè',
    place: 'Làng Bè Sông Chà Và',
    title: 'Mũi ghe rẽ sóng ra giữa dòng nước lợ',
    bgTone: '#ECEEE9',
    washColor: 'rgba(130, 174, 162, 0.22)',
    image: '/images/be-hau.jpg',
    imageCaption: 'Đò máy xuất bến đi qua dải cọc nuôi hàu và các nhà bè nổi trên sông Chà Và.',
    insetImage: '/images/oyster-dish.jpg',
    insetCaption: 'Hàu sữa nướng ngay tại lồng bè',
    paragraphs: [
      'Gần trưa, nước từ cửa biển dâng đầy lòng sông Chà Và. Đứng từ mũi chiếc đò gỗ sơn xanh đỏ, trước mắt mở ra hai dãy nhà bè san sát nổi bập bềnh trên mặt nước xanh ngọc — nơi nuôi loại hàu sữa béo ngọt nức tiếng khắp vùng Đông Nam Bộ.',
      'Bữa trưa trên đảo không cần bàn ghế cầu kỳ. Ngồi trên sàn gỗ lộng gió, nghe tiếng sóng vỗ đều dưới chân và chờ những vỉ hàu vừa kéo từ lồng lên bếp than hồng.',
      "Ở làng bè, cảnh quan và công việc gắn liền với nhau. Những lồng nuôi trên mặt nước là nơi người dân chăm sóc thủy sản; ngoài hàu còn có các loại cá nuôi. Mỗi bè có cách đón khách riêng, vì vậy nên hỏi trước khi ghé.",
      "Nếu có dịp trò chuyện với chủ bè, hãy hỏi về một ngày làm nghề và cách lựa chọn thời điểm chăm lồng. Câu chuyện ấy giúp bữa trưa trên sông có thêm bối cảnh."
    ],
    footnote: 'Mùa khô từ tháng 11 đến tháng 4 là lúc hàu chắc thịt và đậm vị nhất.',
  },
  {
    id: 'rung-duoc',
    time: '15:30',
    tide: 'Buổi chiều · Sinh thái',
    place: 'Rạch Nhỏ & Rừng Đước Ngập Mặn',
    title: 'Nơi tán đước soi bóng xuống mặt nước lặng',
    bgTone: '#E3E9E4',
    washColor: 'rgba(98, 146, 116, 0.24)',
    image: '/images/rung-duoc.jpg',
    imageCaption: 'Dải rừng ngập mặn ven rạch nội đảo giữ nhịp sinh thái tự nhiên cho vùng nước lợ.',
    insetImage: '/images/mangrove-roots.jpg',
    insetCaption: 'Bộ rễ đước lộ ra khi nước ròng',
    paragraphs: [
      'Rời trục đường chính, những con rạch nhỏ dẫn vào vùng rừng ngập mặn hoàn toàn tách biệt với phố thị. Gió từ phía biển thổi qua tầng lá đước dày mang theo mùi mặn nhè nhẹ của phù sa và bùn non.',
      'Chính dải rừng ngập mặn này là lớp áo giáp lọc nước tự nhiên, nuôi sống cả những bè hàu, vựa sò huyết lẫn nhịp sống chậm rãi của xóm chài quanh đảo.',
      "Rừng ngập mặn nằm ở vùng chuyển tiếp giữa sông và biển. Khi mực nước thay đổi, phần rễ và bãi bùn hiện ra khác nhau, cho phép người quan sát nhận ra những lớp cảnh quan thường bị nước che khuất.",
      "Một chuyến dạo ven rạch nên dành chỗ cho việc quan sát yên lặng. Hãy giữ rác mang theo, tránh làm xáo trộn bãi bùn và chỉ vào những khu vực được phép."
    ],
    footnote: 'Buổi chiều sau 15 giờ là khoảng thời gian dịu nắng nhất để men theo bờ đê ngắm rừng đước.',
  },
];

const RAW_HORIZONTAL_GALLERY = [
  {
    id: 'oyster-grill',
    type: 'photo',
    kicker: '12:30 · TRÊN SÀN BÈ',
    title: 'Hàu sữa nướng than',
    caption: 'Tách vỏ ngay tại lồng bè, giữ trọn phần nước ngọt thanh bên trong thớ thịt.',
    image: '/images/oyster-dish.jpg',
    aspect: 'wide',
  },
  {
    id: 'raft-menu',
    type: 'menu',
    kicker: 'GHI CHÉP NHÀ BÈ',
    title: 'Vài món nên gọi khi ra bè',
    items: [
      { name: 'Hàu sống mù tạt chanh ớt', price: '120 – 160k / đĩa', min: 120, max: 160 },
      { name: 'Hàu nướng mỡ hành đậu phộng', price: '140 – 180k / phần', min: 140, max: 180 },
      { name: 'Cháo hàu đậu xanh nồi đất', price: '130 – 170k / nồi', min: 130, max: 170 },
      { name: 'Sò huyết Chà Và nướng mọi', price: '160 – 220k / kg', min: 160, max: 220 },
      { name: 'Bạch tuộc nhúng lá me non', price: '180 – 240k / nồi', min: 180, max: 240 },
    ],
    tip: 'Nên gửi xe ở bến đò rồi đi tàu nhỏ ra bè; hải sản thường cân theo ký kèm công chế biến, cứ hỏi nhẹ chủ bè trước khi gọi.',
  },
  {
    id: 'nha-lon-gate',
    type: 'photo',
    kicker: 'KIẾN TRÚC BẢN ĐỊA',
    title: 'Cổng tam quan dưới chân Núi Nứa',
    caption: 'Lối vào khu di tích Nhà Lớn tựa lưng thẳng vào sườn núi xanh thẫm.',
    image: '/images/nha-lon-gate.jpg',
    aspect: 'tall',
  },
  {
    id: 'mangrove-roots',
    type: 'photo',
    kicker: 'CON NƯỚC RÒNG',
    title: 'Bộ rễ đước trên bãi phù sa',
    caption: 'Mỗi lần thủy triều rút, hệ rễ chằng chịt lại lộ ra như một bức điêu khắc của tự nhiên.',
    image: '/images/mangrove-roots.jpg',
    aspect: 'wide',
  },
];

const RAW_HERITAGE_QUOTE =
  'Ở Long Sơn, người ta không vội vã tính giờ bằng đồng hồ phố thị. Cứ nhìn mực nước dưới chân cọc đước mà biết khi nào ghe ra bè, khi nào bếp than lên khói, và khi nào mặt trời sắp chạm nhịp cầu Chà Và.';

const RAW_TRAVEL_ROUTES = {
  car: {
    label: 'Ô tô',
    duration: '~2 giờ',
    distance: '88 km',
    note: 'Thuận tiện nhất cho gia đình hoặc nhóm bạn đi về trong ngày qua tuyến cao tốc Long Thành – Dầu Giây.',
    stops: [
      {
        time: '00:00',
        title: 'Trung tâm Sài Gòn',
        detail: 'Lên cao tốc TP.HCM – Long Thành – Dầu Giây hướng Đồng Nai.',
      },
      {
        time: '~1g 15p',
        title: 'Quốc lộ 51 · Phú Mỹ',
        detail: 'Rẽ ra Quốc lộ 51 hướng Bà Rịa, qua khu Phú Mỹ rẽ phải vào đường Hoàng Sa.',
      },
      {
        time: '~1g 50p',
        title: 'Cầu Gò Găng & Cầu Chà Và',
        detail: 'Qua hai nhịp cầu lớn, bắt đầu thấy rừng đước và dãy nhà bè hàu trải dọc mặt sông.',
      },
      {
        time: '~2g 00p',
        title: 'Xã đảo Long Sơn',
        detail: 'Rẽ vào sân Nhà Lớn tham quan trước hoặc gửi xe ngay bến đò hai đầu cầu Chà Và.',
      },
    ],
  },
  motorbike: {
    label: 'Xe máy',
    duration: '~2g 20p',
    distance: '84 km',
    note: 'Xe máy không lưu thông trên cao tốc Long Thành; đi phà Cát Lái giúp rút ngắn quãng đường và mát mẻ hơn.',
    stops: [
      {
        time: '00:00',
        title: 'Trung tâm Sài Gòn',
        detail: 'Qua phà Cát Lái sang Nhơn Trạch (hoặc đi Xa lộ Hà Nội ra Ngã ba Vũng Tàu).',
      },
      {
        time: '~1g 25p',
        title: 'Quốc lộ 51 · Phú Mỹ',
        detail: 'Nhập Quốc lộ 51 hướng Bà Rịa, giữ tốc độ ổn định vì đoạn này nhiều xe lớn.',
      },
      {
        time: '~2g 05p',
        title: 'Đường Hoàng Sa & Cầu Chà Và',
        detail: 'Rẽ phải vào đường Hoàng Sa, đường rộng và lộng gió sông xuyên qua vùng đước.',
      },
      {
        time: '~2g 20p',
        title: 'Xã đảo Long Sơn',
        detail: 'Gửi xe miễn phí tại bến đò ra bè hàu hoặc chạy men đường đê khám phá quanh đảo.',
      },
    ],
  },
};

const RAW_DAY_ITINERARY = [
  { time: '07:00', title: 'Xuất phát từ Sài Gòn', detail: 'Đi sớm để tránh nắng gắt trên Quốc lộ 51.' },
  { time: '09:00', title: 'Thăm Nhà Lớn Long Sơn', detail: 'Dạo sân gạch, nghe chuyện khẩn hoang dưới chân núi Nứa.' },
  { time: '11:30', title: 'Đi đò ra làng bè ăn trưa', detail: 'Thưởng thức hàu sữa nướng, sò huyết và cháo hàu nóng.' },
  { time: '15:30', title: 'Rừng đước & hoàng hôn', detail: 'Chạy dọc bờ đê ngắm triều lên rồi về lại Sài Gòn lúc 18:00.' },
];

const RAW_MAP_ISLAND_SPOTS = [
  {
    id: 'nha-lon',
    mapSlug: 'nha-lon-long-son',
    num: '01',
    name: 'Nhà Lớn Long Sơn',
    area: 'Chân núi Nứa · Di tích kiến trúc 1910',
    distanceFromBridge: 'Cách cầu Chà Và ~3,5 km',
    image: '/images/nha-lon-gate.jpg',
    tip: 'Mở cửa tự do cả ngày, không thu vé. Có bãi đỗ ô tô và xe máy rộng ngay trước cổng tam quan; nhớ mặc trang phục kín đáo qua gối.',
    // Toa do: OpenStreetMap (way 614449966), cung bo voi public/data/destinations.json
    lat: 10.454398,
    lng: 107.096236,
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=10.454398,107.096236',
    pinX: 572,
    pinY: 344,
  },
  {
    id: 'lang-be',
    mapSlug: 'lang-be-song-cha-va',
    num: '02',
    name: 'Bến đò & Làng bè Chà Và',
    area: 'Sông Chà Và · Khu bè hàu nổi',
    distanceFromBridge: 'Ngay chân cầu Chà Và',
    image: '/images/oyster-dish.jpg',
    tip: 'Gửi xe tại bến đò bên chân cầu, tàu gỗ của nhà bè sẽ ra đón miễn phí chỉ khoảng 5 phút lướt sóng là tới bè ăn trưa.',
    // Toa do: OpenStreetMap (node 6959910470)
    lat: 10.44895,
    lng: 107.122166,
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=10.44895,107.122166',
    pinX: 646,
    pinY: 298,
  },
  {
    id: 'rung-duoc',
    mapSlug: 'rung-duoc-ngap-man',
    num: '03',
    name: 'Đường đê Rừng đước ngập mặn',
    area: 'Ven sông Rạng & vịnh Gành Rái',
    distanceFromBridge: 'Men theo trục đường quanh đảo',
    image: '/images/mangrove-roots.jpg',
    tip: 'Đẹp nhất từ 15:30 đến hoàng hôn khi nắng dịu và gió biển thổi mát qua tán đước; đoạn đường ven sông rất vắng và thoáng.',
    // Diem dai dien ven duong Hoang Sa, gan cau Ba Nanh (vung rung ngap man OSM way 616052313)
    lat: 10.47438,
    lng: 107.09095,
    mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=10.47438,107.09095',
    pinX: 508,
    pinY: 392,
  },
];

const RAW_ISLAND_PRACTICAL_NOTES = [
  {
    label: 'Mùa hàu ngon nhất',
    category: 'lang-be-am-thuc',
    text: 'Tháng 11 đến tháng 4 (mùa khô) nước lợ ổn định, hàu sữa chắc thịt và béo ngọt hơn hẳn mùa mưa.',
  },
  {
    label: 'Gửi xe & đi đò ra bè',
    category: 'lang-be-am-thuc',
    text: 'Dọc hai đầu cầu Chà Và có nhiều bến đò nhỏ đưa khách miễn phí ra nhà bè ăn trưa. Nên hỏi giá cân ký và công chế biến trước khi gọi món.',
  },
  {
    label: 'Trang phục tại Nhà Lớn',
    category: 'di-tich-tam-linh',
    text: 'Di tích không thu vé vào cổng. Du khách mặc quần áo lịch sự qua gối và giữ yên lặng trong khu chánh điện.',
  },
];

// Bo tu lieu anh thuc dia dung cho muc "Ong kinh tu lieu thuc dia" tren trang chu.
// Metadata chinh thuc duoc dong bo tu /images/archive/manifest.json khi tai trang.
const RAW_ARCHIVE_CONTACT_SHEET = [
  {
    id: 'oc-eo',
    frame: 'LS-01',
    era: 'Thế kỷ I TCN – II SCN',
    title: 'Hiện vật vàng văn hóa Óc Eo',
    caption: 'Khuyên tai vàng thuộc dòng chảy văn hóa Óc Eo trưng bày tại Bảo tàng Lịch sử Quốc gia — minh họa lớp di sản cổ tương đồng với di chỉ Giồng Lớn trên giồng cát ven núi Nứa.',
    image: '/images/archive/oc-eo-tu-lieu.jpg',
    fallbackImage: '/images/nha-lon-gate.jpg',
    credit: 'Gary Todd · CC0 1.0 (Wikimedia Commons)',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Oc_Eo_Culture_Gold_Jewelry_01.jpg',
  },
  {
    id: 'ghe-bau',
    frame: 'LS-02',
    era: 'Khoảng năm 1900 – truyền thống',
    title: 'Bến Đá và ghe thuyền Long Sơn',
    caption: 'Những chiếc ghe gỗ mũi vẽ mắt truyền thống neo đậu tại bến Đá xã đảo Long Sơn, gợi lại nếp giao thương và khai hoang bằng đường sông nước triền núi Nứa.',
    image: '/images/archive/ghe-bau-tu-lieu.jpg',
    fallbackImage: '/images/hero-river.jpg',
    credit: 'Bùi Thụy Đào Nguyên · CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:B%E1%BA%BFn_%C4%90%C3%A1.jpg',
  },
  {
    id: 'nha-lon-archive',
    frame: 'LS-03',
    era: '1910 – 1929',
    title: 'Cổng và mái ngói âm dương Nhà Lớn Long Sơn',
    caption: 'Ảnh tư liệu khu cổng và dãy mái ngói âm dương của quần thể Nhà Lớn Long Sơn (Đền Ông Trần) nép mình dưới triền núi Nứa — di tích kiến trúc nghệ thuật cấp quốc gia.',
    image: '/images/archive/nha-lon-tu-lieu.jpg',
    fallbackImage: '/images/nha-lon.jpg',
    credit: 'Bùi Thụy Đào Nguyên · CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Nh%C3%A0_L%E1%BB%9Bn_Long_S%C6%A1n.jpg',
  },
  {
    id: 'lang-be-archive',
    frame: 'LS-04',
    era: 'Sinh kế bản địa',
    title: 'Làng bè nuôi thủy sản trên sông nước Long Sơn',
    caption: 'Cụm nhà bè nổi và ghe gỗ neo đậu ven bờ xã đảo Long Sơn — bức ảnh thực địa ghi lại nhịp sống nghề nuôi trồng thủy sản trên vùng nước lợ Chà Và.',
    image: '/images/archive/lang-be-tu-lieu.jpg',
    fallbackImage: '/images/be-hau.jpg',
    credit: 'Bùi Thụy Đào Nguyên · CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:B%C3%A8_c%C3%A1_Long_S%C6%A1n.jpg',
  },
  {
    id: 'rung-duoc-archive',
    frame: 'LS-05',
    era: 'Sinh thái cửa sông',
    title: 'Hệ sinh thái rừng đước ngập mặn Đông Nam Bộ',
    caption: 'Dải rừng ngập mặn Rừng Sác ven cửa sông nối liền không gian sinh thái vùng nước lợ TP. Hồ Chí Minh – Bà Rịa – Vũng Tàu cùng những chiếc ghe gỗ nhỏ neo đậu.',
    image: '/images/archive/rung-duoc-tu-lieu.jpg',
    fallbackImage: '/images/rung-duoc.jpg',
    credit: 'Lưu Ly · CC BY 3.0 (Wikimedia Commons)',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:R%E1%BB%ABng_S%C3%A1c_-_1.jpg',
  },
  {
    id: 'dao-long-son-archive',
    frame: 'LS-06',
    era: 'Không gian vịnh biển',
    title: 'Toàn cảnh vùng vịnh Gành Rái nhìn từ xa',
    caption: 'Mặt nước rộng lớn của vịnh Gành Rái — cửa ngõ giao lưu sông biển bao bọc quanh cụm núi đảo vùng Long Sơn – Vũng Tàu.',
    image: '/images/archive/dao-long-son-tu-lieu.jpg',
    fallbackImage: '/images/sunset-rafts.jpg',
    credit: 'vi:User:NDS, vi:User:Bac Luong · CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:V%E1%BB%8Bnh_G%C3%A0nh_R%C3%A1i.JPG',
  },
];

export const STORY_CHAPTERS = localize(RAW_STORY_CHAPTERS);
export const HORIZONTAL_GALLERY = localize(RAW_HORIZONTAL_GALLERY);
export const HERITAGE_QUOTE = localize(RAW_HERITAGE_QUOTE);
export const TRAVEL_ROUTES = localize(RAW_TRAVEL_ROUTES);
export const DAY_ITINERARY = localize(RAW_DAY_ITINERARY);
export const MAP_ISLAND_SPOTS = localize(RAW_MAP_ISLAND_SPOTS);
export const ISLAND_PRACTICAL_NOTES = localize(RAW_ISLAND_PRACTICAL_NOTES);
export const ARCHIVE_CONTACT_SHEET = localize(RAW_ARCHIVE_CONTACT_SHEET);
