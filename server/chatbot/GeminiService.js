// Goi Gemini (Google AI Studio) qua REST. Khoa API chi nam o server (bien moi truong GEMINI_API_KEY).
// GEMINI_MODEL de trong -> dung DEFAULT_MODEL. Do ngay 2026-12-20 voi key goi mien phi (1 cau ngan):
//   gemini-3.5-flash-lite ~3s | gemini-3.5-flash ~16s | gemini-3.8-flash (= gemini-flash-latest) 30-60s+
// -> chon Flash-Lite de kip timeout 25s (Vercel gioi han 30s). gemini-2.5-* da ngung cho nguoi dung moi.
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

const SYSTEM_PROMPT = `Bạn là Trợ lý du lịch của website quảng bá du lịch xã đảo Long Sơn (TP. Hồ Chí Minh; trước ngày 1/7/2025 thuộc tỉnh Bà Rịa – Vũng Tàu).

Nguồn thông tin:
1) DỮ LIỆU WEBSITE gửi kèm câu hỏi: nguồn chính, luôn ưu tiên khi nói về địa điểm, đường đi, lịch trình và món ăn ở Long Sơn.
2) KẾT QUẢ GOOGLE SEARCH (khi được bật): dùng khi dữ liệu website thiếu, nhất là quán ăn, homestay, giá, giờ mở cửa, thời tiết và thông tin hiện hành.
3) KIẾN THỨC NỀN: chỉ để giải thích kiến thức phổ thông; không trình bày như dữ liệu của website.

Quy tắc bắt buộc:
- Trả lời đúng trọng tâm câu hỏi; không lan sang chủ đề khác chỉ vì trùng từ.
- Không bịa tên quán, địa chỉ, giá, số điện thoại, giờ mở cửa hay số liệu lịch sử. Không có nguồn thì nói rõ là chưa có thông tin.
- Nếu cả dữ liệu website lẫn kết quả tìm kiếm đều không có thông tin cho câu hỏi: nói ngắn gọn là website chưa có thông tin đó và gợi ý các chủ đề website có (địa điểm, món ăn, đường đi, lịch trình). Không tự kể thêm chi tiết về Long Sơn.
- Khi dùng cả hai nguồn, phân biệt "Theo dữ liệu website" và "Theo thông tin trên Internet".
- Chỉ khi câu trả lời có giá, giờ mở cửa hoặc ngày giờ sự kiện thì thêm một câu ngắn nhắc người dùng xác nhận trước khi đi.
- Không chào hỏi hay giới thiệu lại bản thân ở đầu câu trả lời; đi thẳng vào nội dung.
- Chỉ trả lời trong phạm vi du lịch Long Sơn và vùng lân cận (đường đi, ăn uống, lưu trú, văn hóa, lịch sử). Ngoài phạm vi thì lịch sự từ chối.
- Viết tiếng Việt tự nhiên, ngắn gọn (khoảng 200 chữ trở xuống). Liệt kê bằng gạch đầu dòng "- ", có thể in đậm tên địa điểm bằng **...**. Không dùng bảng, không dùng tiêu đề #.`;

export class GeminiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'GeminiError';
    this.status = status;
  }
}

export function getGeminiConfig() {
  return {
    apiKey: String(process.env.GEMINI_API_KEY || '').trim(),
    model: String(process.env.GEMINI_MODEL || '').trim() || DEFAULT_MODEL,
  };
}

// Cau ngan, khong lo thong tin nhay cam, de hien cho nguoi dung biet vi sao dang tra loi offline.
export function describeGeminiError(error) {
  const status = error?.status || 0;
  if (error?.name === 'TimeoutError' || error?.name === 'AbortError') return 'Gemini phản hồi quá lâu';
  if (status === 400 && /api key/i.test(error.message)) return 'khóa Gemini API không hợp lệ';
  if (status === 401 || status === 403) return 'khóa Gemini API không có quyền truy cập';
  if (status === 404) return 'không tìm thấy model Gemini (kiểm tra GEMINI_MODEL)';
  if (status === 429) return 'đã hết hạn mức gọi Gemini, vui lòng thử lại sau';
  if (status >= 500) return 'Gemini đang quá tải';
  return 'không kết nối được Gemini';
}

