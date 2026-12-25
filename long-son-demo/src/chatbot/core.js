// Logic tra cuu cua Tro ly du lich Long Son, dung CHUNG cho:
//   - trinh duyet (src/components/ChatAssistant.jsx): tra loi khi khong goi duoc server,
//   - server (server/chatbot/*): chon du lieu gui cho Gemini va kiem soat pham vi.
// Thuan JavaScript (khong dung API rieng cua trinh duyet hay Node) de ca hai noi import duoc.
import { getCategoryLabel } from '../data/categories.js';

// ---------------------------------------------------------------------------
// Chuan hoa tieng Viet
// ---------------------------------------------------------------------------

export function stripTones(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

// Chu thuong, giu nguyen dau tieng Viet, bo dau cau/ky tu dac biet.
export function cleanText(value = '') {
  return String(value)
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Ban khong dau (giu ten ham cu cho cac noi khac dung).
export function normalize(value = '') {
  return stripTones(cleanText(value));
}

const hasTones = (text) => /[^\x00-\x7f]/.test(text);
const toTokens = (text) => (text ? text.split(' ').filter(Boolean) : []);

// Cau hoi go CO dau -> so khop co dau (tranh "mùa" ~ "mua", "hàu" ~ "hậu").
// Cau hoi go KHONG dau -> so khop khong dau.
function analyzeQuestion(question) {
  const toned = cleanText(question);
  const useTones = hasTones(toned);
  const text = useTones ? toned : stripTones(toned);
  return { useTones, text, tokens: toTokens(text) };
}

function phraseList(phrases) {
  return {
    toned: phrases.map((p) => toTokens(cleanText(p))),
    plain: phrases.map((p) => toTokens(stripTones(cleanText(p)))),
  };
}

function containsPhrase(tokens, phraseTokens) {
  if (!phraseTokens.length || phraseTokens.length > tokens.length) return false;
  for (let i = 0; i <= tokens.length - phraseTokens.length; i += 1) {
    let ok = true;
    for (let j = 0; j < phraseTokens.length; j += 1) {
      if (tokens[i + j] !== phraseTokens[j]) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

function matchesAny(analysis, list) {
  const phrases = analysis.useTones ? list.toned : list.plain;
  return phrases.some((phrase) => containsPhrase(analysis.tokens, phrase));
}

function firstMatch(analysis, list, rawPhrases) {
  const phrases = analysis.useTones ? list.toned : list.plain;
  const index = phrases.findIndex((phrase) => containsPhrase(analysis.tokens, phrase));
  return index === -1 ? null : rawPhrases[index];
}

// ---------------------------------------------------------------------------
// Tu khoa
// ---------------------------------------------------------------------------

// Tu chung chung, khong dung de cham diem noi dung.
const STOP_WORDS_TONED = [
  'tôi', 'mình', 'bạn', 'em', 'anh', 'chị', 'là', 'và', 'có', 'không', 'những', 'các', 'cho',
  'với', 'gì', 'nào', 'ở', 'tại', 'một', 'hay', 'giúp', 'về', 'được', 'thế', 'muốn', 'xin',
  'hỏi', 'nhé', 'ạ', 'à', 'ơi', 'đi', 'đến', 'tới', 'như', 'bao', 'nhiêu', 'đâu', 'sao', 'làm',
  'ra', 'vào', 'của', 'này', 'đó', 'kia', 'thì', 'mà', 'nên', 'cần', 'biết', 'giới', 'thiệu',
  'ngon', 'tốt', 'đẹp', 'nổi', 'tiếng', 'nhất', 'rất', 'lắm', 'quá', 'long', 'sơn', 'xã',
  'địa', 'điểm', 'nơi', 'chỗ', 'khu', 'vực', 'gợi', 'ý', 'cách', 'bằng', 'chơi', 'đâu',
  'hiện', 'nay', 'thể', 'ai', 'khi', 'lúc', 'nữa', 'thêm', 'cũng', 'vậy', 'nhỉ', 'chứ',
];
const STOP_TONED = new Set(STOP_WORDS_TONED);
const STOP_PLAIN = new Set(STOP_WORDS_TONED.map((w) => stripTones(w)));

// Nhom y dinh -> danh muc (slug trong src/data/categories.js).
const INTENT_DEFS = [
  {
    category: 'di-tich-tam-linh',
    phrases: ['di tích', 'tâm linh', 'lịch sử', 'văn hóa', 'đền', 'chùa', 'đình', 'miếu', 'lăng', 'mộ',
      'ông trần', 'khảo cổ', 'cổ vật', 'mặt nạ vàng', 'kiến trúc', 'lễ hội', 'thờ', 'bảo vật'],
  },
  {
    category: 'lang-be-am-thuc',
    phrases: ['ăn', 'ẩm thực', 'ăn uống', 'hải sản', 'món', 'đặc sản', 'bè', 'làng bè', 'nhà bè',
      'nuôi hàu', 'hàu', 'sò', 'sò huyết', 'bạch tuộc', 'cháo', 'câu cá', 'thực đơn'],
  },
  {
    category: 'an-uong',
    phrases: ['ăn', 'ẩm thực', 'ăn uống', 'hải sản', 'món', 'đặc sản', 'quán', 'quán ăn',
      'nhà hàng', 'bún riêu', 'ốc', 'bè cá'],
  },
  {
    category: 'sinh-thai-canh-quan',
    phrases: ['sinh thái', 'thiên nhiên', 'rừng', 'đước', 'ngập mặn', 'núi', 'leo núi', 'cảnh quan',
      'cây', 'chim', 'gò găng', 'phù sa'],
  },
  {
    category: 'cau-ngam-canh',
    phrases: ['cầu', 'ngắm', 'hoàng hôn', 'bình minh'],
  },
  {
    category: 'check-in',
    phrases: ['check in', 'chụp ảnh', 'sống ảo', 'view', 'viewpoint', 'ruộng muối', 'bà trao',
      'sông rạng', 'bà nanh', 'góc chụp'],
  },
  {
    category: 'tong-quan',
    phrases: ['diện tích', 'rộng', 'dân số', 'dân', 'người dân', 'hành chính', 'thuộc', 'tên gọi', 'kinh tế',
      'nghề', 'tổng quan', 'nằm ở đâu', 'lịch sử', 'sáp nhập'],
  },
].map((def) => ({ ...def, list: phraseList(def.phrases) }));

const FOOD_CATEGORY = 'lang-be-am-thuc';
const FOOD_CATEGORIES = new Set(['lang-be-am-thuc', 'an-uong']);

// Hoi dung 1 mon cu the -> chi lay muc co nhac mon do (khong lay mon khac chi vi cung "ngon").
// Mon 1 am tiet chi xet khi go co dau (khong dau de nham: "hau"~"hậu", "ghe"~"ghe" (thuyen)).
const DISH_PHRASES = ['bún bò', 'bún riêu', 'hủ tiếu', 'cơm tấm', 'bánh mì', 'bánh xèo', 'lẩu',
  'sò huyết', 'bạch tuộc', 'cháo hàu', 'tôm hùm', 'phở', 'hàu', 'ốc', 'ghẹ', 'mực'];
const DISH_LIST = phraseList(DISH_PHRASES);

const TRAVEL_TOPICS = phraseList([
  'du lịch', 'tham quan', 'địa điểm', 'điểm đến', 'long sơn', 'lịch trình', 'nhà lớn', 'ông trần',
  'nhà bè', 'làng bè', 'bè', 'chà và', 'rừng đước', 'đước', 'núi nứa', 'giồng lớn', 'gò găng',
  'bà nanh', 'bà trao', 'sông rạng', 'ruộng muối', 'bè cá', 'hàu', 'sò', 'hải sản', 'ẩm thực', 'ăn', 'uống', 'quán', 'nhà hàng', 'món', 'đặc sản',
  'bún', 'cà phê', 'cafe', 'nhậu', 'chợ', 'mua sắm', 'tâm linh', 'văn hóa', 'lịch sử', 'di tích',
  'đền', 'chùa', 'đình', 'miếu', 'lễ hội', 'bản đồ', 'giờ mở cửa', 'địa chỉ', 'đường đi', 'đi lại',
  'xe máy', 'ô tô', 'xe buýt', 'phà', 'cầu', 'chỉ đường', 'khách sạn', 'homestay', 'nhà nghỉ', 'ngủ',
  'thời tiết', 'mùa', 'giá', 'vé', 'check in', 'chụp ảnh', 'hoàng hôn', 'câu cá', 'gửi xe',
  'vũng tàu', 'sài gòn', ...DISH_PHRASES,
]);

// Diem so khop chu (khong tinh diem y dinh) tu muc nay tro len thi coi la cau hoi ve dia diem cua website.
const STRONG_MATCH = 6;

// Cau hoi can thong tin moi/ben ngoai -> server bat Google Search cho Gemini.
const EXTERNAL_INFO = phraseList([
  'giá', 'bao nhiêu tiền', 'giờ mở cửa', 'mở cửa', 'hôm nay', 'hiện nay', 'bây giờ', 'mới nhất',
  'gần đây', 'thời tiết', 'quán', 'nhà hàng', 'khách sạn', 'homestay', 'nhà nghỉ', 'số điện thoại',
  'liên hệ', 'đặt bàn', 'đặt phòng', 'tìm trên mạng', 'xe buýt', 'lịch tàu', 'sự kiện',
  'bún', 'phở', 'cà phê',
]);

const GENERAL_LONG_SON = phraseList(['long sơn']);

// ---------------------------------------------------------------------------
// Kho tri thuc
// ---------------------------------------------------------------------------

const text = (value, max = 4000) => String(value ?? '').trim().slice(0, max);
const textList = (value, maxItems = 40) =>
  (Array.isArray(value) ? value : [])
    .slice(0, maxItems)
    .map((item) => text(item, 1500))
    .filter(Boolean);

function slugify(value) {
  return stripTones(cleanText(value)).replace(/\s+/g, '-') || 'muc';
}

// Lam sach 1 dia diem (dung ca cho du lieu trinh duyet gui len, vd sau khi Admin sua).
export function sanitizeDestination(item, source = 'destinations') {
  if (!item || typeof item !== 'object' || !item.name) return null;
  const sources = (Array.isArray(item.sources) ? item.sources : [])
    .slice(0, 8)
    .map((s) => ({ label: text(s?.label, 200), url: /^https?:\/\//.test(String(s?.url || '')) ? text(s.url, 500) : undefined }))
    .filter((s) => s.label);
  return {
    id: text(item.id || item.slug || slugify(item.name), 120),
    name: text(item.name, 200),
    category: text(item.category, 60),
    categoryLabel: text(item.categoryLabel, 80) || getCategoryLabel(item.category),
    address: text(item.address, 300),
    lat: Number.isFinite(Number(item.lat)) ? Number(item.lat) : undefined,
    lng: Number.isFinite(Number(item.lng)) ? Number(item.lng) : undefined,
    shortDesc: text(item.shortDesc, 600),
    openingHours: text(item.openingHours, 200),
    bestTime: text(item.bestTime, 200),
    highlights: textList(item.highlights, 12),
    article: textList(item.article, 20),
    tips: text(item.tips, 800),
    sources,
    source,
  };
}

// Gom dia diem (destinations.json) + noi dung trang chu (longSonStory.js) + thong tin chung.
// Chuong truyen va 3 diem trong longSonStory.js da co trong destinations.json nen khong lap lai.
export function buildKnowledge({ destinations = [], story = {}, facts = [] } = {}) {
  const items = [];

  for (const item of destinations) {
    const clean = sanitizeDestination(item, 'destinations');
    if (clean) items.push(clean);
  }

  for (const fact of facts) {
    items.push({ ...fact, source: 'facts' });
  }

  for (const [key, route] of Object.entries(story.TRAVEL_ROUTES || {})) {
    items.push({
      id: `longson-route-${key}`,
      name: `Đường đi Long Sơn bằng ${route.label || key}`,
      category: 'duong-di',
      categoryLabel: 'Đường đi & Di chuyển',
      shortDesc: [route.duration, route.distance].filter(Boolean).join(' · '),
      highlights: [],
      article: [
        route.note,
        ...(route.stops || []).map((stop) => `${stop.time || ''}: ${stop.title || ''} – ${stop.detail || ''}`),
      ].filter(Boolean),
      tips: '',
      source: 'longSonStory',
    });
  }

  if (Array.isArray(story.DAY_ITINERARY) && story.DAY_ITINERARY.length) {
    items.push({
      id: 'longson-lich-trinh-mot-ngay',
      name: 'Lịch trình gợi ý một ngày ở Long Sơn',
      category: 'lich-trinh',
      categoryLabel: 'Lịch trình gợi ý',
      shortDesc: 'Lịch trình đi về trong ngày từ Sài Gòn',
      highlights: [],
      article: story.DAY_ITINERARY.map((step) => `${step.time}: ${step.title} – ${step.detail}`),
      tips: '',
      source: 'longSonStory',
    });
  }

  for (const note of story.ISLAND_PRACTICAL_NOTES || []) {
    items.push({
      id: `longson-note-${slugify(note.label)}`,
      name: note.label,
      category: note.category || 'kinh-nghiem',
      categoryLabel: note.category ? getCategoryLabel(note.category) : 'Kinh nghiệm tham quan',
      shortDesc: note.text,
      highlights: [],
      article: [note.text],
      tips: '',
      source: 'longSonStory',
    });
  }

  for (const panel of story.HORIZONTAL_GALLERY || []) {
    if (panel.type !== 'menu') continue;
    items.push({
      id: `longson-menu-${panel.id}`,
      name: panel.title,
      category: FOOD_CATEGORY,
      categoryLabel: getCategoryLabel(FOOD_CATEGORY),
      shortDesc: 'Món hải sản nên gọi khi ra nhà bè trên sông Chà Và (giá tham khảo trên website)',
      highlights: (panel.items || []).map((dish) => `${dish.name}: ${dish.price}`),
      article: [],
      tips: panel.tip || '',
      source: 'longSonStory',
    });
  }

  return items;
}

// Thay/them cac dia diem trinh duyet gui len (vd du lieu Admin vua sua trong localStorage).
export function mergeDestinations(knowledge, destinations = []) {
  const merged = new Map(knowledge.map((item) => [item.id, item]));
  for (const raw of destinations.slice(0, 100)) {
    const clean = sanitizeDestination(raw, 'client-current-data');
    if (clean) merged.set(clean.id, clean);
  }
  return [...merged.values()];
}

// ---------------------------------------------------------------------------
// Tim muc lien quan
// ---------------------------------------------------------------------------

function itemTokens(item, useTones) {
  const prep = (value) => {
    const cleaned = cleanText(value);
    return toTokens(useTones ? cleaned : stripTones(cleaned));
  };
  const name = prep(item.name);
  const body = prep(
    [item.categoryLabel, item.address, item.shortDesc, item.openingHours, item.bestTime,
      ...(item.highlights || []), ...(item.article || []), item.tips].filter(Boolean).join(' ')
  );
  const bigrams = (tokens) => {
    const set = new Set();
    for (let i = 0; i < tokens.length - 1; i += 1) set.add(`${tokens[i]} ${tokens[i + 1]}`);
    return set;
  };
  return {
    name: new Set(name),
    body: new Set(body),
    nameBigrams: bigrams(name),
    bodyBigrams: bigrams(body),
    joined: ` ${[...name, ...body].join(' ')} `,
  };
}

export function findRelevant(question, knowledge = [], limit = 6) {
  const analysis = analyzeQuestion(question);
  if (!analysis.tokens.length) return [];
  const stop = analysis.useTones ? STOP_TONED : STOP_PLAIN;

  const terms = [...new Set(analysis.tokens.filter((t) => t.length > 1 && !stop.has(t)))];
  const bigrams = [];
  for (let i = 0; i < analysis.tokens.length - 1; i += 1) {
    const a = analysis.tokens[i];
    const b = analysis.tokens[i + 1];
    if (!(stop.has(a) && stop.has(b))) bigrams.push(`${a} ${b}`);
  }

  const intents = INTENT_DEFS.filter((def) => matchesAny(analysis, def.list)).map((def) => def.category);
  const foodIntent = intents.some((cat) => FOOD_CATEGORIES.has(cat));
  const dish = firstMatch(analysis, DISH_LIST, DISH_PHRASES);
  const dishTokens = dish ? toTokens(analysis.useTones ? cleanText(dish) : stripTones(cleanText(dish))) : null;
  const ignoreDish = dishTokens && !analysis.useTones && dishTokens.length < 2;
  const generalQuestion = terms.length === 0;
  const aboutLongSon = generalQuestion && matchesAny(analysis, GENERAL_LONG_SON);

  const rows = knowledge
    .map((item) => {
      const tk = itemTokens(item, analysis.useTones);
      // Mot am tiet trung ten chi +3 (tieng Viet nhieu tu 2 am tiet: "phương trình" khong phai "lịch trình");
      // trung ca cum 2 am tiet moi duoc diem cao.
      let tokenScore = 0;
      for (const term of terms) {
        if (tk.name.has(term)) tokenScore += 3;
        else if (tk.body.has(term)) tokenScore += 1;
      }
      for (const pair of bigrams) {
        if (tk.nameBigrams.has(pair)) tokenScore += 5;
        else if (tk.bodyBigrams.has(pair)) tokenScore += 3;
      }

      let score = tokenScore;
      if (intents.includes(item.category)) score += 8;
      if (generalQuestion) {
        if (item.source === 'destinations' || item.source === 'client-current-data') score += 4;
        if (aboutLongSon && item.category === 'tong-quan') score += 8;
      }

      if (dishTokens && !ignoreDish && !tk.joined.includes(` ${dishTokens.join(' ')} `)) {
        score = 0;
        tokenScore = 0;
      } else if (foodIntent && !FOOD_CATEGORIES.has(item.category)) {
        score = Math.floor(score / 3);
      }

      return { item, score, tokenScore };
    })
    .filter((row) => row.score >= 3)
    .sort((a, b) => b.score - a.score);

  // Bo cac muc chi trung loang (duoi mot nua diem cua muc tot nhat).
  const cut = rows.length ? rows[0].score * 0.5 : 0;
  return rows.filter((row) => row.score >= cut).slice(0, limit);
}

const GREETINGS = phraseList(['xin chào', 'chào', 'hello', 'hi', 'alo', 'bạn là ai', 'bạn làm được gì',
  'giúp được gì']);
const THANKS = phraseList(['cảm ơn', 'cám ơn', 'thanks', 'thank you']);

// Chi dung cho cau NGOAI pham vi du lich: cau chao/cam on ngan -> tra loi than thien thay vi tu choi.
export function smallTalkReply(question) {
  const analysis = analyzeQuestion(question);
  if (analysis.tokens.length > 6) return null;
  if (matchesAny(analysis, THANKS)) return THANKS_REPLY;
  if (matchesAny(analysis, GREETINGS)) return GREETING_REPLY;
  return null;
}

// matches: ket qua cua findRelevant ({ item, score, tokenScore }).
export function isInTravelScope(question, matches = []) {
  if (matches.some((row) => (row.tokenScore ?? row.score ?? 0) >= STRONG_MATCH)) return true;
  return matchesAny(analyzeQuestion(question), TRAVEL_TOPICS);
}

export function asksExternalInfo(question) {
  return matchesAny(analyzeQuestion(question), EXTERNAL_INFO);
}

// Quy trinh chung cho server va trinh duyet:
//   done = true  -> tra loi ngay (chao hoi / ngoai pham vi), khong can goi Gemini;
//   done = false -> server gui `matches` cho Gemini; `reply` la cau tra loi du phong (offline).
export function planAnswer(question, knowledge = []) {
  const matches = findRelevant(question, knowledge);
  if (!isInTravelScope(question, matches)) {
    const small = smallTalkReply(question);
    return { done: true, mode: small ? 'smalltalk' : 'guardrail', reply: small || OUT_OF_SCOPE_REPLY, matches: [] };
  }
  return {
    done: false,
    mode: 'offline',
    reply: formatOfflineAnswer(question, matches),
    matches,
    useGoogleSearch: matches.length === 0 || asksExternalInfo(question),
  };
}

// ---------------------------------------------------------------------------
// Dinh dang
// ---------------------------------------------------------------------------

export const OUT_OF_SCOPE_REPLY =
  'Mình là Trợ lý du lịch của website xã đảo Long Sơn nên chỉ hỗ trợ các câu hỏi về địa điểm, tham quan, lịch trình, ẩm thực, văn hóa, lịch sử và đường đi tới Long Sơn nhé.';

export const GREETING_REPLY =
  'Chào bạn! Mình là Trợ lý du lịch của website xã đảo Long Sơn. Bạn có thể hỏi mình về Nhà Lớn – Đền Ông Trần, làng bè và hàu sữa, quán ăn ngon, điểm check-in chụp ảnh, núi Nứa, rừng đước, cầu Chà Và, đường đi hoặc lịch trình một ngày nhé.';

export const THANKS_REPLY =
  'Rất vui được giúp bạn! Cần thêm thông tin gì về Long Sơn thì cứ hỏi mình nhé.';

export const NO_MATCH_REPLY =
  'Mình chưa tìm thấy thông tin phù hợp trong dữ liệu của website. Bạn thử hỏi theo tên địa điểm (Nhà Lớn, làng bè, quán ăn, ruộng muối, cầu Bà Nanh, núi Nứa, rừng đước, cầu Chà Và, Giồng Lớn), món ăn, điểm check-in, đường đi hoặc lịch trình nhé.';

// Khoi du lieu gui cho Gemini.
export function toContext(item) {
  return [
    `Tên: ${item.name || ''}`,
    `Nhóm: ${item.categoryLabel || item.category || ''}`,
    `Địa chỉ: ${item.address || 'Chưa có dữ liệu'}`,
    `Mô tả: ${item.shortDesc || ''}`,
    `Giờ tham quan: ${item.openingHours || 'Chưa có dữ liệu'}`,
    `Thời điểm phù hợp: ${item.bestTime || 'Chưa có dữ liệu'}`,
    `Điểm nổi bật: ${(item.highlights || []).join('; ')}`,
    `Nội dung: ${(item.article || []).join(' ')}`,
    `Lưu ý: ${item.tips || ''}`,
    `Nguồn: ${(item.sources || []).map((s) => s.label).join('; ') || 'Nội dung website'}`,
  ].join('\n');
}

// Cau tra loi khi khong co Gemini: trich thong tin tim duoc (dang markdown don gian).
export function formatOfflineAnswer(question, matches, { inScope = true } = {}) {
  if (!inScope) return OUT_OF_SCOPE_REPLY;
  if (!matches.length) return NO_MATCH_REPLY;

  const blocks = matches.slice(0, 3).map(({ item }) => {
    const lines = [`**${item.name}**${item.categoryLabel ? ` · ${item.categoryLabel}` : ''}`];
    const summary = item.shortDesc || (item.article || [])[0];
    if (summary) lines.push(summary);
    for (const point of (item.highlights || []).slice(0, 4)) lines.push(`- ${point}`);
    if (!item.highlights?.length && item.article?.length > 1) {
      for (const point of item.article.slice(item.shortDesc ? 0 : 1, 6)) lines.push(`- ${point}`);
    }
    if (item.address) lines.push(`Địa chỉ: ${item.address}`);
    if (item.openingHours) lines.push(`Giờ tham quan: ${item.openingHours}`);
    if (item.bestTime) lines.push(`Thời điểm đẹp: ${item.bestTime}`);
    if (item.tips) lines.push(`Lưu ý: ${item.tips}`);
    return lines.join('\n');
  });

  return `Theo dữ liệu của website:\n\n${blocks.join('\n\n')}`;
}
