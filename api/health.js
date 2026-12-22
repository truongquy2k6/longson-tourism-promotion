// GET /api/health: kiem tra nhanh server da co GEMINI_API_KEY chua (khong lo khoa).
import { getGeminiConfig } from '../server/chatbot/GeminiService.js';

export default function handler(_req, res) {
  const { apiKey, model } = getGeminiConfig();
  return res.status(200).json({ ok: true, gemini: { configured: Boolean(apiKey), model } });
}
