'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { PRESET_COMPANIES, PRESET_DIVISIONS, PRESET_LOCATIONS } from '../models/initialData';
import OgiLogo from './OgiLogo';
import ServerHandTicketStage from './ServerHandTicketStage';

export default function CustomerProfileModalView({
  mode = 'gate', // 'gate' (Lengkapi Profil wajib) | 'modal' (Ubah Profil)
  customer,
  authMeta,
  divisions = [],
  onSave,
  onClose,
  onLogout
}) {
  const initialName = customer?.full_name || authMeta?.suggested_name || '';
  const initialUsername = customer?.username || authMeta?.suggested_username || '';
  const initialCompany = customer?.company || 'PT BMT';
  const initialDivision = customer?.division || '';
  const initialLocation = customer?.default_location || '';

  const [fullName, setFullName] = useState(initialName);
  const [username, setUsername] = useState(initialUsername);
  const [company, setCompany] = useState(initialCompany);
  const [showCompanyInput, setShowCompanyInput] = useState(initialCompany !== 'PT BMT');
  const [division, setDivision] = useState(initialDivision);
  const [defaultLocation, setDefaultLocation] = useState(initialLocation);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [presentDone, setPresentDone] = useState(mode === 'modal');
  const [takingTicket, setTakingTicket] = useState(false);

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
    setError('');
    if (!fullName.trim()) {
      setError('Nama lengkap wajib diisi.');
      return;
    }
    if (!division.trim()) {
      setError('Divisi wajib dipilih.');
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
      setError(err?.message || 'Gagal menyimpan profil pelanggan.');
    } finally {
      setSaving(false);
    }
  }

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
                Keluar / Ganti Akun ({customer?.email || authMeta?.email || ''})
              </button>
            )}
          </div>
        </form>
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
