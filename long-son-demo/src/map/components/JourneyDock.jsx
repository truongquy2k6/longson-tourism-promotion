import { ArrowLeft, ArrowRight, Compass, Map, Play } from 'lucide-react';
import { ISLAND_JOURNEY, journeyText as t } from '../../data/islandJourney';
import { tr } from '../../i18n';

export default function JourneyDock({ stops = ISLAND_JOURNEY, selectedId, explored, onSelect, onShowAll }) {
  const index = stops.findIndex((stop) => stop.id === selectedId);
  if (!stops.length) return null;
  return <aside className={'journey-dock' + (index >= 0 ? ' has-selection' : '')} aria-label={tr('Tuyến khám phá Long Sơn')}>
    <div className="journey-dock__cover">
      <img src="/images/archive/lang-be-tu-lieu.jpg" alt="" />
      <a className="journey-dock__credit" href="https://commons.wikimedia.org/wiki/File:B%C3%A8_c%C3%A1_Long_S%C6%A1n.jpg"
        target="_blank" rel="noreferrer" aria-label="Bùi Thụy Đào Nguyên · CC BY-SA 3.0">↗</a>
      <div><small>{tr('Tuyến khám phá Long Sơn')}</small><h2>{stops.length === 4 ? tr('Bốn điểm dừng, một hành trình') : tr('Tuyến khám phá Long Sơn')}</h2></div>
    </div>
    <div className="journey-dock__top">
      <span><Compass size={15} /> {tr('Chọn điểm dừng')}</span>
      <strong>{stops.filter((stop) => explored.includes(stop.id)).length} / {stops.length}</strong>
    </div>
    <div className="journey-dock__stops" role="group" aria-label={tr('Chọn điểm dừng')}>
      {stops.map((stop, i) => <button type="button" key={stop.id} aria-label={t(stop.name)}
        aria-pressed={index === i} className={explored.includes(stop.id) ? 'is-explored' : ''} onClick={() => onSelect(stop.id)}>
        <span>0{i + 1}</span>
      </button>)}
    </div>
    <div className="journey-dock__actions">
      {index < 0 ? <button type="button" className="journey-dock__start" onClick={() => onSelect(stops[0].id)}><Play size={14} /> {tr('Bắt đầu hành trình')}</button> :
        <div className="journey-dock__steps">
          <button type="button" disabled={index === 0} onClick={() => onSelect(stops[index - 1].id)} aria-label={tr('Điểm trước')}><ArrowLeft size={16} /></button>
          <button type="button" disabled={index === stops.length - 1} onClick={() => onSelect(stops[index + 1].id)} aria-label={tr('Điểm tiếp theo')}><ArrowRight size={16} /></button>
        </div>}
      <button type="button" className="journey-dock__all" onClick={onShowAll}><Map size={14} /> {tr('Tất cả điểm')}</button>
    </div>
    <p className="journey-dock__note">{tr('Đường nối minh họa thứ tự khám phá.')}</p>
  </aside>;
}
