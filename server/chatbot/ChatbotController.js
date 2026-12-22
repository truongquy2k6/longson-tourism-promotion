// Xu ly POST /api/chat. Dung chung cho Express (server/index.js) va Vercel Function (api/chat.js).
import fs from 'node:fs';
import { getKnowledge } from './ChatbotKnowledge.js';
import { askGemini, describeGeminiError } from './GeminiService.js';
import { mergeDestinations, planAnswer, toContext } from '../../long-son-demo/src/chatbot/core.js';

const ON_VERCEL = Boolean(process.env.VERCEL);
const LOG_FILE = new URL('../data/chatbot-log.jsonl', import.meta.url);
let logDirReady = false;
const LIMIT_PER_MINUTE = 20;
const requestsByIp = new Map();

// Log khong luu noi dung cau hoi. Tren Vercel he thong file chi doc -> ghi ra console (xem trong Logs).
function logEvent(event) {
  const line = JSON.stringify({ at: new Date().toISOString(), ...event });
  if (ON_VERCEL) {
    console.log('[chatbot]', line);
    return;
  }
  try {
    // server/data/ khong co trong git (thu muc rong) -> tao khi ghi log lan dau.
    if (!logDirReady) {
      fs.mkdirSync(new URL('.', LOG_FILE), { recursive: true });
      logDirReady = true;
    }
    fs.appendFileSync(LOG_FILE, `${line}\n`, 'utf8');
  } catch (error) {
    console.warn('[chatbot] Không ghi được log:', error.message);
  }
}

function getClientIp(req) {
  // Vercel tu dat x-real-ip / x-forwarded-for (nguoi dung khong gia mao duoc).
  // Express: req.ip da xet cau hinh 'trust proxy' trong server/index.js.
  if (ON_VERCEL) {
    const forwarded = req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '';
    return String(forwarded).split(',')[0].trim() || 'unknown';
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

// Gioi han 20 cau/phut/IP. Tren Vercel moi instance co bo dem rieng nen chi giam tai, khong tuyet doi.
function allowRequest(ip) {
  const now = Date.now();
  const recent = (requestsByIp.get(ip) || []).filter((time) => now - time < 60_000);
  if (recent.length >= LIMIT_PER_MINUTE) return false;
  recent.push(now);
  requestsByIp.set(ip, recent);
  if (requestsByIp.size > 5000) {
    for (const [key, times] of requestsByIp) {
      if (!times.some((time) => now - time < 60_000)) requestsByIp.delete(key);
    }
  }
  return true;
}

export async function postChat(req, res) {
  if (!allowRequest(getClientIp(req))) {
    return res.status(429).json({ message: 'Bạn gửi câu hỏi hơi nhanh. Vui lòng thử lại sau một phút.' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const question = String(body.message || '').trim().slice(0, 1200);
  if (!question) return res.status(400).json({ message: 'Vui lòng nhập câu hỏi.' });

  const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
  // Trang ban do gui kem du lieu dia diem hien tai (co the da sua trong che do Admin).
  const clientDestinations = Array.isArray(body.destinations) ? body.destinations : [];

  let plan;
  try {
    const knowledge = mergeDestinations(await getKnowledge(), clientDestinations);
    plan = planAnswer(question, knowledge);
  } catch (error) {
    console.error('[chatbot] Lỗi xử lý câu hỏi:', error);
    return res.status(500).json({ message: 'Trợ lý gặp lỗi khi xử lý câu hỏi.' });
  }

  if (plan.done) {
    logEvent({ mode: plan.mode, questionLength: question.length });
    return res.json({ mode: plan.mode, reply: plan.reply });
  }

  const context = plan.matches.map(({ item }) => toContext(item)).join('\n\n--------------------\n\n');
  let notice;
  try {
    const result = await askGemini({ question, context, history, useGoogleSearch: plan.useGoogleSearch });
    if (result) {
      const mode = result.usedSearch ? 'gemini-search' : 'gemini';
      logEvent({
        mode,
        model: result.model,
        questionLength: question.length,
        sourceCount: result.sources.length,
        finishReason: result.finishReason,
        tokens: result.tokens,
        ...(result.searchUnavailable ? { searchUnavailable: true } : {}),
      });
      return res.json({
        mode,
        reply: result.answer,
        sources: result.sources,
        searchQueries: result.searchQueries,
        ...(result.searchUnavailable
          ? { notice: 'Chưa tra cứu được Internet lúc này, câu trả lời dựa trên dữ liệu của website.' }
          : {}),
      });
    }
    notice = 'Trợ lý AI chưa được bật trên máy chủ (thiếu GEMINI_API_KEY), câu trả lời lấy từ dữ liệu có sẵn của website.';
  } catch (error) {
    console.warn('[chatbot] Gemini lỗi:', error.message);
    notice = `Tạm thời không dùng được Gemini (${describeGeminiError(error)}), câu trả lời lấy từ dữ liệu có sẵn của website.`;
  }

  logEvent({ mode: 'offline', questionLength: question.length, matchCount: plan.matches.length });
  return res.json({ mode: 'offline', reply: plan.reply, notice });
}
