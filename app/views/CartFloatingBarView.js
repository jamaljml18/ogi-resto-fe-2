'use client';

import React, { useEffect, useState } from 'react';
import { formatRupiah } from '../models/initialData';
import MenuCategoryIcon from './MenuCategoryIcon';
import HeritageUiIcon from './HeritageUiIcon';

export default function CartFloatingBarView({
  cartSummary,
  onAddToCart,
  onRemoveFromCart,
  onOpenCheckout
}) {
  const [trayOpen, setTrayOpen] = useState(false);
  const hasItems = cartSummary.totalItems > 0;
  const expanded = trayOpen && hasItems;

  useEffect(() => {
    if (!expanded) return;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setTrayOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [expanded]);

  if (!hasItems) return null;

  const previewNames = cartSummary.itemsList
    .slice(0, 2)
    .map((item) => item.name)
    .join(', ');
  const remainingCount = Math.max(0, cartSummary.itemsList.length - 2);

  return (
    <>
      {expanded && (
        <div
          className="mini-cart-backdrop"
          aria-hidden="true"
          onClick={() => setTrayOpen(false)}
        />
      )}

      <div className="floating-cart-shell" role="region" aria-label="Ringkasan keranjang belanja">
        {expanded && (
          <div className="mini-cart-tray" role="dialog" aria-label="Rincian pesanan di keranjang">
            <div className="mini-cart-header">
              <div>
                <span className="mini-cart-eyebrow">Pesanan Anda</span>
                <strong className="mini-cart-title">
                  Rincian Keranjang ({cartSummary.totalItems} porsi)
                </strong>
              </div>
              <button
                type="button"
                className="mini-cart-close"
                onClick={() => setTrayOpen(false)}
                aria-label="Tutup rincian keranjang"
              >
                ×
              </button>
            </div>

            <div className="mini-cart-list">
              {cartSummary.itemsList.map((item) => (
                <div key={item.id} className="mini-cart-row">
                  <div className="mini-cart-thumb" aria-hidden="true">
                    <MenuCategoryIcon category={item.category} itemName={item.name} size={24} />
                  </div>
                  <div className="mini-cart-item-info">
                    <span className="mini-cart-item-name">{item.name}</span>
                    <span className="mini-cart-item-price">
                      {formatRupiah(item.price, true)} &times; {item.qty} ={' '}
                      <strong>{formatRupiah(item.subtotal, true)}</strong>
                    </span>
                  </div>
                  <div className="mini-cart-stepper">
                    <button
                      type="button"
                      className="mini-cart-step-btn"
                      onClick={() => onRemoveFromCart?.(item.id)}
                      aria-label={`Kurangi ${item.name}`}
                    >
                      −
                    </button>
                    <span key={item.qty} className="mini-cart-step-qty stepper-qty-pop">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      className="mini-cart-step-btn"
                      onClick={() => onAddToCart?.(item.id)}
                      aria-label={`Tambah ${item.name}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={`floating-cart-bar ${expanded ? 'is-expanded' : ''}`}>
          <button
            type="button"
            className="cart-summary-trigger"
            onClick={() => setTrayOpen((prev) => !prev)}
            aria-expanded={expanded}
            aria-label={expanded ? 'Sembunyikan rincian keranjang' : 'Lihat rincian keranjang'}
          >
            <div key={`catch-${cartSummary.totalItems}`} className="cart-icon-wrap cart-icon-catch">
              <span className="cart-catch-ring" aria-hidden="true" />
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 10h14l-1.3 8.5a2 2 0 0 1-2 1.7H8.3a2 2 0 0 1-2-1.7L5 10Z" />
                <path d="M9 10V7.5a3 3 0 0 1 6 0V10" />
                <path d="M9.5 14.5h5" />
              </svg>
              <span key={cartSummary.totalItems} className="cart-badge cart-badge-pop">
                {cartSummary.totalItems}
              </span>
            </div>

            <div className="cart-summary-copy">
              <div className="cart-summary-topline">
                <span key={cartSummary.totalPrice} className="cart-text-total cart-total-pop">
                  {formatRupiah(cartSummary.totalPrice)}
                </span>
                <span className="cart-toggle-chip">
                  <span>{expanded ? 'Tutup' : 'Rincian'}</span>
                  <svg
                    className={`cart-chevron ${expanded ? 'is-open' : ''}`}
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden="true"
                  >
                    <path d="m18 15-6-6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
              <div className="cart-text-preview">
                {previewNames}
                {remainingCount > 0 ? ` +${remainingCount} lainnya` : ''}
              </div>
            </div>
          </button>

          <button
            type="button"
            className="checkout-btn"
            onClick={() => {
              setTrayOpen(false);
              onOpenCheckout();
            }}
          >
            <span>Lanjut Pesan</span>
            <span className="checkout-btn-arrow" aria-hidden="true">
              <HeritageUiIcon name="arrow-right" size={15} />
            </span>
          </button>
        </div>
      </div>
    </>
  );
}