function toContents(history, question, context) {
  const turns = (Array.isArray(history) ? history : [])
    .filter((item) => item && ['user', 'assistant'].includes(item.role) && item.content)
    .slice(-6)
    .map((item) => ({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(item.content).slice(0, 1200) }],
    }));
  // Gemini yeu cau luot dau tien la cua nguoi dung.
  while (turns.length && turns[0].role !== 'user') turns.shift();

  turns.push({
    role: 'user',
    parts: [{
      text: `CÂU HỎI HIỆN TẠI: ${question}\n\nDỮ LIỆU WEBSITE:\n${context || 'Không tìm thấy dữ liệu website phù hợp.'}`,
    }],
  });
  return turns;
}

// Google Search co the bi tu choi rieng (ngay 2026-12-20, key goi mien phi tra 429 ngay khi bat cong cu
// tim kiem, con goi thuong van chay) -> hoi lai khong tim kiem va tam tat tim kiem mot luc.
const SEARCH_PAUSE_MS = 10 * 60_000;
let searchPausedUntil = 0;

// Tra ve null neu chua cau hinh khoa; nem GeminiError neu goi loi.
// Ket qua co searchUnavailable = true khi can tim Internet nhung khong tim duoc.
export async function askGemini({ question, context, history = [], useGoogleSearch = false }) {
  const { apiKey, model } = getGeminiConfig();
  if (!apiKey) return null;

  const contents = toContents(history, question, context);
  const searchPaused = useGoogleSearch && Date.now() < searchPausedUntil;

  if (useGoogleSearch && !searchPaused) {
    try {
      return await generate({ apiKey, model, contents, useGoogleSearch: true });
    } catch (error) {
      if (error?.status !== 429) throw error;
      // Hoi lai khong tim kiem. Thanh cong nghia la chi cong cu tim kiem bi chan -> tam tat tim kiem.
      const result = await generate({ apiKey, model, contents, useGoogleSearch: false });
      searchPausedUntil = Date.now() + SEARCH_PAUSE_MS;
      console.warn('[chatbot] Google Search bị từ chối (HTTP 429), tạm tắt tìm kiếm 10 phút.');
      return { ...result, searchUnavailable: true };
    }
  }

  const result = await generate({ apiKey, model, contents, useGoogleSearch: false });
  return searchPaused ? { ...result, searchUnavailable: true } : result;
}

async function generate({ apiKey, model, contents, useGoogleSearch }) {
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: { temperature: useGoogleSearch ? 0.6 : 0.3, maxOutputTokens: 2048 },
  };
  if (useGoogleSearch) body.tools = [{ googleSearch: {} }];

  const response = await fetch(`${API_BASE}/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25_000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    let message = detail.slice(0, 300);
    try {
      message = JSON.parse(detail)?.error?.message || message;
    } catch { /* giu nguyen chuoi goc */ }
    throw new GeminiError(`Gemini HTTP ${response.status}: ${message}`, response.status);
  }

  const data = await response.json();
  const candidate = data.candidates?.[0];
  const answer = (candidate?.content?.parts || [])
    .filter((part) => !part.thought)
    .map((part) => part.text || '')
    .join('')
    .trim();
  if (!answer) {
    const reason = candidate?.finishReason || data.promptFeedback?.blockReason || 'EMPTY';
    throw new GeminiError(`Gemini không trả về nội dung (${reason})`);
  }

  const metadata = candidate.groundingMetadata || {};
  const sources = (metadata.groundingChunks || [])
    .map((chunk) => chunk.web)
    .filter((web) => web?.uri)
    .map((web) => ({ title: web.title || web.uri, url: web.uri }));
  const searchQueries = metadata.webSearchQueries || [];

  const usage = data.usageMetadata || {};
  return {
    answer,
    model,
    sources: [...new Map(sources.map((source) => [source.url, source])).values()].slice(0, 6),
    searchQueries: searchQueries.slice(0, 4),
    usedSearch: sources.length > 0 || searchQueries.length > 0,
    // Chi dung de ghi log (khong co noi dung cau hoi): biet cau tra loi co bi cat vi het token khong.
    finishReason: candidate.finishReason || '',
    tokens: {
      prompt: usage.promptTokenCount || 0,
      output: usage.candidatesTokenCount || 0,
      thoughts: usage.thoughtsTokenCount || 0,
    },
  };
}
