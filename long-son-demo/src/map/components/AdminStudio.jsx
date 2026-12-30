import { tr } from "../../i18n";
import { useEffect, useMemo, useState } from 'react';
import { Check, Crosshair, Download, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { CATEGORY_CONFIG, COVER_PRESETS, CategoryIcon } from './CategoryIcon';
import { DEFAULT_CATEGORY } from '../../data/categories.js';
import {
  createDestination,
  deleteDestination,
  exportDestinationsJson,
  getDestinationDetail,
  hasLocalEdits,
  resetSeedDestinations,
  updateDestination,
} from '../services/destinationStore';

const DEFAULT_COVER = '/covers/longson-default.svg';
import { filterDestinations } from '../services/clusterUtils';

const EMPTY_FORM = {
  name: '',
  category: DEFAULT_CATEGORY,
  address: '',
  lat: '',
  lng: '',
  shortDesc: '',
  coverImage: DEFAULT_COVER,
  openingHours: '',
  bestTime: '',
  highlightsText: '',
  articleText: '',
  tips: '',
};

export default function AdminStudio({
  destinations,
  pickedCoords,
  onClearPickedCoords,
  onFocusDestination,
  onSaved,
  onDeleted,
}) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [edited, setEdited] = useState(() => hasLocalEdits());

  const visibleAdminList = useMemo(
    () => filterDestinations(destinations, { query: adminSearch }),
    [destinations, adminSearch]
  );

  // Sync coordinates whenever Admin clicks on the map
  useEffect(() => {
    if (!pickedCoords) return;
    setForm((prev) => ({
      ...prev,
      lat: String(pickedCoords.lat),
      lng: String(pickedCoords.lng),
    }));
  }, [pickedCoords]);

  async function startEdit(summaryItem) {
    setLoadingDetail(true);
    setFeedback(null);
    onFocusDestination(summaryItem);
    try {
      const detail = await getDestinationDetail(summaryItem.id);
      if (!detail) {
        throw new Error('Không tìm thấy chi tiết điểm đến.');
      }
      setEditingId(detail.id);
      setForm({
        name: detail.name || '',
        category: detail.category || DEFAULT_CATEGORY,
        address: detail.address || '',
        lat: String(detail.lat ?? ''),
        lng: String(detail.lng ?? ''),
        shortDesc: detail.shortDesc || '',
        coverImage: detail.coverImage || DEFAULT_COVER,
        openingHours: detail.openingHours || '',
        bestTime: detail.bestTime || '',
        highlightsText: (detail.highlights || []).join('\n'),
        articleText: (detail.article || []).join('\n\n'),
        tips: detail.tips || '',
      });
    } catch {
      setFeedback({ type: 'error', text: 'Không tải được chi tiết điểm đến.' });
    } finally {
      setLoadingDetail(false);
    }
  }

  function resetToCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFeedback(null);
    onClearPickedCoords();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        name: form.name,
        category: form.category,
        address: form.address,
        lat: Number(form.lat),
        lng: Number(form.lng),
        shortDesc: form.shortDesc,
        coverImage: form.coverImage,
        openingHours: form.openingHours,
        bestTime: form.bestTime,
        highlights: form.highlightsText,
        article: form.articleText,
        tips: form.tips,
      };

      const data = editingId
        ? await updateDestination(editingId, payload)
        : await createDestination(payload);

      setFeedback({
        type: 'success',
        text: editingId
          ? `Đã cập nhật "${data.name}" (lưu trên trình duyệt).`
          : `Đã ghim điểm mới "${data.name}" lên bản đồ (lưu tạm trên trình duyệt).`,
      });

      setEdited(true);
      await onSaved(data);
      if (!editingId) {
        setForm(EMPTY_FORM);
        onClearPickedCoords();
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Xóa "${item.name}" khỏi bản đồ (chỉ trên trình duyệt này)?`)) return;
    setFeedback(null);
    try {
      await deleteDestination(item.id);
      setEdited(true);
      if (editingId === item.id) {
        resetToCreate();
      }
      setFeedback({ type: 'success', text: `Đã gỡ "${item.name}" khỏi bản đồ.` });
      await onDeleted(item.id);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  async function handleResetSeed() {
    if (!window.confirm('Bỏ mọi chỉnh sửa trên trình duyệt này và quay về dữ liệu gốc của website?')) return;
    setFeedback(null);
    try {
      const seed = await resetSeedDestinations();
      setEdited(false);
      resetToCreate();
      setFeedback({ type: 'success', text: 'Đã quay về dữ liệu gốc của website.' });
      if (seed.length > 0) {
        await onSaved(seed[0]);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  // Tai ve destinations.json; chep vao long-son-demo/public/data/ de cap nhat cho moi nguoi xem.
  async function handleExport() {
    try {
      const json = await exportDestinationsJson();
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'destinations.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setFeedback({
        type: 'success',
        text: 'Đã tải destinations.json. Thay file long-son-demo/public/data/destinations.json bằng file này để cập nhật cho mọi người.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  return (
    <aside className="admin-panel" aria-label={tr("Quản trị điểm đến bản đồ")}>
      <div className="admin-panel__header">
        <div>
          <span className="admin-panel__eyebrow">{tr("QUẢN TRỊ NỘI DUNG BẢN ĐỒ")}</span>
          <h2 className="admin-panel__title">
            {editingId ? 'Chỉnh sửa điểm đến' : 'Ghim điểm đến mới'}
          </h2>
        </div>
        {editingId && (
          <button type="button" className="btn-ghost" onClick={resetToCreate}>
            <Plus size={14} />
            <span>{tr("Tạo mới")}</span>
          </button>
        )}
      </div>

      <div className="admin-instruction">
        <Crosshair size={15} strokeWidth={1.9} />
        <span>{tr("Bấm lên bản đồ để lấy tọa độ, rồi điền thông tin. Thay đổi chỉ lưu trên trình duyệt này; muốn cập nhật website cho mọi người thì bấm")} <strong>{tr("Xuất JSON")}</strong> {tr("và thay file dữ liệu gốc.")}{edited && <em className="admin-instruction__state"> {tr("Đang dùng bản đã sửa trên trình duyệt.")}</em>}
        </span>
      </div>

      {feedback && (
        <div className={`admin-feedback is-${feedback.type}`}>
          {feedback.type === 'success' && <Check size={15} />}
          <span>{feedback.text}</span>
        </div>
      )}

      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="form-row-2">
          <label className="form-field">
            <span>{tr("Vĩ độ (Lat)")}</span>
            <input
              type="text"
              required
              placeholder={tr("Chạm bản đồ...")}
              value={form.lat}
              onChange={(e) => setForm({ ...form, lat: e.target.value })}
            />
          </label>
          <label className="form-field">
            <span>{tr("Kinh độ (Lng)")}</span>
            <input
              type="text"
              required
              placeholder={tr("Chạm bản đồ...")}
              value={form.lng}
              onChange={(e) => setForm({ ...form, lng: e.target.value })}
            />
          </label>
        </div>

        <label className="form-field">
          <span>{tr("Tên điểm đến (hiện trên ghim & tiêu đề)")}</span>
          <input
            type="text"
            required
            placeholder={tr("Nhập tên địa điểm")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>

        <div className="form-row-2">
          <label className="form-field">
            <span>{tr("Phân loại")}</span>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>{tr("Ảnh minh họa bìa")}</span>
            <select
              value={form.coverImage}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
            >
              {COVER_PRESETS.map((preset) => (
                <option key={preset.value} value={preset.value}>
                  {preset.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="form-field">
          <span>{tr("Địa chỉ cụ thể")}</span>
          <input
            type="text"
            placeholder={tr("Thôn/ấp, tên đường, xã Long Sơn...")}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </label>

        <label className="form-field">
          <span>{tr("Mô tả ngắn (hiển thị ngay ở bước bấm lần 1)")}</span>
          <textarea
            rows={2}
            required
            placeholder={tr("1 - 2 câu tóm tắt hấp dẫn khi du khách bấm vào ghim...")}
            value={form.shortDesc}
            onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
          />
        </label>

        <div className="form-row-2">
          <label className="form-field">
            <span>{tr("Giờ tham quan")}</span>
            <input
              type="text"
              value={form.openingHours}
              onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
            />
          </label>
          <label className="form-field">
            <span>{tr("Thời điểm đẹp")}</span>
            <input
              type="text"
              value={form.bestTime}
              onChange={(e) => setForm({ ...form, bestTime: e.target.value })}
            />
          </label>
        </div>

        <label className="form-field">
          <span>{tr("Điểm nhấn (mỗi dòng 1 ý)")}</span>
          <textarea
            rows={2}
            placeholder={tr("Mỗi dòng một ý nổi bật")}
            value={form.highlightsText}
            onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
          />
        </label>

        <label className="form-field">
          <span>{tr("Bài viết chi tiết (hiển thị ở bước bấm lần 2)")}</span>
          <textarea
            rows={4}
            placeholder={tr("Viết bài giới thiệu chi tiết, phân đoạn bằng Enter...")}
            value={form.articleText}
            onChange={(e) => setForm({ ...form, articleText: e.target.value })}
          />
        </label>

        <label className="form-field">
          <span>{tr("Lưu ý du khách")}</span>
          <input
            type="text"
            placeholder={tr("Gợi ý gửi xe, trang phục hoặc khung giờ vắng...")}
            value={form.tips}
            onChange={(e) => setForm({ ...form, tips: e.target.value })}
          />
        </label>

        <button
          type="submit"
          className="btn-primary btn-full"
          disabled={saving || loadingDetail}
        >
          {saving ? 'Đang lưu dữ liệu...' : editingId ? 'Cập nhật điểm đến' : 'Lưu & Ghim lên bản đồ'}
        </button>
      </form>

      <div className="admin-list-section">
        <div className="admin-list-header">
          <h3 className="admin-list-title">{tr("Danh sách điểm đã ghim (")}{destinations.length})
          </h3>
          <div className="admin-list-header__actions">
            <button
              type="button"
              className="btn-ghost"
              onClick={handleExport}
              title={tr("Tải dữ liệu hiện tại về dạng destinations.json")}
            >
              <Download size={13} />
              <span>{tr("Xuất JSON")}</span>
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={handleResetSeed}
              disabled={!edited}
              title={tr("Bỏ chỉnh sửa trên trình duyệt, quay về dữ liệu gốc")}
            >
              <RotateCcw size={13} />
              <span>{tr("Khôi phục gốc")}</span>
            </button>
          </div>
        </div>
        <div className="admin-search-box">
          <Search size={13} strokeWidth={2} />
          <input
            type="search"
            placeholder={tr("Tìm nhanh trong danh sách đã ghim...")}
            value={adminSearch}
            onChange={(e) => setAdminSearch(e.target.value)}
          />
        </div>
        <ul className="admin-list">
          {visibleAdminList.map((item) => (
            <li
              key={item.id}
              className={`admin-list-item ${editingId === item.id ? 'is-active' : ''}`}
            >
              <button
                type="button"
                className="admin-list-item__main"
                onClick={() => startEdit(item)}
              >
                <span className="admin-list-item__icon">
                  <CategoryIcon category={item.category} size={14} />
                </span>
                <span className="admin-list-item__text">
                  <strong>{item.name}</strong>
                  <small>{item.distanceLabel}</small>
                </span>
              </button>
              <div className="admin-list-item__actions">
                <button
                  type="button"
                  className="icon-btn-sm"
                  onClick={() => startEdit(item)}
                  title={tr("Chỉnh sửa")}
                >
                  <Pencil size={13} />
                </button>
                <button
                  type="button"
                  className="icon-btn-sm is-danger"
                  onClick={() => handleDelete(item)}
                  title={tr("Xóa")}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
