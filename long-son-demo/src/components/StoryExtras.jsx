import { tr } from "../i18n";
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './StoryExtras.css';

const sources = {
  heritage: { label: tr("Cổng thông tin du lịch TP.HCM"), url: 'https://hello.hochiminhcity.gov.vn/vi/discover/nha-lon-long-son' },
  culture: { label: tr("NSSC TP.HCM · Nhà Lớn Long Sơn"), url: 'https://hochiminh.nssc.gov.vn/nha-lon-long-son-ba-ria-vung-tau/' },
  raft: { label: tr("Cục Du lịch Quốc gia · Du lịch nông thôn"), url: 'https://nongthon.vietnamtourism.gov.vn/xa-dao-long-son-diem-den-lang-be-thuy-san-doc-dao-cua-tp-ho-chi-minh/' },
  archaeology: { label: tr("VnExpress · Ba mặt nạ vàng Giồng Lớn"), url: 'https://vnexpress.net/trung-bay-ba-mat-na-vang-2-000-nam-tuoi-4551840.html' }
};

const notes = {
  'nha-lon': [
    ['Nhìn kỹ kiến trúc', 'Nhà Lớn gồm nhiều hạng mục nối tiếp nhau như Nhà Thánh, Nhà Hội và Lầu Dài. Bố cục bất đối xứng, những mái ngói và đồ gỗ chạm khắc giúp nhận ra nét đình làng Nam Bộ.'],
    ['Một không gian cộng đồng', 'Quần thể được xây dựng từ 1910 đến 1929 với sự chung sức của cộng đồng đạo Ông Trần. Năm 1991, Nhà Lớn được công nhận là di tích lịch sử – văn hóa cấp quốc gia.']
  ],
  'be-hau': [
    ['Dọc theo nhịp nghề', 'Trên bè, người nuôi theo dõi lồng và chăm sóc thủy sản theo điều kiện nước. Du khách có thể hỏi chủ bè về công việc hằng ngày và cách giữ cá khỏe mạnh.'],
    ['Ghé bè như thế nào?', 'Liên hệ nơi đón khách trước khi xuống đò, hỏi về áo phao và chi phí di chuyển. Khi gọi hải sản theo cân, nên hỏi cả giá nguyên liệu lẫn công chế biến.']
  ],
  'rung-duoc': [
    ['Đọc dấu vết của nước', 'Ở vùng cửa sông, thủy triều làm thay đổi phần bãi bùn và rễ cây nhìn thấy được. Quan sát cùng một bờ rạch ở những thời điểm khác nhau có thể cho những góc nhìn rất khác.'],
    ['Ghé thăm có trách nhiệm', 'Chỉ đi trên lối được phép, tránh bẻ cành hoặc giẫm lên rễ. Nếu muốn đi xuồng, hãy tìm đơn vị tổ chức tại địa phương và hỏi điều kiện thời tiết trước khi xuất phát.']
  ]
};
export function ChapterNotes({ id }) {
  const items = notes[id] || [];
  const source = id === 'nha-lon' ? sources.heritage : sources.raft;
  return <div className="chapter-notes">
    <p className="story-section-kicker">{tr("Ghi chép thêm")}</p>
    {items.map(([title, text]) => <details key={title} onToggle={() => requestAnimationFrame(() => ScrollTrigger.refresh())}>
      <summary>{tr(title)}<span aria-hidden="true">＋</span></summary>
      <p>{tr(text)}</p>
    </details>)}
    {id === "nha-lon" && <a className="chapter-notes__source" href="https://commons.wikimedia.org/wiki/File:Nha_ngoi_Long_son-_baria_vung_tau_-_panoramio.jpg" target="_blank" rel="noreferrer">{tr("Ảnh hành lang · trungydang / CC BY 3.0 ↗")}</a>}
    <a className="chapter-notes__source" href={source.url} target="_blank" rel="noreferrer">{tr("Đọc thêm ·")} {tr(source.label)} ↗</a>
  </div>;
}

