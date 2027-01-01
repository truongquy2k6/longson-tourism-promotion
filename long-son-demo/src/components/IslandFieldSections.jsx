import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { language } from '../i18n';
import { ContourLines } from './IslandPrologue';
import './IslandFieldSections.css';

gsap.registerPlugin(ScrollTrigger);

const t = (vi, en) => language === 'en' ? en : vi;
const pair = p => p[language === 'en' ? 1 : 0];
const landscapes = [
  { label: ['Đất', 'Land'], title: ['Chân núi Nứa', 'At the foot of Nua Mountain'],
    copy: ['Nhà Lớn nối những sân gạch và mái ngói thành một không gian sinh hoạt cộng đồng dưới sườn núi.', 'Nha Lon’s brick courtyards and tiled roofs form a shared community space beneath the mountain.'],
    image: '/images/places/nha-ngoi-ls.jpg', credit: 'trungydang · CC BY 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Nha_ngoi_Long_son-_baria_vung_tau_-_panoramio.jpg', target: 'chapter-nha-lon' },
  { label: ['Nước', 'Water'], title: ['Dọc dòng Chà Và', 'Along the Cha Va River'],
    copy: ['Những dãy bè nuôi thủy sản nằm trên mặt nước lợ. Nhịp chăm lồng và đón khách thay đổi theo con nước.', 'Aquaculture rafts line the brackish river. The tide shapes the work of tending cages and welcoming visitors.'],
    image: '/images/archive/lang-be-tu-lieu.jpg', credit: 'Bùi Thụy Đào Nguyên · CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:B%C3%A8_c%C3%A1_Long_S%C6%A1n.jpg', target: 'chapter-be-hau' },
  { label: ['Rừng', 'Forest'], title: ['Bờ rạch ngập mặn', 'The mangrove creeks'],
    copy: ['Khi nước rút, rễ đước và bãi phù sa hiện ra. Theo lối đi được phép để quan sát vùng chuyển tiếp giữa sông và biển.', 'At low tide, mangrove roots and mudflats emerge. Follow permitted paths to observe the transition between river and sea.'],
    image: '/images/rung-duoc.jpg', target: 'chapter-rung-duoc' }
];

export function LandscapeIntro() {
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const current = landscapes[active];
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(min-width: 761px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo('.field-land__layers', { yPercent: -4, scale: 1.12 }, {
          yPercent: 4, scale: 1.12, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: .8 },
        });
      }, root);
      return () => ctx.revert();
    });
    return () => media.revert();
  }, []);
  return <section className="field-land" id="canh-quan" ref={root}>
    <ContourLines />
    <div className="field-land__inner">
      <header className="field-heading">
        <p className="field-label">01 / {t('ĐỊA THẾ', 'GEOGRAPHY')}</p>
        <h2>{t('Đọc cảnh quan xã đảo', 'Read the island landscape')}</h2>
        <p>{t('Từ sườn núi ra cửa sông, chọn một lát cắt để khám phá cảnh quan.', 'From the mountain slope to the estuary, select a cross-section to explore.')}</p>
      </header>
      <div className="field-land__spread">
        <div className="field-land__image">
          <div className="field-land__layers">
            {landscapes.map((l, i) => <img key={l.image} src={l.image} alt={i === active ? pair(l.title) : ''} className={i === active ? 'is-active' : ''} loading="lazy"/>)}
          </div>
          <span className="field-land__plate">LS / 0{active + 1}</span>
          <div key={active} className="field-land__copy" aria-live="polite">
            <h3>{pair(current.title)}</h3><p>{pair(current.copy)}</p>
            <a href={'#' + current.target}>{t('Đọc câu chuyện', 'Read the story')} ↗</a>
          </div>
        </div>
        <div className="field-land__tabs" role="group" aria-label={t('Chọn cảnh quan', 'Choose landscape')}>
          {landscapes.map((l, i) => <button key={i} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>
            <span>0{i+1}</span>{pair(l.label)} <b aria-hidden="true">↗</b>
          </button>)}
        </div>
      </div>
      {current.source && <a className="field-credit" href={current.source} target="_blank" rel="noreferrer">{current.credit}</a>}
    </div>
  </section>;
}

const food = [
  { title: ['Trên bè nuôi', 'At the floating farm'], copy: ['Người nuôi theo dõi lồng và chăm sóc thủy sản theo điều kiện nước. Hãy hỏi chủ bè về công việc trong ngày.', 'Farmers tend their cages according to water conditions. Ask your host about a day on the raft.'],
    image: '/images/archive/lang-be-tu-lieu.jpg', credit: 'Bùi Thụy Đào Nguyên · CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:B%C3%A8_c%C3%A1_Long_S%C6%A1n.jpg' },
  { title: ['Bên bếp than', 'By the charcoal grill'], copy: ['Hàu có thể được nướng cùng mỡ hành. Hỏi rõ cách chế biến và giá trước khi gọi món.', 'Oysters can be grilled with scallion oil. Ask about preparation and prices before ordering.'],
    image: '/images/oyster-dish.jpg' },
  { title: ['Quanh bàn ăn', 'Around the table'], copy: ['Bữa ăn trên bè nối vị biển với cảnh sông nước. Chọn vài món chín để cùng chia sẻ và dành thời gian ngắm làng bè.', 'A meal on the raft brings seafood and river views together. Share a few cooked dishes and take time to enjoy the village.'],
    image: '/images/be-hau.jpg' }
];

export function OysterStory() {
  const section = useRef(null);
  const [active, setActive] = useState(0);
  const [scrollMode, setScrollMode] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!media.matches || !section.current) return;
      const rect = section.current.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - window.innerHeight)));
      section.current.style.setProperty('--food-progress', progress);
      setActive(Math.round(progress * 2));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const change = () => { setScrollMode(media.matches); schedule(); };
    change();
    media.addEventListener('change', change);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      media.removeEventListener('change', change);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  function select(i) {
    setActive(i);
    if (scrollMode && section.current) {
      const r = section.current.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + r.top + (r.height - window.innerHeight) * i / 2, behavior: 'smooth' });
    }
  }
  return <section ref={section} id="tu-be-den-ban" className={'field-food' + (scrollMode ? ' is-scrolling' : '')}>
    <div className="field-food__stage">
      <header className="field-food__header"><p className="field-label">03 / {t('ẨM THỰC', 'CUISINE')}</p>
        <h2>{t('Từ bè đến bàn ăn', 'From raft to table')}</h2></header>
      <div className="field-food__spread">
        <figure className="field-food__image">
          {food.map((f, i) => <img key={f.image} src={f.image} className={i === active ? 'is-active' : ''} alt={i === active ? pair(f.title) : ''} loading="lazy"/>)}
        </figure>
        <div className="field-food__steps">
          {food.map((f, i) => <div key={f.image} className={i === active ? 'is-active' : ''}>
            <button type="button" aria-pressed={i === active} onClick={() => select(i)}><span>0{i+1}</span>{pair(f.title)}</button>
            {i === active && <p>{pair(f.copy)}</p>}
          </div>)}
          {food[active].source && <a className="field-credit" href={food[active].source} target="_blank" rel="noreferrer">{food[active].credit}</a>}
          <a href="#act-gallery">{t('Xem thực đơn nhà bè', 'Explore the raft menu')} ↗</a>
        </div>
      </div>
      <div className="field-food__progress" aria-hidden="true"><span /></div>
    </div>
  </section>;
}
