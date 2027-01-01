import { useEffect, useRef, useState } from 'react';
import { language } from '../i18n';
import './ThresholdExperience.css';

const moments = [
  {
    time: '08:30', vi: 'Mái ngói', en: 'Tiled roofs',
    title: ['Dưới mái Nhà Lớn', 'Under the Nha Lon roofs'],
    description: ['Sân gạch và hành lang nối những không gian sinh hoạt, thờ tự dưới chân núi Nứa.', 'Brick courtyards and corridors connect communal and worship spaces at the foot of Nua Mountain.'],
    image: '/images/places/nha-ngoi-ls.jpg', credit: 'trungydang · CC BY 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Nha_ngoi_Long_son-_baria_vung_tau_-_panoramio.jpg', target: 'chapter-nha-lon'
  },
  {
    time: '12:00', vi: 'Làng bè', en: 'Floating village',
    title: ['Giữa dòng Chà Và', 'On the Cha Va River'],
    description: ['Những nhà bè nổi theo thủy triều, nơi người dân chăm lồng cá và hàu trong dòng nước lợ.', 'Floating homes rise with the tide as local families tend fish and oyster cages in brackish water.'],
    image: '/images/archive/lang-be-tu-lieu.jpg', credit: 'Bùi Thụy Đào Nguyên · CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:B%C3%A8_c%C3%A1_Long_S%C6%A1n.jpg', target: 'chapter-be-hau'
  },
  {
    time: '15:30', vi: 'Rừng đước', en: 'Mangroves',
    title: ['Khi nước ròng', 'At low tide'],
    description: ['Rễ đước dần hiện trên bãi phù sa. Cùng một bờ rạch đổi khác theo từng con nước.', 'Mangrove roots emerge from the silt. The same creek bank changes with each tide.'],
    image: '/images/mangrove-roots.jpg', target: 'chapter-rung-duoc'
  }
];
const t = (vi, en) => language === 'en' ? en : vi;
const pair = value => value[language === 'en' ? 1 : 0];

export default function ThresholdExperience() {
  const section = useRef(null);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!section.current || preference.matches) return;
      const rect = section.current.getBoundingClientRect();
      const distance = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / distance));
      section.current.style.setProperty('--atlas-progress', progress);
      setActive(Math.min(2, Math.round(progress * 2)));
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    const onPreference = () => { setReduced(preference.matches); onScroll(); };
    onPreference();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    preference.addEventListener('change', onPreference);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      preference.removeEventListener('change', onPreference);
      window.cancelAnimationFrame(frame);
    };
  }, []);
  function selectMoment(index) {
    setActive(index);
    if (reduced || !section.current) return;
    const rect = section.current.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    window.scrollTo({ top: top + Math.max(0, rect.height - window.innerHeight) * index / 2,
      behavior: 'smooth' });
  }
  const current = moments[active];
  return <section className="tide-atlas" ref={section} aria-label={t('Bản đồ con nước', 'Tidal atlas')}>
    <div className="tide-atlas__stage">
      <header className="tide-atlas__header">
        <span>{t('02 / BẢN ĐỒ CON NƯỚC', '02 / TIDAL ATLAS')}</span>
        <span>{t('LONG SƠN · 3 LÁT CẮT', 'LONG SON · 3 TRANSECTS')}</span>
      </header>
      <div className="tide-atlas__body">
        <div className="tide-atlas__copy">
          <p className="tide-atlas__number">0{active + 1} <span>/ 03</span></p>
          <h2 key={current.title[0]}>{pair(current.title)}</h2>
          <p>{pair(current.description)}</p>
          <a href={'#' + current.target}>{t('Mở câu chuyện', 'Open the story')} ↗</a>
        </div>
        <div className="tide-atlas__plates">
          {moments.map((m, i) => <button key={m.time} className={'tide-atlas__plate' + (active === i ? ' is-active' : '')}
            type="button" aria-pressed={active === i} onClick={() => selectMoment(i)}
            aria-label={m.time + ' · ' + t(m.vi, m.en)}>
            <img src={m.image} alt="" loading="lazy" />
            <svg className="tide-atlas__etch" viewBox="0 0 300 420" preserveAspectRatio="none" aria-hidden="true">
              {Array.from({ length: 12 }, (_, n) => <path key={n} d={'M-15 ' + (320 + n * 9) + ' Q70 ' + (265 + n * 9) + ' 155 ' + (320 + n * 9) + ' T315 ' + (305 + n * 9)} />)}
            </svg>
            <span className="tide-atlas__plate-label">{m.time}</span>
          </button>)}
        </div>
      </div>
      <footer className="tide-atlas__footer">
        <div className="tide-atlas__choices" role="group" aria-label={t('Chọn lát cắt', 'Choose a transect')}>
          {moments.map((m, i) => <button key={m.time} type="button" aria-pressed={active === i} onClick={() => selectMoment(i)}>
            <span>{m.time}</span> {t(m.vi, m.en)}
          </button>)}
        </div>
        {current.source && <a href={current.source} target="_blank" rel="noreferrer">{current.credit}</a>}
      </footer>
      <div className="tide-atlas__progress" aria-hidden="true" />
    </div>
  </section>;
}
