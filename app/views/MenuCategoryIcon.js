'use client';

import React from 'react';

export default function MenuCategoryIcon({ category, size = 28, className = '' }) {
  switch (category) {
    // Karbohidrat — mangkuk nasi hangat
    case 'Karbohidrat':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M13.5 10.5c-1.2-1.8 1.2-3 0-4.8" stroke="#b59058" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M18 9.2c-1.2-1.8 1.2-3 0-4.8" stroke="#c89f5d" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M22.5 10.5c-1.2-1.8 1.2-3 0-4.8" stroke="#b59058" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M7.5 19.5c0-4.8 4.7-7.8 10.5-7.8s10.5 3 10.5 7.8H7.5Z" fill="#fffdf8" stroke="#b59058" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="14" cy="16.2" r="0.9" fill="#d9c3a0" />
          <circle cx="18.2" cy="14.7" r="0.9" fill="#d9c3a0" />
          <circle cx="22" cy="16.4" r="0.9" fill="#d9c3a0" />
          <path d="M6 19.5h24c-.8 6.4-5.2 10.2-12 10.2S6.8 25.9 6 19.5Z" fill="#872c42" stroke="#6a1f32" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M13.5 31.2h9" stroke="#6a1f32" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M9.8 22.5c2 2.2 5.2 3.3 8.2 3.3" stroke="rgba(255,244,225,0.45)" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    // Sayur — sayuran hijau segar
    case 'Sayur':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M18 20.5c-1.8-6.4-8.2-9.5-10.2-8.2-1.8 1.2-.2 7.8 6.5 9.8" fill="#5fb07f" stroke="#236b47" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M18 20.5c1.8-6.4 8.2-9.5 10.2-8.2 1.8 1.2.2 7.8-6.5 9.8" fill="#419665" stroke="#236b47" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M18 20c0-6.2 3.2-11 0-13.2-3.2 2.2 0 7 0 13.2Z" fill="#7ec996" stroke="#236b47" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M10.5 15.2 15.2 18.8M25.5 15.2 20.8 18.8" stroke="#1f5e3e" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="13.5" cy="19.5" r="1.8" fill="#e87a43" />
          <circle cx="22.8" cy="19.5" r="1.6" fill="#f2b84b" />
          <path d="M6.8 20.5h22.4c-.7 5.5-4.8 9-11.2 9s-10.5-3.5-11.2-9Z" fill="#fffdf8" stroke="#2e7d57" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M13.5 31h9" stroke="#236b47" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    // Lauk — ikan keemasan (1 ikon seragam untuk semua lauk)
    case 'Lauk':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M16.5 11.4c1.6-2.4 4.8-3 7.2-1.4-1.2 1-2.2 2-2.6 3" fill="#d47832" stroke="#8a3e16" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M26.2 18.2 31.8 12.6v11.2l-5.6-5.6Z" fill="#d98238" stroke="#8a3e16" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M4.8 18.2c3.8-6 9.6-8 15-6.7 3.3.8 5.6 3.1 7 6.7-1.4 3.6-3.7 5.9-7 6.7-5.4 1.3-11.2-.7-15-6.7Z" fill="#e9a152" stroke="#8a3e16" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M11 14c3.4-1.8 7.6-1.8 10.6-.2" stroke="#fde1ad" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="10.4" cy="17" r="1.4" fill="#52240c" />
          <path d="M15.6 14.3c1.5 2.4 1.5 5.4 0 7.8M19.8 14.6c1.3 2.2 1.3 5 0 7.2" stroke="#9e4d1b" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    // Alat Makan — sendok & garpu
    case 'Alat Makan':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <path d="M13 8v7.5m-3-7.5v4.5a3 3 0 0 0 6 0V8m-3 7.5V28" stroke="#876641" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="23.5" cy="12" rx="3.4" ry="4.6" fill="#f3e5cd" stroke="#876641" strokeWidth="1.9" />
          <path d="M23.5 16.6V28" stroke="#876641" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    default:
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="11.5" fill="#fffdf8" stroke="#b59058" strokeWidth="1.7" />
          <circle cx="18" cy="18" r="7.5" fill="#f7efe2" stroke="#dfcaa9" strokeWidth="1.2" />
        </svg>
      );
  }
}
