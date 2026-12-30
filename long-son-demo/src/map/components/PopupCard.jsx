import { tr } from "../../i18n";
import { ArrowLeft, ArrowRight, BadgeCheck, BookOpen, Camera, Check, MapPin, Navigation, Plus, RotateCw, X } from 'lucide-react';
import { getCategoryMeta } from './CategoryIcon';
import { ISLAND_JOURNEY, journeyStoryUrl, journeyText as t } from '../../data/islandJourney';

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
  journeyIndex = -1,
  journeyStops = ISLAND_JOURNEY,
  onJourneyStep,
}) {
  if (!item) return null;
  const meta = getCategoryMeta(item.category);
  const inItinerary = itineraryIndex >= 0;
  const isCheckedIn = Boolean(checkInEntry);
  const formattedIndex = indexNumber ? String(indexNumber).padStart(2, '0') : '01';
  const journeyStop = journeyStops[journeyIndex];
  const coverSrc = journeyStop?.image || (
    item.coverImage && item.coverImage !== '/covers/longson-default.svg'
      ? item.coverImage
      : ARCHIVE_PHOTO_FALLBACKS[item.id] || item.coverImage || '/covers/longson-default.svg');
  const timeNote = item.bestTime || item.openingHours || item.address;

  return (
    <aside
      className={'fieldnote-card' + (journeyStop ? ' fieldnote-card--journey' : '')}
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
          {journeyStop ? `${String(journeyIndex + 1).padStart(2, '0')} / ${String(journeyStops.length).padStart(2, '0')} · ${t(journeyStop.theme)}` : `${formattedIndex} · ${item.categoryLabel || meta.label}`}
        </span>
        <button
          type="button"
          className="fieldnote-card__close"
          onClick={onClose}
          aria-label={tr("Đóng phiếu tư liệu")}
        >
          <X size={14} strokeWidth={2.2} />
        </button>
      </div>

      <div className="fieldnote-card__body">
        {journeyStop && <p className="fieldnote-card__credit">{t(journeyStop.caption)} {journeyStop.creditUrl && <a href={journeyStop.creditUrl} target="_blank" rel="noreferrer">↗</a>}</p>}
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
        <p className="fieldnote-card__desc">{journeyStop ? t(journeyStop.description) : item.shortDesc}</p>

        {timeNote && !journeyStop && (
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
            <span>{tr("Đọc hồ sơ chi tiết")}</span>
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
            title={tr("Xoay camera 360° quanh mô hình 3D")}
          >
            <RotateCw size={13} strokeWidth={2} />
            <span>Orbit 360°</span>
          </button>

          <button
            type="button"
            className={`fieldnote-btn fieldnote-btn--route ${inItinerary ? 'is-added' : ''}`}
            onClick={() => onToggleItinerary(item.id)}
            title={inItinerary ? tr("Bỏ khỏi lịch trình") : tr("Thêm vào lịch trình")}
          >
            {inItinerary ? <Check size={14} /> : <Plus size={14} />}
            <span>{inItinerary ? `Chặng ${itineraryIndex + 1}` : tr("Lịch trình")}</span>
          </button>
        </div>
        {journeyStop && <a className="fieldnote-card__story-link" href={journeyStoryUrl(journeyStop)}>
          <BookOpen size={14} /> {tr('Đọc câu chuyện')}
        </a>}
        {journeyStop && <div className="fieldnote-card__journey-nav">
          <button type="button" disabled={journeyIndex === 0} onClick={() => onJourneyStep(-1)}><ArrowLeft size={14} /> {tr('Điểm trước')}</button>
          <button type="button" disabled={journeyIndex === journeyStops.length - 1} onClick={() => onJourneyStep(1)}>{tr('Điểm tiếp theo')} <ArrowRight size={14} /></button>
        </div>}
      </div>
    </aside>
  );
}
