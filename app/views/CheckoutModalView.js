'use client';

import React from 'react';
import { formatRupiah, PRESET_COMPANIES, PRESET_DIVISIONS, PRESET_LOCATIONS } from '../models/initialData';
import MenuCategoryIcon from './MenuCategoryIcon';
import HeritageUiIcon from './HeritageUiIcon';

export default function CheckoutModalView({
  isOpen,
  onClose,
  orderMode,
  activeSelectedDay,
  todayDateStr,
  tomorrowDateStr,
  customDateStr,
  cartSummary,
  formData,
  setFormData,
  onSubmitOrder,
  isSubmitting,
  checkoutError,
  availableCompanies,
  availableDivisions,
  availableLocations,
  customerProfile = null,
  onOpenProfileModal
}) {
  if (!isOpen) return null;

  const hasVerifiedProfile = Boolean(customerProfile?.profile_completed);

  const isCash = (formData.paymentMethod || 'Kasbon') === 'Cash';
  const activeDateLabel =
    orderMode === 'today'
      ? todayDateStr
      : orderMode === 'tomorrow'
      ? tomorrowDateStr
      : customDateStr;

  return (
    <div className="modal-overlay checkout-modal-overlay" onClick={onClose}>
      <div className="modal-sheet checkout-modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header checkout-modal-header">
          <div className="checkout-header-group">
            <span className="checkout-header-icon" aria-hidden="true">
              <HeritageUiIcon name="cloche" size={21} onDark />
            </span>
            <div>
              <span className="checkout-header-eyebrow">Ogi Resto &middot; Pengantaran {activeSelectedDay}</span>
              <h2 className="modal-title checkout-modal-title">Konfirmasi Pesanan</h2>
            </div>
          </div>
          <button className="modal-close checkout-modal-close" onClick={onClose} type="button" aria-label="Tutup konfirmasi pesanan">
            ×
          </button>
        </div>

        <div className="modal-body">
          {checkoutError && <p role="alert" className="notice notice-error">{checkoutError}</p>}

          {/* Review Pesanan */}
          <div className="review-box checkout-review-box">
            <div className="checkout-review-head">
              <span className="checkout-review-mode heritage-label-with-icon">
                <HeritageUiIcon
                  name={orderMode === 'today' ? 'today' : orderMode === 'tomorrow' ? 'tomorrow' : 'calendar'}
                  size={15}
                />
                <span>
                  {orderMode === 'today'
                    ? 'Pesan Hari Ini · '
                    : orderMode === 'tomorrow'
                    ? 'Pre-Order Besok · '
                    : 'Pre-Order · '}
                  <strong>{activeSelectedDay}</strong>
                </span>
              </span>
              <span className="checkout-review-date">{activeDateLabel}</span>
            </div>

            <div className="checkout-review-items">
              {cartSummary.itemsList.map((item) => (
                <div key={item.id} className="review-item checkout-review-item">
                  <div className="checkout-review-dish">
                    <span className="checkout-review-dish-icon" aria-hidden="true">
                      <MenuCategoryIcon category={item.category} itemName={item.name} size={20} />
                    </span>
                    <span className="checkout-review-dish-name">
                      {item.name} <strong className="checkout-review-qty">&times;{item.qty}</strong>
                    </span>
                  </div>
                  <span className="checkout-review-subtotal">{formatRupiah(item.subtotal, true)}</span>
                </div>
              ))}
            </div>

            <div className="review-total checkout-review-total">
              <span>Total Tagihan ({cartSummary.totalItems} porsi)</span>
              <strong>{formatRupiah(cartSummary.totalPrice)}</strong>
            </div>
          </div>

          {/* Form Data Diri */}
          <form id="orderForm" onSubmit={onSubmitOrder}>
            {hasVerifiedProfile ? (
              <div className="checkout-verified-profile">
                <div className="checkout-verified-profile-head">
                  <div>
                    <span className="checkout-verified-eyebrow">Identitas Pemesan (Otomatis dari Profil)</span>
                    <strong>{customerProfile.full_name}</strong>
                    <span className="checkout-verified-meta">
                      {customerProfile.company || 'PT BMT'} &middot; Divisi {customerProfile.division}
                    </span>
                  </div>
                  {onOpenProfileModal && (
                    <button
                      type="button"
                      className="customer-auth-link-btn is-primary"
                      onClick={onOpenProfileModal}
                    >
                      Ubah profil
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* 1. Nama Lengkap */}
                <div className="form-group">
                  <label className="form-label">
                    Nama Lengkap <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="Contoh: Budi Santoso"
                    value={formData.userName}
                    onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                  />
                </div>

                {/* 2. Perusahaan */}
                <div className="form-group">
                  <label className="form-label">
                    Perusahaan <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    list="companyList"
                    className="form-input"
                    placeholder="Pilih dari daftar atau ketik nama perusahaan..."
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                  <datalist id="companyList">
                    {(availableCompanies || PRESET_COMPANIES).map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                {/* 3. Divisi / Departemen */}
                <div className="form-group">
                  <label className="form-label">
                    Divisi / Departemen <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    list="divisionList"
                    className="form-input"
                    placeholder="Pilih dari daftar atau ketik divisi..."
                    value={formData.division}
                    onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                  />
                  <datalist id="divisionList">
                    {(availableDivisions || PRESET_DIVISIONS).map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </div>
              </>
            )}

            {/* 1. Metode Pembayaran (Default Kasbon) — langsung terlihat di atas Lokasi Pengantaran */}
            <div className="form-group checkout-payment-group is-top-priority">
              <label className="form-label checkout-label-row">
                <span className="heritage-label-with-icon">
                  <HeritageUiIcon name="wallet" size={15} />
                  <span>Metode Pembayaran <span className="req">*</span></span>
                </span>
                <span className={`checkout-payment-pill ${isCash ? 'is-cash' : 'is-kasbon'}`}>
                  {isCash ? '✓ Cash / Transfer' : '✓ Dicatat Kasbon'}
                </span>
              </label>

              <div className="checkout-payment-segmented">
                <button
                  type="button"
                  className={`checkout-payment-opt ${!isCash ? 'is-active is-kasbon' : ''}`}
                  aria-pressed={!isCash}
                  onClick={() => setFormData({ ...formData, paymentMethod: 'Kasbon' })}
                >
                  <span className="checkout-payment-emoji" aria-hidden="true">
                    <HeritageUiIcon name="kasbon" size={20} />
                  </span>
                  <div className="checkout-payment-copy">
                    <strong>Kasbon</strong>
                    <small>Bayar Nanti</small>
                  </div>
                </button>

                <button
                  type="button"
                  className={`checkout-payment-opt ${isCash ? 'is-active is-cash' : ''}`}
                  aria-pressed={isCash}
                  onClick={() => setFormData({ ...formData, paymentMethod: 'Cash' })}
                >
                  <span className="checkout-payment-emoji" aria-hidden="true">
                    <HeritageUiIcon name="cash" size={20} />
                  </span>
                  <div className="checkout-payment-copy">
                    <strong>Cash / Transfer</strong>
                    <small>Bayar Sekarang</small>
                  </div>
                </button>
              </div>

              {!isCash ? (
                <div className="checkout-payment-hint is-kasbon heritage-hint-with-icon">
                  <span className="heritage-hint-icon" aria-hidden="true">
                    <HeritageUiIcon name="info" size={15} />
                  </span>
                  <span>Otomatis dicatat ke tagihan kasbon bulanan Anda.</span>
                </div>
              ) : (
                <div className="checkout-payment-hint is-cash heritage-hint-with-icon">
                  <span className="heritage-hint-icon" aria-hidden="true">
                    <HeritageUiIcon name="tip" size={15} />
                  </span>
                  <span>Setelah pesan, Nomor Rekening &amp; format bukti transfer WhatsApp akan muncul otomatis.</span>
                </div>
              )}
            </div>

            {/* 2. Lokasi Makanan */}
            <div className="form-group">
              <label className="form-label">
                Lokasi Pengantaran Makanan <span className="req">*</span>
              </label>
              <input
                type="text"
                required
                list="locationList"
                className="form-input"
                placeholder="Pilih dari daftar atau ketik lokasi..."
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
              <datalist id="locationList">
                {(availableLocations || PRESET_LOCATIONS).map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>

            {/* 3. Catatan / Request Khusus */}
            <div className="form-group">
              <label className="form-label checkout-label-row">
                <span className="heritage-label-with-icon">
                  <HeritageUiIcon name="note" size={15} />
                  <span>Catatan / Request Khusus</span>
                </span>
                <span className="checkout-optional">(Opsional)</span>
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="Contoh: ayam bagian dada, sambal dipisah"
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </form>
        </div>

        <div className="modal-footer checkout-modal-footer">
          <button
            type="submit"
            form="orderForm"
            className="btn-primary checkout-submit-btn"
            disabled={isSubmitting || cartSummary.totalItems === 0}
          >
            {isSubmitting
              ? 'Memproses Pesanan...'
              : `✓ Pesan ${isCash ? 'Cash / Transfer' : 'Kasbon'} · ${formatRupiah(cartSummary.totalPrice)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
