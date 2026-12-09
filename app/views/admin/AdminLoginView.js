'use client';

import React, { useEffect, useState } from 'react';
import OgiLogo from '../OgiLogo';
import ServerHandTicketStage from '../ServerHandTicketStage';

const HAND_PRESENT_MS = 1180;

export default function AdminLoginView({
  onClose,
  standalone = false,
  adminLoginForm,
  setAdminLoginForm,
  adminLoginError,
  showAdminPassword,
  setShowAdminPassword,
  onAdminLogin
}) {
  const [ticketPhase, setTicketPhase] = useState('idle');

  useEffect(() => {
    if (!standalone) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const raf = requestAnimationFrame(() => {
      setTicketPhase('presenting');
    });
    const timer = setTimeout(() => {
      setTicketPhase('idle');
    }, HAND_PRESENT_MS);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [standalone]);

  if (standalone) {
    return (
      <div className="admin-login-backdrop is-standalone">
        <ServerHandTicketStage phase={ticketPhase} embedded>
          <div
            className="customer-auth-card is-ticket admin-ticket-card"
            role="region"
            aria-labelledby="admin-login-heading"
          >
            <div className="success-modal-ribbon" aria-hidden="true" />
            <div className="customer-auth-body admin-ticket-body">
              {/* Baris Stub Karcis (sejajar takik kiri & kanan karcis) */}
              <div className="ticket-stub-header admin-ticket-stub-header">
                <span className="ticket-stub-code">
                  <span className="ticket-stub-diamond" aria-hidden="true" />
                  KARCIS PENGELOLA &middot; OGI-ADM
                </span>
                <span className="ticket-stub-right">
                  <span className="ticket-stub-badge">PORTAL ADMIN</span>
                  <span className="ticket-stub-dot" aria-hidden="true" />
                </span>
              </div>

              {/* Header Brand & Judul */}
              <div className="customer-auth-brand admin-ticket-brand">
                <span className="customer-auth-logo admin-ticket-logo" aria-hidden="true">
                  <OgiLogo />
                  <span className="admin-login-lock-pip">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="11" width="16" height="10" rx="2.5" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </svg>
                  </span>
                </span>
                <div>
                  <span className="customer-auth-eyebrow">Portal Pengelola &middot; Ogi Resto</span>
                  <h1 id="admin-login-heading">Autentikasi Admin</h1>
                </div>
              </div>

              <p className="customer-auth-subtitle admin-ticket-subtitle">
                Masuk untuk mengelola menu harian, pesanan pelanggan, kasbon, dan analitik.
              </p>

              <form className="admin-ticket-form" onSubmit={onAdminLogin}>
                {adminLoginError && (
                  <div className="admin-login-alert" role="alert">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 8v5m0 3h.01" strokeLinecap="round" />
                    </svg>
                    <span>{adminLoginError}</span>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="admin-username-input">Username Admin</label>
                  <div className="admin-login-input-wrap">
                    <span className="admin-login-field-icon" aria-hidden="true">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="8" r="4" />
                        <path d="M5 20c1.4-3.6 4.1-5.5 7-5.5s5.6 1.9 7 5.5" />
                      </svg>
                    </span>
                    <input
                      id="admin-username-input"
                      type="text"
                      required
                      autoComplete="username"
                      className="form-input admin-login-input"
                      placeholder="Masukkan username admin"
                      value={adminLoginForm.username}
                      onChange={(e) =>
                        setAdminLoginForm({ ...adminLoginForm, username: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="admin-password-input">Password Admin</label>
                  <div className="admin-login-input-wrap">
                    <span className="admin-login-field-icon" aria-hidden="true">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="4" y="11" width="16" height="9" rx="2.5" />
                        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                      </svg>
                    </span>
                    <input
                      id="admin-password-input"
                      type={showAdminPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      className="form-input admin-login-input admin-login-input-password"
                      placeholder="Masukkan password admin"
                      value={adminLoginForm.password}
                      onChange={(e) =>
                        setAdminLoginForm({ ...adminLoginForm, password: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      className="admin-login-eye-btn"
                      onClick={() => setShowAdminPassword(!showAdminPassword)}
                      aria-label={showAdminPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      title={showAdminPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    >
                      {showAdminPassword ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M3 3l18 18" />
                          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                          <path d="M9.9 5.1A10.7 10.7 0 0 1 12 5c5.2 0 9.1 3.7 10 7-.4 1.3-1.2 2.7-2.4 3.8M6.6 6.6C4.4 8 2.8 10 2 12c.9 3.3 4.8 7 10 7 1.8 0 3.5-.4 5-1.2" />
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary admin-login-submit admin-ticket-submit"
                >
                  <span>Masuk ke Panel Admin</span>
                  <span className="admin-login-arrow" aria-hidden="true">➔</span>
                </button>
              </form>

              {/* Potongan Bawah Karcis (Perforasi & Tombol Kembali ke Login Pelanggan) */}
              <div className="admin-ticket-footer">
                <button
                  type="button"
                  className="admin-ticket-back-btn"
                  onClick={onClose}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12H5" />
                    <path d="m12 19-7-7 7-7" />
                  </svg>
                  <span>Kembali ke Login Pelanggan</span>
                </button>
                <p className="admin-ticket-footnote">
                  Sesi login terenkripsi &middot; berlaku hingga 24 jam
                </p>
              </div>
            </div>
          </div>
        </ServerHandTicketStage>
      </div>
    );
  }

  return (
    <div
      className="admin-login-backdrop"
      onClick={onClose}
    >
      <div
        className="admin-login-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-login-heading"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-login-banner">
          <div className="admin-login-pattern" aria-hidden="true" />
          <button
            className="admin-login-close"
            onClick={onClose}
            type="button"
            aria-label="Tutup form login admin"
          >
            ×
          </button>

          <div className="admin-shield-icon ogi-logo-host admin-login-brand-mark" aria-hidden="true">
            <OgiLogo />
            <span className="admin-login-lock-pip">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="11" width="16" height="10" rx="2.5" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            </span>
          </div>

          <span className="admin-login-eyebrow">Portal Pengelola &middot; Ogi Resto</span>
          <h2 id="admin-login-heading" className="admin-login-title">Autentikasi Admin</h2>
          <p className="admin-login-subtitle">
            Masuk untuk mengelola menu harian, pesanan, dan rekap kasbon.
          </p>
        </div>

        <form className="admin-login-form" onSubmit={onAdminLogin}>
          {adminLoginError && (
            <div className="admin-login-alert" role="alert">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v5m0 3h.01" strokeLinecap="round" />
              </svg>
              <span>{adminLoginError}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="admin-username-input">Username Admin</label>
            <div className="admin-login-input-wrap">
              <span className="admin-login-field-icon" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 20c1.4-3.6 4.1-5.5 7-5.5s5.6 1.9 7 5.5" />
                </svg>
              </span>
              <input
                id="admin-username-input"
                type="text"
                required
                autoComplete="username"
                className="form-input admin-login-input"
                placeholder="Masukkan username admin"
                value={adminLoginForm.username}
                onChange={(e) =>
                  setAdminLoginForm({ ...adminLoginForm, username: e.target.value })
                }
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="admin-password-input">Password Admin</label>
            <div className="admin-login-input-wrap">
              <span className="admin-login-field-icon" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="11" width="16" height="9" rx="2.5" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              </span>
              <input
                id="admin-password-input"
                type={showAdminPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                className="form-input admin-login-input admin-login-input-password"
                placeholder="Masukkan password"
                value={adminLoginForm.password}
                onChange={(e) =>
                  setAdminLoginForm({ ...adminLoginForm, password: e.target.value })
                }
              />
              <button
                type="button"
                className="admin-login-eye-btn"
                onClick={() => setShowAdminPassword(!showAdminPassword)}
                aria-label={showAdminPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                title={showAdminPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showAdminPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 5.1A10.7 10.7 0 0 1 12 5c5.2 0 9.1 3.7 10 7-.4 1.3-1.2 2.7-2.4 3.8M6.6 6.6C4.4 8 2.8 10 2 12c.9 3.3 4.8 7 10 7 1.8 0 3.5-.4 5-1.2" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="admin-login-actions">
            <button
              type="button"
              className="btn-secondary admin-login-cancel"
              onClick={onClose}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn-primary admin-login-submit"
            >
              <span>Masuk ke Panel</span>
              <span className="admin-login-arrow" aria-hidden="true">➔</span>
            </button>
          </div>

          <p className="admin-login-footnote">
            Sesi login terenkripsi &middot; berlaku hingga 24 jam
          </p>
        </form>
      </div>
    </div>
  );
}
