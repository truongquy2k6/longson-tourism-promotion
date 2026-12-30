import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ChevronRight, Map, Route } from 'lucide-react';
import { ISLAND_JOURNEY, journeyMapUrl, journeyText as t, recordJourneyStop } from '../data/islandJourney';
import { tr } from '../i18n';
import './JourneyAtlas.css';

export default function JourneyAtlas({ onStory, onScrollTo }) {
  const [active, setActive] = useState(0);
  const sectionRef = useRef(null);
  const panelRef = useRef(null);
  const lastStopRef = useRef(-1);
  const stop = ISLAND_JOURNEY[active];

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    function update() {
      frame = 0;
      const section = sectionRef.current;
      const panel = panelRef.current;
      if (!desktop.matches || !section || !panel) return;
      const rect = section.getBoundingClientRect();
      const distance = section.offsetHeight - panel.offsetHeight;
      if (distance <= 0 || rect.bottom < 58 || rect.top > 58) return;
      const progress = Math.max(0, Math.min(1, (58 - rect.top) / distance));
      const index = Math.round(progress * (ISLAND_JOURNEY.length - 1));
      section.style.setProperty('--journey-drift', `${(progress - .5) * 24}px`);
      if (lastStopRef.current !== index) {
        lastStopRef.current = index;
        setActive(index);
        recordJourneyStop(ISLAND_JOURNEY[index].id);
      }
    }
    function schedule() { if (!frame) frame = window.requestAnimationFrame(update); }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    desktop.addEventListener('change', schedule);
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      desktop.removeEventListener('change', schedule);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  function select(index) {
    setActive(index);
    recordJourneyStop(ISLAND_JOURNEY[index].id);
    const section = sectionRef.current;
    const panel = panelRef.current;
    if (section && panel && window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)').matches) {
      const top = window.scrollY + section.getBoundingClientRect().top - 58;
      const distance = section.offsetHeight - panel.offsetHeight;
      onScrollTo(top + distance * index / (ISLAND_JOURNEY.length - 1));
    }
  }
  return <section ref={sectionRef} className="journey-atlas" aria-labelledby="journey-atlas-title">
    <div ref={panelRef} className="journey-atlas__inner">
    <div className="journey-atlas__heading">
      <p><Route size={16} /> {tr('Tuyến khám phá Long Sơn')}</p>
      <h2 id="journey-atlas-title">{tr('Bốn điểm dừng, một hành trình')}</h2>
    </div>
    <div className="journey-atlas__stage">
      <div className="journey-atlas__photos" aria-hidden="true">
        {ISLAND_JOURNEY.map((item, i) => <img key={item.id} src={item.image} alt="" loading="lazy" className={i === active ? 'is-active' : ''} />)}
      </div>
      <div className="journey-atlas__content">
        <span>{tr('Điểm dừng')} 0{active + 1} / 04 · {t(stop.theme)}</span>
        <h3>{t(stop.name)}</h3>
        <p>{t(stop.description)}</p>
        <div className="journey-atlas__actions">
          <a href={journeyMapUrl(stop.id)}><Map size={16} /> {tr('Xem trên bản đồ 3D')}</a>
          <button type="button" onClick={() => { recordJourneyStop(stop.id); onStory(stop.story); }}>
            {tr('Đọc câu chuyện')} <ArrowDownRight size={16} />
          </button>
        </div>
      </div>
      <p className="journey-atlas__credit">{t(stop.caption)} {stop.creditUrl && <a href={stop.creditUrl} target="_blank" rel="noreferrer">↗</a>}</p>
    </div>
    <nav className="journey-atlas__stops" aria-label={tr('Chọn điểm dừng')}>
      {ISLAND_JOURNEY.map((item, i) => <button type="button" key={item.id} aria-pressed={active === i} onClick={() => select(i)}>
        <span>0{i + 1}</span><strong>{t(item.name)}</strong><ChevronRight size={15} aria-hidden="true" />
      </button>)}
    </nav>
    </div>
  </section>;
}
