import { tr } from "../i18n";
// Tro ly du lich Long Son: dung chung cho trang chu va trang ban do.
// Co server (/api/chat) -> Gemini tra loi tren du lieu website; mat ket noi -> tra cuu ngay tren trinh duyet
// bang cung bo du lieu va logic (src/chatbot/core.js).
import { useEffect, useRef, useState } from 'react';
import { Bot, MapPin, MessageCircle, Send, Sparkles, Trash2, Wifi, WifiOff, X } from 'lucide-react';
import { buildKnowledge, mergeDestinations, planAnswer } from '../chatbot/core.js';
import * as story from '../data/longSonStory.js';
import { LONG_SON_FACTS } from '../data/longSonFacts.js';
import './ChatAssistant.css';

const CHAT_KEY = 'longson_chat_history_v1';
const MAX_SAVED = 30;
const WELCOME =
  'Xin chào! Mình là Trợ lý du lịch xã đảo Long Sơn. Bạn có thể hỏi về địa điểm, món ngon, đường đi, văn hóa – lịch sử hoặc lịch trình tham quan.';
const SUGGESTIONS = [
  'Long Sơn có những điểm tham quan nào?',
  'Giới thiệu Nhà Lớn – Đền Ông Trần',
  'Mùa nào ăn hàu ngon nhất?',
  'Gợi ý lịch trình một ngày từ Sài Gòn',
];
const MODE_LABELS = {
  gemini: 'Gemini · Dựa trên dữ liệu website',
  'gemini-search': 'Gemini · Có tra cứu Internet',
  offline: 'Tra cứu nhanh · Dữ liệu website',
  guardrail: 'Ngoài phạm vi hỗ trợ',
};

function loadHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(CHAT_KEY) || '[]');
    if (Array.isArray(saved) && saved.length) return saved.slice(-MAX_SAVED);
  } catch {
    // Lich su hong thi bat dau lai
  }
  return [{ role: 'assistant', content: WELCOME }];
}

// Kho tri thuc offline: noi dung dong goi san + dia diem (tu props hoac /data/destinations.json).
let seedDestinationsPromise = null;
function fetchSeedDestinations() {
  if (!seedDestinationsPromise) {
    seedDestinationsPromise = fetch('/data/destinations.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => (Array.isArray(data) ? data : []))
      .catch(() => {
        seedDestinationsPromise = null;
        return [];
      });
  }
  return seedDestinationsPromise;
}

async function answerOnDevice(question, destinations) {
  const seed = await fetchSeedDestinations();
  const knowledge = mergeDestinations(buildKnowledge({ destinations: seed, story, facts: LONG_SON_FACTS }), destinations);
  const plan = planAnswer(question, knowledge);
  return { reply: plan.reply, mode: plan.done ? plan.mode : 'offline' };
}

// --- Hien thi markdown don gian (in dam, gach dau dong, link) ma khong dung innerHTML ---
const INLINE_PATTERN = /\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)]+)/g;

