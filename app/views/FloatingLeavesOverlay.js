'use client';

import React from 'react';

const BREEZE_LEAVES = [
  {
    id: 'leaf-1',
    shape: 'salam',
    variant: 'pandan',
    top: '16%',
    size: 42,
    alpha: 0.92,
    delay: '0ms',
    duration: '1960ms',
    floatDuration: '980ms',
    tumbleDuration: '1480ms',
    driftY: '13vh',
    waveAmp: '-28px',
    waveDip: '18px',
    rotStart: '-14deg',
    rotMid: '22deg',
    rotEnd: '-28deg',
    tiltX: '34deg',
    tiltY: '-28deg',
  },
  {
    id: 'leaf-2',
    shape: 'slender',
    variant: 'sage',
    top: '29%',
    size: 38,
    alpha: 0.88,
    delay: '75ms',
    duration: '1880ms',
    floatDuration: '880ms',
    tumbleDuration: '1340ms',
    driftY: '18vh',
    waveAmp: '24px',
    waveDip: '-22px',
    rotStart: '18deg',
    rotMid: '-24deg',
    rotEnd: '32deg',
    tiltX: '-38deg',
    tiltY: '32deg',
  },
  {
    id: 'leaf-3',
    shape: 'bud',
    variant: 'gold',
    top: '44%',
    size: 24,
    alpha: 0.84,
    delay: '155ms',
    duration: '1800ms',
    floatDuration: '800ms',
    tumbleDuration: '1200ms',
    driftY: '8vh',
    waveAmp: '-24px',
    waveDip: '20px',
    rotStart: '-26deg',
    rotMid: '30deg',
    rotEnd: '-42deg',
    tiltX: '44deg',
    tiltY: '-36deg',
  },
  {
    id: 'leaf-4',
    shape: 'salam',
    variant: 'pandan',
    top: '61%',
    size: 36,
    alpha: 0.9,
    delay: '40ms',
    duration: '1940ms',
    floatDuration: '1040ms',
    tumbleDuration: '1560ms',
    driftY: '11vh',
    waveAmp: '26px',
    waveDip: '-18px',
    rotStart: '10deg',
    rotMid: '-28deg',
    rotEnd: '20deg',
    tiltX: '-30deg',
    tiltY: '26deg',
  },
  {
    id: 'leaf-5',
    shape: 'bud',
    variant: 'sage',
    top: '22%',
    size: 21,
    alpha: 0.72,
    delay: '235ms',
    duration: '1720ms',
    floatDuration: '760ms',
    tumbleDuration: '1160ms',
    driftY: '21vh',
    waveAmp: '18px',
    waveDip: '-20px',
    rotStart: '-20deg',
    rotMid: '34deg',
    rotEnd: '-34deg',
    tiltX: '42deg',
    tiltY: '28deg',
  },
  {
    id: 'leaf-6',
    shape: 'slender',
    variant: 'gold',
    top: '74%',
    size: 33,
    alpha: 0.85,
    delay: '125ms',
    duration: '1845ms',
    floatDuration: '940ms',
    tumbleDuration: '1420ms',
    driftY: '-7vh',
    waveAmp: '-26px',
    waveDip: '16px',
    rotStart: '24deg',
    rotMid: '-18deg',
    rotEnd: '38deg',
    tiltX: '-34deg',
    tiltY: '-26deg',
  },
  {
    id: 'leaf-7',
    shape: 'salam',
    variant: 'sage',
    top: '50%',
    size: 28,
    alpha: 0.78,
    delay: '275ms',
    duration: '1700ms',
    floatDuration: '840ms',
    tumbleDuration: '1260ms',
    driftY: '15vh',
    waveAmp: '-20px',
    waveDip: '22px',
    rotStart: '-16deg',
    rotMid: '26deg',
    rotEnd: '-36deg',
    tiltX: '36deg',
    tiltY: '30deg',
  },
  {
    id: 'leaf-8',
    shape: 'bud',
    variant: 'pandan',
    top: '36%',
    size: 19,
    alpha: 0.68,
    delay: '190ms',
    duration: '1770ms',
    floatDuration: '720ms',
    tumbleDuration: '1100ms',
    driftY: '-10vh',
    waveAmp: '22px',
    waveDip: '-18px',
    rotStart: '28deg',
    rotMid: '-32deg',
    rotEnd: '44deg',
    tiltX: '-46deg',
    tiltY: '34deg',
  },
];

