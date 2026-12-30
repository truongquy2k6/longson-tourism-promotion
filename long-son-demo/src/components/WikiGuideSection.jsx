import { useEffect, useState } from 'react';
import { tr } from '../i18n';
import { ArrowUpRight, Camera, Clock, MapPin, Sparkles, Utensils } from 'lucide-react';
import { CHECKIN_SPOTS, DINING_SPOTS } from '../data/longSonWikiGuide.js';
import './WikiGuideSection.css';

const TABS = [
  { id: 'dining', label: 'Ăn uống & Đặc sản', Icon: Utensils, items: DINING_SPOTS },
  { id: 'checkin', label: 'Check-in & Sống ảo', Icon: Camera, items: CHECKIN_SPOTS },
];

function GuideImage({ item }) {
  return <img src={item.image} alt={item.name} loading="lazy" onError={(event) => {
    const image = event.currentTarget;
    if (image.dataset.fallback) return;
    image.dataset.fallback = 'true';
    image.src = '/covers/longson-default.svg';
  }} />;
}

export default function WikiGuideSection() {
  const [credits, setCredits] = useState([]);
  useEffect(() => {
    let live = true;
    fetch('/images/places/CREDITS.json').then(r => r.ok ? r.json() : []).then(data => {
      if (live && Array.isArray(data)) setCredits(data);
    }).catch(() => {});
    return () => { live = false; };
  }, []);
  const creditFor = (image) => {
    const credit = credits.find(entry => entry.file === image);
    return credit?.sourceUrl ? <a className="ls-media-credit" href={credit.sourceUrl}
      target="_blank" rel="noreferrer">{credit.artist} · {credit.license} ↗</a> : null;
  };
  const [activeTab, setActiveTab] = useState('dining');
  const currentTab = TABS.find((t) => t.id === activeTab) || TABS[0];
  const [featured, ...others] = currentTab.items;
  const isDining = activeTab === 'dining';

  return (
    <section
      id="cam-nang-wiki"
      className="ls-guide"
      aria-label={tr('Khám phá ăn uống đặc sản và góc check-in tại xã đảo Long Sơn')}
    >
      <div className="ls-guide__inner">
        <header className="ls-guide__header">
          <div className="ls-guide__intro">
            <span className="ls-guide__eyebrow">{tr('Gợi ý trải nghiệm · Xã đảo Long Sơn')}</span>
            <h2 className="ls-guide__title">
              {tr('Ăn gì ngon & chụp ảnh đẹp ở Long Sơn?')}
            </h2>
            <p className="ls-guide__lead">
              {tr('Tuyển chọn các nhà bè, quán ăn địa phương và những góc chụp hình mộc mạc đáng ghé trong chuyến đi về trong ngày.')}
            </p>
          </div>

          <div className="ls-guide__tabs" role="group" aria-label={tr('Chọn danh mục khám phá')}>
            {TABS.map(({ id, label, Icon, items }) => (
              <button
                key={id}
                type="button"
                aria-pressed={activeTab === id}
                className={`ls-guide__tab ${activeTab === id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={16} strokeWidth={1.85} aria-hidden="true" />
                <span>{tr(label)}</span>
                <span className="ls-guide__tab-count">{items.length}</span>
              </button>
            ))}
          </div>
        </header>

        {/* Featured Editorial Hero Card */}
        {featured && (
          <article key={featured.id} className="ls-feature">
            <div className="ls-feature__media">
              <GuideImage item={featured} />
              <span className="ls-feature__ribbon">
                <Sparkles size={12} strokeWidth={2} aria-hidden="true" />
                <span>{tr(isDining ? 'Nổi bật nên thử' : 'Góc chụp biểu tượng')}</span>
              </span>
              {featured.caption && <span className="ls-media-note">{featured.caption}</span>}
            </div>

            <div className="ls-feature__body">
              <div className="ls-feature__kicker">
                <span>{featured.category}</span>
                <span className="ls-dot" aria-hidden="true">·</span>
                <span className="ls-meta-inline">
                  <Clock size={12} strokeWidth={2} aria-hidden="true" />
                  {featured.timing}
                </span>
              </div>

              <h3 className="ls-feature__title">{featured.name}</h3>
              <p className="ls-feature__subtitle">{featured.subtitle}</p>
              <p className="ls-feature__desc">{featured.summary}</p>
              {creditFor(featured.image)}

              <div className="ls-tags" aria-label={tr(isDining ? 'Món gợi ý' : 'Điểm nhấn')}>
                {featured.highlights.map((tag) => (
                  <span key={tag} className="ls-tag">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="ls-feature__footer">
                <span className="ls-location">
                  <MapPin size={14} strokeWidth={1.9} aria-hidden="true" />
                  <span>{featured.location}</span>
                </span>
                <a href={`/ban-do/#dia-diem/${featured.mapSlug}`} className="ls-cta-btn">
                  <span>{tr('Xem trên bản đồ')}</span>
                  <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>
        )}

        {/* Secondary Curated Cards */}
        <div
          key={`grid-${activeTab}`}
          className={`ls-grid ${others.length === 4 ? 'is-four' : others.length === 5 ? 'is-five' : 'is-six'}`}

        >
          {others.map((item, idx) => (
            <article key={item.id} className="ls-card">
              <div className="ls-card__media">
                <GuideImage item={item} />
                <span className="ls-card__index">{String(idx + 2).padStart(2, '0')}</span>
                <span className="ls-card__pill">{item.category}</span>
                {item.caption && <span className="ls-media-note">{item.caption}</span>}
              </div>

              <div className="ls-card__body">
                <h3 className="ls-card__title">{item.name}</h3>
                <p className="ls-card__subtitle">{item.subtitle}</p>
                <p className="ls-card__desc">{item.summary}</p>
                {creditFor(item.image)}

                <div className="ls-tags ls-tags--compact">
                  {item.highlights.map((tag) => (
                    <span key={tag} className="ls-tag">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="ls-card__footer">
                  <span className="ls-meta-inline">
                    <Clock size={12} strokeWidth={2} aria-hidden="true" />
                    <span>{item.timing}</span>
                  </span>
                  <a href={`/ban-do/#dia-diem/${item.mapSlug}`} className="ls-card__link">
                    <span>{tr('Chỉ đường')}</span>
                    <ArrowUpRight size={13} strokeWidth={2.1} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
