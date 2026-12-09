'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import BankAccountDetails from './BankAccountDetails';
import OgiLogo from './OgiLogo';
import HeritageUiIcon from './HeritageUiIcon';
import { WHATSAPP_PRIVATE_DISPLAY, WHATSAPP_PRIVATE_URL } from '../models/whatsappConfig';

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'OR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function HeaderView({
  searchQuery,
  setSearchQuery,
  customerAuth,
  activeView = 'menu',
  onToggleHistoryView
}) {
  const [showBankAccount, setShowBankAccount] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 64, right: 16 });
  const progressRef = useRef(null);
  const accountTriggerRef = useRef(null);
  const accountMenuRef = useRef(null);

  useEffect(() => {
    let rafId = 0;
    const updateScrollBar = () => {
      rafId = 0;
      const el = progressRef.current;
      if (!el) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      el.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateScrollBar);
    };
    updateScrollBar();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!showBankAccount) return;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setShowBankAccount(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [showBankAccount]);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setAccountMenuOpen(false);
    };
    const closeOnOutside = (event) => {
      const target = event.target;
      if (accountTriggerRef.current?.contains(target)) return;
      if (accountMenuRef.current?.contains(target)) return;
      setAccountMenuOpen(false);
    };
    const closeOnScroll = () => setAccountMenuOpen(false);
    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('pointerdown', closeOnOutside);
    window.addEventListener('scroll', closeOnScroll, { passive: true });
    window.addEventListener('resize', closeOnScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('pointerdown', closeOnOutside);
      window.removeEventListener('scroll', closeOnScroll);
      window.removeEventListener('resize', closeOnScroll);
    };
  }, [accountMenuOpen]);

  function toggleAccountMenu() {
    if (accountMenuOpen) {
      setAccountMenuOpen(false);
      return;
    }
    const rect = accountTriggerRef.current?.getBoundingClientRect?.();
    if (rect) {
      setMenuPos({
        top: Math.round(rect.bottom + 8),
        right: Math.max(12, Math.round(window.innerWidth - rect.right))
      });
    }
    setAccountMenuOpen(true);
  }

  const customer = customerAuth?.customer || null;
  const displayName = customer?.full_name || 'Profil';
  const initials = getInitials(displayName);
  const subIdentity = [customer?.division, customer?.company].filter(Boolean).join(' · ');

  return (
    <>
      <header className="top-header">
        <div className="header-top-row">
          <div className="brand-section">
            <div className="brand-icon ogi-logo-host">
              <OgiLogo />
            </div>
            <div>
              <h1 className="brand-title">Ogi Resto</h1>
              <span className="brand-badge">Menu Harian</span>
            </div>
          </div>

          <div className="header-actions">
            <a
              href={WHATSAPP_PRIVATE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp-header"
              title={`Buka chat WhatsApp pribadi Ogi Resto (${WHATSAPP_PRIVATE_DISPLAY})`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
              </svg>
              <span className="wa-text">WA<span className="wa-text-extra"> Bayar</span></span>
            </a>

            <button
              type="button"
              className="btn-bank-header"
              onClick={() => setShowBankAccount(true)}
              aria-haspopup="dialog"
              aria-expanded={showBankAccount}
              aria-label="Lihat nomor rekening transfer Ogi Resto"
              title="Lihat nomor rekening transfer Ogi Resto"
            >
              <span className="heritage-inline-icon" aria-hidden="true">
                <HeritageUiIcon name="bank" size={15} />
              </span>
              <span className="bank-text-full">No. Rek</span>
            </button>

            {customer && (
              <>
                <span className="header-actions-sep" aria-hidden="true" />
                <button
                  ref={accountTriggerRef}
                  type="button"
                  className={`header-account-trigger${accountMenuOpen ? ' is-open' : ''}`}
                  onClick={toggleAccountMenu}
                  aria-haspopup="menu"
                  aria-expanded={accountMenuOpen}
                  title={`Akun ${displayName}`}
                >
                  <span className="header-account-avatar" aria-hidden="true">
                    {initials}
                  </span>
                  <span className="header-account-name">{displayName}</span>
                  <svg
                    className="header-account-chevron"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
              </>
            )}
          </div>
        </div>

        {activeView !== 'history' && (
          <div className="filter-bar">
            <div className="search-input-wrap">
              <span className="search-icon" aria-hidden="true">
                <HeritageUiIcon name="search" size={17} />
              </span>
              <input
                type="text"
                className="search-input"
                placeholder="Cari menu..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  style={{
                    position: 'absolute',
                    right: 14,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#94a3b8',
                    fontSize: 14
                  }}
                  onClick={() => setSearchQuery('')}
                  title="Bersihkan pencarian"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}
        <div className="header-scroll-progress" aria-hidden="true">
          <div ref={progressRef} className="header-scroll-progress-bar" />
        </div>
      </header>

      {accountMenuOpen && customer && typeof document !== 'undefined' && createPortal(
        <div
          ref={accountMenuRef}
          className="header-account-popover"
          role="menu"
          aria-label="Menu akun pelanggan"
          style={{ top: menuPos.top, right: menuPos.right }}
        >
          <div className="header-account-popover-head">
            <span className="header-account-avatar is-lg" aria-hidden="true">{initials}</span>
            <div className="header-account-popover-meta">
              <strong>{displayName}</strong>
              {subIdentity && <span>{subIdentity}</span>}
            </div>
          </div>

          <div className="header-account-popover-list">
            {onToggleHistoryView && (
              <button
                type="button"
                role="menuitem"
                className="header-account-popover-item"
                onClick={() => {
                  setAccountMenuOpen(false);
                  onToggleHistoryView();
                }}
              >
                <span className="header-account-item-icon is-burgundy" aria-hidden="true">
                  {activeView === 'history' ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4.5 16.5a7.5 7.5 0 0 1 15 0H4.5Z" />
                      <path d="M12 6.5V9" />
                      <path d="M3 19h18" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16v16l-3-2-3 2-2-2-2 2-3-2-3 2V4Z" />
                      <path d="M8 9h8M8 13h6" />
                    </svg>
                  )}
                </span>
                <span className="header-account-item-copy">
                  <strong>{activeView === 'history' ? 'Pesan Makanan' : 'Lihat Riwayat Pesanan'}</strong>
                  <small>
                    {activeView === 'history'
                      ? 'Kembali ke daftar menu harian'
                      : 'Rekap kasbon & transaksi Anda'}
                  </small>
                </span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              className="header-account-popover-item"
              onClick={() => {
                setAccountMenuOpen(false);
                customerAuth.setProfileModalOpen(true);
              }}
            >
              <span className="header-account-item-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21a8 8 0 0 0-16 0" />
                  <circle cx="12" cy="8" r="4" />
                </svg>
              </span>
              <span className="header-account-item-copy">
                <strong>Ubah Profil Saya</strong>
                <small>Nama, perusahaan, divisi &amp; lokasi</small>
              </span>
            </button>

            <div className="header-account-popover-divider" aria-hidden="true" />

            <button
              type="button"
              role="menuitem"
              className="header-account-popover-item is-danger"
              onClick={() => {
                setAccountMenuOpen(false);
                void customerAuth.handleLogout();
              }}
            >
              <span className="header-account-item-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="m16 17 5-5-5-5" />
                  <path d="M21 12H9" />
                </svg>
              </span>
              <span className="header-account-item-copy">
                <strong>Keluar dari Akun</strong>
                <small>Tutup sesi pada perangkat ini</small>
              </span>
            </button>
          </div>
        </div>,
        document.body
      )}

      {showBankAccount && createPortal(
        <div className="bank-preview-overlay" onClick={() => setShowBankAccount(false)}>
          <div
            className="bank-preview-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Rekening pembayaran Ogi Resto"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="bank-preview-header">
              <div className="bank-preview-title-group">
                <span className="bank-preview-icon" aria-hidden="true">
                  <HeritageUiIcon name="bank" size={20} onDark />
                </span>
                <div>
                  <span className="bank-preview-eyebrow">Transfer Bank Resmi</span>
                  <strong>Rekening Pembayaran</strong>
                </div>
              </div>
              <button type="button" onClick={() => setShowBankAccount(false)} aria-label="Tutup rekening" autoFocus>×</button>
            </div>
            <div className="bank-preview-body">
              <BankAccountDetails />
              <p className="bank-preview-note">
                Pastikan nama penerima sesuai sebelum mengirim transfer, lalu kirim foto bukti bayar ke WhatsApp pribadi Ogi Resto ({WHATSAPP_PRIVATE_DISPLAY}) dengan caption format 4 baris.
              </p>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
