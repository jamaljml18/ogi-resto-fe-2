'use client';

import React, { useEffect, useState } from 'react';
import { customerAuthModel } from '../../models/customerAuthModel';
import OgiLogo from '../../views/OgiLogo';
import ServerHandTicketStage from '../../views/ServerHandTicketStage';

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.6 5.7A10.7 10.7 0 0 1 12 5.5c6.2 0 10 6.5 10 6.5a17.2 17.2 0 0 1-3.1 3.9" />
      <path d="M6.6 7.4C4 9.1 2 12 2 12s3.8 6.5 10 6.5c1.5 0 2.9-.3 4.1-.9" />
      <path d="m3 3 18 18" />
    </svg>
  );
}

export default function AuthResetPasswordPage() {
  const [accessToken, setAccessToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [status, setStatus] = useState('checking');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const url = new URL(window.location.href);
        const hashError =
          hash.get('error_description') ||
          url.searchParams.get('error_description') ||
          hash.get('error') ||
          url.searchParams.get('error');
        if (hashError) {
          if (active) {
            setError(
              hashError.toLowerCase().includes('expired')
                ? 'Tautan reset password sudah kedaluwarsa atau sudah digunakan. Silakan minta tautan baru dari halaman login.'
                : `Tautan reset password tidak valid: ${hashError}`
            );
            setStatus('invalid');
          }
          return;
        }

        const hashToken = hash.get('access_token');
        if (hashToken) {
          if (active) {
            setAccessToken(hashToken);
            setStatus('ready');
          }
          return;
        }
        if (url.searchParams.get('code')) {
          const session = await customerAuthModel.completeOAuthCallback(window.location.href);
          if (active && session?.access_token) {
            setAccessToken(session.access_token);
            setStatus('ready');
            return;
          }
        }
        if (active) {
          setError('Tautan reset password tidak valid atau sudah kedaluwarsa. Minta tautan baru dari halaman login.');
          setStatus('invalid');
        }
      } catch (err) {
        if (active) {
          setError(err?.message || 'Tautan reset password tidak valid.');
          setStatus('invalid');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password baru minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi password belum cocok.');
      return;
    }
    setStatus('submitting');
    try {
      await customerAuthModel.updatePasswordWithToken(accessToken, password);
      setMessage('Password baru berhasil disimpan! Anda sekarang bisa masuk menggunakan email / nama pengguna dan password baru ini.');
      setStatus('done');
    } catch (err) {
      setError(err?.message || 'Gagal memperbarui password.');
      setStatus('ready');
    }
  }

  return (
    <ServerHandTicketStage phase="idle">
      <div className="customer-auth-card is-ticket">
        <div className="success-modal-ribbon" aria-hidden="true" />
        <div className="customer-auth-body">
          <div className="ticket-stub-header" aria-hidden="true">
            <span className="ticket-stub-code">
              <span className="ticket-stub-diamond" />
              KARCIS TAMU &middot; MEJA OGI RESTO
            </span>
            <span className="ticket-stub-right">
              <span className="ticket-stub-badge">RESET SANDI</span>
              <span className="ticket-stub-dot" />
            </span>
          </div>

          <div className="customer-auth-brand">
            <span className="customer-auth-logo"><OgiLogo /></span>
            <div className="customer-auth-brand-text">
              <span className="customer-auth-eyebrow">Ogi Resto &middot; Keamanan Akun</span>
              <h1>Atur Password Baru</h1>
            </div>
          </div>

          <p className="customer-auth-subtitle">
            {status === 'ready' || status === 'submitting'
              ? 'Masukkan password baru minimal 6 karakter untuk akun pelanggan Anda.'
              : status === 'checking'
              ? 'Sedang memverifikasi tautan reset password Anda...'
              : 'Gunakan tombol di bawah untuk kembali ke halaman masuk Ogi Resto.'}
          </p>

          {error && (
            <div className="customer-auth-notice is-error" role="alert">
              <span className="customer-auth-notice-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v4.5" />
                  <circle cx="12" cy="16" r="0.8" fill="currentColor" stroke="none" />
                </svg>
              </span>
              <div className="customer-auth-notice-copy">
                <span className="customer-auth-notice-text">{error}</span>
              </div>
            </div>
          )}
          {message && (
            <div className="customer-auth-notice is-success" role="status">
              <span className="customer-auth-notice-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="m8.5 12.2 2.3 2.3 4.8-5" />
                </svg>
              </span>
              <div className="customer-auth-notice-copy">
                <strong className="customer-auth-notice-title">Password Baru Tersimpan</strong>
                <span className="customer-auth-notice-sub">{message}</span>
              </div>
            </div>
          )}

          {status === 'ready' || status === 'submitting' ? (
            <form onSubmit={handleSubmit} className="customer-auth-form">
              <div className="form-group">
                <label className="form-label" htmlFor="reset-pass">Password Baru</label>
                <div className="customer-input-wrap">
                  <span className="customer-input-icon"><LockIcon /></span>
                  <input
                    id="reset-pass"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input has-leading-icon has-trailing-btn"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Minimal 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="customer-input-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="reset-pass-confirm">Ulangi Password Baru</label>
                <div className="customer-input-wrap">
                  <span className="customer-input-icon"><LockIcon /></span>
                  <input
                    id="reset-pass-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className="form-input has-leading-icon has-trailing-btn"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Ketik ulang password baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="customer-input-toggle"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Sembunyikan konfirmasi password' : 'Lihat konfirmasi password'}
                  >
                    <EyeIcon open={showConfirm} />
                  </button>
                </div>
              </div>
              <button type="submit" className="customer-submit-btn" disabled={status === 'submitting'}>
                <span>{status === 'submitting' ? 'Menyimpan...' : 'Simpan Password Baru'}</span>
              </button>
            </form>
          ) : (
            <button
              type="button"
              className="customer-submit-btn"
              onClick={() => window.location.replace('/')}
            >
              <span>Kembali ke Halaman Login</span>
            </button>
          )}
        </div>
      </div>
    </ServerHandTicketStage>
  );
}
