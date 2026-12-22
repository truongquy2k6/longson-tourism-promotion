import { useEffect, useRef } from 'react';

const CAR_PATH =
  'M 118 96 C 198 76, 304 66, 404 86 C 498 105, 574 152, 636 212 C 662 238, 672 256, 660 280 C 648 302, 618 324, 572 344';

const MOTORBIKE_PATH =
  'M 118 96 C 156 132, 194 152, 236 160 C 304 173, 398 176, 492 186 C 572 195, 632 222, 660 280 C 648 302, 618 324, 572 344';

export default function LongSonRouteMap({
  vehicle,
  spots,
  activeSpotId,
  onSelectSpot,
}) {
  const activePathRef = useRef(null);

  useEffect(() => {
    const pathEl = activePathRef.current;
    if (!pathEl) return;

    const length = pathEl.getTotalLength();
    pathEl.style.transition = 'none';
    pathEl.style.strokeDasharray = `${length}`;
    pathEl.style.strokeDashoffset = `${length}`;

    // Force layout before animating ink stroke draw
    pathEl.getBoundingClientRect();

    pathEl.style.transition = 'stroke-dashoffset 1.15s cubic-bezier(0.22, 1, 0.36, 1)';
    pathEl.style.strokeDashoffset = '0';
  }, [vehicle]);

  const activeD = vehicle === 'car' ? CAR_PATH : MOTORBIKE_PATH;
  const inactiveD = vehicle === 'car' ? MOTORBIKE_PATH : CAR_PATH;

  return (
    <div className="carto-map-frame">
      <svg
        viewBox="0 0 840 500"
        className="carto-svg"
        role="img"
        aria-label="Bản đồ minh họa lộ trình từ Sài Gòn qua Quốc lộ 51 và cầu Chà Và đến xã đảo Long Sơn"
      >
        <defs>
          <pattern
            id="waterHatch"
            width="24"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 0 5 Q 6 3.5, 12 5 T 24 5"
              fill="none"
              stroke="rgba(58, 74, 68, 0.08)"
              strokeWidth="0.8"
            />
          </pattern>
        </defs>

        {/* Base Estuary & Bay Water Wash */}
        <rect x="0" y="0" width="840" height="500" fill="#D5DFDA" />
        <rect x="0" y="0" width="840" height="500" fill="url(#waterHatch)" />

        {/* Northwest Mainland: TP. Ho Chi Minh */}
        <path
          d="M 0 0 L 218 0 C 216 48, 208 98, 214 148 C 218 182, 198 222, 162 252 C 114 290, 56 306, 0 312 Z"
          fill="#ECE5D7"
          stroke="#6A716B"
          strokeWidth="1"
        />

        {/* North & East Mainland: Nhon Trach -> Long Thanh -> Phu My -> Ba Ria */}
        <path
          d="M 244 0 L 840 0 L 840 318 C 804 314, 770 298, 742 280 C 708 258, 678 256, 646 266 C 602 278, 558 264, 514 258 C 468 252, 444 276, 418 274 C 392 272, 384 236, 352 232 C 312 226, 268 238, 244 214 C 228 196, 236 154, 238 118 C 240 74, 242 36, 244 0 Z"
          fill="#EFE9DC"
          stroke="#6A716B"
          strokeWidth="1"
        />

        {/* Thi Vai River Estuary Cut-in for cartographic realism */}
        <path
          d="M 412 274 C 418 242, 434 214, 446 188 C 454 214, 444 246, 438 270 Z"
          fill="#D5DFDA"
        />

        {/* Outer bathymetry water ripple around Long Son Island */}
        <path
          d="M 444 366 C 442 322, 488 282, 548 276 C 604 270, 664 282, 678 318 C 690 352, 668 412, 622 432 C 566 454, 498 446, 462 414 C 448 400, 444 384, 444 366 Z"
          fill="none"
          stroke="rgba(68, 84, 78, 0.22)"
          strokeWidth="0.9"
          strokeDasharray="4 4"
        />

        {/* FOCAL LANDMASS: Xa Dao Long Son */}
        <path
          d="M 458 366 C 456 328, 496 292, 550 286 C 600 281, 654 290, 666 320 C 676 348, 656 402, 614 420 C 564 440, 504 432, 472 404 C 462 394, 458 380, 458 366 Z"
          fill="#FAF6EC"
          stroke="#3E4640"
          strokeWidth="1.4"
        />

        {/* Topographic Elevation Contours of Nui Nua on Long Son Island */}
        <g fill="none" stroke="rgba(122, 108, 92, 0.34)" strokeWidth="0.85">
          <ellipse cx="566" cy="364" rx="56" ry="32" transform="rotate(-10 566 364)" />
          <ellipse cx="568" cy="364" rx="40" ry="22" transform="rotate(-10 568 364)" />
          <ellipse cx="570" cy="363" rx="25" ry="13" transform="rotate(-10 570 363)" />
          <ellipse cx="571" cy="363" rx="11" ry="6" transform="rotate(-10 571 363)" />
        </g>

        {/* Subtle Mangrove Stipple Clusters on Western & Northern Shore of Long Son */}
        <g fill="#5D7464" opacity="0.45">
          <circle cx="484" cy="366" r="2.2" />
          <circle cx="492" cy="358" r="1.8" />
          <circle cx="496" cy="374" r="2.4" />
          <circle cx="488" cy="384" r="1.9" />
          <circle cx="504" cy="388" r="2.1" />
          <circle cx="516" cy="398" r="1.7" />
          <circle cx="520" cy="306" r="2.0" />
          <circle cx="532" cy="300" r="1.8" />
          <circle cx="544" cy="297" r="2.1" />
        </g>

        {/* Neighboring Island: Dao Go Gang */}
        <path
          d="M 688 342 C 692 316, 724 306, 752 316 C 774 324, 778 366, 762 398 C 744 428, 706 426, 692 398 C 684 382, 686 358, 688 342 Z"
          fill="#EAE3D4"
          stroke="#6A716B"
          strokeWidth="1"
        />

        {/* Southeast Corner: Vung Tau Peninsula Tip */}
        <path
          d="M 782 414 C 794 374, 816 352, 840 344 L 840 500 L 752 500 C 758 472, 772 444, 782 414 Z"
          fill="#E7E0D0"
          stroke="#6A716B"
          strokeWidth="1"
        />

        {/* Architectural Bridge Ticks: Cau Cha Va & Cau Go Gang */}
        <g stroke="#2C302D" strokeWidth="1.6">
          <line x1="659" y1="268" x2="649" y2="292" />
          <line x1="665" y1="270" x2="655" y2="294" />
          <line x1="696" y1="286" x2="708" y2="314" />
        </g>

        {/* Cat Lai Ferry Crossing Dotted Water Line */}
        <line
          x1="213"
          y1="156"
          x2="239"
          y2="161"
          stroke="#706A60"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />

        {/* Inactive Reference Route (quiet dotted ink) */}
        <path
          d={inactiveD}
          fill="none"
          stroke="rgba(25, 27, 25, 0.22)"
          strokeWidth="1.5"
          strokeDasharray="4 6"
          strokeLinecap="round"
        />

        {/* Active Selected Route (animated terracotta ink draw) */}
        <path
          ref={activePathRef}
          d={activeD}
          fill="none"
          stroke="#9C422B"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Origin Marker: Sai Gon */}
        <g transform="translate(118, 96)">
          <circle r="6.5" fill="#FAF6EC" stroke="#191B19" strokeWidth="1.6" />
          <circle r="2.5" fill="#191B19" />
        </g>

        {/* Waypoint Node: Phu My / QL51 Junction */}
        <circle
          cx={vehicle === 'car' ? 636 : 582}
          cy={vehicle === 'car' ? 212 : 202}
          r="3.5"
          fill="#FAF6EC"
          stroke="#9C422B"
          strokeWidth="1.5"
        />

        {/* Cartographic Labels */}
        <g className="carto-labels">
          <text x="118" y="76" textAnchor="middle" className="carto-label-city">
            SÀI GÒN
          </text>
          <text
            x="376"
            y="68"
            textAnchor="middle"
            className={`carto-label-road ${vehicle === 'car' ? 'is-emphasized' : ''}`}
          >
            Cao tốc Long Thành – Dầu Giây
          </text>
          <text
            x="228"
            y="182"
            textAnchor="middle"
            className={`carto-label-road ${vehicle === 'motorbike' ? 'is-emphasized' : ''}`}
          >
            Phà Cát Lái · Nhơn Trạch
          </text>
          <text x="682" y="198" textAnchor="start" className="carto-label-road">
            Quốc lộ 51 · Phú Mỹ
          </text>
          <text x="690" y="268" textAnchor="start" className="carto-label-bridge">
            Cầu Chà Và
          </text>

          {/* Water & Landform Italics */}
          <text x="236" y="396" textAnchor="middle" className="carto-label-water">
            Vịnh Gành Rái
          </text>
          <text x="588" y="274" textAnchor="middle" className="carto-label-water-sm">
            Sông Chà Và
          </text>
          <text x="572" y="379" textAnchor="middle" className="carto-label-peak">
            ▲ Núi Nứa
          </text>
          <text x="562" y="456" textAnchor="middle" className="carto-label-island">
            XÃ ĐẢO LONG SƠN
          </text>
          <text x="730" y="372" textAnchor="middle" className="carto-label-muted">
            Đảo Gò Găng
          </text>
          <text x="824" y="476" textAnchor="end" className="carto-label-muted">
            Vũng Tàu →
          </text>
        </g>

        {/* Interactive Numbered Island Pins (01, 02, 03) */}
        {spots.map((spot) => {
          const isSelected = spot.id === activeSpotId;
          return (
            <g
              key={spot.id}
              transform={`translate(${spot.pinX}, ${spot.pinY})`}
              className={`carto-pin ${isSelected ? 'is-selected' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`Xem điểm dừng ${spot.name}`}
              onClick={() => onSelectSpot(spot.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectSpot(spot.id);
                }
              }}
            >
              {isSelected && <circle r="19" className="carto-pin__halo" />}
              <circle r="12" className="carto-pin__disc" />
              <text
                y="3.5"
                textAnchor="middle"
                className="carto-pin__num"
              >
                {spot.num}
              </text>
            </g>
          );
        })}

        {/* Minimalist North Compass Rose & Scale Bar (Top-Right & Bottom-Left) */}
        <g transform="translate(790, 48)" className="carto-compass">
          <line x1="0" y1="-16" x2="0" y2="16" stroke="#3E4640" strokeWidth="0.9" />
          <line x1="-10" y1="0" x2="10" y2="0" stroke="#3E4640" strokeWidth="0.7" />
          <polygon points="0,-18 -3,-9 3,-9" fill="#3E4640" />
          <text y="-23" textAnchor="middle" className="carto-compass-text">
            B
          </text>
        </g>

        <g transform="translate(36, 466)" className="carto-scale">
          <line x1="0" y1="0" x2="84" y2="0" stroke="#3E4640" strokeWidth="1" />
          <line x1="0" y1="-4" x2="0" y2="4" stroke="#3E4640" strokeWidth="1" />
          <line x1="42" y1="-3" x2="42" y2="3" stroke="#3E4640" strokeWidth="0.8" />
          <line x1="84" y1="-4" x2="84" y2="4" stroke="#3E4640" strokeWidth="1" />
          <text x="0" y="-8" className="carto-scale-text">
            0
          </text>
          <text x="84" y="-8" textAnchor="end" className="carto-scale-text">
            ~20 km
          </text>
        </g>

        {/* Cartographic Inner Neatline Frame */}
        <rect
          x="12"
          y="12"
          width="816"
          height="476"
          fill="none"
          stroke="rgba(36, 42, 38, 0.22)"
          strokeWidth="0.9"
          pointerEvents="none"
        />
      </svg>
    </div>
  );
}
