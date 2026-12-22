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
    <aside className="itinerary-panel" aria-label="Lịch trình khám phá">
      <div className="itinerary-panel__header">
        <div className="itinerary-panel__title-wrap">
          <Route size={16} strokeWidth={1.9} />
          <div>
            <h3>Lịch trình của bạn</h3>
            <small>
              {items.length} điểm · {stats.estimatedLabel}
            </small>
          </div>
        </div>
        <div className="itinerary-panel__header-actions">
          {items.length > 0 && (
            <button
              type="button"
              className="btn-ghost btn-xs"
              onClick={onClearAll}
              title="Xóa toàn bộ lịch trình"
            >
              Xóa hết
            </button>
          )}
          <button
            type="button"
            className="icon-btn-sm"
            onClick={onClose}
            aria-label="Đóng bảng lịch trình"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="itinerary-empty">
          <p>
            Chưa có điểm nào trong lịch trình. Hãy bấm vào một ghim trên bản đồ rồi chọn{' '}
            <strong>Thêm vào lịch trình</strong> để tạo cung đường đi riêng.
          </p>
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
                    aria-label="Đưa lên trước"
                    title="Đưa lên trước"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn-sm"
                    disabled={idx === items.length - 1}
                    onClick={() => onMoveItem(idx, idx + 1)}
                    aria-label="Đưa xuống sau"
                    title="Đưa xuống sau"
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn-sm is-danger"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label="Bỏ khỏi lịch trình"
                    title="Bỏ khỏi lịch trình"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </li>
            ))}
          </ol>

          <p className="itinerary-note">
            Đường cong trên bản đồ biểu thị thứ tự các chặng tham quan. Bấm mở Google Maps để xem đường đi thực tế từng ngã rẽ.
          </p>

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
                <span>Mở Google Maps</span>
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
