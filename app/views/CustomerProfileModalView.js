'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { PRESET_COMPANIES, PRESET_DIVISIONS, PRESET_LOCATIONS } from '../models/initialData';
import { isPlaceholderEmail } from '../models/customerAuthModel';
import OgiLogo from './OgiLogo';
import ServerHandTicketStage from './ServerHandTicketStage';

function GoogleSmallMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z" />
      <path fill="#FBBC05" d="M5.27 14.29A7.12 7.12 0 0 1 4.89 12c0-.79.14-1.56.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z" />
    </svg>
  );
}

export default function CustomerProfileModalView({
  mode = 'gate', // 'gate' (Lengkapi Profil wajib) | 'modal' (Ubah Profil)
  customer,
  authMeta,
  divisions = [],
  onSave,
  onLinkGoogle,
  onUpdateEmail,
  onSetPassword,
  onNotify,
  onClose,
  onLogout
}) {
  const initialName = customer?.full_name || authMeta?.suggested_name || '';
  const initialUsername = customer?.username || authMeta?.suggested_username || '';
  const initialCompany = customer?.company || 'PT BMT';
  const initialDivision = customer?.division || '';
  const initialLocation = customer?.default_location || '';
  const rawAccountEmail = customer?.email || authMeta?.email || '';
  const verifiedRealEmail =
    rawAccountEmail && !isPlaceholderEmail(rawAccountEmail) ? rawAccountEmail : '';
  const hasGoogleLinked = Boolean(authMeta?.has_google || authMeta?.provider === 'google');
  const hasPasswordLogin = Boolean(
    authMeta?.has_password ?? authMeta?.provider !== 'google'
  );

  const [fullName, setFullName] = useState(initialName);
  const [username, setUsername] = useState(initialUsername);
  const [company, setCompany] = useState(initialCompany);
  const [showCompanyInput, setShowCompanyInput] = useState(initialCompany !== 'PT BMT');
  const [division, setDivision] = useState(initialDivision);
  const [defaultLocation, setDefaultLocation] = useState(initialLocation);
  const [saving, setSaving] = useState(false);
  const [presentDone, setPresentDone] = useState(mode === 'modal');
  const [takingTicket, setTakingTicket] = useState(false);

  // Pengaturan Akses Login (Email, Tautan Google, Password Manual) pada mode modal
  const [accountEmailInput, setAccountEmailInput] = useState(verifiedRealEmail);
  const [showEmailEditor, setShowEmailEditor] = useState(!verifiedRealEmail);
  const [emailBusy, setEmailBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [showPasswordEditor, setShowPasswordEditor] = useState(false);
  const [newManualPassword, setNewManualPassword] = useState('');
  const [confirmManualPassword, setConfirmManualPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);

  function notifyError(msg) {
    if (!msg) return;
    onNotify?.(`⚠️ ${msg}`);
  }

  const gatePhase = takingTicket ? 'taking' : presentDone ? 'idle' : 'presenting';

  useEffect(() => {
    if (mode !== 'gate' || gatePhase !== 'presenting') return;
    const reduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const timer = setTimeout(() => setPresentDone(true), reduced ? 0 : 1200);
    return () => clearTimeout(timer);
  }, [mode, gatePhase]);

  const managedDivisions = useMemo(() => {
    const base = divisions.length ? divisions : PRESET_DIVISIONS;
    const set = new Set(base);
    if (initialDivision && !set.has(initialDivision)) {
      return [initialDivision, ...base];
    }
    return base;
  }, [divisions, initialDivision]);

  const isLegacyDivision =
    Boolean(initialDivision) &&
    divisions.length > 0 &&
    !divisions.some((d) => d.toLowerCase() === initialDivision.toLowerCase());

  async function handleSubmit(event) {
    event.preventDefault();
    if (!fullName.trim()) {
      notifyError('Nama lengkap wajib diisi.');
      return;
    }
    if (!division.trim()) {
      notifyError('Divisi wajib dipilih.');
      return;
    }
    setSaving(true);
    try {
      if (mode === 'gate') {
        const reduced =
          typeof window !== 'undefined' &&
          Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
        if (!reduced) {
          setTakingTicket(true);
          await new Promise((resolve) => setTimeout(resolve, 760));
        }
      }
      await onSave({
        full_name: fullName.trim(),
        ...(username.trim() ? { username: username.trim() } : {}),
        company: company.trim() || 'PT BMT',
        division: division.trim(),
        default_location: defaultLocation.trim(),
        ...(mode === 'gate' ? { change_type: 'initial' } : {})
      });
    } catch (err) {
      setTakingTicket(false);
      notifyError(err?.message || 'Gagal menyimpan profil pelanggan.');
    } finally {
      setSaving(false);
    }
  }

  async function handleLinkGoogleClick() {
    if (!onLinkGoogle) return;
    setGoogleBusy(true);
    try {
      await onLinkGoogle();
    } catch (err) {
      notifyError(err?.message || 'Gagal menghubungkan akun Google.');
      setGoogleBusy(false);
    }
  }

  async function handleUpdateEmailSubmit(e) {
    e.preventDefault();
    if (!onUpdateEmail) return;
    const clean = accountEmailInput.trim();
    if (!clean || !clean.includes('@') || isPlaceholderEmail(clean)) {
      notifyError('Masukkan alamat email yang valid (contoh: nama@gmail.com).');
      return;
    }
    setEmailBusy(true);
    try {
      await onUpdateEmail(clean);
      setShowEmailEditor(false);
    } catch (err) {
      notifyError(err?.message || 'Gagal memperbarui email.');
    } finally {
      setEmailBusy(false);
    }
  }

  async function handleSetPasswordSubmit(e) {
    e.preventDefault();
    if (!onSetPassword) return;
    if (newManualPassword.length < 6) {
      notifyError('Password login manual minimal 6 karakter.');
      return;
    }
    if (newManualPassword !== confirmManualPassword) {
      notifyError('Konfirmasi password belum cocok.');
      return;
    }
    setPasswordBusy(true);
    try {
      await onSetPassword(newManualPassword);
      setNewManualPassword('');
      setConfirmManualPassword('');
      setShowPasswordEditor(false);
    } catch (err) {
      notifyError(err?.message || 'Gagal menyimpan password login manual.');
    } finally {
      setPasswordBusy(false);
    }
  }

  const gateAccountLabel =
    verifiedRealEmail || (customer?.username ? `@${customer.username}` : 'akun ini');

  const card = (
    <div className={`customer-auth-card ${mode === 'modal' ? 'is-modal' : ''}`} onClick={(e) => e.stopPropagation()}>
      <div className="success-modal-ribbon" aria-hidden="true" />
      <div className="customer-auth-body">
        {mode === 'gate' && (
          <div className="ticket-stub-header" aria-hidden="true">
            <span className="ticket-stub-code">
              <span className="ticket-stub-diamond" />
              KARCIS TAMU &middot; MEJA OGI RESTO
            </span>
            <span className="ticket-stub-right">
              <span className="ticket-stub-badge">PROFIL TAMU</span>
              <span className="ticket-stub-dot" />
            </span>
          </div>
        )}

        <div className="customer-auth-brand">
          <span className="customer-auth-logo"><OgiLogo /></span>
          <div className="customer-auth-brand-text">
            <span className="customer-auth-eyebrow">
              {mode === 'gate' ? 'Langkah Terakhir Sebelum Memesan' : 'Pengaturan Identitas'}
            </span>
            <h1>{mode === 'gate' ? 'Lengkapi Profil Anda' : 'Ubah Profil Pelanggan'}</h1>
          </div>
        </div>

        <p className="customer-auth-subtitle">
          {mode === 'gate'
            ? 'Konfirmasi nama lengkap dan divisi Anda agar pemesanan berikutnya lebih cepat tanpa mengetik ulang.'
            : 'Perubahan profil hanya berlaku untuk pesanan baru dan tidak mengubah catatan pesanan lama Anda.'}
        </p>

        <form onSubmit={handleSubmit} className="customer-auth-form">
          <div className="form-group">
            <label className="form-label" htmlFor="prof-fullname">
              Nama Lengkap <span className="req">*</span>
            </label>
            <input
              id="prof-fullname"
              type="text"
              className="form-input"
              required
              placeholder="Contoh: Budi Santoso"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            {authMeta?.provider === 'google' && mode === 'gate' && (
              <small className="customer-field-hint">
                Diisi awal dari akun Google Anda — pastikan nama sesuai dengan nama yang dipakai untuk pemesanan kantor.
              </small>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-username">
              Nama Pengguna (Username) <span className="checkout-optional">(Opsional, untuk login selain email)</span>
            </label>
            <input
              id="prof-username"
              type="text"
              className="form-input"
              placeholder="Contoh: budi.santoso"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label checkout-label-row" htmlFor="prof-company">
              <span>Perusahaan <small className="checkout-optional">(Default: PT BMT)</small></span>
              {!showCompanyInput && (
                <button
                  type="button"
                  className="customer-auth-link-btn"
                  onClick={() => setShowCompanyInput(true)}
                >
                  Ubah perusahaan
                </button>
              )}
            </label>
            {showCompanyInput ? (
              <>
                <input
                  id="prof-company"
                  type="text"
                  list="profileCompanyList"
                  className="form-input"
                  placeholder="Kosongkan untuk default PT BMT"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
                <datalist id="profileCompanyList">
                  {PRESET_COMPANIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </>
            ) : (
              <div className="customer-readonly-pill">PT BMT (otomatis)</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-division">
              Divisi / Departemen <span className="req">*</span>
            </label>
            <select
              id="prof-division"
              className="form-input"
              required
              value={division}
              onChange={(e) => setDivision(e.target.value)}
            >
              <option value="">-- Pilih Divisi --</option>
              {managedDivisions.map((d) => (
                <option key={d} value={d}>
                  {d}{isLegacyDivision && d === initialDivision ? ' (Divisi Lama)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prof-location">
              Lokasi Pengantaran Default <span className="checkout-optional">(Opsional)</span>
            </label>
            <input
              id="prof-location"
              type="text"
              list="profileLocationList"
              className="form-input"
              placeholder="Contoh: Office atau Lantai 2 Gedung KD"
              value={defaultLocation}
              onChange={(e) => setDefaultLocation(e.target.value)}
            />
            <datalist id="profileLocationList">
              {PRESET_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          <div className="success-actions-stack">
            <button type="submit" className="customer-submit-btn" disabled={saving}>
              <span>{saving ? 'Menyimpan...' : mode === 'gate' ? 'Simpan & Buka Daftar Menu' : 'Simpan Perubahan Profil'}</span>
            </button>
            {mode === 'modal' && onClose && (
              <button type="button" className="success-btn-secondary" onClick={onClose}>
                Batal
              </button>
            )}
            {mode === 'gate' && onLogout && (
              <button type="button" className="customer-auth-link-btn" onClick={onLogout}>
                Keluar / Ganti Akun ({gateAccountLabel})
              </button>
            )}
          </div>
        </form>

        {mode === 'modal' && (onLinkGoogle || onUpdateEmail || onSetPassword) && (
          <div className="profile-account-access">
            <div className="profile-access-card">
              <div className="profile-access-head">
                <span className="profile-access-head-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </span>
                <div className="profile-access-head-copy">
                  <div className="profile-access-head-top">
                    <span className="profile-access-eyebrow">Akses Login &amp; Tautan Akun</span>
                    <span className={`profile-access-mode-pill${hasGoogleLinked && hasPasswordLogin ? ' is-dual' : ''}`}>
                      {hasGoogleLinked && hasPasswordLogin
                        ? 'Google + Manual'
                        : hasGoogleLinked
                        ? 'Google'
                        : 'Manual'}
                    </span>
                  </div>
                  <p className="profile-access-desc">
                    Hubungkan Google atau email agar akun ini dapat masuk secara fleksibel.
                  </p>
                </div>
              </div>

              {/* 1. Tautan Google Resmi (Supabase Identity Linking) */}
              {onLinkGoogle && (
                <div className="profile-access-item">
                  <div className="profile-access-item-row">
                    <span className="profile-access-item-icon is-google" aria-hidden="true">
                      <GoogleSmallMark />
                    </span>
                    <div className="profile-access-info">
                      <strong>Akun Google</strong>
                      <span>
                        {hasGoogleLinked
                          ? 'Terhubung — bisa masuk langsung 1 klik.'
                          : 'Tautkan untuk login Google & verifikasi email otomatis.'}
                      </span>
                    </div>
                    {hasGoogleLinked ? (
                      <span className="profile-linked-badge">✓ Terhubung</span>
                    ) : (
                      <button
                        type="button"
                        className="profile-google-link-btn"
                        onClick={handleLinkGoogleClick}
                        disabled={googleBusy}
                      >
                        <span>{googleBusy ? 'Memuat...' : 'Hubungkan'}</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* 2. Email Akun (Opsional untuk akun manual / lupa password) */}
              {onUpdateEmail && (
                <div className="profile-access-item">
                  <div className="profile-access-label-row">
                    <div className="profile-access-label-left">
                      <span className="profile-access-item-icon is-mail" aria-hidden="true">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="5" width="18" height="14" rx="2.5" />
                          <path d="m4 7 8 6 8-6" />
                        </svg>
                      </span>
                      <div className="profile-access-info">
                        <strong>Email Akun</strong>
                        <span>
                          {verifiedRealEmail
                            ? 'Dipakai untuk login email & lupa password.'
                            : 'Opsional — tambahkan untuk pemulihan kata sandi.'}
                        </span>
                      </div>
                    </div>
                    {verifiedRealEmail && !showEmailEditor ? (
                      <button
                        type="button"
                        className="profile-text-action-btn"
                        onClick={() => setShowEmailEditor(true)}
                      >
                        Ganti
                      </button>
                    ) : !verifiedRealEmail ? (
                      <span className="profile-optional-tag">Belum diisi</span>
                    ) : null}
                  </div>

                  {verifiedRealEmail && !showEmailEditor ? (
                    <div className="profile-email-verified-bar">
                      <span className="profile-email-verified-dot" aria-hidden="true" />
                      <span className="profile-email-verified-text">{verifiedRealEmail}</span>
                    </div>
                  ) : (
                    <form onSubmit={handleUpdateEmailSubmit} className="profile-inline-form">
                      <div className="profile-email-input-row">
                        <input
                          type="email"
                          className="form-input profile-email-input"
                          placeholder="youremail@gmail.com"
                          value={accountEmailInput}
                          onChange={(e) => setAccountEmailInput(e.target.value)}
                          required
                        />
                        <button
                          type="submit"
                          className="profile-mini-btn is-primary"
                          disabled={emailBusy}
                        >
                          {emailBusy ? 'Mengirim...' : verifiedRealEmail ? 'Simpan' : 'Tambahkan'}
                        </button>
                      </div>
                      {verifiedRealEmail && (
                        <div className="profile-inline-foot">
                          <button
                            type="button"
                            className="customer-auth-link-btn"
                            onClick={() => {
                              setAccountEmailInput(verifiedRealEmail);
                              setShowEmailEditor(false);
                            }}
                          >
                            Batal ganti email
                          </button>
                        </div>
                      )}
                    </form>
                  )}
                </div>
              )}

              {/* 3. Password Login Manual (untuk pengguna yang awalnya masuk lewat Google) */}
              {onSetPassword && !hasPasswordLogin && (
                <div className="profile-access-item">
                  <div className="profile-access-item-row">
                    <span className="profile-access-item-icon is-lock" aria-hidden="true">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="4" y="11" width="16" height="10" rx="2.5" />
                        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                      </svg>
                    </span>
                    <div className="profile-access-info">
                      <strong>Password Login Manual</strong>
                      <span>Aktifkan agar bisa masuk memakai Nama Pengguna / Email.</span>
                    </div>
                    {!showPasswordEditor && (
                      <button
                        type="button"
                        className="profile-text-action-btn"
                        onClick={() => setShowPasswordEditor(true)}
                      >
                        Atur
                      </button>
                    )}
                  </div>

                  {showPasswordEditor && (
                    <form onSubmit={handleSetPasswordSubmit} className="profile-inline-form is-password-form">
                      <div className="profile-password-grid">
                        <input
                          type="password"
                          className="form-input profile-email-input"
                          placeholder="Password baru (min. 6)"
                          minLength={6}
                          value={newManualPassword}
                          onChange={(e) => setNewManualPassword(e.target.value)}
                          required
                        />
                        <input
                          type="password"
                          className="form-input profile-email-input"
                          placeholder="Ulangi password"
                          minLength={6}
                          value={confirmManualPassword}
                          onChange={(e) => setConfirmManualPassword(e.target.value)}
                          required
                        />
                      </div>
                      <div className="profile-inline-actions">
                        <button
                          type="submit"
                          className="profile-mini-btn is-primary"
                          disabled={passwordBusy}
                        >
                          {passwordBusy ? 'Menyimpan...' : 'Simpan Password'}
                        </button>
                        <button
                          type="button"
                          className="profile-mini-btn"
                          onClick={() => {
                            setNewManualPassword('');
                            setConfirmManualPassword('');
                            setShowPasswordEditor(false);
                          }}
                        >
                          Batal
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (mode === 'modal') {
    return (
      <div className="modal-overlay success-modal-overlay" onClick={onClose}>
        {card}
      </div>
    );
  }

  return <ServerHandTicketStage phase={gatePhase}>{card}</ServerHandTicketStage>;
}