const layers = [
  { name: 'Đất', title: tr("Núi Nứa và mái Nhà Lớn"), text: tr("Trên đảo chính, Nhà Lớn nằm trong không gian chân núi Nứa. Những sân gạch, hành lang và mái ngói kể lại một phần nếp sống cộng đồng của Long Sơn."), color: '#718567' },
  { name: 'Nước', title: tr("Sông Chà Và và làng bè"), text: tr("Các nhà bè và lồng nuôi tạo nên cảnh quan mặt nước đặc trưng. Nghề nuôi thủy sản, trong đó có hàu, là một sinh kế quan trọng của người dân."), color: '#5e9fa3' },
  { name: 'Rừng', title: tr("Dải cây ngập mặn"), text: tr("Rừng ngập mặn ven cửa sông là một phần cảnh quan Long Sơn. Những lối đi ven rạch cho phép quan sát sự thay đổi của mặt nước và thảm cây theo thời điểm."), color: '#3b6b55' }
];
function LandscapeDiagram({ active }) {
  return <svg className="landscape-diagram" viewBox="0 0 600 400" role="img" aria-label={tr("Sơ đồ minh họa ba thành phần cảnh quan, không theo tỷ lệ")}>
    <rect width="600" height="400" fill="#e8e1d1" />
    {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M-30 ${65+i*18} Q100 ${-10+i*19} 250 ${70+i*15} T630 ${45+i*20}`} fill="none" stroke="#9d9a7f" opacity=".32" />)}
    <path d="M-20 220 Q100 140 205 175 T380 150 Q460 110 620 160 L620 240 Q490 190 385 235 T160 260 Q65 215 -20 305Z" fill="#83b0ae" />
    <path d="M30 175 Q75 40 180 80 Q252 90 270 165 Q165 125 30 175Z" fill={active===0?'#526f51':'#a0a68a'} />
    <path d="M365 247 Q460 205 610 244 L610 360 Q500 300 400 340Z" fill={active===2?'#3b6b55':'#8fa18a'} />
    {Array.from({length: 11},(_,i)=><path key={i} d={`M${390+i*19} ${274+(i%3)*12} l8 -18 8 18 m-8 0 v12`} stroke="#345744" strokeWidth="2" fill="none" />)}
    {Array.from({length: 7},(_,i)=><path key={i} d={`M${180+i*31} ${211-(i%2)*10} q12 10 24 0 l-3 6 h-18Z`} fill={active===1?'#805235':'#a77d59'} />)}
    <g fontFamily="system-ui" fontSize="14" fontWeight="600" fill="#263e34">
      <text x="72" y="62">{tr("Núi Nứa")}</text><text x="270" y="142">{tr("Sông Chà Và")}</text><text x="410" y="365">{tr("Rừng ngập mặn")}</text>
    </g>
    <path d="M125 98 L125 145 M324 148 L320 192 M475 344 L475 316" stroke="#45634e" strokeDasharray="3 4" fill="none" />
  </svg>;
}
export function LandscapeIntro() {
  const [active, setActive] = useState(0);
  return <section className="landscape-intro" id="canh-quan">
    <div className="landscape-intro__inner">
      <div className="landscape-intro__copy">
        <p className="story-section-kicker">{tr("Mở đầu · Địa thế")}</p>
        <h2>{tr("Đọc cảnh quan xã đảo")}</h2>
        <p>{tr("Để hiểu Long Sơn, hãy nhìn từ núi ra sông. Ba thành phần cảnh quan dẫn lối vào những chương tiếp theo.")}</p>
        <div className="landscape-intro__choices" aria-label={tr("Chọn góc nhìn")}>
          {layers.map((l,i)=><button type="button" key={l.name} aria-pressed={active===i} onClick={()=>setActive(i)}>{tr(l.name)}</button>)}
        </div>
        <div className="landscape-intro__detail" aria-live="polite"><h3>{layers[active].title}</h3><p>{tr(layers[active].text)}</p></div>
      </div>
      <figure><LandscapeDiagram active={active}/><figcaption>{tr("Sơ đồ cảnh quan minh họa · Không theo tỷ lệ")}</figcaption></figure>
    </div>
  </section>;
}

const foodSteps = [
  { title: tr("Trên bè nuôi"), image: '/images/archive/lang-be-tu-lieu.jpg', text: tr("Làng bè là nơi chăm sóc thủy sản và cũng là điểm hẹn của những chuyến ghé thăm. Hãy hỏi chủ bè về cách nuôi và thời điểm thu hoạch trong ngày."), credit: 'Bùi Thụy Đào Nguyên · CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:B%C3%A8_c%C3%A1_Long_S%C6%A1n.jpg' },
  { title: tr("Bên bếp than"), image: '/images/oyster-dish.jpg', text: tr("Hàu có thể được nướng và dùng cùng mỡ hành. Khi gọi theo phần hoặc theo cân, bạn nên hỏi rõ cách chế biến và giá trước khi gọi."), credit: 'Ảnh món ăn trong bộ tư liệu dự án' },
  { title: tr("Quanh bàn ăn"), image: '/images/be-hau.jpg', text: tr("Một bữa ăn trên bè kết nối vị biển với khung cảnh sông nước. Đi cùng nhóm, bạn có thể chọn vài món chín để chia sẻ và dành thời gian ngắm làng bè."), credit: 'Ảnh trong bộ tư liệu dự án' }
];
export function OysterStory() {
  const [active, setActive] = useState(0);
  const root = useRef(null);
  useLayoutEffect(()=>{
    const mm=gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)',()=>{
      const ctx=gsap.context(()=>{
        gsap.from('.oyster-story__heading', { y: 26, opacity: 0, duration: .8,
          scrollTrigger: { trigger: root.current, start: 'top 82%', once: true } });
      },root);
      return ()=>ctx.revert();
    });
    return ()=>mm.revert();
  },[]);
  const step=foodSteps[active];
  return <section className="oyster-story" id="tu-be-den-ban" ref={root}>
    <div className="oyster-story__heading"><p className="story-section-kicker">{tr("Ẩm thực · Ghi chép")}</p><h2>{tr("Từ bè đến bàn ăn")}</h2>
      <p>{tr("Theo một vòng trải nghiệm hải sản trên sông Chà Và.")}</p></div>
    <div className="oyster-story__spread">
      <figure><img key={step.image} src={step.image} alt={step.title} loading="lazy"/><figcaption>{tr(step.credit)} {step.url && <a href={step.url} target="_blank" rel="noreferrer">{tr("Nguồn ↗")}</a>}</figcaption></figure>
      <div className="oyster-story__steps">
        {foodSteps.map((s,i)=><div key={s.title} className={i===active?'is-active':''}>
          <button type="button" aria-expanded={i===active} onClick={()=>setActive(i)}><span>0{i+1}</span>{s.title}</button>
          {i===active && <p>{tr(s.text)}</p>}
        </div>)}
        <a href="#act-gallery">{tr("Xem thêm món trên bè ↓")}</a>
      </div>
    </div>
  </section>;
}

const plans = {
  heritage: { label: tr("Văn hóa"), stops: [
    ['09:00','Nhà Lớn Long Sơn','Dành thời gian đi qua sân và hành lang, tìm hiểu nếp sống cộng đồng.','nha-lon-long-son'],
    ['10:30','Biên niên lịch sử','Xem các mốc về Giồng Lớn và quá trình hình thành Nhà Lớn trên trang.',''],
    ['12:00','Làng bè Chà Và','Dùng bữa trưa và hỏi chủ bè về nghề nuôi thủy sản.','lang-be-song-cha-va']
  ]},
  food: { label: tr("Ẩm thực"), stops: [
    ['10:30','Bến đò Chà Và','Liên hệ nhà bè để hỏi chuyến đò và thực đơn.','lang-be-song-cha-va'],
    ['11:30','Bữa trưa trên bè','Chọn món theo mùa, hỏi giá theo phần và công chế biến.','lang-be-song-cha-va'],
    ['14:00','Nhà Lớn Long Sơn','Ghé di tích sau bữa trưa nếu còn thời gian.','nha-lon-long-son']
  ]},
  nature: { label: tr("Sinh thái"), stops: [
    ['09:30','Nhà Lớn Long Sơn','Ghé không gian dưới chân núi Nứa.','nha-lon-long-son'],
    ['12:00','Làng bè Chà Và','Ăn trưa ven sông và hỏi về hoạt động trên bè.','lang-be-song-cha-va'],
    ['15:30','Rừng đước ngập mặn','Quan sát cảnh quan từ lối đi được phép, tùy thời tiết.','rung-duoc-ngap-man']
  ]}
};
export function TripBuilder() {
  const [plan,setPlan]=useState('heritage');
  return <section className="trip-builder" id="lich-trinh-ca-nhan">
    <div className="trip-builder__intro"><p className="story-section-kicker">{tr("Sổ tay du khách")}</p><h2>{tr("Chọn nhịp đi của bạn")}</h2>
      <p>{tr("Chọn một chủ đề để xem lịch trình gợi ý trong ngày. Giờ là dự kiến, hãy kiểm tra đường đi và điều kiện tham quan trước chuyến đi.")}</p></div>
    <div className="trip-builder__choices" aria-label={tr("Chọn sở thích")}>
      {Object.entries(plans).map(([key,p])=><button key={key} type="button" aria-pressed={plan===key} onClick={()=>setPlan(key)}>{tr(p.label)}</button>)}
    </div>
    <ol className="trip-builder__stops" aria-live="polite">
      {plans[plan].stops.map(([time,title,detail,slug])=><li key={time+title}>
        <span>{time}</span><h3>{tr(title)}</h3><p>{tr(detail)}</p>
        <a href={slug?'/ban-do/#dia-diem/'+slug:'#history-timeline'}>{tr(slug?'Xem trên bản đồ':'Xem lịch sử')} ↗</a>
      </li>)}
    </ol>
  </section>;
}

export function HeritageSources() {
  return <aside className="heritage-sources"><p className="story-section-kicker">{tr("Nguồn đọc thêm")}</p>
    {Object.values(sources).map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{tr(s.label)} ↗</a>)}
  </aside>;
}
