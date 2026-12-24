import { BadgeCheck, Camera, Check, ChevronRight, Compass, Navigation, Plus, X } from 'lucide-react';
import { getCategoryMeta } from './CategoryIcon';

export default function PopupCard({
  item,
  indexNumber = null,
  itineraryIndex = -1,
  checkInEntry = null,
  onClose,
  onOpenArticle,
  onToggleItinerary,
  onToggleCheckIn,
}) {
  if (!item) return null;
  const meta = getCategoryMeta(item.category);
  const inItinerary = itineraryIndex >= 0;
  const isCheckedIn = Boolean(checkInEntry);
  const formattedIndex = indexNumber ? String(indexNumber).padStart(2, '0') : null;
  const timeNote = item.bestTime || item.openingHours || item.address;

  return (
    <aside className="popup-card" aria-label={`Tóm tắt ${item.name}`}>
      <div className="popup-card__top">
        <span className="popup-card__eyebrow">
          {formattedIndex ? `${formattedIndex} · ` : ''}
          {item.categoryLabel || meta.label}
        </span>
        <button
          type="button"
          className="popup-card__close"
          onClick={onClose}
          aria-label="Đóng thẻ tóm tắt"
        >
          <X size={15} strokeWidth={1.9} />
        </button>
      </div>

      <h2 className="popup-card__title">{item.name}</h2>

      <p className="popup-card__desc">{item.shortDesc}</p>

      <div className="popup-card__quote">
        <span className="popup-card__quote-main">{timeNote}</span>
        <span className="popup-card__quote-sub">
          <Navigation size={11} strokeWidth={2} />
          <span>
            {item.distanceLabel} · {item.readingTime}
          </span>
        </span>
      </div>

      <div className="popup-card__actions">
        <button
          type="button"
          className="popup-card__explore-btn"
          onClick={() => onOpenArticle(item.id)}
        >
          <span className="popup-card__explore-left">
            <span className="popup-card__compass-icon" aria-hidden="true">
              <Compass size={15} strokeWidth={1.7} />
            </span>
            <span className="popup-card__explore-text">Khám phá</span>
          </span>
          <span className="popup-card__explore-arrow" aria-hidden="true">
            <ChevronRight size={15} strokeWidth={1.9} />
          </span>
        </button>

        {onToggleCheckIn && (
          <button
            type="button"
            className={`btn-checkin-toggle ${isCheckedIn ? 'is-checked' : ''}`}
            onClick={() => onToggleCheckIn(item.id)}
            aria-pressed={isCheckedIn}
            title={isCheckedIn ? 'Đã check-in điểm này (bấm để bỏ)' : 'Đóng dấu check-in điểm này'}
          >
            {isCheckedIn ? <BadgeCheck size={14} /> : <Camera size={14} />}
            <span>{isCheckedIn ? 'Đã đi' : 'Check-in'}</span>
          </button>
        )}

        <button
          type="button"
          className={`btn-route-toggle ${inItinerary ? 'is-added' : ''}`}
          onClick={() => onToggleItinerary(item.id)}
          title={inItinerary ? 'Bỏ khỏi lịch trình' : 'Thêm vào lịch trình'}
        >
          {inItinerary ? <Check size={14} /> : <Plus size={14} />}
          <span>{inItinerary ? `Chặng ${itineraryIndex + 1}` : 'Lịch trình'}</span>
        </button>
      </div>
    </aside>
  );
}
