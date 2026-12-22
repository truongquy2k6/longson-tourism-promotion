import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Layers,
  LocateFixed,
  Route,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import TravelMap from './components/TravelMap';
import PopupCard from './components/PopupCard';
import ArticleDrawer from './components/ArticleDrawer';
import AdminStudio from './components/AdminStudio';
import ItineraryPanel from './components/ItineraryPanel';
import ChatAssistant from '../components/ChatAssistant';
import { CATEGORY_CONFIG, CategoryIcon } from './components/CategoryIcon';
import { getDestinationDetail, listDestinations } from './services/destinationStore';
import { loadItineraryIds, saveItineraryIds } from './services/itineraryStore';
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
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [showDirectory, setShowDirectory] = useState(false);
  const [itineraryIds, setItineraryIds] = useState([]);
  const [showItinerary, setShowItinerary] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const loadInitialData = useCallback(async () => {
    try {
      const items = await listDestinations();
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
      const detail = await getDestinationDetail(idOrSlug);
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
      const { ids, fromShareLink } = loadItineraryIds(validIds);
      setItineraryIds(ids);
      if (fromShareLink) {
        setShowItinerary(true);
      }

      const hash = window.location.hash;
      if (hash.startsWith('#dia-diem/')) {
        const slug = hash.replace('#dia-diem/', '').trim();
        if (slug) {
          openArticle(slug);
          return;
        }
      }
      // Khong tu chon diem nao: de nguoi xem thay toan dao truoc.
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

  const itineraryItems = useMemo(() => {
    const byId = new Map(destinations.map((item) => [item.id, item]));
    return itineraryIds.map((id) => byId.get(id)).filter(Boolean);
  }, [destinations, itineraryIds]);

  function updateItinerary(nextIds) {
    setItineraryIds(nextIds);
    saveItineraryIds(nextIds);
  }

  function handleToggleItinerary(id) {
    if (itineraryIds.includes(id)) {
      updateItinerary(itineraryIds.filter((itemId) => itemId !== id));
    } else {
      updateItinerary([...itineraryIds, id]);
    }
  }

  function handleMoveItinerary(fromIndex, toIndex) {
    if (toIndex < 0 || toIndex >= itineraryIds.length) return;
    const next = [...itineraryIds];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    updateItinerary(next);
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
      setShowItinerary(false);
    } else {
      setPickedCoords(null);
    }
  }

  async function handleAdminSaved(savedItem) {
    const items = await loadInitialData();
    const validIds = new Set(items.map((item) => item.id));
    updateItinerary(itineraryIds.filter((id) => validIds.has(id)));
    setSelectedSummary(savedItem);
  }

  async function handleAdminDeleted(deletedId) {
    await loadInitialData();
    updateItinerary(itineraryIds.filter((id) => id !== deletedId));
    if (selectedSummary?.id === deletedId) {
      setSelectedSummary(null);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__brand">
          <div className="topbar__mark" aria-hidden="true">
            <Compass size={18} strokeWidth={1.8} />
          </div>
          <div>
            <h1 className="topbar__title">Bản đồ số Long Sơn</h1>
            <div className="topbar__subtitle">
              {destinations.length} điểm đến · Xã đảo Long Sơn, TP. Hồ Chí Minh
            </div>
          </div>
        </div>

        <div className="topbar__right">
          <a className="topbar__home" href="/" title="Về trang giới thiệu Long Sơn">
            <ArrowLeft size={14} strokeWidth={1.9} />
            <span>Trang chủ</span>
          </a>

          <div className="mode-switch" role="tablist" aria-label="Chế độ sử dụng">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'explore'}
              className={`mode-switch__btn ${mode === 'explore' ? 'is-active' : ''}`}
              onClick={() => handleSwitchMode('explore')}
            >
              <Layers size={14} strokeWidth={1.9} />
              <span>Khám phá</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'admin'}
              className={`mode-switch__btn ${mode === 'admin' ? 'is-active' : ''}`}
              onClick={() => handleSwitchMode('admin')}
            >
              <ShieldCheck size={14} strokeWidth={1.9} />
              <span>
                <span className="hide-xs">Quản trị </span>Admin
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

        <section className="map-stage" aria-label="Bản đồ tương tác">
          {mode === 'explore' && (
            <div className="map-toolbar">
              <div className="toolbar-left">
                <div className="search-wrap">
                  <div className="search-box">
                    <Search size={14} strokeWidth={2} className="search-box__icon" />
                    <input
                      type="search"
                      className="search-box__input"
                      placeholder="Tìm địa điểm, món ăn, di tích..."
                      value={searchQuery}
                      onFocus={() => setSearchFocused(true)}
                      onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                      onChange={(e) => setSearchQuery(e.target.value)}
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
                        aria-label="Xóa tìm kiếm"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  {searchFocused && searchQuery.trim() && (
                    <div className="search-dropdown" role="listbox" aria-label="Kết quả tìm kiếm">
                      {filteredDestinations.length === 0 ? (
                        <div className="search-dropdown__empty">
                          Không tìm thấy địa điểm khớp "{searchQuery.trim()}"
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

                <div className="filter-strip" role="group" aria-label="Lọc theo chủ đề">
                  <button
                    type="button"
                    className={`filter-pill ${activeCategory === 'all' ? 'is-active' : ''}`}
                    onClick={() => setActiveCategory('all')}
                  >
                    Tất cả ({destinations.length})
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
                        <CategoryIcon category={key} size={13} />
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
                  className={`utility-btn ${showItinerary ? 'is-active' : ''} ${
                    itineraryItems.length > 0 ? 'has-route-count' : ''
                  }`}
                  onClick={() => {
                    setShowDirectory(false);
                    setShowItinerary((prev) => !prev);
                  }}
                >
                  <Route size={14} strokeWidth={1.9} />
                  <span>
                    Lịch trình {itineraryItems.length > 0 ? `(${itineraryItems.length})` : ''}
                  </span>
                </button>
                <button
                  type="button"
                  className={`utility-btn ${showDirectory ? 'is-active' : ''}`}
                  onClick={() => {
                    setShowItinerary(false);
                    setShowDirectory((prev) => !prev);
                  }}
                >
                  <span className="hide-xs">Mục lục điểm đến</span>
                  <span className="show-xs">Mục lục</span>
                </button>
                <button
                  type="button"
                  className="utility-btn"
                  onClick={() => setRecenterSignal((n) => n + 1)}
                  title="Xem toàn đảo Long Sơn"
                >
                  <LocateFixed size={14} strokeWidth={1.9} />
                  <span>Toàn đảo</span>
                </button>
              </div>
            </div>
          )}

          {mode === 'explore' && showDirectory && (
            <aside className="directory-popover" aria-label="Mục lục điểm đến">
              <div className="directory-popover__header">
                <span>Các điểm đến trên đảo</span>
                <small>{filteredDestinations.length} điểm</small>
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
            <ItineraryPanel
              items={itineraryItems}
              isOpen={showItinerary}
              onClose={() => setShowItinerary(false)}
              onSelectItem={(item) => setSelectedSummary(item)}
              onMoveItem={handleMoveItinerary}
              onRemoveItem={(id) => updateItinerary(itineraryIds.filter((i) => i !== id))}
              onClearAll={() => {
                updateItinerary([]);
                if (window.location.hash.startsWith('#lich-trinh=')) {
                  window.history.replaceState(null, '', window.location.pathname);
                }
              }}
            />
          )}

          {loadError && (
            <div className="map-load-error" role="alert">
              {loadError} Hãy tải lại trang.
            </div>
          )}

          <TravelMap
            destinations={mode === 'explore' ? filteredDestinations : destinations}
            selectedId={selectedSummary?.id || null}
            mode={mode}
            draftCoords={pickedCoords}
            itineraryItems={itineraryItems}
            onSelectMarker={(item) => setSelectedSummary(item)}
            onPickLocation={(coords) => setPickedCoords(coords)}
            recenterSignal={recenterSignal}
          />

          {mode === 'explore' && (
            <PopupCard
              item={selectedSummary}
              itineraryIndex={
                selectedSummary ? itineraryIds.indexOf(selectedSummary.id) : -1
              }
              onClose={() => setSelectedSummary(null)}
              onOpenArticle={openArticle}
              onToggleItinerary={handleToggleItinerary}
            />
          )}
        </section>
      </main>

      <ArticleDrawer
        article={articleDetail}
        loading={articleLoading}
        itineraryIndex={articleDetail ? itineraryIds.indexOf(articleDetail.id) : -1}
        onClose={handleCloseArticle}
        onToggleItinerary={handleToggleItinerary}
      />
      <ChatAssistant destinations={destinations} />
    </div>
  );
}