const LEAF_PALETTE = {
  pandan: { light: '#62906d', dark: '#2c523b', vein: '#b5d6bc' },
  sage: { light: '#8ab18f', dark: '#466f56', vein: '#d9eadb' },
  gold: { light: '#dab36c', dark: '#987034', vein: '#f9e9c7' },
};

function LeafGraphic({ shape, gradId, palette }) {
  if (shape === 'slender') {
    return (
      <svg className="book-breeze-leaf-svg" viewBox="0 0 56 22" fill="none">
        <defs>
          <linearGradient id={gradId} x1="2" y1="12" x2="54" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.light} />
            <stop offset="100%" stopColor={palette.dark} />
          </linearGradient>
        </defs>
        <path
          d="M2 13.5C13 3.5 34 1.5 53 8.5C41 18.5 20 20.5 2 13.5Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M2.5 13.4C18 10.2 35 8.8 51.5 8.6"
          stroke={palette.vein}
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
      </svg>
    );
  }

  if (shape === 'bud') {
    return (
      <svg className="book-breeze-leaf-svg" viewBox="0 0 36 26" fill="none">
        <defs>
          <linearGradient id={gradId} x1="4" y1="6" x2="32" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={palette.light} />
            <stop offset="100%" stopColor={palette.dark} />
          </linearGradient>
        </defs>
        <path
          d="M4 15.5C9 5 22 2.5 32.5 9.5C27.5 20 15.5 23.5 4 15.5Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M5 15.2C14 12.2 22.5 10.6 30.8 9.8"
          stroke={palette.vein}
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
      </svg>
    );
  }

  return (
    <svg className="book-breeze-leaf-svg" viewBox="0 0 50 30" fill="none">
      <defs>
        <linearGradient id={gradId} x1="4" y1="5" x2="46" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.light} />
          <stop offset="100%" stopColor={palette.dark} />
        </linearGradient>
      </defs>
      <path
        d="M4 17.5C12.5 4.5 29.5 1.5 46 10.5C36.5 24 20 28.5 4 17.5Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M3.5 17.8C16 14 29 11.6 44 10.7"
        stroke={palette.vein}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />
      <path
        d="M17 14.5L21.5 9.6M26 12.8L30.5 8.8M22 13.9L27.5 18.6"
        stroke={palette.vein}
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeOpacity="0.46"
      />
    </svg>
  );
}

export default function FloatingLeavesOverlay({ active }) {
  if (!active) return null;

  return (
    <div className="book-leaf-breeze-layer" aria-hidden="true">
      {BREEZE_LEAVES.map((leaf) => {
        const palette = LEAF_PALETTE[leaf.variant];
        const gradId = `breeze-grad-${leaf.id}`;
        return (
          <span
            key={leaf.id}
            className="book-breeze-leaf"
            style={{
              '--leaf-top': leaf.top,
              '--leaf-size': `${leaf.size}px`,
              '--leaf-alpha': leaf.alpha,
              '--leaf-delay': leaf.delay,
              '--leaf-duration': leaf.duration,
              '--leaf-float-duration': leaf.floatDuration,
              '--leaf-tumble-duration': leaf.tumbleDuration,
              '--leaf-drift-y': leaf.driftY,
              '--leaf-wave-amp': leaf.waveAmp,
              '--leaf-wave-dip': leaf.waveDip,
              '--leaf-rot-start': leaf.rotStart,
              '--leaf-rot-mid': leaf.rotMid,
              '--leaf-rot-end': leaf.rotEnd,
              '--leaf-tilt-x': leaf.tiltX,
              '--leaf-tilt-y': leaf.tiltY,
            }}
          >
            <span className="book-breeze-float">
              <LeafGraphic shape={leaf.shape} gradId={gradId} palette={palette} />
            </span>
          </span>
        );
      })}
    </div>
  );
}
