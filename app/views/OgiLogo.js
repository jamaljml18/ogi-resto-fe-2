'use client';

import { useId } from 'react';

export default function OgiLogo({ className = '', title = '' }) {
  const uid = useId().replace(/:/g, '');
  const bgId = `ogi-bg-${uid}`;
  const goldId = `ogi-gold-${uid}`;
  const domeId = `ogi-dome-${uid}`;
  const glowId = `ogi-glow-${uid}`;

  return (
    <svg
      className={`ogi-brand-logo${className ? ` ${className}` : ''}`}
      viewBox="0 0 100 100"
      fill="none"
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <linearGradient id={bgId} x1="8" y1="6" x2="92" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9e344d" />
          <stop offset="52%" stopColor="#7a2237" />
          <stop offset="100%" stopColor="#4d1322" />
        </linearGradient>
        <linearGradient id={goldId} x1="18" y1="16" x2="84" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff2d2" />
          <stop offset="48%" stopColor="#e5be78" />
          <stop offset="100%" stopColor="#b4833d" />
        </linearGradient>
        <linearGradient id={domeId} x1="28" y1="35" x2="72" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff5dc" />
          <stop offset="45%" stopColor="#ecc682" />
          <stop offset="100%" stopColor="#bd8b44" />
        </linearGradient>
        <radialGradient id={glowId} cx="50" cy="52" r="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f6d89e" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#f6d89e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="96" height="96" rx="24" fill={`url(#${bgId})`} />
      <rect
        x="6.5"
        y="6.5"
        width="87"
        height="87"
        rx="19.5"
        stroke={`url(#${goldId})`}
        strokeWidth="1.8"
        strokeOpacity="0.72"
      />
      <circle cx="50" cy="52" r="32" fill={`url(#${glowId})`} />
      <path
        d="M41.5 28.5C39 24 44 21 41.5 16.5"
        stroke={`url(#${goldId})`}
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M58.5 28.5C56 24 61 21 58.5 16.5"
        stroke={`url(#${goldId})`}
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.9"
      />
      <circle cx="50" cy="30.5" r="4.2" fill={`url(#${goldId})`} />
      <path d="M24 62.5C24 45 35.5 35.5 50 35.5C64.5 35.5 76 45 76 62.5Z" fill={`url(#${domeId})`} />
      <path
        d="M32.5 57C33.5 47 39.2 41.8 47 40.2"
        stroke="#fffdf7"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.68"
      />
      <path d="M24.5 60.5H75.5" stroke="#66192c" strokeWidth="2" opacity="0.42" />
      <path d="M18 67.5H82" stroke={`url(#${goldId})`} strokeWidth="4.4" strokeLinecap="round" />
      <path
        d="M33 74.5C40 77.5 60 77.5 67 74.5"
        stroke={`url(#${goldId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.88"
      />
      <path d="M50 80.5L53 83.5L50 86.5L47 83.5Z" fill={`url(#${goldId})`} opacity="0.85" />
    </svg>
  );
}
