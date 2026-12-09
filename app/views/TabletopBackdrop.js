'use client';

import React, { memo } from 'react';

function TabletopBackdrop() {
  return (
    <div className="tabletop-backdrop" aria-hidden="true">
      {/* Warm artisan honey-teak wood planks & organic flowing woodgrain */}
      <svg
        className="tabletop-woodgrain"
        viewBox="0 0 1600 900"
        fill="none"
        preserveAspectRatio="none"
      >
        {/* Subtle horizontal teak plank seams with highlight & shadow bevels */}
        <g opacity="0.22">
          <line x1="0" y1="184" x2="1600" y2="184" stroke="#4d2c14" strokeWidth="1.4" />
          <line x1="0" y1="185.6" x2="1600" y2="185.6" stroke="#fff2d8" strokeWidth="0.9" />
          <line x1="0" y1="378" x2="1600" y2="378" stroke="#4d2c14" strokeWidth="1.4" />
          <line x1="0" y1="379.6" x2="1600" y2="379.6" stroke="#fff2d8" strokeWidth="0.9" />
          <line x1="0" y1="572" x2="1600" y2="572" stroke="#4d2c14" strokeWidth="1.4" />
          <line x1="0" y1="573.6" x2="1600" y2="573.6" stroke="#fff2d8" strokeWidth="0.9" />
          <line x1="0" y1="766" x2="1600" y2="766" stroke="#4d2c14" strokeWidth="1.4" />
          <line x1="0" y1="767.6" x2="1600" y2="767.6" stroke="#fff2d8" strokeWidth="0.9" />
        </g>

        {/* Rich organic flowing woodgrain fibers */}
        <g stroke="#56341a" strokeOpacity="0.085" strokeWidth="1.3">
          <path d="M0 44C320 34 640 58 980 42C1260 30 1440 48 1600 40" />
          <path d="M0 95C340 82 680 112 1040 94C1280 82 1450 98 1600 90" />
          <path d="M0 142C410 156 790 128 1190 144C1390 152 1510 138 1600 146" />
          <path d="M0 226C380 214 780 242 1180 224C1390 214 1500 232 1600 222" />
          <path d="M0 284C420 298 820 268 1220 286C1400 294 1510 280 1600 288" />
          <path d="M0 338C360 326 760 352 1180 336C1390 328 1500 344 1600 334" />
          <path d="M0 422C410 436 790 408 1210 426C1410 434 1515 416 1600 424" />
          <path d="M0 484C350 472 740 500 1140 482C1360 470 1490 488 1600 480" />
          <path d="M0 536C440 550 840 520 1240 538C1430 546 1525 530 1600 538" />
          <path d="M0 618C350 604 740 634 1140 614C1360 602 1490 622 1600 612" />
          <path d="M0 682C440 698 840 668 1240 686C1430 694 1525 678 1600 686" />
          <path d="M0 732C380 718 770 744 1170 728C1380 720 1505 736 1600 726" />
          <path d="M0 818C410 832 790 804 1210 822C1410 830 1515 812 1600 820" />
          <path d="M0 868C380 854 770 880 1170 864C1380 856 1505 872 1600 862" />
        </g>

        {/* Warm sunlit wood specular ridges */}
        <g stroke="#fff5e0" strokeOpacity="0.1" strokeWidth="1.05">
          <path d="M0 70C390 58 760 82 1150 66C1370 56 1490 72 1600 64" />
          <path d="M0 256C420 270 800 242 1200 260C1410 268 1515 252 1600 258" />
          <path d="M0 452C370 440 760 466 1160 448C1380 438 1500 456 1600 446" />
          <path d="M0 648C420 662 800 634 1200 652C1410 660 1515 644 1600 650" />
          <path d="M0 842C370 830 760 856 1160 838C1380 828 1500 846 1600 836" />
        </g>

        {/* Subtle organic teak wood knots on outer table margins */}
        <g stroke="#5b371b" strokeOpacity="0.09" strokeWidth="1.15" fill="none">
          <ellipse cx="118" cy="118" rx="42" ry="11" transform="rotate(-3 118 118)" />
          <ellipse cx="118" cy="118" rx="22" ry="5.5" transform="rotate(-3 118 118)" />
          <ellipse cx="1478" cy="492" rx="48" ry="12" transform="rotate(2.5 1478 492)" />
          <ellipse cx="1478" cy="492" rx="24" ry="6" transform="rotate(2.5 1478 492)" />
          <ellipse cx="142" cy="708" rx="38" ry="10" transform="rotate(2 142 708)" />
        </g>
      </svg>

      {/* Wide woven natural linen dining placemat with heritage trim under the menu book */}
      <div className="tabletop-placemat" />

      {/* Sticky tabletop prop layer so side objects stay gracefully visible while scrolling */}
      <div className="tabletop-sticky-props">
        {/* LEFT DINING SETTING: Jasmine teacup + brass teaspoon, woven linen napkin + 4-tine fork, heritage spice cluster */}
        <svg
          className="tabletop-props tabletop-props-left"
          viewBox="0 0 248 820"
          fill="none"
          preserveAspectRatio="xMinYMid meet"
        >
          <defs>
            <radialGradient id="tt-saucer" cx="34%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#fffef9" />
              <stop offset="56%" stopColor="#f4e9d7" />
              <stop offset="86%" stopColor="#dec8a9" />
              <stop offset="100%" stopColor="#c5aa86" />
            </radialGradient>
            <radialGradient id="tt-cup-rim" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#fffefb" />
              <stop offset="72%" stopColor="#f6ecdc" />
              <stop offset="100%" stopColor="#d8c1a0" />
            </radialGradient>
            <radialGradient id="tt-tea" cx="38%" cy="34%" r="66%">
              <stop offset="0%" stopColor="#e5aa58" />
              <stop offset="46%" stopColor="#b9722c" />
              <stop offset="82%" stopColor="#834716" />
              <stop offset="100%" stopColor="#582c0c" />
            </radialGradient>
            <linearGradient id="tt-brass-l" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fae5b6" />
              <stop offset="34%" stopColor="#d7a85c" />
              <stop offset="72%" stopColor="#a97834" />
              <stop offset="100%" stopColor="#754e1d" />
            </linearGradient>
            <linearGradient id="tt-napkin" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fdf8ef" />
              <stop offset="58%" stopColor="#f2e6d3" />
              <stop offset="100%" stopColor="#dec9a7" />
            </linearGradient>
            <linearGradient id="tt-cinnamon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a46338" />
              <stop offset="52%" stopColor="#7a4220" />
              <stop offset="100%" stopColor="#4f2610" />
            </linearGradient>
          </defs>

          {/* 1. TOP-LEFT: Porcelain Jasmine Teacup, Gold-Rimmed Saucer & Resting Brass Teaspoon */}
          <g transform="translate(28, 38)">
            {/* Tight grounded contact shadow directly on table */}
            <ellipse cx="80" cy="83" rx="65" ry="64" fill="#271206" fillOpacity="0.24" />
            <ellipse cx="84" cy="87" rx="66" ry="64" fill="#3a1f0d" fillOpacity="0.12" />

            {/* Porcelain saucer */}
            <circle cx="75" cy="77" r="64" fill="url(#tt-saucer)" stroke="#c2a781" strokeWidth="1.25" />
            {/* Hand-painted double gold saucer trim */}
            <circle cx="75" cy="77" r="56.5" stroke="#c89e57" strokeWidth="1.15" strokeOpacity="0.82" />
            <circle cx="75" cy="77" r="53" stroke="#d5b274" strokeWidth="0.6" strokeDasharray="2 3" strokeOpacity="0.65" />
            {/* Recessed saucer well */}
            <circle cx="75" cy="77" r="42" fill="#eadec9" stroke="#ccb38e" strokeWidth="1" />
            <path d="M44 54a39 39 0 0 1 56-6" stroke="#fffbf2" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />

            {/* Petite brushed-brass teaspoon resting diagonally across the lower saucer rim */}
            <g transform="translate(108, 121) rotate(-38)">
              <ellipse cx="2" cy="4" rx="11.5" ry="7" fill="#2b1407" fillOpacity="0.2" />
              <rect x="-54" y="1" width="46" height="5" rx="2.5" fill="#2b1407" fillOpacity="0.16" />
              <path d="M-56 0h46c2 0 3 1.2 3 2.4S-8 4.8-10 4.8h-46c-2.5 0-4-1.1-4-2.4S-58.5 0-56 0Z" fill="url(#tt-brass-l)" />
              <ellipse cx="1" cy="2.4" rx="11" ry="6.4" fill="url(#tt-brass-l)" />
              <ellipse cx="0" cy="1.8" rx="6.5" ry="3.4" fill="#fff3d2" fillOpacity="0.4" />
            </g>

            {/* Cup handle + directional shadow */}
            <path d="M114 68c19-3.5 21 24.5 0 21.5" stroke="#2c1408" strokeOpacity="0.2" strokeWidth="9" strokeLinecap="round" />
            <path d="M112 65c18-3.5 20 23.5 0 20.5" stroke="#faf2e5" strokeWidth="8" strokeLinecap="round" />
            <path d="M112 65c15-2.8 17 20.5 0 18.5" stroke="#cbb28d" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M115 67c10-1.5 13 6 10 11" stroke="#fffdf8" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />

            {/* Cup contact shadow inside saucer well */}
            <circle cx="77" cy="79" r="39.5" fill="#3a200e" fillOpacity="0.18" />
            {/* Porcelain cup rim & gold lip */}
            <circle cx="75" cy="77" r="39.5" fill="url(#tt-cup-rim)" stroke="#c7ad87" strokeWidth="1.25" />
            <circle cx="75" cy="77" r="36.2" stroke="#d1a862" strokeWidth="0.9" strokeOpacity="0.78" />
            {/* Glowing hot amber jasmine tea */}
            <circle cx="75" cy="77" r="33.5" fill="url(#tt-tea)" />
            {/* Liquid inner depth ring & overhead lamp reflection */}
            <circle cx="75" cy="77" r="27" stroke="#f0be74" strokeWidth="0.8" strokeOpacity="0.22" />
            <path d="M51 66a26 26 0 0 1 35-12" stroke="#fff4d8" strokeWidth="2.8" strokeLinecap="round" opacity="0.54" />
            <path d="M56 59a21 21 0 0 1 20-8" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />
            {/* Tiny floating jasmine blossom petals & tea leaf */}
            <g transform="translate(86, 86) rotate(22)">
              <ellipse cx="0" cy="-3" rx="2.2" ry="4" fill="#fff7e2" opacity="0.82" />
              <ellipse cx="3" cy="1" rx="2" ry="3.6" transform="rotate(62 3 1)" fill="#f9ebd0" opacity="0.78" />
              <ellipse cx="-2.5" cy="1.2" rx="2" ry="3.5" transform="rotate(-55 -2.5 1.2)" fill="#fff5dd" opacity="0.72" />
              <circle cx="0" cy="0" r="1.3" fill="#e5b85a" />
            </g>
            <path d="M62 88c3-4 8-5 11-2-3 4-7 5-11 2Z" fill="#496e4c" opacity="0.58" />
          </g>

          {/* 2. MID-LEFT: Woven Folded Linen Napkin with Heritage Band & Sculpted 4-Tine Brass Fork */}
          <g transform="translate(44, 258) rotate(-1.5)">
            {/* Tight grounded cloth contact shadow */}
            <rect x="5" y="7" width="124" height="292" rx="9" fill="#2a1407" fillOpacity="0.2" />
            <rect x="2.5" y="3.5" width="124" height="292" rx="9" fill="#221006" fillOpacity="0.14" />

            {/* Napkin body */}
            <rect x="0" y="0" width="124" height="292" rx="9" fill="url(#tt-napkin)" stroke="#c7ae87" strokeWidth="1.15" />
            {/* Subtle woven linen horizontal & vertical thread sheen */}
            <g stroke="#b89d76" strokeOpacity="0.15" strokeWidth="0.7">
              <line x1="22" y1="16" x2="114" y2="16" />
              <line x1="22" y1="42" x2="114" y2="42" />
              <line x1="22" y1="68" x2="114" y2="68" />
              <line x1="22" y1="94" x2="114" y2="94" />
              <line x1="22" y1="120" x2="114" y2="120" />
              <line x1="22" y1="146" x2="114" y2="146" />
              <line x1="22" y1="172" x2="114" y2="172" />
              <line x1="22" y1="198" x2="114" y2="198" />
              <line x1="22" y1="268" x2="114" y2="268" />
            </g>
            {/* Left folded linen pleat + inner stitching */}
            <rect x="0" y="0" width="17" height="292" rx="4" fill="#e7d6ba" fillOpacity="0.52" />
            <line x1="17" y1="0" x2="17" y2="292" stroke="#cbb28d" strokeWidth="1.1" />
            <line x1="20.5" y1="8" x2="20.5" y2="284" stroke="#b99c72" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.6" />
            <line x1="117" y1="8" x2="117" y2="284" stroke="#b99c72" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.5" />

            {/* Woven burgundy & gold heritage napkin band with subtle diamonds */}
            <rect x="0" y="232" width="124" height="17" fill="#751d33" />
            <line x1="0" y1="228" x2="124" y2="228" stroke="#c99f59" strokeWidth="1.4" />
            <line x1="0" y1="253" x2="124" y2="253" stroke="#c99f59" strokeWidth="1.4" />
            <g fill="#e8c37c" opacity="0.72">
              <rect x="26" y="238" width="4.5" height="4.5" transform="rotate(45 28.25 240.25)" />
              <rect x="46" y="238" width="4.5" height="4.5" transform="rotate(45 48.25 240.25)" />
              <rect x="66" y="238" width="4.5" height="4.5" transform="rotate(45 68.25 240.25)" />
              <rect x="86" y="238" width="4.5" height="4.5" transform="rotate(45 88.25 240.25)" />
              <rect x="106" y="238" width="4.5" height="4.5" transform="rotate(45 108.25 240.25)" />
            </g>

            {/* Sculpted 4-tine brushed-brass dinner fork resting on napkin */}
            <g transform="translate(66, 26)">
              {/* Grounded contact shadow on cloth */}
              <path
                d="M-12 10v34c0 11 6 16 10.5 18.5v36c0 22-3.5 58-4.5 84-.4 10 3.2 17 7 17s7.4-7 7-17c-1-26-4.5-62-4.5-84v-36C8 60 14 55 14 44V10"
                transform="translate(4, 4)"
                fill="#351b0b"
                fillOpacity="0.16"
              />
              {/* 4 tapered tines */}
              <path d="M-12 6v33M-4 5v34M4 5v34M12 6v33" stroke="url(#tt-brass-l)" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M-12.4 9v24M-4.4 8v25M3.6 8v25M11.6 9v24" stroke="#fff4d6" strokeOpacity="0.42" strokeWidth="0.9" strokeLinecap="round" />
              {/* Fork shoulders, collar ring & sculpted teardrop handle */}
              <path
                d="M-13.2 37c0 12 6 17 10.6 19.6v35c0 22-3.6 58-4.6 85-.4 10.5 3.3 17.5 7.2 17.5s7.6-7 7.2-17.5c-1-27-4.6-63-4.6-85v-35C7.2 54 13.2 49 13.2 37Z"
                fill="url(#tt-brass-l)"
              />
              {/* Decorative engraved collar & specular brass ridge */}
              <path d="M-4.2 58.5h8.4" stroke="#7d5320" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
              <path d="M-1.2 64v116" stroke="#fff5db" strokeOpacity="0.52" strokeWidth="1.35" strokeLinecap="round" />
            </g>
          </g>

          {/* 3. BOTTOM-LEFT: Indonesian Rempah Spice Vignette (Star Anise, Cinnamon Bark & Cardamom Pods) */}
          <g transform="translate(46, 618)">
            {/* Rolled Ceylon cinnamon stick */}
            <g transform="translate(68, 42) rotate(24)">
              <rect x="3" y="5" width="76" height="17" rx="8" fill="#2c1508" fillOpacity="0.22" />
              <rect x="0" y="0" width="76" height="16" rx="7.5" fill="url(#tt-cinnamon)" stroke="#4c240f" strokeWidth="1" />
              <path d="M8 5.5c20-1.5 40 1.5 60 0" stroke="#c88959" strokeWidth="1.2" strokeLinecap="round" opacity="0.58" />
              <path d="M12 11c18 1 36-1 54 0" stroke="#45200c" strokeWidth="1" strokeLinecap="round" opacity="0.5" />
              <ellipse cx="73" cy="8" rx="3.2" ry="6.2" fill="#4f2610" stroke="#995b31" strokeWidth="0.9" />
            </g>

            {/* 8-Pointed Star Anise (Bunga Lawang) with glossy seeds */}
            <g transform="translate(42, 46)">
              <circle cx="4" cy="6" r="24" fill="#2a1306" fillOpacity="0.22" />
              <g fill="#734022" stroke="#47220d" strokeWidth="0.95">
                <ellipse rx="5.5" ry="18" transform="rotate(0)" />
                <ellipse rx="5.5" ry="18" transform="rotate(45)" />
                <ellipse rx="5.5" ry="18" transform="rotate(90)" />
                <ellipse rx="5.5" ry="18" transform="rotate(135)" />
              </g>
              {/* Inner seed highlights inside each pod */}
              <g fill="#c2834b" opacity="0.72">
                <ellipse cx="0" cy="-9" rx="1.8" ry="4" />
                <ellipse cx="0" cy="9" rx="1.8" ry="4" />
                <ellipse cx="-9" cy="0" rx="4" ry="1.8" />
                <ellipse cx="9" cy="0" rx="4" ry="1.8" />
              </g>
              <circle r="4.5" fill="#995e30" stroke="#4f2710" strokeWidth="0.8" />
              <circle cx="-1" cy="-1" r="1.4" fill="#e0b07a" opacity="0.7" />
            </g>

            {/* 2 Fresh Cardamom Pods (Kapulaga) */}
            <g transform="translate(86, 102) rotate(-26)">
              <ellipse cx="2" cy="3" rx="11" ry="6.2" fill="#2b1407" fillOpacity="0.18" />
              <ellipse cx="0" cy="0" rx="10.5" ry="5.8" fill="#a8b082" stroke="#687247" strokeWidth="1" />
              <path d="M-7 0c4-2 10-2 14 0M-6 2.2c4 1 8 1 12 0" stroke="#7c8759" strokeWidth="0.85" strokeLinecap="round" />
            </g>
            <g transform="translate(116, 114) rotate(18)">
              <ellipse cx="2" cy="3" rx="9.5" ry="5.4" fill="#2b1407" fillOpacity="0.16" />
              <ellipse cx="0" cy="0" rx="9" ry="5" fill="#b4bc8e" stroke="#6e784c" strokeWidth="0.95" />
              <path d="M-6 0c3.5-1.6 8.5-1.6 12 0" stroke="#7c8759" strokeWidth="0.8" strokeLinecap="round" />
            </g>
          </g>
        </svg>

        {/* RIGHT DINING SETTING: Lush pandan/salam botanical sprig, brass knife & soup spoon on porcelain rest, artisan sambal dish */}
        <svg
          className="tabletop-props tabletop-props-right"
          viewBox="0 0 248 820"
          fill="none"
          preserveAspectRatio="xMaxYMid meet"
        >
          <defs>
            <linearGradient id="tt-brass-r" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fbe6b8" />
              <stop offset="36%" stopColor="#d6a75b" />
              <stop offset="72%" stopColor="#a77632" />
              <stop offset="100%" stopColor="#744d1c" />
            </linearGradient>
            <linearGradient id="tt-leaf-deep" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#5d8c69" />
              <stop offset="100%" stopColor="#284c36" />
            </linearGradient>
            <linearGradient id="tt-leaf-mid" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7fa984" />
              <stop offset="100%" stopColor="#3c674d" />
            </linearGradient>
            <linearGradient id="tt-leaf-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9ab688" />
              <stop offset="100%" stopColor="#537853" />
            </linearGradient>
            <radialGradient id="tt-coaster" cx="38%" cy="34%" r="66%">
              <stop offset="0%" stopColor="#fbf5ea" />
              <stop offset="68%" stopColor="#e8d8be" />
              <stop offset="100%" stopColor="#cbb28d" />
            </radialGradient>
            <radialGradient id="tt-sambal" cx="38%" cy="35%" r="64%">
              <stop offset="0%" stopColor="#cf3d32" />
              <stop offset="56%" stopColor="#9e2420" />
              <stop offset="100%" stopColor="#6a1214" />
            </radialGradient>
          </defs>

          {/* 1. TOP-RIGHT: Lush 5-Leaf Pandan & Daun Salam Culinary Herb Sprig */}
          <g transform="translate(38, 42) rotate(8)">
            {/* Grounded soft branch & leaf cast shadows */}
            <g transform="translate(5, 7)" opacity="0.2" fill="#2c1608">
              <path d="M68 92C38 78 24 52 30 28C58 34 80 58 68 92Z" />
              <path d="M88 64C76 28 96 4 128 0C130 28 114 54 88 64Z" />
              <path d="M94 86C120 70 150 76 164 100C138 112 110 108 94 86Z" />
              <path d="M62 118C34 114 14 130 14 150C40 152 60 140 62 118Z" />
            </g>
            {/* Layered botanical leaves */}
            <path d="M62 118C34 114 14 130 14 150C40 152 60 140 62 118Z" fill="url(#tt-leaf-gold)" />
            <path d="M68 92C38 78 24 52 30 28C58 34 80 58 68 92Z" fill="url(#tt-leaf-mid)" />
            <path d="M88 64C76 28 96 4 128 0C130 28 114 54 88 64Z" fill="url(#tt-leaf-deep)" />
            <path d="M94 86C120 70 150 76 164 100C138 112 110 108 94 86Z" fill="url(#tt-leaf-mid)" />
            <path d="M74 112C94 112 116 126 122 146C98 148 80 134 74 112Z" fill="url(#tt-leaf-deep)" />

            {/* Delicate woody stem & pinnate leaf veins */}
            <path d="M44 154C56 106 86 58 124 8" stroke="#244330" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M64 88L38 40M98 88L148 98M56 124L24 144M78 118L112 138" stroke="#b9d8bc" strokeWidth="1.05" strokeLinecap="round" opacity="0.52" />
            <path d="M92 54L118 14" stroke="#c7e2c9" strokeWidth="1.05" strokeLinecap="round" opacity="0.48" />
          </g>

          {/* 2. MID-RIGHT: Sculpted Brushed-Brass Dinner Knife & Soup Spoon on Gold-Rimmed Porcelain Rest */}
          <g transform="translate(64, 266) rotate(1.3)">
            {/* Porcelain cutlery rest + tight grounded contact shadow */}
            <rect x="5" y="138" width="104" height="17" rx="8.5" fill="#2c1608" fillOpacity="0.2" />
            <rect x="0" y="132" width="104" height="16" rx="8" fill="#fcf7ee" stroke="#c5ac87" strokeWidth="1.2" />
            <line x1="12" y1="136.5" x2="92" y2="136.5" stroke="#d4ab62" strokeWidth="0.9" strokeOpacity="0.7" />
            <line x1="12" y1="143.5" x2="92" y2="143.5" stroke="#d4ab62" strokeWidth="0.9" strokeOpacity="0.7" />

            {/* Dinner knife grounded shadow + sculpted blade, collar & handle */}
            <path d="M31 18c-13 17-14.5 70-4 86h5.5v120c0 9.5 3 15.5 6 15.5s6-6 6-15.5V18z" fill="#321a0b" fillOpacity="0.16" />
            <path
              d="M26 12c-13 17-14 70-3.5 86h4.5v114c-.5 10.5 2.6 17.5 5.8 17.5s6.2-7 5.7-17.5V12c-4.2 0-9 0-12.5 0Z"
              fill="url(#tt-brass-r)"
            />
            <path d="M23 26c-5.5 15-6 46-1.5 64" stroke="#fff6de" strokeOpacity="0.52" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M27.5 98h11" stroke="#7d5320" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
            <path d="M33 108v104" stroke="#fff5db" strokeOpacity="0.48" strokeWidth="1.3" strokeLinecap="round" />

            {/* Soup spoon grounded shadow + deep concave oval bowl & sculpted handle */}
            <ellipse cx="81" cy="52" rx="17" ry="28" fill="#321a0b" fillOpacity="0.16" />
            <path d="M81 80v144" stroke="#321a0b" strokeOpacity="0.15" strokeWidth="7.5" strokeLinecap="round" />
            <ellipse cx="75" cy="46" rx="16.5" ry="27" fill="url(#tt-brass-r)" />
            <ellipse cx="75" cy="46" rx="12" ry="21" fill="#8f6126" fillOpacity="0.22" />
            <ellipse cx="72" cy="42" rx="8.5" ry="15.5" fill="#fff4d4" fillOpacity="0.38" />
            <path
              d="M71.5 71h7l3 140c.3 10.5-2.8 17.5-6.2 17.5s-6.5-7-6.2-17.5L71.5 71Z"
              fill="url(#tt-brass-r)"
            />
            <path d="M71 74h8" stroke="#7d5320" strokeWidth="1.2" strokeLinecap="round" opacity="0.58" />
            <path d="M74.5 88v122" stroke="#fff5db" strokeOpacity="0.48" strokeWidth="1.3" strokeLinecap="round" />
          </g>

          {/* 3. BOTTOM-RIGHT: Glazed Burgundy Ceramic Sambal Bowl with Chili Sambal & Lime Wedge on Woven Coaster */}
          <g transform="translate(56, 594)">
            {/* Tight grounded contact shadow */}
            <circle cx="57" cy="59" r="50" fill="#271206" fillOpacity="0.24" />
            <circle cx="54" cy="56" r="49" fill="#221006" fillOpacity="0.16" />

            {/* Woven rattan & porcelain coaster */}
            <circle cx="52" cy="53" r="49" fill="url(#tt-coaster)" stroke="#be9f76" strokeWidth="1.3" />
            <circle cx="52" cy="53" r="42" stroke="#c89e57" strokeWidth="1" strokeDasharray="3 3" opacity="0.78" />
            <circle cx="52" cy="53" r="35" stroke="#b99a70" strokeWidth="0.8" opacity="0.55" />

            {/* Glazed burgundy ceramic dish + grounded shadow on coaster */}
            <circle cx="54.5" cy="56" r="28" fill="#2f1709" fillOpacity="0.24" />
            <circle cx="52" cy="53" r="28" fill="#751d33" stroke="#e8c684" strokeWidth="1.6" />
            <circle cx="52" cy="53" r="23.5" fill="#591324" />

            {/* Rich Indonesian chili sambal with subtle oil sheen & golden seeds */}
            <circle cx="52" cy="53" r="20.5" fill="url(#tt-sambal)" />
            <path d="M39 46a15 15 0 0 1 20-6" stroke="#ffcabd" strokeWidth="1.7" strokeLinecap="round" opacity="0.52" />
            <circle cx="46" cy="56" r="1.4" fill="#f7c86a" opacity="0.85" />
            <circle cx="56" cy="48" r="1.2" fill="#f7c86a" opacity="0.8" />
            <circle cx="54" cy="60" r="1.3" fill="#f7c86a" opacity="0.78" />
            <circle cx="44" cy="48" r="1.1" fill="#e6533c" />
            <circle cx="60" cy="55" r="1.2" fill="#e6533c" />

            {/* Fresh jeruk limau (Indonesian kaffir lime wedge) tucked on the lower-right coaster rim */}
            <g transform="translate(82, 82) rotate(32)">
              <path d="M-14 2A14 14 0 0 1 14 2Z" transform="translate(2, 3)" fill="#2b1407" fillOpacity="0.22" />
              <path d="M-14 0A14 14 0 0 1 14 0Z" fill="#3a6e43" stroke="#234a2a" strokeWidth="1" />
              <path d="M-11.5 -1A11.5 11.5 0 0 1 11.5 -1Z" fill="#e7f2c4" />
              <path d="M-9.5 -2A9.5 9.5 0 0 1 9.5 -2Z" fill="#9bc963" />
              <path d="M0 -2V-11.2M0 -2L-7.2 -8.2M0 -2L7.2 -8.2" stroke="#eef6d4" strokeWidth="0.95" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}

export default memo(TabletopBackdrop);
