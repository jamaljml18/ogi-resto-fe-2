'use client';

import React, { useEffect, useState } from 'react';
import { customerAuthModel, isSupabaseAuthConfigured } from '../models/customerAuthModel';
import OgiLogo from './OgiLogo';
import ServerHandTicketStage from './ServerHandTicketStage';

const HAND_PRESENT_MS = 1200;
const HAND_TAKE_MS = 780;
const HAND_GOOGLE_TAKE_MS = 620;
const NOTICE_AUTO_DISMISS_MS = 5000;

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="customer-google-mark">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.12 7.12 0 0 1 4.89 12c0-.79.14-1.56.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
      />
    </svg>
  );
}

function FieldIcon({ type }) {
  if (type === 'user') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 21a8 8 0 0 0-16 0" />
        <circle cx="12" cy="8" r="4" />
      </svg>
    );
  }
  if (type === 'at') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
      </svg>
    );
  }
  if (type === 'mail') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    );
  }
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

function AuthNoticeBanner({ tone = 'info', message, onDismiss, autoDismiss = false }) {
  if (!message) return null;
  const isLogout =
    tone === 'info' && message.toLowerCase().includes('keluar dari akun');

  return (
    <div
      className={`customer-auth-notice is-${tone}${isLogout ? ' is-logout' : ''}${autoDismiss ? ' is-auto-dismiss' : ''}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <span className="customer-auth-notice-icon" aria-hidden="true">
        {tone === 'error' ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4.5" />
            <circle cx="12" cy="16" r="0.8" fill="currentColor" stroke="none" />
          </svg>
        ) : tone === 'success' ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="m8.5 12.2 2.3 2.3 4.8-5" />
          </svg>
        ) : isLogout ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="m16 17 5-5-5-5" />
            <path d="M21 12H9" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5" />
            <circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none" />
          </svg>
        )}
      </span>

      <div className="customer-auth-notice-copy">
        {isLogout ? (
          <>
            <strong className="customer-auth-notice-title">Anda telah keluar dari akun</strong>
            <span className="customer-auth-notice-sub">
              Sesi ditutup dengan aman. Silakan masuk kembali kapan saja untuk memesan.
            </span>
          </>
        ) : (
          <span className="customer-auth-notice-text">{message}</span>
        )}
      </div>

      {onDismiss && (
        <button
          type="button"
          className="customer-auth-notice-close"
          onClick={onDismiss}
          aria-label="Tutup pemberitahuan"
        >
          &times;
        </button>
      )}
    </div>
  );
}

export default function CustomerAuthView({
  introFinished = true,
  sessionNotice,
  onAuthenticated
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [identifier, setIdentifier] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [dismissedNotice, setDismissedNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [canResend, setCanResend] = useState(false);
  const [presentDone, setPresentDone] = useState(false);
  const [takingTicket, setTakingTicket] = useState(false);
  const configured = isSupabaseAuthConfigured();

  const visibleSessionNotice =
    sessionNotice && dismissedNotice !== sessionNotice ? sessionNotice : '';

  const ticketPhase = takingTicket
    ? 'taking'
    : !introFinished
    ? 'standby'
    : presentDone
    ? 'idle'
    : 'presenting';

  useEffect(() => {
    if (ticketPhase !== 'presenting') return;
    const delay = prefersReducedMotion() ? 0 : HAND_PRESENT_MS;
    const timer = setTimeout(() => setPresentDone(true), delay);
    return () => clearTimeout(timer);
  }, [ticketPhase]);

  useEffect(() => {
    if (!info) return;
    const timer = setTimeout(() => setInfo(''), NOTICE_AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [info]);

  useEffect(() => {
    if (!visibleSessionNotice) return;
    const timer = setTimeout(
      () => setDismissedNotice(visibleSessionNotice),
      NOTICE_AUTO_DISMISS_MS
    );
    return () => clearTimeout(timer);
  }, [visibleSessionNotice]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setInfo('');
    setCanResend(false);
  }

  async function takeTicketAndContinue(action, durationMs = HAND_TAKE_MS) {
    if (!prefersReducedMotion()) {
      setTakingTicket(true);
      await waitMs(durationMs);
    }
    await action();
  }

  async function handleGoogle() {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await takeTicketAndContinue(
        () => customerAuthModel.startGoogleLogin(),
        HAND_GOOGLE_TAKE_MS
      );
    } catch (err) {
      setTakingTicket(false);
      setError(err?.message || 'Tidak dapat memulai login Google.');
      setBusy(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setInfo('');
    setCanResend(false);

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError('Alamat email wajib diisi.');
        return;
      }
    } else if (mode === 'register') {
      if (!fullName.trim()) {
        setError('Nama lengkap wajib diisi.');
        return;
      }
      if (!username.trim()) {
        setError('Nama pengguna (username) wajib diisi.');
        return;
      }
      if (!email.trim()) {
        setError('Alamat email wajib diisi.');
        return;
      }
    } else if (!identifier.trim()) {
      setError('Email atau nama pengguna wajib diisi.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'forgot') {
        await customerAuthModel.requestPasswordReset(email);
        setInfo('Tautan reset password telah dikirim ke email Anda. Periksa kotak masuk atau folder spam.');
        return;
      }

      if (password.length < 6) {
        setError('Password minimal 6 karakter.');
        return;
      }

      if (mode === 'register') {
        if (password !== confirmPassword) {
          setError('Konfirmasi password belum cocok.');
          return;
        }
        const res = await customerAuthModel.registerWithEmail({
          fullName,
          username,
          email,
          password
        });
        if (res.needsEmailVerification) {
          setInfo(
            'Pendaftaran berhasil! Kami telah mengirim tautan verifikasi ke email Anda. Verifikasi email terlebih dahulu sebelum masuk menggunakan email atau nama pengguna.'
          );
          setCanResend(true);
          setIdentifier(username.trim() || email.trim());
          setMode('login');
          setPassword('');
          setConfirmPassword('');
        } else if (res.session?.access_token) {
          await takeTicketAndContinue(() => onAuthenticated(res.session.access_token));
        }
        return;
      }

      const session = await customerAuthModel.loginWithIdentifier(identifier, password);
      await takeTicketAndContinue(() => onAuthenticated(session.access_token));
    } catch (err) {
      setTakingTicket(false);
      const msg = err?.message || 'Terjadi kesalahan autentikasi.';
      setError(msg);
      if (msg.toLowerCase().includes('verifikasi')) {
        setCanResend(true);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    const targetEmail = (email || (identifier.includes('@') ? identifier : '')).trim();
    if (!targetEmail) {
      setError('Masukkan alamat email Anda terlebih dahulu untuk mengirim ulang verifikasi.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await customerAuthModel.resendVerificationEmail(targetEmail);
      setInfo('Email verifikasi berhasil dikirim ulang. Silakan periksa kotak masuk Anda.');
    } catch (err) {
      setError(err?.message || 'Gagal mengirim ulang email verifikasi.');
    } finally {
      setBusy(false);
    }
  }

  const stubLabel =
    mode === 'register'
      ? 'DAFTAR BARU'
      : mode === 'forgot'
      ? 'RESET SANDI'
      : 'AKSES MASUK';

  return (
    <ServerHandTicketStage phase={ticketPhase} wide={mode === 'register'}>
      <div className={`customer-auth-card is-ticket is-mode-${mode}`}>
        <div className="success-modal-ribbon" aria-hidden="true" />
        <div className="customer-auth-body">
          <div className="ticket-stub-header" aria-hidden="true">
            <span className="ticket-stub-code">
              <span className="ticket-stub-diamond" />
              KARCIS TAMU &middot; MEJA OGI RESTO
            </span>
            <span className="ticket-stub-right">
              <span className="ticket-stub-badge">{stubLabel}</span>
              <span className="ticket-stub-dot" />
            </span>
          </div>

          <div className="customer-auth-brand">
            <span className="customer-auth-logo"><OgiLogo /></span>
            <div className="customer-auth-brand-text">
              <span className="customer-auth-eyebrow">Ogi Resto &middot; Akun Pelanggan</span>
              <h1>
                {mode === 'register'
                  ? 'Buat Akun Pelanggan'
                  : mode === 'forgot'
                  ? 'Atur Ulang Password'
                  : 'Masuk ke Ogi Resto'}
              </h1>
            </div>
          </div>

          <p className="customer-auth-subtitle">
            {mode === 'register'
              ? 'Daftar sekali agar nama, perusahaan, dan divisi otomatis terisi pada setiap pesanan.'
              : mode === 'forgot'
              ? 'Masukkan email terdaftar Anda untuk menerima tautan pengaturan ulang password.'
              : 'Masuk untuk memesan menu harian dan melihat rekomendasi sajian yang sesuai.'}
          </p>

          {mode !== 'forgot' && (
            <div className="customer-auth-tabs" role="tablist" aria-label="Pilih mode akun">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`customer-auth-tab${mode === 'login' ? ' is-active' : ''}`}
                onClick={() => switchMode('login')}
                disabled={busy || takingTicket}
              >
                Masuk
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`customer-auth-tab${mode === 'register' ? ' is-active' : ''}`}
                onClick={() => switchMode('register')}
                disabled={busy || takingTicket}
              >
                Daftar Akun
              </button>
            </div>
          )}

          {!configured && (
            <AuthNoticeBanner
              tone="error"
              message="Konfigurasi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi pada .env.local."
            />
          )}
          <AuthNoticeBanner
            tone="info"
            message={visibleSessionNotice}
            autoDismiss
            onDismiss={() => setDismissedNotice(sessionNotice || '')}
          />
          <AuthNoticeBanner tone="error" message={error} onDismiss={() => setError('')} />
          <AuthNoticeBanner tone="success" message={info} autoDismiss onDismiss={() => setInfo('')} />

          {mode !== 'forgot' && (
            <>
              <button
                type="button"
                className="customer-google-btn"
                onClick={handleGoogle}
                disabled={busy || takingTicket || !configured}
              >
                <span className="customer-google-badge" aria-hidden="true">
                  <GoogleMark />
                </span>
                <span>{takingTicket ? 'Mengambil karcis...' : 'Lanjutkan dengan Google'}</span>
              </button>

              <div className="customer-auth-divider">
                <span>{mode === 'register' ? 'atau daftar dengan email' : 'atau masuk dengan akun'}</span>
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="customer-auth-form">
            {mode === 'register' && (
              <div className="customer-auth-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="auth-fullname">
                    Nama Lengkap <span className="req">*</span>
                  </label>
                  <div className="customer-input-wrap">
                    <span className="customer-input-icon"><FieldIcon type="user" /></span>
                    <input
                      id="auth-fullname"
                      type="text"
                      className="form-input has-leading-icon"
                      required
                      autoComplete="name"
                      placeholder="Contoh: Budi Santoso"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="auth-username">
                    Nama Pengguna <span className="req">*</span>
                  </label>
                  <div className="customer-input-wrap">
                    <span className="customer-input-icon"><FieldIcon type="at" /></span>
                    <input
                      id="auth-username"
                      type="text"
                      className="form-input has-leading-icon"
                      required
                      minLength={3}
                      maxLength={40}
                      autoComplete="username"
                      placeholder="budi.santoso"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {mode === 'login' ? (
              <div className="form-group">
                <label className="form-label" htmlFor="auth-identifier">Email atau Nama Pengguna</label>
                <div className="customer-input-wrap">
                  <span className="customer-input-icon"><FieldIcon type="user" /></span>
                  <input
                    id="auth-identifier"
                    type="text"
                    className="form-input has-leading-icon"
                    required
                    autoComplete="username"
                    placeholder="youremail@gmail.com atau budi.santoso"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label" htmlFor="auth-email">
                  Email {mode === 'register' && <span className="req">*</span>}
                </label>
                <div className="customer-input-wrap">
                  <span className="customer-input-icon"><FieldIcon type="mail" /></span>
                  <input
                    id="auth-email"
                    type="email"
                    className="form-input has-leading-icon"
                    required
                    autoComplete="email"
                    placeholder="youremail@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="form-group">
                <div className="customer-label-row">
                  <label className="form-label" htmlFor="auth-password">Password</label>
                  <button
                    type="button"
                    className="customer-auth-inline-link"
                    onClick={() => switchMode('forgot')}
                  >
                    Lupa password?
                  </button>
                </div>
                <div className="customer-input-wrap">
                  <span className="customer-input-icon"><FieldIcon type="lock" /></span>
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input has-leading-icon has-trailing-btn"
                    required
                    minLength={6}
                    autoComplete="current-password"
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
            )}

            {mode === 'register' && (
              <div className="customer-auth-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="auth-password">
                    Password <span className="req">*</span>
                  </label>
                  <div className="customer-input-wrap">
                    <span className="customer-input-icon"><FieldIcon type="lock" /></span>
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      className="form-input has-leading-icon has-trailing-btn"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      placeholder="Min. 6 karakter"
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
                  <label className="form-label" htmlFor="auth-confirm">
                    Konfirmasi <span className="req">*</span>
                  </label>
                  <div className="customer-input-wrap">
                    <span className="customer-input-icon"><FieldIcon type="lock" /></span>
                    <input
                      id="auth-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
                      className="form-input has-leading-icon has-trailing-btn"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      placeholder="Ulangi password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="customer-input-toggle"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Lihat konfirmasi password'}
                    >
                      <EyeIcon open={showConfirmPassword} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="customer-submit-btn"
              disabled={busy || takingTicket || !configured}
            >
              <span>
                {takingTicket
                  ? 'Menyimpan karcis...'
                  : busy
                  ? 'Memproses...'
                  : mode === 'register'
                  ? 'Buat Akun Sekarang'
                  : mode === 'forgot'
                  ? 'Kirim Tautan Reset Password'
                  : 'Masuk ke Meja Ogi Resto'}
              </span>
              {!busy && !takingTicket && (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              )}
            </button>
          </form>

          {canResend && (
            <div className="customer-resend-row">
              <button
                type="button"
                className="customer-auth-link-btn is-primary"
                onClick={handleResend}
                disabled={busy || takingTicket}
              >
                Kirim Ulang Email Verifikasi
              </button>
            </div>
          )}

          <div className="customer-auth-footer-links">
            {mode === 'login' ? (
              <span className="customer-auth-footer-prompt">
                Baru pertama kali di Ogi Resto?{' '}
                <button
                  type="button"
                  className="customer-auth-link-btn is-primary"
                  onClick={() => switchMode('register')}
                >
                  Daftar sekarang
                </button>
              </span>
            ) : (
              <span className="customer-auth-footer-prompt">
                Sudah punya akun pelanggan?{' '}
                <button
                  type="button"
                  className="customer-auth-link-btn is-primary"
                  onClick={() => switchMode('login')}
                >
                  Masuk di sini
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </ServerHandTicketStage>
  );
}
