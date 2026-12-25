// Kiem tra nhanh bo tra cuu cua chatbot (khong goi Gemini, khong can server).
// Chay: npm run check:chatbot   (hoac: node scripts/check-chatbot.mjs)
import { getKnowledge } from '../server/chatbot/ChatbotKnowledge.js';
import { findRelevant, isInTravelScope } from '../long-son-demo/src/chatbot/core.js';

// expectFirst: id muc phai dung dau; expectAny: it nhat mot id phai co trong ket qua;
// guardrail: cau hoi phai bi tu choi vi ngoai pham vi du lich.
const CASES = [
  { q: 'Long Sơn ăn gì ngon?', expectAny: ['lang-be-song-cha-va', 'longson-menu-raft-menu'] },
  { q: 'Hải sản ở Long Sơn', expectAny: ['lang-be-song-cha-va', 'longson-menu-raft-menu'] },
  { q: 'Mùa nào ăn hàu ngon nhất?', expectFirst: 'longson-note-mua-hau-ngon-nhat' },
  { q: 'Giới thiệu Nhà Lớn Long Sơn', expectFirst: 'nha-lon-long-son' },
  { q: 'Đi Long Sơn bằng xe máy thế nào?', expectFirst: 'longson-route-motorbike' },
  { q: 'Mặt nạ vàng Giồng Lớn', expectFirst: 'di-chi-giong-lon' },
  { q: 'Cầu Chà Và dài bao nhiêu?', expectFirst: 'cau-cha-va' },
  { q: 'nha lon long son', expectFirst: 'nha-lon-long-son' },
  { q: 'Long Sơn có những địa điểm nào?', expectAny: ['nha-lon-long-son', 'cau-cha-va', 'nui-nua'] },
  { q: 'Long Sơn rộng bao nhiêu, có bao nhiêu dân?', expectFirst: 'longson-tong-quan' },
  { q: 'Gợi ý lịch trình một ngày', expectFirst: 'longson-lich-trinh-mot-ngay' },
  { q: 'Núi Nứa cao bao nhiêu?', expectFirst: 'nui-nua' },
  { q: 'Ở đâu bán bún bò ngon?', expectNone: true },
  { q: 'Quán bún riêu ở Long Sơn', expectFirst: 'bun-rieu-6-tong' },
  { q: 'Quán Ốc Ben ở đâu?', expectFirst: 'oc-ben' },
  { q: 'Gợi ý chỗ check-in chụp ảnh đẹp ở Long Sơn', expectAny: ['ruong-muoi-long-son', 'diem-ngam-song-rang', 'cau-ba-nanh'] },
  { q: 'Viết giúp tôi đoạn code Python', guardrail: true },
  { q: 'Giải phương trình bậc hai', guardrail: true },
];

const knowledge = await getKnowledge();
console.log(`Kho tri thuc: ${knowledge.length} muc\n`);

let failed = 0;
for (const test of CASES) {
  const matches = findRelevant(test.q, knowledge);
  const ids = matches.map(({ item }) => item.id);
  const inScope = isInTravelScope(test.q, matches);
  let ok = true;
  if (test.guardrail) ok = !inScope;
  else {
    if (!inScope) ok = false;
    if (test.expectFirst && ids[0] !== test.expectFirst) ok = false;
    if (test.expectAny && !test.expectAny.some((id) => ids.includes(id))) ok = false;
    if (test.expectNone && ids.length) ok = false;
  }
  if (!ok) failed += 1;
  const detail = test.guardrail
    ? (inScope ? 'TRONG pham vi (sai)' : 'guardrail')
    : matches.map(({ item, score }) => `${item.id}(${score})`).join(', ') || '(khong khop)';
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${test.q}\n     -> ${detail}`);
}

console.log(`\n${CASES.length - failed}/${CASES.length} dat`);
process.exitCode = failed ? 1 : 0;
