// Luu nhat ky check-in diem den & quan an cua nguoi dung ngay tren trinh duyet (localStorage).
// Khong can dang nhap hay may chu; du lieu chi luu tren thiet bi dang su dung.
const CHECKIN_STORAGE_KEY = 'longson_checkins_v1';

export function loadCheckIns(validIdsSet) {
  try {
    const raw = localStorage.getItem(CHECKIN_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const cleaned = {};
    for (const [id, entry] of Object.entries(parsed)) {
      if (validIdsSet && !validIdsSet.has(id)) continue;
      if (!entry || typeof entry !== 'object') continue;
      cleaned[id] = {
        checkedInAt:
          typeof entry.checkedInAt === 'string' && entry.checkedInAt
            ? entry.checkedInAt
            : new Date().toISOString(),
        note: typeof entry.note === 'string' ? entry.note.slice(0, 280) : '',
      };
    }
    return cleaned;
  } catch {
    return {};
  }
}

export function saveCheckIns(checkIns) {
  try {
    localStorage.setItem(CHECKIN_STORAGE_KEY, JSON.stringify(checkIns || {}));
  } catch {
    // Bo qua loi bo nho day hoac che do an danh
  }
}

export function toggleCheckInEntry(checkIns, id, note = '') {
  const next = { ...(checkIns || {}) };
  if (next[id]) {
    delete next[id];
  } else {
    next[id] = {
      checkedInAt: new Date().toISOString(),
      note: String(note || '').trim().slice(0, 280),
    };
  }
  return next;
}

export function updateCheckInNoteEntry(checkIns, id, note) {
  if (!checkIns || !checkIns[id]) return checkIns || {};
  return {
    ...checkIns,
    [id]: {
      ...checkIns[id],
      note: String(note || '').slice(0, 280),
    },
  };
}

export function formatCheckInTime(iso) {
  if (!iso) return '';
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function getCheckInRank(count, total) {
  if (total <= 0 || count === 0) return 'Chưa đóng dấu';
  const ratio = count / total;
  if (ratio >= 1) return 'Thổ địa Long Sơn';
  if (ratio >= 0.6) return 'Nhà thám hiểm đảo';
  if (ratio >= 0.3) return 'Người sành đường đảo';
  return 'Tân khách xã đảo';
}

export function buildCheckInSummaryText(destinations = [], checkIns = {}) {
  const checkedItems = destinations.filter((item) => Boolean(checkIns[item.id]));
  const total = destinations.length;
  const count = checkedItems.length;
  const rank = getCheckInRank(count, total);

  if (count === 0) {
    return 'Hộ chiếu du lịch xã đảo Long Sơn: Chưa có điểm nào được check-in.';
  }

  const lines = [
    `Hộ chiếu du lịch xã đảo Long Sơn: ${count}/${total} điểm (${rank})`,
    ...checkedItems.map((item, idx) => {
      const entry = checkIns[item.id];
      const noteText = entry?.note?.trim() ? ` — "${entry.note.trim()}"` : '';
      return `${idx + 1}. ${item.name} (${item.categoryLabel || item.category})${noteText}`;
    }),
  ];
  return lines.join('\n');
}