function renderInline(text) {
  const parts = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_PATTERN)) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const key = `${match.index}-${match[0].length}`;
    if (match[1]) parts.push(<strong key={key}>{match[1]}</strong>);
    else {
      const href = match[3] || match[4];
      parts.push(
        <a key={key} href={href} target="_blank" rel="noopener noreferrer">
          {match[2] || href}
        </a>
      );
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function MessageText({ text }) {
  const blocks = [];
  let list = null;
  String(text || '')
    .split('\n')
    .forEach((rawLine) => {
      const line = rawLine.trim();
      const bullet = line.match(/^[-*•]\s+(.*)$/);
      if (bullet) {
        if (!list) {
          list = [];
          blocks.push({ type: 'ul', items: list });
        }
        list.push(bullet[1]);
        return;
      }
      list = null;
      if (line) blocks.push({ type: 'p', text: line.replace(/^#+\s*/, '') });
    });

  return blocks.map((block, index) =>
    block.type === 'ul' ? (
      <ul key={index}>
        {block.items.map((item, itemIndex) => (
          <li key={itemIndex}>{renderInline(item)}</li>
        ))}
      </ul>
    ) : (
      <p key={index}>{renderInline(block.text)}</p>
    )
  );
}

// revealAfterHero: trang chu co nut "Kham pha" o goc hero -> chi hien nut chat sau khi cuon qua hero.
export default function ChatAssistant({ destinations = null, revealAfterHero = false }) {
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState(!revealAfterHero);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const [messages, setMessages] = useState(loadHistory);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);

  useEffect(() => {
    if (!revealAfterHero) return undefined;
    const check = () => setRevealed(window.scrollY > window.innerHeight * 0.5);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, [revealAfterHero]);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-MAX_SAVED)));
    } catch {
      // Bo nho trinh duyet khong kha dung
    }
    if (open) bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closePanel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  function closePanel() {
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  }

  async function sendMessage(value = input) {
    const question = String(value || '').trim().slice(0, 1200);
    if (!question || busy) return;
    const history = messages.slice(-6).map(({ role, content }) => ({ role, content }));
    setMessages((current) => [...current, { role: 'user', content: question }]);
    setInput('');
    setBusy(true);

    let result;
    try {
      if (!navigator.onLine) throw new Error('offline');
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question,
          history,
          ...(Array.isArray(destinations) && destinations.length ? { destinations } : {}),
        }),
        signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(35_000) : undefined,
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 429 || response.status === 400) {
        result = { reply: data.message || 'Vui lòng thử lại sau.', mode: null };
      } else if (!response.ok || !data.reply) {
        throw new Error(`HTTP ${response.status}`);
      } else {
        result = {
          reply: data.reply,
          mode: data.mode,
          notice: data.notice,
          sources: Array.isArray(data.sources) ? data.sources : [],
          searchQueries: Array.isArray(data.searchQueries) ? data.searchQueries : [],
        };
      }
    } catch {
      const local = await answerOnDevice(question, destinations || []);
      result = {
        ...local,
        notice: local.mode === 'offline'
          ? 'Không kết nối được máy chủ trợ lý, câu trả lời được tra ngay trên thiết bị.'
          : undefined,
      };
    }

    setMessages((current) => [...current, { role: 'assistant', content: result.reply, ...result }]);
    setBusy(false);
  }

  function resetChat() {
    setMessages([{ role: 'assistant', content: 'Đã bắt đầu cuộc trò chuyện mới. Bạn muốn tìm hiểu gì về Long Sơn?' }]);
  }

  return (
    <>
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          className={`travel-chat-launcher ${revealed ? '' : 'is-hidden'}`}
          onClick={() => setOpen(true)}
          tabIndex={revealed ? 0 : -1}
          aria-hidden={!revealed}
          aria-label="Mở trợ lý du lịch Long Sơn"
        >
          <MessageCircle size={20} strokeWidth={1.8} />
          <span>{tr("Hỏi trợ lý du lịch")}</span>
        </button>
      )}
      {open && (
        <section className="travel-chat" role="dialog" aria-label={tr("Trợ lý du lịch Long Sơn")} data-lenis-prevent>
          <header className="travel-chat__header">
            <div className="travel-chat__avatar" aria-hidden="true">
              <Bot size={20} strokeWidth={1.8} />
            </div>
            <div className="travel-chat__heading">
              <strong>{tr("Trợ lý du lịch Long Sơn")}</strong>
              <small>
                {online ? <Wifi size={12} /> : <WifiOff size={12} />}
                {online ? 'Trực tuyến' : 'Mất mạng · tra cứu trên thiết bị'}
              </small>
            </div>
            <button type="button" title="Cuộc trò chuyện mới" aria-label="Cuộc trò chuyện mới" onClick={resetChat}>
              <Trash2 size={16} />
            </button>
            <button type="button" title="Đóng" aria-label="Đóng trợ lý" onClick={closePanel}>
              <X size={18} />
            </button>
          </header>

          <div className="travel-chat__messages" aria-live="polite">
            <p className="travel-chat__scope">
              <Sparkles size={13} /> {tr("Ưu tiên dữ liệu của website, có thể tham khảo thêm Internet khi cần.")}</p>
            {messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`travel-chat__row ${message.role === 'user' ? 'is-user' : 'is-assistant'}`}
              >
                {message.role === 'assistant' && (
                  <span className="travel-chat__mini-avatar" aria-hidden="true">
                    <Bot size={14} />
                  </span>
                )}
                <div className="travel-chat__bubble">
                  {message.role === 'user' ? <p>{message.content}</p> : <MessageText text={message.content} />}
                  {message.notice && <p className="travel-chat__notice">{message.notice}</p>}
                  {message.sources?.length > 0 && (
                    <div className="travel-chat__sources">
                      <strong>{tr("Nguồn tham khảo")}</strong>
                      {message.sources.slice(0, 5).map((source) => (
                        <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
                          {source.title}
                        </a>
                      ))}
                    </div>
                  )}
                  {MODE_LABELS[message.mode] && <small className="travel-chat__mode">{MODE_LABELS[message.mode]}</small>}
                </div>
              </div>
            ))}
            {busy && (
              <div className="travel-chat__typing">
                <span />
                <span />
                <span /> {tr("Đang tìm câu trả lời...")}</div>
            )}
            {messages.length === 1 && !busy && (
              <div className="travel-chat__suggestions">
                {SUGGESTIONS.map((item) => (
                  <button key={item} type="button" onClick={() => sendMessage(item)}>
                    <MapPin size={13} />
                    {item}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            className="travel-chat__form"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Hỏi về địa điểm, món ăn, đường đi..."
              maxLength={1200}
              disabled={busy}
              aria-label="Câu hỏi cho trợ lý"
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Gửi câu hỏi">
              <Send size={17} />
            </button>
          </form>
          <p className="travel-chat__footnote">{tr("AI có thể nhầm lẫn. Hãy xác nhận giá, giờ mở cửa và thông tin quan trọng trước chuyến đi.")}</p>
        </section>
      )}
    </>
  );
}
