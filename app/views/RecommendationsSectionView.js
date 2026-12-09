'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { formatRupiah } from '../models/initialData';
import { customerModel } from '../models/customerModel';
import MenuCategoryIcon from './MenuCategoryIcon';

function getThumbClass(category) {
  if (category === 'Karbohidrat') return 'thumb-karbohidrat';
  if (category === 'Sayur') return 'thumb-sayur';
  if (category === 'Lauk') return 'thumb-lauk';
  return 'thumb-alat-makan';
}

export default function RecommendationsSectionView({
  activeSelectedDay,
  sessionToken,
  cart,
  onAddFromRecommendation,
  onRemoveFromCart
}) {
  const [data, setData] = useState(null);
  const [burstMap, setBurstMap] = useState({});
  const [flyers, setFlyers] = useState([]);
  const trackedImpressions = useRef(new Set());
  const eventSeqRef = useRef(0);
  const burstTimersRef = useRef({});
  const flyTimersRef = useRef({});

  useEffect(() => {
    const burstTimers = burstTimersRef.current;
    const flyTimers = flyTimersRef.current;
    return () => {
      Object.values(burstTimers).forEach(clearTimeout);
      Object.values(flyTimers).forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    if (!activeSelectedDay) return;
    let cancelled = false;
    customerModel
      .getRecommendations({ day: activeSelectedDay, limit: 6, token: sessionToken || undefined })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch(() => {
        if (!cancelled) setData(null);
      });
    return () => {
      cancelled = true;
    };
  }, [activeSelectedDay, sessionToken]);

  // Catat impression sekali per (request_id, menu_id) agar tidak ganda saat render ulang React
  useEffect(() => {
    if (!data?.request_id || !Array.isArray(data.recommendations)) return;
    for (const item of data.recommendations) {
      const eventId = `imp:${data.request_id}:${item.menu_id}`;
      if (trackedImpressions.current.has(eventId)) continue;
      trackedImpressions.current.add(eventId);
      void customerModel
        .trackRecommendationEvent({
          token: sessionToken || undefined,
          event_id: eventId,
          event_type: 'impression',
          menu_id: item.menu_id,
          request_id: data.request_id,
          model_version: data.model_version || 'popular_baseline_live',
          source: item.source || data.source || 'popular_baseline'
        })
        .catch(() => {});
    }
  }, [data, sessionToken]);

  const items = Array.isArray(data?.recommendations) ? data.recommendations : [];
  if (items.length === 0) return null;

  const isPersonal = Boolean(data?.is_personalized);

  function handleSelect(item, actionType) {
    const reqId = data?.request_id || 'rec-unknown';
    eventSeqRef.current += 1;
    const eventId = `${actionType}:${reqId}:${item.menu_id}:${eventSeqRef.current}`;
    void customerModel
      .trackRecommendationEvent({
        token: sessionToken || undefined,
        event_id: eventId,
        event_type: actionType,
        menu_id: item.menu_id,
        request_id: reqId,
        model_version: data?.model_version || 'popular_baseline_live',
        source: item.source || data?.source || 'popular_baseline'
      })
      .catch(() => {});
  }

  function spawnFlyToCart(event, category) {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const card = event.currentTarget?.closest?.('.recommendation-card');
    const thumb = card?.querySelector('.recommendation-thumb') || event.currentTarget;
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

    eventSeqRef.current += 1;
    const key = eventSeqRef.current;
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
    handleSelect(item, 'add_to_cart');
    onAddFromRecommendation(item.menu_id, {
      menu_id: item.menu_id,
      request_id: data.request_id,
      model_version: data.model_version,
      source: item.source || data.source
    });
    spawnFlyToCart(event, item.category);

    eventSeqRef.current += 1;
    const stamp = eventSeqRef.current;
    setBurstMap((prev) => ({ ...prev, [item.menu_id]: stamp }));
    if (burstTimersRef.current[item.menu_id]) {
      clearTimeout(burstTimersRef.current[item.menu_id]);
    }
    burstTimersRef.current[item.menu_id] = setTimeout(() => {
      setBurstMap((prev) => {
        if (prev[item.menu_id] !== stamp) return prev;
        const next = { ...prev };
        delete next[item.menu_id];
        return next;
      });
    }, 650);
  }

  return (
    <>
      <section className="recommendations-section" aria-label="Rekomendasi menu untuk Anda">
        <div className="recommendations-chapter">
          <div className="recommendations-head">
            <div className="recommendations-head-top">
              <span className="recommendations-eyebrow">
                {isPersonal
                  ? 'Kurasi Personal · Riwayat Anda'
                  : `Pilihan Favorit · ${activeSelectedDay}`}
              </span>
              <span className={`recommendations-source-label ${isPersonal ? 'is-personal' : ''}`}>
                {isPersonal ? 'Personal' : 'Populer Hari Ini'}
              </span>
            </div>
            <h2 className="recommendations-title">Rekomendasi untuk Anda</h2>
            <p className="recommendations-subtitle">
              {isPersonal
                ? 'Disusun dari sajian yang paling sering selaras dengan pesanan Anda.'
                : 'Menu paling diminati pada jadwal ini — ketuk Tambah untuk langsung masuk keranjang.'}
            </p>
          </div>

          <div className="recommendations-rail">
            {items.map((item, idx) => {
              const qty = cart?.[item.menu_id] || 0;
              const burstKey = burstMap[item.menu_id];
              const thumbClass = getThumbClass(item.category);
              const showCustomReason =
                isPersonal &&
                item.reason_text &&
                !item.reason_text.toLowerCase().includes('menu populer yang tersedia');

              return (
                <article
                  key={item.menu_id}
                  className={`recommendation-card ${qty > 0 ? 'is-selected' : ''}`}
                  onClick={() => handleSelect(item, 'click')}
                >
                  {qty > 0 && (
                    <span
                      key={`rec-sel-${qty}`}
                      className="rec-selected-pill"
                      aria-label={`${qty} porsi di keranjang`}
                    >
                      ✓ {qty}x
                    </span>
                  )}

                  <div className="recommendation-card-top">
                    <span className={`recommendation-thumb ${thumbClass}`} aria-hidden="true">
                      <MenuCategoryIcon category={item.category} size={24} />
                    </span>
                    <div className="recommendation-info">
                      <div className="recommendation-meta-row">
                        <span className="recommendation-cat">{item.category}</span>
                        <span className={`recommendation-rank-num ${isPersonal ? 'is-personal' : ''}`}>
                          {isPersonal ? 'Cocok' : `0${idx + 1}`}
                        </span>
                      </div>
                      <h3 className="recommendation-name">{item.name}</h3>
                    </div>
                  </div>

                  {showCustomReason && (
                    <p className="recommendation-reason">{item.reason_text}</p>
                  )}

                  <div className="recommendation-footer" onClick={(e) => e.stopPropagation()}>
                    <strong className="recommendation-price">{formatRupiah(item.price, true)}</strong>

                    <div className="recommendation-action-slot">
                      {burstKey && (
                        <span key={burstKey} className="add-burst-float" aria-hidden="true">+1</span>
                      )}
                      {qty > 0 ? (
                        <div className="stepper rec-stepper">
                          <button
                            type="button"
                            className="stepper-btn"
                            onClick={() => onRemoveFromCart(item.menu_id)}
                            aria-label={`Kurangi ${item.name}`}
                          >
                            −
                          </button>
                          <span key={qty} className="stepper-qty stepper-qty-pop">{qty}</span>
                          <button
                            type="button"
                            className="stepper-btn"
                            onClick={(e) => handleAddWithFeedback(e, item)}
                            aria-label={`Tambah ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="add-btn rec-add-btn"
                          onClick={(e) => handleAddWithFeedback(e, item)}
                        >
                          <span>+ Tambah</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Parabolic Fly-to-Cart Portal (identik dengan katalog menu utama) */}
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
