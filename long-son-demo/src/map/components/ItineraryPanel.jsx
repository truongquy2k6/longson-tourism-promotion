import { tr } from "../../i18n";
import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Route,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildGoogleMapsDirectionsUrl,
  buildShareItineraryUrl,
  computeRouteStats,
} from '../services/itineraryStore';

export default function ItineraryPanel({
  items,
  isOpen,
  onClose,
  onSelectItem,
  onMoveItem,
  onRemoveItem,
  onClearAll,
}) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const stats = computeRouteStats(items);
  const googleMapsUrl = buildGoogleMapsDirectionsUrl(items);

  async function handleCopyShareLink() {
    const url = buildShareItineraryUrl(items.map((item) => item.id));
    try {
      await navigator.clipboard.writeText(url);
      window.history.replaceState(null, '', `#lich-trinh=${items.map((i) => i.id).join(',')}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.history.replaceState(null, '', `#lich-trinh=${items.map((i) => i.id).join(',')}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  }

  return (
    <aside className="itinerary-panel" aria-label={tr("Lịch trình khám phá")}>
      <div className="itinerary-panel__header">
        <div className="itinerary-panel__title-wrap">
          <Route size={16} strokeWidth={1.9} />
          <div>
            <h3>{tr("Lịch trình của bạn")}</h3>
            <small>
              {items.length} {tr("điểm ·")} {stats.estimatedLabel}
            </small>
          </div>
        </div>
        <div className="itinerary-panel__header-actions">
          {items.length > 0 && (
            <button
              type="button"
              className="btn-ghost btn-xs"
              onClick={onClearAll}
              title={tr("Xóa toàn bộ lịch trình")}
            >{tr("Xóa hết")}</button>
          )}
          <button
            type="button"
            className="icon-btn-sm"
            onClick={onClose}
            aria-label={tr("Đóng bảng lịch trình")}
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="itinerary-empty">
          <p>{tr("Chưa có điểm nào trong lịch trình. Hãy bấm vào một ghim trên bản đồ rồi chọn")}{' '}
            <strong>{tr("Thêm vào lịch trình")}</strong> {tr("để tạo cung đường đi riêng.")}</p>
        </div>
      ) : (
        <>
          <ol className="itinerary-list">
            {items.map((item, idx) => (
              <li key={item.id} className="itinerary-stop">
                <span className="itinerary-stop__order">
                  {String(idx + 1).padStart(2, '0')}
                </span>

                <button
                  type="button"
                  className="itinerary-stop__main"
                  onClick={() => onSelectItem(item)}
                >
                  <strong>{item.name}</strong>
                  <small>{item.address}</small>
                </button>

                <div className="itinerary-stop__controls">
                  <button
                    type="button"
                    className="icon-btn-sm"
                    disabled={idx === 0}
                    onClick={() => onMoveItem(idx, idx - 1)}
                    aria-label={tr("Đưa lên trước")}
                    title={tr("Đưa lên trước")}
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn-sm"
                    disabled={idx === items.length - 1}
                    onClick={() => onMoveItem(idx, idx + 1)}
                    aria-label={tr("Đưa xuống sau")}
                    title={tr("Đưa xuống sau")}
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn-sm is-danger"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={tr("Bỏ khỏi lịch trình")}
                    title={tr("Bỏ khỏi lịch trình")}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </li>
            ))}
          </ol>

          <p className="itinerary-note">{tr("Đường cong trên bản đồ biểu thị thứ tự các chặng tham quan. Bấm mở Google Maps để xem đường đi thực tế từng ngã rẽ.")}</p>

          <div className="itinerary-panel__footer">
            <button
              type="button"
              className="btn-ghost itinerary-btn"
              onClick={handleCopyShareLink}
            >
              {copied ? <Check size={14} /> : <Share2 size={14} />}
              <span>{copied ? 'Đã chép link' : 'Chia sẻ link'}</span>
            </button>

            {googleMapsUrl && (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary itinerary-btn"
              >
                <span>{tr("Mở Google Maps")}</span>
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
