import { tr } from "../../i18n";
import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Camera,
  Check,
  MapPin,
  MessageSquare,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react';
import { CategoryIcon } from './CategoryIcon';
import {
  buildCheckInSummaryText,
  formatCheckInTime,
  getCheckInRank,
} from '../services/checkinStore';

const CHECKIN_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'checked', label: 'Đã check-in' },
  { id: 'pending', label: 'Chưa đi' },
  { id: 'an-uong', label: 'Ăn uống' },
  { id: 'check-in', label: 'Check-in' },
];

export default function CheckInPanel({
  destinations = [],
  checkIns = {},
  isOpen,
  onClose,
  onSelectItem,
  onToggleCheckIn,
  onUpdateNote,
  onResetAll,
}) {
  const [filter, setFilter] = useState('all');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [draftNote, setDraftNote] = useState('');
  const [copied, setCopied] = useState(false);

  const totalCount = destinations.length;
  const checkedCount = useMemo(
    () => destinations.filter((item) => Boolean(checkIns[item.id])).length,
    [destinations, checkIns]
  );
  const percent = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
  const rank = getCheckInRank(checkedCount, totalCount);

  const visibleItems = useMemo(() => {
    return destinations.filter((item) => {
      const isChecked = Boolean(checkIns[item.id]);
      if (filter === 'checked') return isChecked;
      if (filter === 'pending') return !isChecked;
      if (filter === 'an-uong') return item.category === 'an-uong';
      if (filter === 'check-in') return item.category === 'check-in';
      return true;
    });
  }, [destinations, checkIns, filter]);

  if (!isOpen) return null;

  function startEditNote(item) {
    setEditingNoteId(item.id);
    setDraftNote(checkIns[item.id]?.note || '');
  }

  function commitNote(id) {
    onUpdateNote(id, draftNote.trim());
    setEditingNoteId(null);
    setDraftNote('');
  }

  async function handleCopySummary() {
    const text = buildCheckInSummaryText(destinations, checkIns);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback: silent if clipboard blocked
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  function handleReset() {
    if (checkedCount === 0) return;
    if (!window.confirm('Xóa toàn bộ dấu check-in và ghi chú đã lưu trên trình duyệt này?')) {
      return;
    }
    onResetAll();
    setEditingNoteId(null);
    setDraftNote('');
  }

  return (
    <aside className="checkin-panel" aria-label={tr("Sổ check-in Long Sơn")}>
      <div className="checkin-panel__header">
        <div className="checkin-panel__title-wrap">
          <BadgeCheck size={17} strokeWidth={1.9} />
          <div>
            <h3>{tr("Sổ Check-in Long Sơn")}</h3>
            <small>
              {checkedCount}/{totalCount} {tr("điểm ·")} {rank}
            </small>
          </div>
        </div>
        <div className="checkin-panel__header-actions">
          {checkedCount > 0 && (
            <button
              type="button"
              className="btn-ghost btn-xs"
              onClick={handleReset}
              title={tr("Xóa toàn bộ dấu check-in")}
            >
              <RotateCcw size={12} />
            </button>
          )}
          <button
            type="button"
            className="icon-btn-sm"
            onClick={onClose}
            aria-label={tr("Đóng sổ check-in")}
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="checkin-progress">
        <div className="checkin-progress__meta">
          <span className="checkin-progress__rank">{rank}</span>
          <span className="checkin-progress__pct">{percent}%</span>
        </div>
        <div
          className="checkin-progress__track"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={tr("Tiến độ check-in điểm đến")}
        >
          <div className="checkin-progress__fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="checkin-filters" role="tablist" aria-label={tr("Lọc sổ check-in")}>
        {CHECKIN_FILTERS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            className={`checkin-filter-chip ${filter === tab.id ? 'is-active' : ''}`}
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visibleItems.length === 0 ? (
        <div className="checkin-empty">
          <Camera size={22} strokeWidth={1.6} />
          <p>
            {filter === 'checked'
              ? 'Bạn chưa check-in điểm nào. Hãy chọn một quán ăn hoặc điểm chụp ảnh trên hải đồ rồi bấm Đóng dấu check-in.'
              : 'Không có điểm nào khớp bộ lọc hiện tại.'}
          </p>
        </div>
      ) : (
        <ul className="checkin-list">
          {visibleItems.map((item) => {
            const entry = checkIns[item.id];
            const isChecked = Boolean(entry);
            const isEditing = editingNoteId === item.id;

            return (
              <li key={item.id} className={`checkin-item ${isChecked ? 'is-checked' : ''}`}>
                <div className="checkin-item__row">
                  <button
                    type="button"
                    className={`checkin-stamp-btn ${isChecked ? 'is-checked' : ''}`}
                    onClick={() => onToggleCheckIn(item.id)}
                    aria-pressed={isChecked}
                    aria-label={isChecked ? `Bỏ check-in ${item.name}` : `Check-in ${item.name}`}
                    title={isChecked ? 'Bấm để bỏ dấu check-in' : 'Bấm để đóng dấu check-in'}
                  >
                    {isChecked ? <Check size={14} strokeWidth={2.4} /> : <Camera size={13} strokeWidth={1.9} />}
                  </button>

                  <button
                    type="button"
                    className="checkin-item__main"
                    onClick={() => onSelectItem(item)}
                  >
                    <span className="checkin-item__title">
                      <CategoryIcon category={item.category} size={12} />
                      <strong>{item.name}</strong>
                    </span>
                    <small>
                      {isChecked
                        ? `Đã check-in · ${formatCheckInTime(entry.checkedInAt)}`
                        : item.categoryLabel}
                    </small>
                  </button>

                  <button
                    type="button"
                    className="icon-btn-sm"
                    onClick={() => onSelectItem(item)}
                    title={tr("Xem vị trí trên bản đồ")}
                    aria-label={`Xem ${item.name} trên bản đồ`}
                  >
                    <MapPin size={13} />
                  </button>
                </div>

                {isChecked && !isEditing && (
                  <div className="checkin-item__note-row">
                    {entry.note ? (
                      <p className="checkin-item__note">“{entry.note}”</p>
                    ) : (
                      <span className="checkin-item__note-placeholder">{tr("Chưa có ghi chú kỉ niệm")}</span>
                    )}
                    <button
                      type="button"
                      className="checkin-note-link"
                      onClick={() => startEditNote(item)}
                    >
                      <MessageSquare size={11} />
                      <span>{entry.note ? 'Sửa' : 'Ghi chú'}</span>
                    </button>
                  </div>
                )}

                {isChecked && isEditing && (
                  <form
                    className="checkin-note-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitNote(item.id);
                    }}
                  >
                    <input
                      type="text"
                      maxLength={280}
                      placeholder={tr("Ghi lại món đã ăn hoặc góc chụp ưng ý...")}
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      autoFocus
                    />
                    <div className="checkin-note-form__actions">
                      <button type="submit" className="btn-primary btn-xs">{tr("Lưu")}</button>
                      <button
                        type="button"
                        className="btn-ghost btn-xs"
                        onClick={() => setEditingNoteId(null)}
                      >{tr("Hủy")}</button>
                    </div>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="checkin-panel__footer">
        <button
          type="button"
          className="btn-secondary btn-full"
          onClick={handleCopySummary}
          disabled={checkedCount === 0}
        >
          {copied ? <Check size={14} /> : <Share2 size={14} />}
          <span>{copied ? 'Đã sao chép hành trình check-in' : 'Sao chép thành tích check-in'}</span>
        </button>
        <p className="checkin-panel__hint">{tr("Dấu check-in và ghi chú được lưu riêng trên trình duyệt của bạn.")}</p>
      </div>
    </aside>
  );
}
