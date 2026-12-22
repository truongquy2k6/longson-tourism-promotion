// Server Express: API chatbot + phuc vu ban build cua website (long-son-demo/dist).
// Dev: npm run dev (server :3001 + Vite :5174). Production: npm run build && npm start.
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postChat } from './chatbot/ChatbotController.js';
import { getGeminiConfig } from './chatbot/GeminiService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const SITE_DIST_DIR = path.join(ROOT_DIR, 'long-son-demo', 'dist');
const ENV_FILE = path.join(__dirname, '.env');

// Tu doc server/.env (neu co). Bien da dat san trong moi truong (vd tren host) duoc uu tien.
if (fs.existsSync(ENV_FILE)) {
  try {
    process.loadEnvFile(ENV_FILE);
  } catch (error) {
    console.warn('[server] Không đọc được server/.env:', error.message);
  }
}

// 'trust proxy' quyet dinh req.ip (dung cho gioi han 20 cau/phut).
// Chay sau reverse proxy (Render, Railway, Nginx...) thi dat TRUST_PROXY=1.
function parseTrustProxy(value) {
  if (!value) return 'loopback';
  if (/^\d+$/.test(value)) return Number(value);
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.disable('x-powered-by');
app.set('trust proxy', parseTrustProxy(process.env.TRUST_PROXY));
app.use(express.json({ limit: '1mb' }));

app.post('/api/chat', postChat);
app.get('/api/health', (_req, res) => {
  const { apiKey, model } = getGeminiConfig();
  res.json({ ok: true, gemini: { configured: Boolean(apiKey), model } });
});
app.use('/api', (_req, res) => res.status(404).json({ message: 'Không có API này.' }));

if (fs.existsSync(SITE_DIST_DIR)) {
  app.use(
    express.static(SITE_DIST_DIR, {
      setHeaders(res, filePath) {
        // File trong assets/ co hash trong ten -> cache lau dai.
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    })
  );
  app.use((req, res) => {
    if (req.method === 'GET' && req.accepts('html')) return res.redirect('/');
    return res.status(404).end();
  });
} else {
  app.get('/', (_req, res) => {
    res
      .type('text/plain; charset=utf-8')
      .send('Chưa có bản build. Chạy "npm run build" rồi khởi động lại, hoặc dùng "npm run dev" và mở http://localhost:5174');
  });
}

app.listen(PORT, () => {
  const { apiKey, model } = getGeminiConfig();
  console.log(`Long Son server: http://localhost:${PORT}`);
  console.log(apiKey ? `Gemini: đã có key, model ${model}` : 'Gemini: chưa có GEMINI_API_KEY -> chatbot trả lời offline');
});
