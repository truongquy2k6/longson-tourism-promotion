import messages from './messages.json';
const foldedMessages = Object.fromEntries(Object.entries(messages).map(([key, value]) => [key.toLocaleLowerCase('vi'), value]));
const KEY = 'longson-language';
export const language = (() => {
  try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; }
  catch { return 'vi'; }
})();
if (typeof document !== 'undefined') document.documentElement.lang = language;
export function tr(text) {
  if (typeof text !== 'string') return text;
  text = text.normalize('NFC');
  if (language !== 'en') return text;
  const key = text.trim().replace(/\s+/g, ' ');
  const result = messages[key] || foldedMessages[key.toLocaleLowerCase('vi')];
  return result ? (key === key.toLocaleUpperCase('vi') ? result.toUpperCase() : result) : text;
}
export function localize(value) {
  if (typeof value === 'string') return tr(value);
  if (Array.isArray(value)) return value.map(localize);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localize(item)]));
  return value;
}
export function setLanguage(next) {
  try { localStorage.setItem(KEY, next === 'en' ? 'en' : 'vi'); } catch { return; }
  window.location.reload();
}
