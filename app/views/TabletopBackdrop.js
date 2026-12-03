'use client';

export default function TabletopBackdrop() {
  return (
    <div className="tabletop-backdrop" aria-hidden="true">
      {/* Subtle organic warm teak/oak tabletop woodgrain (ultra-lightweight vector) */}
      <svg
        className="tabletop-woodgrain"
        viewBox="0 0 1600 900"
        fill="none"
        preserveAspectRatio="none"
      >
        <g stroke="#5b3a1f" strokeOpacity="0.065" strokeWidth="1.2">
          <path d="M0 95C340 82 680 112 1040 94C1280 82 1450 98 1600 90" />
          <path d="M0 198C420 214 820 184 1220 202C1400 210 1510 196 1600 204" />
          <path d="M0 320C360 308 760 336 1180 318C1390 309 1500 326 1600 316" />
          <path d="M0 456C410 470 790 442 1210 460C1410 468 1515 450 1600 458" />
          <path d="M0 594C350 580 740 610 1140 590C1360 578 1490 598 1600 588" />
          <path d="M0 732C440 748 840 718 1240 736C1430 744 1525 728 1600 736" />
          <path d="M0 842C380 828 770 854 1170 838C1380 830 1505 846 1600 836" />
        </g>
        <g stroke="#fff4e0" strokeOpacity="0.08" strokeWidth="1">
          <path d="M0 144C390 132 760 156 1150 140C1370 130 1490 146 1600 138" />
          <path d="M0 388C420 402 800 374 1200 392C1410 400 1515 384 1600 390" />
          <path d="M0 662C370 650 760 676 1160 658C1380 648 1500 666 1600 656" />
        </g>
      </svg>

      {/* Wide woven linen dining placemat running under the full menu book */}
      <div className="tabletop-placemat" />

      {/* Sticky tabletop prop layer so side objects stay gracefully visible while scrolling */}
      <div className="tabletop-sticky-props">
      {/* Left dining setting: porcelain jasmine teacup + folded napkin & sculpted 4-tine brass fork */}
      <svg
        className="tabletop-props tabletop-props-left"
        viewBox="0 0 240 820"
        fill="none"
        preserveAspectRatio="xMinYMid meet"
      >
        <defs>
          <radialGradient id="tt-saucer" cx="38%" cy="34%" r="66%">
            <stop offset="0%" stopColor="#fffdf9" />
            <stop offset="68%" stopColor="#f1e4d0" />
            <stop offset="100%" stopColor="#cfb796" />
          </radialGradient>
          <radialGradient id="tt-tea" cx="40%" cy="36%" r="62%">
            <stop offset="0%" stopColor="#d89d4e" />
            <stop offset="62%" stopColor="#9c5e22" />
            <stop offset="100%" stopColor="#653610" />
          </radialGradient>
          <linearGradient id="tt-brass-l" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f5dca7" />
            <stop offset="46%" stopColor="#c59650" />
            <stop offset="100%" stopColor="#825a24" />
          </linearGradient>
          <linearGradient id="tt-napkin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fcf7ed" />
            <stop offset="65%" stopColor="#f0e3ce" />
            <stop offset="100%" stopColor="#decba9" />
          </linearGradient>
        </defs>

        {/* Top-left warm porcelain teacup & saucer resting flat on oak table */}
        <g transform="translate(34, 48)">
          {/* Tight grounded contact shadow (object physically touching wood) */}
          <ellipse cx="76" cy="79" rx="62" ry="61" fill="#2c1608" fillOpacity="0.24" />
          <ellipse cx="79" cy="83" rx="63" ry="61" fill="#3b210f" fillOpacity="0.12" />
          <circle cx="72" cy="74" r="61" fill="url(#tt-saucer)" stroke="#c7ae89" strokeWidth="1.2" />
          <circle cx="72" cy="74" r="52" stroke="#c89f5c" strokeWidth="1" strokeOpacity="0.72" />
          <circle cx="72" cy="74" r="40" fill="#eae0ce" stroke="#cdb694" strokeWidth="0.9" />
          {/* Cup handle + shadow */}
          <path d="M111 66c17-3 19 23 0 20" stroke="#3b210f" strokeOpacity="0.18" strokeWidth="8.5" strokeLinecap="round" />
          <path d="M109 63c16-3 18 22 0 19" stroke="#f8f1e4" strokeWidth="7.5" strokeLinecap="round" />
          <path d="M109 63c14-2.5 16 20 0 18" stroke="#ceb795" strokeWidth="1.1" strokeLinecap="round" />
          {/* Cup body & hot amber jasmine tea */}
          <circle cx="72" cy="74" r="39" fill="#fffdf8" stroke="#cbb28f" strokeWidth="1.3" />
          <circle cx="72" cy="74" r="33" fill="url(#tt-tea)" />
          <path d="M49 62a25 25 0 0 1 34-10" stroke="#fff3d6" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
          <circle cx="84" cy="86" r="2.2" fill="#f7e2b5" opacity="0.38" />
        </g>

        {/* Mid-left folded linen napkin & sculpted 4-tine brass dinner fork resting flat on placemat */}
        <g transform="translate(46, 266) rotate(-1.6)">
          {/* Tight grounded cloth contact shadow */}
          <rect x="4" y="6" width="118" height="278" rx="9" fill="#2c1608" fillOpacity="0.2" />
          <rect x="2" y="3" width="118" height="278" rx="9" fill="#241106" fillOpacity="0.14" />
          {/* Napkin cloth */}
          <rect x="0" y="0" width="118" height="278" rx="9" fill="url(#tt-napkin)" stroke="#cbb38f" strokeWidth="1.1" />
          <line x1="16" y1="0" x2="16" y2="278" stroke="#d9c6a9" strokeWidth="1" />
          <rect x="0" y="222" width="118" height="15" fill="#761f35" />
          <line x1="0" y1="218" x2="118" y2="218" stroke="#c89f5c" strokeWidth="1.3" />
          <line x1="0" y1="241" x2="118" y2="241" stroke="#c89f5c" strokeWidth="1.3" />

          {/* Sculpted 4-tine brushed-brass dinner fork */}
          <g transform="translate(60, 26)">
            {/* Fork contact shadow */}
            <path
              d="M4 10v34c0 9 5 14 10 16v42c0 24-2 58-2 82 0 11 4 17 8 17s8-6 8-17c0-24-2-58-2-82V60c5-2 10-7 10-16V10"
              transform="translate(-14, 4)"
              fill="#3a200e"
              fillOpacity="0.14"
            />
            {/* 4 crisp tines */}
            <path d="M-12 6v32M-4 6v33M4 6v33M12 6v32" stroke="url(#tt-brass-l)" strokeWidth="2.5" strokeLinecap="round" />
            {/* Fork shoulders & tapered neck + teardrop handle */}
            <path
              d="M-13 36c0 12 6 17 10.5 19.5v36c0 22-3.5 58-4.5 84-.4 10 3.2 17 7 17s7.4-7 7-17c-1-26-4.5-62-4.5-84v-36C7 53 13 48 13 36Z"
              fill="url(#tt-brass-l)"
            />
            {/* Specular gold ridge along handle */}
            <path d="M-1 62v114" stroke="#fff4d8" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </g>

        {/* Bottom-left subtle star anise spice on wood table */}
        <g transform="translate(86, 650)">
          <circle cx="24" cy="27" r="21" fill="#3a200e" fillOpacity="0.14" />
          <g transform="translate(20, 22)" fill="#724124" stroke="#4f2a14" strokeWidth="0.9">
            <ellipse rx="5.2" ry="15" transform="rotate(0)" />
            <ellipse rx="5.2" ry="15" transform="rotate(45)" />
            <ellipse rx="5.2" ry="15" transform="rotate(90)" />
            <ellipse rx="5.2" ry="15" transform="rotate(135)" />
            <circle r="4" fill="#b47a44" stroke="none" />
          </g>
        </g>
      </svg>

      {/* Right dining setting: pandan sprig + sculpted brass knife & soup spoon + burgundy ceramic dish */}
      <svg
        className="tabletop-props tabletop-props-right"
        viewBox="0 0 240 820"
        fill="none"
        preserveAspectRatio="xMaxYMid meet"
      >
        <defs>
          <linearGradient id="tt-brass-r" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f6dfa9" />
            <stop offset="48%" stopColor="#c69650" />
            <stop offset="100%" stopColor="#825a24" />
          </linearGradient>
          <linearGradient id="tt-leaf-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5e8a69" />
            <stop offset="100%" stopColor="#2e543d" />
          </linearGradient>
          <linearGradient id="tt-leaf-b" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7fa684" />
            <stop offset="100%" stopColor="#426c52" />
          </linearGradient>
          <radialGradient id="tt-coaster" cx="40%" cy="36%" r="64%">
            <stop offset="0%" stopColor="#fcf6ec" />
            <stop offset="100%" stopColor="#d8c3a3" />
          </radialGradient>
        </defs>

        {/* Top-right botanical herb sprig resting on oak table */}
        <g transform="translate(48, 56) rotate(10)">
          <path d="M62 128C70 92 94 60 132 30" stroke="#3a200e" strokeOpacity="0.16" strokeWidth="7" strokeLinecap="round" />
          <path d="M72 86C42 72 28 46 34 22C62 28 84 52 72 86Z" fill="url(#tt-leaf-b)" />
          <path d="M88 62C76 28 96 4 126 0C128 28 114 54 88 62Z" fill="url(#tt-leaf-a)" />
          <path d="M92 84C116 68 144 74 156 96C132 108 106 104 92 84Z" fill="url(#tt-leaf-b)" />
          <path d="M52 124C64 84 90 48 124 8" stroke="#2c4e3a" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M68 82L42 36" stroke="#3b634b" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
          <path d="M96 86L142 94" stroke="#3b634b" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
        </g>

        {/* Mid-right brushed-brass dinner knife & sculpted soup spoon resting on ceramic cutlery rest */}
        <g transform="translate(64, 274) rotate(1.4)">
          {/* Ceramic cutlery rest + directional shadow */}
          <rect x="6" y="138" width="96" height="16" rx="8" fill="#3a200e" fillOpacity="0.16" />
          <rect x="0" y="132" width="96" height="15" rx="7.5" fill="#fbf5ea" stroke="#cbb390" strokeWidth="1.2" />

          {/* Dinner knife shadow + sculpted blade & handle */}
          <path d="M32 18c-12 16-14 68-4 84h6v118c0 9 3 15 6 15s6-6 6-15V18z" fill="#3a200e" fillOpacity="0.15" />
          <path
            d="M27 12c-12 16-13 68-3.5 84h4.5v112c-.5 10 2.5 17 5.5 17s6-7 5.5-17V12c-4 0-8.5 0-12 0Z"
            fill="url(#tt-brass-r)"
          />
          <path d="M30 24v70" stroke="#fff4d8" strokeOpacity="0.4" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M33.5 108v96" stroke="#fff4d8" strokeOpacity="0.4" strokeWidth="1.2" strokeLinecap="round" />

          {/* Soup spoon shadow + sculpted oval bowl & handle */}
          <ellipse cx="78" cy="52" rx="16" ry="27" fill="#3a200e" fillOpacity="0.14" />
          <path d="M78 78v140" stroke="#3a200e" strokeOpacity="0.14" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="72" cy="46" rx="15.5" ry="26" fill="url(#tt-brass-r)" />
          <ellipse cx="70" cy="43" rx="9" ry="17" fill="#fff1cf" fillOpacity="0.34" />
          <path
            d="M69 70h6l2.8 136c.3 10-2.6 17-5.8 17s-6.1-7-5.8-17L69 70Z"
            fill="url(#tt-brass-r)"
          />
          <path d="M71.5 86v116" stroke="#fff4d8" strokeOpacity="0.42" strokeWidth="1.2" strokeLinecap="round" />
        </g>

        {/* Bottom-right artisan burgundy ceramic sambal dish on porcelain coaster */}
        <g transform="translate(64, 600)">
          <circle cx="54" cy="55" r="45.5" fill="#2c1608" fillOpacity="0.24" />
          <circle cx="52" cy="53" r="45" fill="#241106" fillOpacity="0.16" />
          <circle cx="50" cy="50" r="45" fill="url(#tt-coaster)" stroke="#c2a985" strokeWidth="1.2" />
          <circle cx="50" cy="50" r="37" stroke="#c79e5b" strokeWidth="0.9" strokeDasharray="3 4" opacity="0.72" />
          <circle cx="52" cy="53" r="24" fill="#3b210f" fillOpacity="0.22" />
          <circle cx="50" cy="50" r="24" fill="#761f35" stroke="#e4c283" strokeWidth="1.4" />
          <circle cx="50" cy="50" r="16" fill="#9c324a" />
          <path d="M40 42a12 12 0 0 1 16-4" stroke="#f7dfaf" strokeWidth="1.6" strokeLinecap="round" opacity="0.58" />
        </g>
      </svg>
      </div>
    </div>
  );
}
