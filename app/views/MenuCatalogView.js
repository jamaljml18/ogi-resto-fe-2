'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { formatRupiah } from '../models/initialData';
import MenuCategoryIcon from './MenuCategoryIcon';
import HeritageUiIcon from './HeritageUiIcon';

export default function MenuCatalogView({
  categories,
  activeCategory,
  setActiveCategory,
  filteredMenus,
  catalogError,
  totalMenusCount,
  cart,
  onAddToCart,
  onRemoveFromCart,
  searchQuery,
  onResetSearch
}) {
  const [burstMap, setBurstMap] = useState({});
  const [flyers, setFlyers] = useState([]);
  const timersRef = useRef({});
  const flyTimersRef = useRef({});
  const seqRef = useRef(0);

  useEffect(() => {
    const timers = timersRef.current;
    const flyTimers = flyTimersRef.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
      Object.values(flyTimers).forEach(clearTimeout);
    };
  }, []);

  function spawnFlyToCart(event, category) {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const card = event.currentTarget?.closest?.('.menu-card');
    const thumb = card?.querySelector('.menu-thumb') || event.currentTarget;
    if (!thumb?.getBoundingClientRect) return;

    const src = thumb.getBoundingClientRect();
    const startX = src.left + src.width / 2;
    const startY = src.top + src.height / 2;

    const cartEl = document.querySelector('.floating-cart-shell .cart-icon-wrap');
    let endX;
    let endY;
    if (cartEl) {
      const dst = cartEl.getBoundingClientRect();
      endX = dst.left + dst.width / 2;
      endY = dst.top + dst.height / 2;
    } else {
      endX = Math.max(48, window.innerWidth / 2 - Math.min(280, window.innerWidth * 0.28));
      endY = window.innerHeight - 48;
    }

    seqRef.current += 1;
    const key = seqRef.current;
    const entry = {
      key,
      category,
      startX,
      startY,
      dx: endX - startX,
      dy: endY - startY
    };

    setFlyers((prev) => [...prev.slice(-5), entry]);
    flyTimersRef.current[key] = setTimeout(() => {
      setFlyers((prev) => prev.filter((f) => f.key !== key));
      delete flyTimersRef.current[key];
    }, 680);
  }

  function handleAddWithFeedback(event, item) {
    onAddToCart(item.id);
    spawnFlyToCart(event, item.category);
    seqRef.current += 1;
    const stamp = seqRef.current;
    setBurstMap((prev) => ({ ...prev, [item.id]: stamp }));
    if (timersRef.current[item.id]) clearTimeout(timersRef.current[item.id]);
    timersRef.current[item.id] = setTimeout(() => {
      setBurstMap((prev) => {
        if (prev[item.id] !== stamp) return prev;
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    }, 650);
  }

  function handleCardPointerMove(event) {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    el.style.setProperty('--card-mx', `${x}px`);
    el.style.setProperty('--card-my', `${y}px`);
    const rx = ((y / rect.height) - 0.5) * -4.6;
    const ry = ((x / rect.width) - 0.5) * 4.6;
    el.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);
  }

  function handleCardPointerLeave(event) {
    const el = event.currentTarget;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  }

  return (
    <>
      {/* Category Pills Navigation */}
      <nav className="category-nav" aria-label="Kategori Menu">
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              className={`category-pill ${isActive ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat !== 'Semua' && (
                <span className="category-pill-icon" aria-hidden="true">
                  <MenuCategoryIcon category={cat} size={18} />
                </span>
              )}
              <span>{cat}</span>
            </button>
          );
        })}
      </nav>

      <div className="main-content">
        {catalogError && <p role="alert" className="notice notice-error">{catalogError}</p>}
        {/* Title & Count */}
        <div className="section-title">
          <div className="section-title-group">
            <span className="section-eyebrow">Pilihan Dapur Hari Ini</span>
            <h2 className="section-title-text">
              {activeCategory === 'Semua' ? 'Daftar Semua Menu' : `Menu Kategori ${activeCategory}`}
            </h2>
          </div>
          <span className="menu-count">
            {filteredMenus.length}{totalMenusCount > filteredMenus.length ? ` / ${totalMenusCount}` : ''} item
          </span>
        </div>

        {/* Empty State */}
        {filteredMenus.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">
              <HeritageUiIcon name="cloche" size={38} />
            </div>
            <h3 className="empty-title">Tidak Ada Menu Ditemukan</h3>
            <p className="empty-desc">
              {searchQuery
                ? `Tidak ditemukan menu dengan kata kunci "${searchQuery}".`
                : 'Tidak ada menu yang dijadwalkan aktif untuk hari ini.'}
            </p>
            {searchQuery && (
              <button
                type="button"
                className="btn-primary"
                style={{ marginTop: 12, padding: '8px 16px', fontSize: 13 }}
                onClick={onResetSearch}
              >
                Tampilkan Semua Menu
              </button>
            )}
          </div>
        ) : (
          /* Grid Menu Cards */
          <div className="menu-grid" key={activeCategory}>
            {filteredMenus.map((item, idx) => {
              const qty = cart[item.id] || 0;
              const burstKey = burstMap[item.id];

              let thumbClass = 'thumb-alat-makan';
              if (item.category === 'Karbohidrat') thumbClass = 'thumb-karbohidrat';
              else if (item.category === 'Sayur') thumbClass = 'thumb-sayur';
              else if (item.category === 'Lauk') thumbClass = 'thumb-lauk';

              return (
                <article
                  key={item.id}
                  className={`menu-card menu-card-reveal ${qty > 0 ? 'is-selected' : ''}`}
                  style={{ '--stagger-delay': `${Math.min(idx, 14) * 32}ms` }}
                  onMouseMove={handleCardPointerMove}
                  onMouseLeave={handleCardPointerLeave}
                >
                  <div className="menu-card-spotlight" aria-hidden="true" />
                  {qty > 0 && (
                    <span key={`sel-${qty}`} className="menu-selected-pill" aria-label={`${qty} porsi di keranjang`}>
                      ✓ {qty}x
                    </span>
                  )}

                  <div className="menu-card-top">
                    <div className={`menu-thumb ${thumbClass}`}>
                      <span className="menu-thumb-emoji" aria-hidden="true">
                        <MenuCategoryIcon category={item.category} size={34} />
                      </span>
                    </div>
                    <div className="menu-info">
                      <span className="menu-tag">{item.category}</span>
                      <h3 className="menu-name">{item.name}</h3>
                      <div className="menu-price">
                        {formatRupiah(item.price, true)}
                      </div>
                    </div>
                  </div>

                  <div className="menu-card-action">
                    {burstKey && (
                      <span key={burstKey} className="add-burst-float" aria-hidden="true">+1</span>
                    )}
                    {qty > 0 ? (
                      <div className="stepper">
                        <button
                          type="button"
                          className="stepper-btn"
                          onClick={() => onRemoveFromCart(item.id)}
                          title="Kurangi porsi"
                        >
                          −
                        </button>
                        <span key={qty} className="stepper-qty stepper-qty-pop">{qty}</span>
                        <button
                          type="button"
                          className="stepper-btn"
                          onClick={(e) => handleAddWithFeedback(e, item)}
                          title="Tambah porsi"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="add-btn"
                        onClick={(e) => handleAddWithFeedback(e, item)}
                      >
                        <span>+ Tambah</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Parabolic Fly-to-Cart Portal */}
      {flyers.length > 0 && typeof document !== 'undefined' && createPortal(
        <div className="fly-cart-layer" aria-hidden="true">
          {flyers.map((fly) => (
            <div
              key={fly.key}
              className="fly-cart-x"
              style={{
                left: `${fly.startX}px`,
                top: `${fly.startY}px`,
                '--fly-dx': `${fly.dx}px`,
                '--fly-dy': `${fly.dy}px`
              }}
            >
              <div className="fly-cart-y">
                <MenuCategoryIcon category={fly.category} size={24} />
              </div>
            </div>
          ))}
        </div>,
        document.body
      )}
    </>
  );
}
