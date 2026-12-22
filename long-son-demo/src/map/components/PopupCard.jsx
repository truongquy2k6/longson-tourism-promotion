import { ArrowUpRight, Check, MapPin, Navigation, Plus, X } from 'lucide-react';
import { CategoryIcon, getCategoryMeta } from './CategoryIcon';

export default function PopupCard({
  item,
  itineraryIndex = -1,
  onClose,
  onOpenArticle,
  onToggleItinerary,
}) {
  if (!item) return null;
  const meta = getCategoryMeta(item.category);
  const inItinerary = itineraryIndex >= 0;

  return (
    <aside className="popup-card" aria-label={`Tóm tắt ${item.name}`}>
      <button
        type="button"
        className="popup-card__close"
        onClick={onClose}
        aria-label="Đóng thẻ tóm tắt"
      >
        <X size={16} strokeWidth={1.9} />
      </button>

      <div className="popup-card__media">
        <img
          src={item.coverImage}
          alt={item.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/covers/longson-default.svg';
          }}
        />
        <span
          className="popup-card__badge"
          style={{ color: meta.color, backgroundColor: meta.softBg }}
        >
          <CategoryIcon category={item.category} size={13} />
          <span>{item.categoryLabel || meta.label}</span>
        </span>
      </div>

      <div className="popup-card__body">
        <div className="popup-card__meta-row">
          <span className="popup-card__distance">
            <Navigation size={12} strokeWidth={2} />
            {item.distanceLabel}
          </span>
          <span className="popup-card__dot" aria-hidden="true" />
          <span>{item.readingTime}</span>
        </div>

        <h2 className="popup-card__title">{item.name}</h2>

        <p className="popup-card__address">
          <MapPin size={13} strokeWidth={1.8} />
          <span>{item.address}</span>
        </p>

        <p className="popup-card__desc">{item.shortDesc}</p>

        <div className="popup-card__actions">
          <button
            type="button"
            className="btn-primary popup-card__cta"
            onClick={() => onOpenArticle(item.id)}
          >
            <span>Đọc bài chi tiết</span>
            <ArrowUpRight size={16} strokeWidth={2} />
          </button>
          <button
            type="button"
            className={`btn-route-toggle ${inItinerary ? 'is-added' : ''}`}
            onClick={() => onToggleItinerary(item.id)}
            title={inItinerary ? 'Bỏ khỏi lịch trình' : 'Thêm vào lịch trình'}
          >
            {inItinerary ? <Check size={15} /> : <Plus size={15} />}
            <span>{inItinerary ? `Chặng ${itineraryIndex + 1}` : 'Lịch trình'}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
