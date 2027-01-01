import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { language } from '../i18n';
import './IslandPrologue.css';

gsap.registerPlugin(ScrollTrigger);

const copy = {
  vi: {
    label: 'MỞ ĐẦU · CỬA SÔNG CHÀ VÀ',
    title: 'Qua cửa sông Chà Và',
    lead: 'Vừa qua hết dốc cầu Chà Và, tiếng còi xe Quốc lộ 51 lùi hẳn lại phía sau, nhường chỗ cho mùi gió mặn và mặt sông trải rộng.',
    body: 'Ở Long Sơn, mái ngói âm dương dưới chân núi Nứa, dải rừng đước ven sông và những nhà bè nuôi hàu cùng chuyển mình theo con nước mỗi ngày.',
    next: 'Khám phá cảnh quan',
    caption: 'Làng bè và núi Nứa nhìn từ cầu Gò Găng',
  },
  en: {
    label: 'FOREWORD · CHA VA ESTUARY',
    title: 'Across the Cha Va estuary',
    lead: 'Beyond the Cha Va Bridge, the traffic of National Highway 51 fades behind you, giving way to salt air and the open river.',
    body: 'In Long Son, tiled roofs beneath Nua Mountain, riverside mangroves and floating oyster farms all follow the rhythm of the daily tides.',
    next: 'Explore the landscape',
    caption: 'Floating village and Nua Mountain from Go Gang Bridge',
  },
};

export function ContourLines() {
  const lines = Array.from({ length: 23 }, (_, i) => {
    const points = Array.from({ length: 45 }, (_, j) => {
      const x = -40 + j * 25;
      const y = -80 + i * 25 + 54 * Math.sin(x / 135 + i * .06) + 19 * Math.sin(x / 67 + i * .1);
      return `${j ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
    });
    return points.join(' ');
  });
  return <svg className="island-contours" viewBox="0 0 1060 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {lines.map((line, i) => <path key={i} d={line} opacity={i % 4 === 0 ? .7 : .34} />)}
  </svg>;
}

export default function IslandPrologue({ onExplore }) {
  const root = useRef(null);
  const t = copy[language];
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(min-width: 761px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const scrollTrigger = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: .8 };
        gsap.fromTo('.island-prologue__photo', { yPercent: -7, scale: 1.12 },
          { yPercent: 7, scale: 1.12, ease: 'none', scrollTrigger });
        gsap.fromTo('.island-prologue .island-contours', { xPercent: -4 },
          { xPercent: 4, ease: 'none', scrollTrigger });
      }, root);
      return () => ctx.revert();
    });
    return () => media.revert();
  }, []);

  return <section className="island-prologue" id="opening-essay" ref={root}>
    <ContourLines />
    <div className="island-prologue__copy">
      <p className="island-prologue__label"><span />{t.label}</p>
      <h2>{t.title}<em aria-hidden="true">.</em></h2>
      <p className="island-prologue__lead">{t.lead}</p>
      <p className="island-prologue__body">{t.body}</p>
      <button type="button" onClick={onExplore}>{t.next} <span aria-hidden="true">↘</span></button>
    </div>
    <figure className="island-prologue__figure">
      <div className="island-prologue__window">
        <img className="island-prologue__photo" src="/images/places/cau-go-gang.jpg" alt={t.caption} loading="lazy" />
        <span className="island-prologue__frame-mark" aria-hidden="true">LS / 01</span>
      </div>
      <figcaption><span>{t.caption}</span><a href="https://commons.wikimedia.org/wiki/File:Cau_Go_Gang,_Song_Dinh,_Vungtau,_Baria_vungtau,vn_-_panoramio.jpg" target="_blank" rel="noreferrer">trungydang · CC BY 3.0 ↗</a></figcaption>
    </figure>
  </section>;
}
