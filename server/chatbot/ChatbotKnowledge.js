// Kho tri thuc cua chatbot: CUNG mot bo du lieu voi website va ban do so.
//   - long-son-demo/public/data/destinations.json : cac diem ghim tren ban do
//   - long-son-demo/src/data/longSonStory.js      : noi dung trang chu (duong di, lich trinh, ghi chu, thuc don)
//   - long-son-demo/src/data/longSonFacts.js      : thong tin chung ve xa dao (co nguon)
// Sua cac file tren thi khoi dong lai server (du lieu duoc cache trong RAM).
import { readFile } from 'node:fs/promises';
import * as story from '../../long-son-demo/src/data/longSonStory.js';
import { LONG_SON_FACTS } from '../../long-son-demo/src/data/longSonFacts.js';
import { buildKnowledge } from '../../long-son-demo/src/chatbot/core.js';

const DESTINATIONS_FILE = new URL('../../long-son-demo/public/data/destinations.json', import.meta.url);

async function readDestinations() {
  try {
    const parsed = JSON.parse(await readFile(DESTINATIONS_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('[ChatbotKnowledge] Không đọc được destinations.json:', error.message);
    return [];
  }
}

let cache = null;

export async function getKnowledge() {
  if (!cache) {
    const destinations = await readDestinations();
    cache = buildKnowledge({ destinations, story, facts: LONG_SON_FACTS });
  }
  return cache;
}
