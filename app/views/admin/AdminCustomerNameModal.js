'use client';
import { useEffect, useRef } from 'react';

export default function AdminCustomerNameModal({
  title = 'Edit Nama Pelanggan',
  eyebrow = 'Edit identitas',
  description = '',
  metaLeft = '',
  metaRight = '',
  value = '',
  originalValue = '',
  saving = false,
  error = '',
  helperText = '',
  onChange,
  onClose,
  onSave
}) {
  const inputRef = useRef(null);
  const trimmed = String(value ?? '').trim();
  const originalTrimmed = String(originalValue ?? '').trim();
  const changed = trimmed !== originalTrimmed;
  const validationError = !trimmed
    ? 'Nama pelanggan wajib diisi.'
    : trimmed.length > 255
      ? 'Nama pelanggan maksimal 255 karakter.'
      : '';

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();
    inputRef.current?.select?.();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, []);

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (!saving) onClose();
    }
  }

  return (
    <div className="modal-overlay order-editor-overlay" onKeyDown={handleKeyDown}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-name-modal-heading"
        className="order-editor-dialog customer-name-modal-dialog"
      >
        <header className="order-editor-header">
          <div>
            <p>{eyebrow}</p>
            <h2 id="customer-name-modal-heading">{title}</h2>
          </div>
          <button
            type="button"
            className="order-editor-close"
            disabled={saving}
            onClick={onClose}
            aria-label="Tutup dialog edit nama"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <form onSubmit={onSave} className="order-editor-form" noValidate>
          <div className="order-editor-body" aria-busy={saving}>
            {description && <p className="customer-name-modal-desc">{description}</p>}

            <div className="order-editor-customer">
              {(metaLeft || metaRight) && (
                <div className="order-editor-customer-meta">
                  <span>{metaLeft}</span>
                  {metaRight && <span className="order-editor-number">{metaRight}</span>}
                </div>
              )}
              <label className="order-editor-customer-field">
                <span className="order-editor-customer-label">
                  <span>Nama Pelanggan</span>
                  {changed && <span className="order-editor-name-badge">Diubah</span>}
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  className="form-input"
                  required
                  maxLength={255}
                  disabled={saving}
                  value={value}
                  placeholder="Masukkan nama lengkap pelanggan"
                  onChange={(event) => onChange(event.target.value)}
                />
              </label>
            </div>

            {helperText && <p className="customer-name-modal-helper">{helperText}</p>}
            {validationError && <p className="order-editor-missing" role="status">{validationError}</p>}
            {error && (
              <div className="order-editor-error" role="alert">
                <p>{error}</p>
              </div>
            )}
          </div>

          <footer className="order-editor-footer">
            <div className="order-editor-actions customer-name-modal-actions">
              <button type="button" className="btn-outline-admin" disabled={saving} onClick={onClose}>
                Batal
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={saving || Boolean(validationError) || !changed}
              >
                {saving ? 'Menyimpan...' : 'Simpan Nama'}
              </button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}
