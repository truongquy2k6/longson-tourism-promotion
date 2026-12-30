import { tr } from "../../i18n";
import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  BookOpen,
  Camera,
  Check,
  Clock,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  Plus,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { CategoryIcon, getCategoryMeta } from './CategoryIcon';
import { formatCheckInTime } from '../services/checkinStore';

const EMPTY = 'Chưa có thông tin';

export default function ArticleDrawer({
  article,
  loading,
  itineraryIndex = -1,
  checkInEntry = null,
  onClose,
  onToggleItinerary,
  onToggleCheckIn,
  onUpdateCheckInNote,
}) {
  const isOpen = Boolean(article || loading);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => {
    setNoteDraft(checkInEntry?.note || '');
    setNoteSaved(false);
  }, [article?.id, checkInEntry?.note]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const meta = article ? getCategoryMeta(article.category) : null;
  const inItinerary = itineraryIndex >= 0;
  const isCheckedIn = Boolean(checkInEntry);

  function handleSaveNote(e) {
    e.preventDefault();
    if (!article || !onUpdateCheckInNote) return;
    onUpdateCheckInNote(article.id, noteDraft.trim());
    setNoteSaved(true);
    window.setTimeout(() => setNoteSaved(false), 1800);
  }

  return (
    <div className="drawer-backdrop" onClick={onClose} role="presentation">
      <article
        className="article-drawer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={tr("Bài viết chi tiết điểm đến")}
      >
        <div className="article-drawer__topbar">
          <div className="article-drawer__topbar-label">
            <BookOpen size={15} strokeWidth={1.8} />
            <span>{tr("Hồ sơ điểm đến · Xã đảo Long Sơn")}</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={tr("Đóng bài viết")}
          >
            <X size={18} strokeWidth={1.9} />
          </button>
        </div>

        {loading ? (
          <div className="article-drawer__loading">
            <div className="skeleton-hero" />
            <div className="skeleton-line wide" />
            <div className="skeleton-line" />
            <div className="skeleton-line medium" />
          </div>
        ) : (
          <div className="article-drawer__scroll">
            <div className="article-drawer__hero">
              <img
                src={article.coverImage}
                alt={article.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/covers/longson-default.svg';
                }}
              />
            </div>

            {article.coverCaption && (
              <p className="article-drawer__caption">{article.coverCaption}</p>
            )}

            <div className="article-drawer__content">
              <div className="article-drawer__kicker">
                <span
                  className="category-pill"
                  style={{ color: meta.color, backgroundColor: meta.softBg }}
                >
                  <CategoryIcon category={article.category} size={13} />
                  <span>{article.categoryLabel || meta.label}</span>
                </span>
                <span className="meta-muted">{article.readingTime}</span>
              </div>

              <h1 className="article-drawer__title">{article.name}</h1>
              <p className="article-drawer__lead">{article.shortDesc}</p>

              <div className="article-drawer__route-bar">
                <button
                  type="button"
                  className={`btn-route-toggle is-wide ${inItinerary ? 'is-added' : ''}`}
                  onClick={() => onToggleItinerary(article.id)}
                >
                  {inItinerary ? <Check size={15} /> : <Plus size={15} />}
                  <span>
                    {inItinerary
                      ? `Đã trong lịch trình (Chặng ${itineraryIndex + 1}) — Bấm để gỡ`
                      : 'Thêm điểm này vào lịch trình'}
                  </span>
                </button>

                {onToggleCheckIn && (
                  <button
                    type="button"
                    className={`btn-checkin-toggle is-wide ${isCheckedIn ? 'is-checked' : ''}`}
                    onClick={() => onToggleCheckIn(article.id)}
                    aria-pressed={isCheckedIn}
                  >
                    {isCheckedIn ? <BadgeCheck size={15} /> : <Camera size={15} />}
                    <span>
                      {isCheckedIn
                        ? `Đã check-in · ${formatCheckInTime(checkInEntry.checkedInAt)}`
                        : 'Đóng dấu check-in điểm này'}
                    </span>
                  </button>
                )}
              </div>

              {isCheckedIn && onUpdateCheckInNote && (
                <form className="article-checkin-note" onSubmit={handleSaveNote}>
                  <label htmlFor="drawer-checkin-note">{tr("Ghi chú kỉ niệm của bạn")}</label>
                  <div className="article-checkin-note__row">
                    <input
                      id="drawer-checkin-note"
                      type="text"
                      maxLength={280}
                      placeholder={tr("Món ngon đã thử, góc chụp đẹp, cảm nhận...")}
                      value={noteDraft}
                      onChange={(e) => {
                        setNoteDraft(e.target.value);
                        if (noteSaved) setNoteSaved(false);
                      }}
                    />
                    <button type="submit" className="btn-primary btn-xs">
                      {noteSaved ? <Check size={13} /> : tr("Lưu")}
                    </button>
                  </div>
                </form>
              )}

              <div className="fact-grid">
                <div className="fact-item">
                  <MapPin size={15} strokeWidth={1.8} />
                  <div>
                    <span className="fact-item__label">{tr("Địa chỉ")}</span>
                    <span className="fact-item__value">{article.address || EMPTY}</span>
                  </div>
                </div>
                <div className="fact-item">
                  <Clock size={15} strokeWidth={1.8} />
                  <div>
                    <span className="fact-item__label">{tr("Giờ tham quan")}</span>
                    <span className="fact-item__value">{article.openingHours || EMPTY}</span>
                  </div>
                </div>
                <div className="fact-item">
                  <Sun size={15} strokeWidth={1.8} />
                  <div>
                    <span className="fact-item__label">{tr("Thời điểm đẹp")}</span>
                    <span className="fact-item__value">{article.bestTime || EMPTY}</span>
                  </div>
                </div>
                <div className="fact-item">
                  <Compass size={15} strokeWidth={1.8} />
                  <div>
                    <span className="fact-item__label">{tr("Tọa độ")}</span>
                    <span className="fact-item__value">
                      {article.lat}, {article.lng}
                      {article.distanceKm >= 0.2 && (
                        <span className="fact-item__sub">{article.distanceLabel} {tr("(đường chim bay)")}</span>
                      )}
                    </span>
                    <a
                      className="fact-item__link"
                      href={`https://www.google.com/maps/dir/?api=1&destination=${article.lat},${article.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Navigation size={12} strokeWidth={2} /> {tr("Chỉ đường bằng Google Maps")}</a>
                  </div>
                </div>
              </div>

              {article.highlights?.length > 0 && (
                <section className="article-section">
                  <h2 className="article-section__heading">{tr("Điểm nhấn nổi bật")}</h2>
                  <ul className="highlight-list">
                    {article.highlights.map((point, index) => (
                      <li key={index}>{point}</li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="article-section">
                <h2 className="article-section__heading">{tr("Câu chuyện & Trải nghiệm")}</h2>
                <div className="article-prose">
                  {(article.article || []).map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </section>

              {article.tips && (
                <aside className="tips-callout">
                  <div className="tips-callout__title">
                    <Sparkles size={15} strokeWidth={1.85} />
                    <span>{tr("Kinh nghiệm địa phương")}</span>
                  </div>
                  <p>{article.tips}</p>
                </aside>
              )}

              {article.sources?.length > 0 && (
                <section className="article-sources" aria-label={tr("Nguồn thông tin")}>
                  <h2 className="article-sources__heading">{tr("Nguồn thông tin")}</h2>
                  <ul>
                    {article.sources.map((source, index) => (
                      <li key={index}>
                        {source.url ? (
                          <a href={source.url} target="_blank" rel="noopener noreferrer">
                            {source.label} <ExternalLink size={11} strokeWidth={2} />
                          </a>
                        ) : (
                          source.label
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
