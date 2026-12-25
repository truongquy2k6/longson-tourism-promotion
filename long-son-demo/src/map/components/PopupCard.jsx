import { BadgeCheck, BookOpen, Camera, Check, MapPin, Navigation, Plus, RotateCw, X } from 'lucide-react';
import { getCategoryMeta } from './CategoryIcon';

// Curated archival fallback photography keyed by destination slug for richer field-note cards
const ARCHIVE_PHOTO_FALLBACKS = {
  'nha-lon-long-son': '/images/nha-lon.jpg',
  'di-chi-giong-lon': '/images/archive/oc-eo-tu-lieu.jpg',
  'lang-be-song-cha-va': '/images/be-hau.jpg',
  'nui-nua': '/images/nha-lon-gate.jpg',
  'rung-duoc-ngap-man': '/images/rung-duoc.jpg',
  'cau-cha-va': '/images/sunset-rafts.jpg',
};

export default function PopupCard({
  item,
  indexNumber = null,
  itineraryIndex = -1,
  checkInEntry = null,
  onClose,
  onOpenArticle,
  onToggleItinerary,
  onOrbit360,
  onToggleCheckIn,
}) {
  if (!item) return null;
  const meta = getCategoryMeta(item.category);
  const inItinerary = itineraryIndex >= 0;
  const isCheckedIn = Boolean(checkInEntry);
  const formattedIndex = indexNumber ? String(indexNumber).padStart(2, '0') : '01';
  const coverSrc =
    item.coverImage && item.coverImage !== '/covers/longson-default.svg'
      ? item.coverImage
      : ARCHIVE_PHOTO_FALLBACKS[item.id] || item.coverImage || '/covers/longson-default.svg';
  const timeNote = item.bestTime || item.openingHours || item.address;

  return (
    <aside
      className="fieldnote-card"
      style={{ '--card-accent': meta.color }}
      aria-label={`Phiếu tư liệu ${item.name}`}
    >
      <div className="fieldnote-card__media">
        <img
          src={coverSrc}
          alt={item.name}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/covers/longson-default.svg';
          }}
        />
        <span className="fieldnote-card__ribbon">
          {formattedIndex} · {item.categoryLabel || meta.label}
        </span>
        <button
          type="button"
          className="fieldnote-card__close"
          onClick={onClose}
          aria-label="Đóng phiếu tư liệu"
        >
          <X size={14} strokeWidth={2.2} />
        </button>
      </div>

      <div className="fieldnote-card__body">
        <div className="fieldnote-card__coords">
          <span className="fieldnote-card__coord-pill">
            <MapPin size={11} strokeWidth={2.1} />
            <span>
              {Number(item.lat).toFixed(4)}°N, {Number(item.lng).toFixed(4)}°E
            </span>
          </span>
          <span className="fieldnote-card__dist">
            <Navigation size={10} strokeWidth={2.1} />
            <span>{item.distanceLabel}</span>
          </span>
        </div>

        <h2 className="fieldnote-card__title">{item.name}</h2>
        <p className="fieldnote-card__desc">{item.shortDesc}</p>

        {timeNote && (
          <p className="fieldnote-card__note">
            <span>{timeNote}</span>
          </p>
        )}

        <div className="fieldnote-card__actions">
          <button
            type="button"
            className="fieldnote-btn fieldnote-btn--primary"
            onClick={() => onOpenArticle(item.id)}
          >
            <BookOpen size={14} strokeWidth={1.9} />
            <span>Đọc hồ sơ chi tiết</span>
          </button>

          {onToggleCheckIn && (
            <button
              type="button"
              className={`fieldnote-btn btn-checkin-toggle ${isCheckedIn ? 'is-checked' : ''}`}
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
            className="fieldnote-btn fieldnote-btn--orbit"
            onClick={() => onOrbit360?.(item)}
            title="Xoay camera 360° quanh mô hình 3D"
          >
            <RotateCw size={13} strokeWidth={2} />
            <span>Orbit 360°</span>
          </button>

          <button
            type="button"
            className={`fieldnote-btn fieldnote-btn--route ${inItinerary ? 'is-added' : ''}`}
            onClick={() => onToggleItinerary(item.id)}
            title={inItinerary ? 'Bỏ khỏi lịch trình' : 'Thêm vào lịch trình'}
          >
            {inItinerary ? <Check size={14} /> : <Plus size={14} />}
            <span>{inItinerary ? `Chặng ${itineraryIndex + 1}` : 'Thêm lịch trình'}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
