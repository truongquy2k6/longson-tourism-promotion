import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { language, tr } from '../i18n';
import './CinematicIntro.css';

gsap.registerPlugin(ScrollTrigger);
const scenes = [
  { vi: 'Dòng sông', en: 'River', time: '08:30', image: '/images/hero-river.jpg', note: ['Ghe để lại vệt sóng trên mặt sông', 'A boat leaves a wake on the river'] },
  { vi: 'Mái ngói', en: 'Tiled roofs', time: '10:00', image: '/images/places/nha-ngoi-ls.jpg', note: ['Hành lang Nhà Lớn Long Sơn', 'Nha Lon Long Son corridor'], credit: 'trungydang · CC BY 3.0', source: 'https://commons.wikimedia.org/wiki/File:Nha_ngoi_Long_son-_baria_vung_tau_-_panoramio.jpg' },
  { vi: 'Làng bè', en: 'Floating village', time: '12:00', image: '/images/archive/lang-be-tu-lieu.jpg', note: ['Nhà bè và ghe trên sông Long Sơn', 'Floating homes and boats in Long Son'], credit: 'Bùi Thụy Đào Nguyên · CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:B%C3%A8_c%C3%A1_Long_S%C6%A1n.jpg' }
];
const label = (vi, en) => language === 'en' ? en : vi;
const text = (pair) => label(...pair);

// An illustrated current, drawn from the same curve at successive offsets.
const contours = Array.from({ length: 37 }, (_, i) => {
  const y = -160 + i * 35;
  return 'M ' + Array.from({ length: 37 }, (_, j) => {
    const x = -100 + j * 46;
    const bend = 135 * Math.sin(x / 230 + i * .035) + 48 * Math.sin(x / 106 + i * .06);
    return (j ? 'L ' : '') + x + ' ' + (y + bend).toFixed(1);
  }).join(' ');
});
function CurrentLines() {
  return <svg className="tide-lines" viewBox="0 0 1500 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {contours.map((d, i) => <path key={i} d={d} opacity={i % 5 === 0 ? .55 : .2} />)}
  </svg>;
}
function DialMarks() {
  return <svg className="tide-dial__marks" viewBox="0 0 500 500" aria-hidden="true">
    <circle cx="250" cy="250" r="244" fill="none" stroke="currentColor" strokeWidth=".7" opacity=".65" />
    <circle cx="250" cy="250" r="222" fill="none" stroke="currentColor" strokeWidth=".8" opacity=".7" />
    {Array.from({ length: 120 }, (_, i) => {
      const a = i * Math.PI / 60, r = i % 10 === 0 ? 229 : i % 5 === 0 ? 233 : 237;
      return <line key={i} x1={250 + r * Math.sin(a)} y1={250 - r * Math.cos(a)}
        x2={250 + 241 * Math.sin(a)} y2={250 - 241 * Math.cos(a)}
        stroke="currentColor" strokeWidth={i % 5 === 0 ? 1.5 : .65} opacity={i % 5 === 0 ? 1 : .55} />;
    })}
    <path d="M250 3 l-5 9 h10Z M250 497 l-5 -9 h10Z" fill="currentColor" />
  </svg>;
}
export function CinematicHero({ onExplore, onChapter }) {
  const root = useRef(null);
  const [scene, setScene] = useState(0);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.tide-hero__enter', { y: 22, opacity: 0, stagger: .09, duration: .85, ease: 'power2.out' });
        const scroll = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: .7 };
        gsap.to('.tide-dial__marks', { rotation: 12, transformOrigin: '50% 50%', ease: 'none', scrollTrigger: scroll });
        gsap.to('.tide-dial__photos', { scale: 1.16, yPercent: 3, ease: 'none', scrollTrigger: scroll });
        gsap.to('.tide-lines', { xPercent: -5, ease: 'none', scrollTrigger: scroll });
      }, root);
      return () => ctx.revert();
    });
    return () => media.revert();
  }, []);
  return <section ref={root} className="tide-hero" aria-label={tr('Mở đầu hành trình Long Sơn')}>
    <CurrentLines />
    <div className="tide-hero__topline" aria-hidden="true"><span>LONG SƠN / FIELD ATLAS</span><span>10° 27′ N · 107° 05′ E</span></div>
    <div className="tide-hero__layout">
      <div className="tide-hero__copy">
        <p className="tide-hero__enter tide-hero__kicker"><span />{label('KÝ SỰ CON NƯỚC', 'TIDAL FIELD JOURNAL')}</p>
        <h1 className="tide-hero__enter">Long Sơn<span className="tide-hero__period">.</span></h1>
        <p className="tide-hero__enter tide-hero__subtitle">{label('Một hòn đảo, nhiều nhịp nước.', 'One island, many tidal rhythms.')}</p>
        <p className="tide-hero__enter tide-hero__description">{label(
          'Theo con nước qua mái ngói Nhà Lớn, những bè hàu và rừng đước ven sông.',
          'Follow the water past Nha Lon’s tiled roofs, oyster rafts and riverside mangroves.')}</p>
        <div className="tide-hero__enter tide-hero__actions">
          <button type="button" onClick={onExplore}>{tr('Bắt đầu hành trình')} <span aria-hidden="true">↘</span></button>
          <button type="button" onClick={() => onChapter('history-timeline')}>{tr('Xem lịch sử ↗')}</button>
        </div>
      </div>
      <div className="tide-hero__visual">
        <div className="tide-dial">
          <div className="tide-dial__photos" aria-hidden="true">
            {scenes.map((s, i) => <img key={s.image} src={s.image} alt="" className={scene === i ? 'is-active' : ''} fetchPriority={i === 0 ? 'high' : 'auto'} />)}
          </div>
          <DialMarks />
          <span className="tide-dial__index" aria-hidden="true">0{scene + 1} / 03</span>
        </div>
        <p className="tide-hero__caption" aria-live="polite">{text(scenes[scene].note)}
          {scenes[scene].source && <> · <a href={scenes[scene].source} target="_blank" rel="noreferrer">{scenes[scene].credit}</a></>}
        </p>
      </div>
    </div>
    <div className="tide-hero__controls">
      <div className="tide-hero__control-label"><span className="tide-hero__signal" />{label('Chọn lát cắt trong ngày', 'Choose a moment')}</div>
      <div className="tide-hero__phases" role="group" aria-label={label('Chọn cảnh trong ngày', 'Choose a scene')}>
        {scenes.map((s, i) => <button key={s.time} type="button" aria-pressed={scene === i} onClick={() => setScene(i)}>
          <span className="tide-hero__time">{s.time}</span><span>{label(s.vi, s.en)}</span>
        </button>)}
      </div>
      <span className="tide-hero__scroll" aria-hidden="true">↓</span>
    </div>
  </section>;
}
