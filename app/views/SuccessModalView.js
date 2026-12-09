'use client';

import React, { useState } from 'react';
import BankAccountDetails from './BankAccountDetails';
import { formatRupiah } from '../models/initialData';

export default function SuccessModalView({
  isOpen,
  onClose,
  lastSubmittedOrder,
  paymentConfirmed = false
}) {
  const [showBankAccountModal, setShowBankAccountModal] = useState(false);

  if (!isOpen) return null;

  const isKasbon =
    lastSubmittedOrder &&
    (lastSubmittedOrder.payment_method === 'Kasbon' ||
      lastSubmittedOrder.paymentMethod === 'Kasbon');

  const awaitingPayment = !paymentConfirmed && lastSubmittedOrder?.payment_status === 'waiting';

  const notesText =
    lastSubmittedOrder && (lastSubmittedOrder.notes || '');

  return (
    <>
      <div className="modal-overlay success-modal-overlay">
        <div className="modal-sheet success-modal-sheet">
          <div className="success-modal-ribbon" aria-hidden="true" />
          <div className="modal-body success-card">
            <div className="success-emblem-stage">
              <div className="success-confetti" aria-hidden="true">
                <span className="confetti-piece cp-1" />
                <span className="confetti-piece cp-2" />
                <span className="confetti-piece cp-3" />
                <span className="confetti-piece cp-4" />
                <span className="confetti-piece cp-5" />
                <span className="confetti-piece cp-6" />
                <span className="confetti-piece cp-7" />
                <span className="confetti-piece cp-8" />
                <span className="confetti-piece cp-9" />
                <span className="confetti-piece cp-10" />
              </div>
              <div className={`success-icon-wrap success-icon-celebrate${awaitingPayment ? ' is-awaiting' : ''}`}>
                <svg className="success-check-svg" width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                  <path
                    className="success-check-path"
                    d="M9.5 18.8 15.5 24.8 27 12.2"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            <span className="success-eyebrow">
              {awaitingPayment ? 'Menunggu Pembayaran · Ogi Resto' : 'Pesanan Tercatat · Ogi Resto'}
            </span>
            <h2 className="success-title">
              {awaitingPayment ? 'Pesanan Menunggu Pembayaran' : 'Pesanan Berhasil Dikirim!'}
            </h2>
            <p className="success-desc">
              Terima kasih telah memesan makan siang di <strong>Ogi Resto</strong>.
              {awaitingPayment
                ? ' Silakan lakukan pembayaran dan kirim foto bukti transfer ke WhatsApp pribadi (+62 851-8170-0991) untuk menyelesaikan transaksi.'
                : ' Pesanan Anda telah tercatat dan akan disiapkan oleh tim dapur.'}
            </p>

            {lastSubmittedOrder && (
              <div className="success-receipt-card">
                <div className="receipt-row">
                  <span className="receipt-label">No. Transaksi</span>
                  <span className="receipt-val receipt-val-mono">
                    {lastSubmittedOrder.order_number || lastSubmittedOrder.id}
                  </span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Nama Pemesan</span>
                  <span className="receipt-val">{lastSubmittedOrder.userName || lastSubmittedOrder.user_name}</span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Metode Pembayaran</span>
                  <span className="receipt-val">
                    {isKasbon ? (
                      <span className="receipt-method-pill is-kasbon">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="3" y="5" width="18" height="14" rx="2.5" />
                          <path d="M3 10h18M7 15h4" />
                        </svg>
                        Kasbon
                      </span>
                    ) : (
                      <span className="receipt-method-pill is-cash">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
                          <circle cx="12" cy="12" r="2.6" />
                        </svg>
                        Cash / Transfer
                      </span>
                    )}
                  </span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Jadwal Pesanan</span>
                  <span className="receipt-val receipt-val-accent">
                    {lastSubmittedOrder.orderDay || lastSubmittedOrder.order_day || 'Hari Ini'}
                  </span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Tujuan Pengantaran</span>
                  <span className="receipt-val">
                    {lastSubmittedOrder.location} ({lastSubmittedOrder.division})
                  </span>
                </div>
                <div className="receipt-row">
                  <span className="receipt-label">Perusahaan</span>
                  <span className="receipt-val">{lastSubmittedOrder.company}</span>
                </div>

                {notesText ? (
                  <div className="receipt-note-box">
                    <span className="receipt-label">Catatan Khusus</span>
                    <span className="receipt-note-text">&quot;{notesText}&quot;</span>
                  </div>
                ) : null}

                <div className="receipt-divider" />

                <div className="receipt-items-heading">Rincian Menu</div>
                {Array.isArray(lastSubmittedOrder.items) &&
                  lastSubmittedOrder.items
                    .filter((it) => it && !it._meta)
                    .map((item, idx) => (
                      <div key={idx} className="receipt-item-row">
                        <span>
                          {item.name} &times;{item.qty}
                        </span>
                        <span className="receipt-item-price">
                          {formatRupiah(item.subtotal || item.price * item.qty)}
                        </span>
                      </div>
                    ))}

                <div className="receipt-divider" />

                <div className="receipt-row receipt-total-row">
                  <span>Total Pembayaran</span>
                  <span className="receipt-total-amount">
                    {formatRupiah(lastSubmittedOrder.totalPrice || lastSubmittedOrder.total_price)}
                  </span>
                </div>
              </div>
            )}

            <div className="success-actions-stack">
              {/* JIKA CASH: TAMPILKAN TOMBOL BUKA REKENING */}
              {lastSubmittedOrder && !isKasbon && (
                <button
                  type="button"
                  className="success-btn-primary"
                  onClick={() => setShowBankAccountModal(true)}
                >
                  <span className="success-btn-sheen" aria-hidden="true" />
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                    <path d="M2.5 10h19M6.5 15h4" />
                  </svg>
                  <span>Lihat No. Rek</span>
                </button>
              )}

              {/* JIKA KASBON: TAMPILKAN INFO KASBON */}
              {lastSubmittedOrder && isKasbon && (
                <div className="success-kasbon-note">
                  Pesanan ini dicatat sebagai <strong>Kasbon</strong> dan akan direkap pada laporan bulanan.
                </div>
              )}

              <button
                type="button"
                className="success-btn-secondary"
                onClick={() => { setShowBankAccountModal(false); onClose(); }}
              >
                <span>{awaitingPayment ? 'Selesai — Lanjutkan Pembayaran' : 'Selesai & Pesan Lagi'}</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* POPUP MODAL REKENING PEMBAYARAN */}
      {showBankAccountModal && (
        <div
          className="modal-overlay success-bank-overlay"
          onClick={() => setShowBankAccountModal(false)}
        >
          <div
            className="modal-sheet success-bank-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="success-bank-heading"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="success-bank-header">
              <div className="success-bank-pattern" aria-hidden="true" />
              <div className="success-bank-title-group">
                <span className="success-bank-icon" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M3 18h18M12 3 3 8h18l-9-5Z" />
                  </svg>
                </span>
                <div>
                  <h3 id="success-bank-heading">Rekening Pembayaran</h3>
                  <p>Ogi Resto Catering</p>
                </div>
              </div>
              <button
                type="button"
                className="success-bank-close"
                onClick={() => setShowBankAccountModal(false)}
                aria-label="Tutup rekening pembayaran"
              >
                &times;
              </button>
            </header>

            <div className="success-bank-body">
              <div className="success-bank-summary">
                <span className="success-bank-summary-label">Total Pembayaran</span>
                <strong className="success-bank-summary-total">
                  {formatRupiah(lastSubmittedOrder?.totalPrice || lastSubmittedOrder?.total_price || 0)}
                </strong>
                <span className="success-bank-summary-ref">
                  No: {lastSubmittedOrder?.order_number || lastSubmittedOrder?.id}
                </span>
              </div>

              <BankAccountDetails />

              <p className="success-bank-note">
                Transfer ke rekening BCA di atas melalui aplikasi perbankan Anda. Pastikan nama penerima sesuai sebelum mengirim pembayaran.
              </p>

              <button
                type="button"
                className="success-btn-primary"
                onClick={() => setShowBankAccountModal(false)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 12 4.5 4.5L19 7" />
                </svg>
                <span>Selesai</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
