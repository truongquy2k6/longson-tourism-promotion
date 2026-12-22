// Vercel Function cho POST /api/chat (dung chung logic voi server Express).
// Dat GEMINI_API_KEY (va GEMINI_MODEL neu can) trong Vercel -> Project Settings -> Environment Variables.
import { postChat } from '../server/chatbot/ChatbotController.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Chỉ hỗ trợ POST.' });
  }
  return postChat(req, res);
}
