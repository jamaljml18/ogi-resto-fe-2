'use client';

import React from 'react';

export default function CulinaryHeroView({ activeSelectedDay, totalMenusCount }) {
  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--hero-mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--hero-my', `${event.clientY - rect.top}px`);
  }

  return (
    <section
      className="culinary-hero"
      aria-label="Highlight Sajian Ogi Resto"
      onMouseMove={handlePointerMove}
    >
      <div className="culinary-hero-pattern" aria-hidden="true" />
      <div className="culinary-hero-glow" aria-hidden="true" />
      <div className="culinary-hero-motes" aria-hidden="true">
        <span className="hero-mote hero-mote-1" />
        <span className="hero-mote hero-mote-2" />
        <span className="hero-mote hero-mote-3" />
        <span className="hero-mote hero-mote-4" />
        <span className="hero-mote hero-mote-5" />
        <span className="hero-mote hero-mote-6" />
      </div>

      <div className="culinary-hero-inner">
        <div className="culinary-hero-copy">
          <p className="culinary-hero-eyebrow">
            <span className="culinary-hero-line" aria-hidden="true" />
            <span>Sajian Rumahan Berkelas</span>
            <span className="culinary-mobile-hide" aria-hidden="true">&middot;</span>
            <span className="culinary-hero-brand-tag culinary-mobile-hide">Dapur Ogi Resto</span>
          </p>
          <h2 className="culinary-hero-title">
            Kehangatan Rasa Rumahan,{' '}
            <span>Dikurasi Secara Istimewa</span>
          </h2>
          <p className="culinary-hero-desc">
            Dimasak segar setiap pagi dengan bumbu rempah pilihan untuk{' '}
            <strong>{activeSelectedDay || 'hari ini'}</strong>.
          </p>

          <div className="culinary-hero-badges" aria-label="Keunggulan Ogi Resto">
            <span className="culinary-badge">
              <span className="culinary-badge-dot" aria-hidden="true" />
              Masak Segar Tiap Pagi
            </span>
            <span className="culinary-badge culinary-mobile-hide">
              <span aria-hidden="true">✦</span>
              Bumbu Rumahan Asli
            </span>
            {totalMenusCount > 0 && (
              <span className="culinary-badge culinary-badge-gold">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 15h16" />
                  <path d="M5.5 15a6.5 6.5 0 0 1 13 0" />
                  <path d="M12 6.5V8.5" />
                  <path d="M3 18.5h18" />
                </svg>
                {totalMenusCount} Menu Aktif
              </span>
            )}
          </div>
        </div>

        <div className="culinary-hero-emblem" aria-hidden="true">
          <div className="culinary-emblem-ring" />
          <svg className="culinary-emblem-svg" viewBox="0 0 180 180" fill="none">
            <circle cx="90" cy="90" r="78" fill="rgba(255,250,240,0.06)" stroke="rgba(232,199,138,0.38)" strokeWidth="1.2" />
            <circle cx="90" cy="90" r="64" stroke="rgba(232,199,138,0.2)" strokeWidth="1" strokeDasharray="4 4" />
            <path className="hero-steam hero-steam-1" d="M72 78c-7-9 7-14 0-24" stroke="#e8c78a" strokeWidth="2.6" strokeLinecap="round" />
            <path className="hero-steam hero-steam-2" d="M90 72c-7-9 7-14 0-24" stroke="#f6dfa8" strokeWidth="2.8" strokeLinecap="round" />
            <path className="hero-steam hero-steam-3" d="M108 78c-7-9 7-14 0-24" stroke="#e8c78a" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M50 96h80c-3 26-17 38-40 38s-37-12-40-38Z" fill="url(#ogiBowlGrad)" stroke="#f0d29c" strokeWidth="1.5" />
            <ellipse cx="90" cy="96" rx="40.5" ry="6.5" fill="#b34962" stroke="#f0d29c" strokeWidth="1.2" />
            <ellipse cx="90" cy="95" rx="30" ry="3.2" fill="#f7e2be" />
            <path d="M76 138h28" stroke="#e8c78a" strokeWidth="2.6" strokeLinecap="round" />
            <defs>
              <linearGradient id="ogiBowlGrad" x1="50" y1="96" x2="130" y2="134" gradientUnits="userSpaceOnUse">
                <stop stopColor="#a63c55" />
                <stop offset="1" stopColor="#691c30" />
              </linearGradient>
            </defs>
          </svg>
          <span className="culinary-emblem-caption">Cita Rasa Pilihan</span>
        </div>
      </div>
    </section>
  );
}
