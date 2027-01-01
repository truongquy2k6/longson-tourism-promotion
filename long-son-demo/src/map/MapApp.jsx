import { localize } from '../i18n';
import { tr } from "../i18n";
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  ChevronUp,
  Compass,
  Layers,
  List,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import LanguageSwitch from '../components/LanguageSwitch';
import TravelMap from './components/TravelMap';
import PopupCard from './components/PopupCard';
import ArticleDrawer from './components/ArticleDrawer';
import AdminStudio from './components/AdminStudio';
import CheckInPanel from './components/CheckInPanel';
import ChatAssistant from '../components/ChatAssistant';
import { CATEGORY_CONFIG, CategoryIcon } from './components/CategoryIcon';
import { getDestinationDetail, listDestinations } from './services/destinationStore';
import {
  loadCheckIns,
  saveCheckIns,
  toggleCheckInEntry,
  updateCheckInNoteEntry,
} from './services/checkinStore';
import { filterDestinations } from './services/clusterUtils';

export default function MapApp() {
  const [destinations, setDestinations] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [mode, setMode] = useState('explore'); // 'explore' | 'admin'
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedSummary, setSelectedSummary] = useState(null);
  const [articleDetail, setArticleDetail] = useState(null);
  const [articleLoading, setArticleLoading] = useState(false);
  const [pickedCoords, setPickedCoords] = useState(null);
  const timeOfDay = 'day';
  const [showDirectory, setShowDirectory] = useState(false);
  const [checkIns, setCheckIns] = useState({});
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const is3D = true;

  const loadInitialData = useCallback(async () => {
    try {
      const items = localize(await listDestinations());
      setDestinations(items);
      setLoadError('');
      return items;
    } catch (error) {
      setLoadError(error.message || 'Không tải được dữ liệu địa điểm.');
      return [];
    }
  }, []);

  const openArticle = useCallback(async (idOrSlug) => {
    setArticleLoading(true);
    try {
      const detail = localize(await getDestinationDetail(idOrSlug));
      if (!detail) return;
      setArticleDetail(detail);
      setSelectedSummary(detail);
      window.history.replaceState(null, '', `#dia-diem/${detail.slug}`);
    } finally {
      setArticleLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData().then((items) => {
      const validIds = new Set(items.map((item) => item.id));
      setCheckIns(loadCheckIns(validIds));

      const hash = window.location.hash;
      if (hash.startsWith('#dia-diem/')) {
        const slug = hash.replace('#dia-diem/', '').trim();
        if (slug) {
          openArticle(slug);
        }
      }
    });
  }, [loadInitialData, openArticle]);

  const filteredDestinations = useMemo(
    () =>
      filterDestinations(destinations, {
        category: activeCategory,
        query: searchQuery,
      }),
    [destinations, activeCategory, searchQuery]
  );

  const checkedInIds = useMemo(
    () => destinations.filter((item) => Boolean(checkIns[item.id])).map((item) => item.id),
    [destinations, checkIns]
  );

  const selectedIndexNumber = useMemo(() => {
    if (!selectedSummary) return null;
    const idx = destinations.findIndex((d) => d.id === selectedSummary.id);
    return idx >= 0 ? idx + 1 : null;
  }, [destinations, selectedSummary]);

  function updateCheckIns(nextCheckIns) {
    setCheckIns(nextCheckIns);
    saveCheckIns(nextCheckIns);
  }

  function handleToggleCheckIn(id) {
    updateCheckIns(toggleCheckInEntry(checkIns, id));
  }

  function handleUpdateCheckInNote(id, note) {
    updateCheckIns(updateCheckInNoteEntry(checkIns, id, note));
  }

  function handleResetCheckIns() {
    updateCheckIns({});
  }

  function handleCloseArticle() {
    setArticleDetail(null);
    if (window.location.hash.startsWith('#dia-diem/')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }

  function handleSwitchMode(nextMode) {
    setMode(nextMode);
    if (nextMode === 'admin') {
      setArticleDetail(null);
      setShowDirectory(false);
      setShowCheckIn(false);
    } else {
      setPickedCoords(null);
    }
  }

  async function handleAdminSaved(savedItem) {
    const items = await loadInitialData();
    const validIds = new Set(items.map((item) => item.id));
    const nextCheckIns = Object.fromEntries(
      Object.entries(checkIns).filter(([id]) => validIds.has(id))
    );
    updateCheckIns(nextCheckIns);
    setSelectedSummary(savedItem);
  }

  async function handleAdminDeleted(deletedId) {
    await loadInitialData();
    if (checkIns[deletedId]) {
      const nextCheckIns = { ...checkIns };
      delete nextCheckIns[deletedId];
      updateCheckIns(nextCheckIns);
    }
    if (selectedSummary?.id === deletedId) {
      setSelectedSummary(null);
    }
  }

  return (
    <div className={`app-shell app-shell--mood-${timeOfDay}`}>
      {/* Signature Top Command Bar — Đoàn – Hội CĐ Công nghệ Thủ Đức · Sa bàn số Long Sơn */}
      <header className="command-bar">
        <div className="command-bar__brand">
          <div className="command-bar__emblems" aria-hidden="true">
            <img src="/images/logo-doan.png" alt="" />
            <img src="/images/logo-hoi.png" alt="" />
          </div>
          <LanguageSwitch />
          <div className="command-bar__titles">
            <h1 className="command-bar__title">{tr("Sa bàn số Long Sơn")}</h1>
            <span className="command-bar__subtitle">{tr("Du lịch cộng đồng ·")} {destinations.length || 6} {tr("không gian di sản & sinh thái")}</span>
          </div>
          <a
            className="command-bar__back"
            href="/"
            title={tr("Về trang kể chuyện Long Sơn")}
          >
            <ArrowLeft size={13} strokeWidth={2.1} />
            <span className="hide-xs">{tr("Về trang kể chuyện")}</span>
          </a>
        </div>

        <div className="command-bar__right">
          <div className="mode-switch" role="tablist" aria-label={tr("Chế độ sử dụng")}>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'explore'}
              className={`mode-switch__btn ${mode === 'explore' ? 'is-active' : ''}`}
              onClick={() => handleSwitchMode('explore')}
            >
              <Layers size={13} strokeWidth={2} />
              <span>{tr("Khám phá")}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'admin'}
              className={`mode-switch__btn ${mode === 'admin' ? 'is-active' : ''}`}
              onClick={() => handleSwitchMode('admin')}
            >
              <ShieldCheck size={13} strokeWidth={2} />
              <span>
                <span className="hide-xs">{tr("Quản trị")} </span>Admin
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className={`workspace ${mode === 'admin' ? 'is-admin-mode' : ''}`}>
        {mode === 'admin' && (
          <AdminStudio
            destinations={destinations}
            pickedCoords={pickedCoords}
            onClearPickedCoords={() => setPickedCoords(null)}
            onFocusDestination={(item) => setSelectedSummary(item)}
            onSaved={handleAdminSaved}
            onDeleted={handleAdminDeleted}
          />
        )}

        <section className="map-stage" aria-label={tr("Sa bàn số tương tác 3D Long Sơn")}>
          {mode === 'explore' && (
            <div className="diorama-toolbar">
              <div className="diorama-toolbar__left">
                <div className="search-wrap">
                  <div className="search-box">
                    <Search size={14} strokeWidth={2} className="search-box__icon" />
                    <input
                      type="search"
                      className="search-box__input"
                      placeholder={tr("Tìm địa điểm, di tích, làng bè...")}
                      value={searchQuery}
                      onFocus={() => setSearchFocused(true)}
                      onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && filteredDestinations.length > 0) {
                          setSelectedSummary(filteredDestinations[0]);
                          setSearchFocused(false);
                        }
                      }}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="search-box__clear"
                        onClick={() => setSearchQuery('')}
                        aria-label={tr("Xóa tìm kiếm")}
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  {searchFocused && searchQuery.trim() && (
                    <div
                      className="search-dropdown"
                      role="listbox"
                      aria-label={tr("Kết quả tìm kiếm")}
                    >
                      {filteredDestinations.length === 0 ? (
                        <div className="search-dropdown__empty">{tr("Không tìm thấy địa điểm khớp \"")}{searchQuery.trim()}"
                        </div>
                      ) : (
                        filteredDestinations.slice(0, 6).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            className="search-dropdown__item"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setSelectedSummary(item);
                              setSearchFocused(false);
                            }}
                          >
                            <CategoryIcon category={item.category} size={13} />
                            <span className="search-dropdown__text">
                              <strong>{item.name}</strong>
                              <small>{item.address}</small>
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                <div className="filter-strip" role="group" aria-label={tr("Lọc theo chủ đề")}>
                  <button
                    type="button"
                    className={`filter-pill ${activeCategory === 'all' ? 'is-active' : ''}`}
                    onClick={() => setActiveCategory('all')}
                  >
                    <Compass size={12} strokeWidth={2} />
                    <span>{tr("Tất cả (")}{destinations.length})</span>
                  </button>
                  {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => {
                    const count = destinations.filter((d) => d.category === key).length;
                    if (count === 0) return null;
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`filter-pill ${activeCategory === key ? 'is-active' : ''}`}
                        onClick={() => setActiveCategory(key)}
                      >
                        <CategoryIcon category={key} size={12} />
                        <span>
                          {cfg.label} ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="map-utility-btns">
                <button
                  type="button"
                  className={`utility-btn ${showCheckIn ? 'is-active' : ''} ${
                    checkedInIds.length > 0 ? 'has-checkin-count' : ''
                  }`}
                  onClick={() => {
                    setShowDirectory(false);
                    setShowCheckIn((prev) => !prev);
                  }}
                >
                  <BadgeCheck size={14} strokeWidth={1.9} />
                  <span>
                    Check-in {checkedInIds.length > 0 ? `(${checkedInIds.length}/${destinations.length})` : ''}
                  </span>
                </button>
                <button
                  type="button"
                  className={`utility-btn ${showDirectory ? 'is-active' : ''}`}
                  onClick={() => {
                    setShowCheckIn(false);
                    setShowDirectory((prev) => !prev);
                  }}
                >
                  <List size={13} strokeWidth={2} />
                  <span>{tr("Mục lục")}</span>
                </button>
              </div>
            </div>
          )}

          {mode === 'explore' && showDirectory && (
            <aside className="directory-popover" aria-label={tr("Mục lục điểm đến")}>
              <div className="directory-popover__header">
                <span>{destinations.length} {tr("không gian trên sa bàn")}</span>
                <div className="directory-popover__header-right">
                  <small>{filteredDestinations.length} {tr("điểm")}</small>
                  <button
                    type="button"
                    className="icon-btn directory-popover__close"
                    onClick={() => setShowDirectory(false)}
                    aria-label={tr("Đóng mục lục điểm đến")}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
              <ul className="directory-popover__list">
                {filteredDestinations.map((item, idx) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`directory-item ${
                        selectedSummary?.id === item.id ? 'is-selected' : ''
                      }`}
                      onClick={() => {
                        setSelectedSummary(item);
                        setShowDirectory(false);
                      }}
                    >
                      <span className="directory-item__num">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="directory-item__body">
                        <strong>{item.name}</strong>
                        <small>
                          {item.categoryLabel} · {item.distanceLabel}
                        </small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          {mode === 'explore' && (
            <CheckInPanel
              destinations={destinations}
              checkIns={checkIns}
              isOpen={showCheckIn}
              onClose={() => setShowCheckIn(false)}
              onSelectItem={(item) => setSelectedSummary(item)}
              onToggleCheckIn={handleToggleCheckIn}
              onUpdateNote={handleUpdateCheckInNote}
              onResetAll={handleResetCheckIns}
            />
          )}

          {loadError && (
            <div className="map-load-error" role="alert">
              {loadError} {tr("Hãy tải lại trang.")}</div>
          )}

          <TravelMap
            destinations={mode === 'explore' ? filteredDestinations : destinations}
            allDestinations={destinations}
            selectedId={selectedSummary?.id || null}
            mode={mode}
            is3D={is3D}
            timeOfDay={timeOfDay}
            onOpenArticle={openArticle}
            draftCoords={pickedCoords}
            checkedInIds={checkedInIds}
            onSelectMarker={(item) => {
              if (window.innerWidth <= 760) {
                setShowDirectory(false);
                setShowCheckIn(false);
              }
              setSelectedSummary(item);
            }}
            onPickLocation={(coords) => setPickedCoords(coords)}
          />

          {mode === 'explore' && (
            <PopupCard
              item={selectedSummary}
              indexNumber={selectedIndexNumber}
              checkInEntry={selectedSummary ? checkIns[selectedSummary.id] || null : null}
              onClose={() => setSelectedSummary(null)}
              onOpenArticle={openArticle}
              onToggleCheckIn={handleToggleCheckIn}
            />
          )}
        </section>
      </main>

      <ArticleDrawer
        article={articleDetail}
        loading={articleLoading}
        checkInEntry={articleDetail ? checkIns[articleDetail.id] || null : null}
        onClose={handleCloseArticle}
        onToggleCheckIn={handleToggleCheckIn}
        onUpdateCheckInNote={handleUpdateCheckInNote}
      />
      <ChatAssistant destinations={destinations} />
    </div>
  );
}
