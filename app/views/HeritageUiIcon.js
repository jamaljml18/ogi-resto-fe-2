'use client';

import React, { memo } from 'react';

function HeritageUiIcon({
  name,
  size = 18,
  onDark = false,
  className = '',
}) {
  const strokeMain = onDark ? '#f6dca6' : '#7f293f';
  const strokeAccent = onDark ? '#fffaf0' : '#b58d52';
  const fillSoft = onDark ? 'rgba(255, 248, 232, 0.16)' : '#fffdf8';
  const fillWarm = onDark ? '#f3d18c' : '#872c42';

  switch (name) {
    // Bank / Rekening — bangunan klasik bergaya heritage
    case 'bank':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3.5 9.5 12 4l8.5 5.5H3.5Z"
            fill={onDark ? 'rgba(246, 220, 166, 0.24)' : '#f3e4c8'}
            stroke={strokeMain}
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="7.2" r="1" fill={strokeAccent} />
          <path d="M5.5 10v7.5M9.5 10v7.5M14.5 10v7.5M18.5 10v7.5" stroke={strokeMain} strokeWidth="1.65" strokeLinecap="round" />
          <path d="M3 18.5h18" stroke={strokeAccent} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M4.5 20.5h15" stroke={strokeMain} strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.6" />
        </svg>
      );

    // Search — kaca pembesar aksen kuningan & burgundy
    case 'search':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="10.8" cy="10.8" r="6.4" fill="#fffdf8" stroke="#8b6944" strokeWidth="1.8" />
          <path d="M8.4 8.7a3.4 3.4 0 0 1 4.2-.6" stroke="#c89f5d" strokeWidth="1.4" strokeLinecap="round" />
          <path d="m15.7 15.7 4.4 4.4" stroke="#872c42" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    // Pesan Hari Ini — sajian hangat siap saji hari ini (tudung saji + uap hangat)
    case 'today':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M9.4 6.6c0-1 .7-1.4.7-2.4M14.6 6.6c0-1 .7-1.4.7-2.4"
            stroke={onDark ? '#f7d894' : '#c59a55'}
            strokeWidth="1.55"
            strokeLinecap="round"
          />
          <circle cx="12" cy="8.1" r="1.15" fill={onDark ? '#f7d894' : '#c59a55'} />
          <path
            d="M4.4 17a7.6 7.6 0 0 1 15.2 0H4.4Z"
            fill={onDark ? 'rgba(247, 216, 148, 0.24)' : '#f7ecda'}
            stroke={onDark ? '#fff9eb' : '#7f293f'}
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M8.3 13.3a4.4 4.4 0 0 1 3.7-2"
            stroke={onDark ? '#f7d894' : '#c59a55'}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M2.8 19.3h18.4"
            stroke={onDark ? '#fff9eb' : '#7f293f'}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    // Pre-Order Besok — kalender hangat dengan penanda hari esok
    case 'tomorrow':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3.5" y="5.2" width="17" height="15.3" rx="3" fill={fillSoft} stroke={strokeMain} strokeWidth="1.65" />
          <path
            d="M3.5 8.2a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v1.6h-17V8.2Z"
            fill={onDark ? 'rgba(246, 220, 166, 0.34)' : '#872c42'}
          />
          <path d="M8 3.2v3.2M16 3.2v3.2" stroke={strokeAccent} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M9.2 15h5.4m-2.2-2.2 2.4 2.2-2.4 2.2" stroke={onDark ? '#fffaf0' : '#872c42'} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    // Pre-Order Bebas — kalender pilihan tanggal bebas
    case 'calendar':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3.5" y="5.2" width="17" height="15.3" rx="3" fill={fillSoft} stroke={strokeMain} strokeWidth="1.65" />
          <path
            d="M3.5 8.2a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v1.6h-17V8.2Z"
            fill={onDark ? 'rgba(246, 220, 166, 0.34)' : '#c59a55'}
          />
          <path d="M8 3.2v3.2M16 3.2v3.2" stroke={onDark ? '#fffaf0' : '#7f293f'} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="8.5" cy="13.5" r="1.2" fill={strokeAccent} />
          <circle cx="12" cy="13.5" r="1.2" fill={fillWarm} />
          <circle cx="15.5" cy="13.5" r="1.2" fill={strokeAccent} />
          <circle cx="8.5" cy="17" r="1.2" fill={strokeAccent} />
          <circle cx="12" cy="17" r="1.2" fill={strokeAccent} />
          <circle cx="15.5" cy="17" r="1.2" fill={fillWarm} />
        </svg>
      );

    // Cloche — tudung saji Ogi Resto (checkout header & empty state)
    case 'cloche':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 5.2v1.6" stroke={strokeAccent} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="4.4" r="1.2" fill={strokeAccent} />
          <path
            d="M4.5 16.2a7.5 7.5 0 0 1 15 0H4.5Z"
            fill={onDark ? 'rgba(246, 220, 166, 0.22)' : '#f7ecda'}
            stroke={strokeMain}
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path d="M8.2 12.2a4.6 4.6 0 0 1 3.8-2" stroke={strokeAccent} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M2.8 18.4h18.4" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    // Note — catatan khusus
    case 'note':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4.5" y="3.5" width="15" height="17" rx="2.8" fill="#fffdf8" stroke="#8b6944" strokeWidth="1.6" />
          <path d="M8 8.5h8M8 12h8M8 15.5h5" stroke="#872c42" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    // Wallet / Card — metode pembayaran
    case 'wallet':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="5.5" width="18" height="13" rx="2.8" fill="#fffdf8" stroke="#7f293f" strokeWidth="1.65" />
          <path d="M3 10h18" stroke="#c59a55" strokeWidth="1.8" />
          <path d="M6.8 14.5h4.2" stroke="#8b6944" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    // Cash / Transfer — uang tunai / transfer hijau pandan
    case 'cash':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="2.8" y="5.8" width="18.4" height="12.4" rx="2.8" fill="#eaf5ee" stroke="#24745b" strokeWidth="1.65" />
          <circle cx="12" cy="12" r="2.8" fill="#c7e6d3" stroke="#24745b" strokeWidth="1.5" />
          <path d="M6.2 9.2v5.6M17.8 9.2v5.6" stroke="#7ab296" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    // Kasbon — buku catatan bulanan aksen emas & burgundy
    case 'kasbon':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4.5" y="3.5" width="15" height="17" rx="2.8" fill="#fbf2e0" stroke="#9e6d24" strokeWidth="1.65" />
          <path d="M8.5 3.5v17" stroke="#d5ae6b" strokeWidth="1.4" />
          <path d="M11 8.8h5.5M11 12.2h5.5M11 15.6h3.5" stroke="#872c42" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    // Info — info kasbon
    case 'info':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="#fbf2e0" stroke="#9e6d24" strokeWidth="1.65" />
          <path d="M12 11v4.8" stroke="#9e6d24" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="8.2" r="1.1" fill="#872c42" />
        </svg>
      );

    // Tip / Sparkle — petunjuk transfer cash
    case 'tip':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3.6c-3.5 0-6.2 2.6-6.2 5.9 0 2.1 1.1 3.7 2.5 4.8.6.5 1 1.2 1.1 2h5.2c.1-.8.5-1.5 1.1-2 1.4-1.1 2.5-2.7 2.5-4.8 0-3.3-2.7-5.9-6.2-5.9Z"
            fill="#eaf5ee"
            stroke="#24745b"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M9.6 19.2h4.8M10.5 21.2h3" stroke="#24745b" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    // Arrow — panah halus untuk tombol lanjut
    case 'arrow-right':
      return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 12h14m-5.5-5.5L19 12l-5.5 5.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    default:
      return null;
  }
}

export default memo(HeritageUiIcon);
