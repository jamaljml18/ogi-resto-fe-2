'use client';
import AdminTableViewport from './AdminTableViewport';

import { useEffect, useRef } from 'react';
import { formatRupiah } from '../../models/initialData';
import { dateLabel } from '../../models/dateModel';

export default function AdminWaitingPaymentsView({
  waitingPayments, waitingLoading, waitingError, waitingPage, setWaitingPage, waitingHasMore,
  waitingAutoConfirm = false, waitingAutoConfirmBusy = false, toggleWaitingAutoConfirm,
  waitingPending, waitingConfirmation, waitingActionError, requestWaitingPaymentAction,
  confirmWaitingPaymentAction, cancelWaitingPaymentAction, refreshWaitingPayments
}) {
  const confirmBox = useRef(null);
  useEffect(() => { if (waitingConfirmation) confirmBox.current?.focus(); }, [waitingConfirmation]);
  return (
    <section>
      <div className="schedule-hero-banner">
        <div className="schedule-hero-title">
          <h3>Menunggu Pembayaran</h3>
          <p>
            {waitingAutoConfirm
              ? 'Mode otomatis aktif: pesanan Cash / Transfer baru langsung dikonfirmasi lunas dan masuk ke Riwayat Pesanan tanpa menunggu Bot WA.'
              : 'Pesanan Cash / Transfer masuk ke riwayat pesanan setelah tombol Bayar atau laporan pembayaran yang cocok dikonfirmasi.'}
          </p>
        </div>
        <button type="button" className="btn-outline-admin" onClick={refreshWaitingPayments} disabled={waitingPending}>Muat Ulang</button>
      </div>
      <div className={'waiting-auto-toggle-card' + (waitingAutoConfirm ? ' is-auto' : '')}>
        <div className="waiting-auto-toggle-lead">
          <div className={'waiting-auto-icon-box ' + (waitingAutoConfirm ? 'is-auto' : 'is-manual')} aria-hidden="true">
            {waitingAutoConfirm ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            )}
          </div>
          <div className="waiting-auto-toggle-copy">
            <div className="waiting-auto-toggle-heading">
              <h4>Konfirmasi Pembayaran Otomatis</h4>
              <span className={'waiting-auto-status-pill ' + (waitingAutoConfirm ? 'is-auto' : 'is-manual')}>
                <span className="waiting-auto-status-dot" aria-hidden="true" />
                {waitingAutoConfirm ? 'Otomatis Aktif' : 'Mode Manual / Bot WA'}
              </span>
            </div>
            <p className="waiting-auto-toggle-desc">
              {waitingAutoConfirm
                ? 'Setiap pesanan Cash / Transfer langsung dikonfirmasi lunas dan masuk ke Riwayat Pesanan tanpa menunggu Bot WA.'
                : 'Pesanan Cash / Transfer menunggu konfirmasi manual lewat tombol Bayar atau otomatis dari Bot WA.'}
            </p>
            <p className="waiting-auto-toggle-hint">
              {waitingAutoConfirm
                ? 'Cocok saat Bot WA sedang perbaikan — matikan kembali bila Bot WA sudah aktif normal.'
                : 'Default aman saat Bot WA aktif — nyalakan jika Bot WA sedang tidak berjalan atau dalam perbaikan.'}
            </p>
          </div>
        </div>
        <div className={'waiting-auto-toggle-control' + (waitingAutoConfirm ? ' is-auto' : '')}>
          <div className="waiting-auto-switch-meta">
            <span className="waiting-auto-switch-kicker">Mode</span>
            <span className="waiting-auto-switch-label">
              {waitingAutoConfirmBusy
                ? 'Menyimpan...'
                : waitingAutoConfirm
                  ? 'Otomatis'
                  : 'Manual'}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={waitingAutoConfirm}
            aria-label="Konfirmasi pembayaran otomatis tanpa Bot WhatsApp"
            className={'waiting-auto-switch' + (waitingAutoConfirm ? ' is-on' : '')}
            disabled={waitingPending || waitingAutoConfirmBusy || waitingLoading}
            onClick={() => toggleWaitingAutoConfirm?.(!waitingAutoConfirm)}
          >
            <span className="waiting-auto-switch-thumb" aria-hidden="true" />
          </button>
        </div>
      </div>
      {waitingConfirmation && <div ref={confirmBox} tabIndex={-1}
        className={'waiting-payment-confirm' + (waitingConfirmation.action === 'delete' ? ' is-delete' : '')}>
        <div>
          <h4>{waitingConfirmation.action === 'pay' ? 'Konfirmasi pembayaran pesanan ini?' : 'Hapus pesanan menunggu ini?'}</h4>
          <p><strong>{waitingConfirmation.order.user_name}</strong> · {waitingConfirmation.order.order_number}</p>
          <p>{waitingConfirmation.action === 'pay'
            ? 'Pastikan pembayaran sudah diterima. Pesanan akan dipindahkan ke Riwayat Pesanan & Laporan CSV.'
            : 'Pesanan akan dihapus dari daftar menunggu dan tidak masuk ke riwayat pesanan.'}</p>
        </div>
        <div className="payment-history-row-actions">
          <button type="button" className="admin-row-action btn-outline-admin" onClick={cancelWaitingPaymentAction} disabled={waitingPending}>Batal</button>
          <button type="button" className={'admin-row-action ' + (waitingConfirmation.action === 'pay' ? 'admin-row-action-edit' : 'admin-row-action-delete')}
            onClick={confirmWaitingPaymentAction} disabled={waitingPending}>
            {waitingPending ? 'Memproses...' : waitingConfirmation.action === 'pay' ? 'Bayar' : 'Hapus'}
          </button>
        </div>
      </div>}
      {(waitingError || waitingActionError) && <p className="payment-history-error" role="alert">{waitingActionError || waitingError}</p>}
      <AdminTableViewport aria-busy={waitingLoading} label="Tabel menunggu pembayaran">
        <table className="admin-table waiting-payments-table">
          <thead><tr>{['No. Pesanan', 'Pemesan', 'Jadwal Pengantaran', 'Kantor & Lokasi', 'Menu & Catatan', 'Total', 'Aksi'].map(label => <th key={label}>{label}</th>)}</tr></thead>
          <tbody>
            {waitingLoading ? <tr><td colSpan={7} className="admin-table-empty-cell">Memuat pesanan menunggu...</td></tr> :
              !waitingPayments.length ? <tr><td colSpan={7} className="admin-table-empty-cell">Belum ada pesanan yang menunggu konfirmasi pembayaran.</td></tr> :
                waitingPayments.map(order => <tr key={order.order_number}>
                  <td><strong className="order-reference">{order.order_number}</strong><span className="waiting-payment-badge">Menunggu pembayaran</span></td>
                  <td><strong>{order.user_name}</strong><div className="order-secondary-text">Divisi: {order.division}</div></td>
                  <td>{dateLabel(order.order_date, true)}<div className="order-secondary-text">{order.order_day}</div></td>
                  <td><span className="order-company-badge">{order.company}</span><div className="order-location">{order.location}</div></td>
                  <td><ul className="order-menu-list">{(order.items || []).filter(item => item && !item._meta).map((item, index) => {
                    const qty = Number(item.qty) || 1;
                    const isMultiQty = qty > 1;
                    return (
                      <li key={index} className={isMultiQty ? 'order-menu-row is-multi-qty' : 'order-menu-row'}>
                        <span className="order-menu-name">{item.name}</span>
                        <span
                          className={'order-menu-quantity' + (isMultiQty ? ' is-multi-qty' : '')}
                          title={isMultiQty ? `Perhatian: ${qty} porsi` : '1 porsi'}
                          aria-label={`${qty} porsi`}
                        >
                          ×{qty}
                        </span>
                      </li>
                    );
                  })}</ul>
                    {order.notes && <p className="waiting-payment-notes">Catatan: {order.notes}</p>}</td>
                  <td><strong className="order-amount">{formatRupiah(order.total_price)}</strong></td>
                  <td><div className="payment-history-row-actions waiting-payment-actions">
                    <button type="button" className="admin-row-action admin-row-action-pay" disabled={waitingPending}
                      onClick={() => requestWaitingPaymentAction(order, 'pay')} aria-label={'Bayar pesanan ' + order.user_name}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7" /></svg>
                      <span>Bayar</span>
                    </button>
                    <button type="button" className="admin-row-action admin-row-action-delete" disabled={waitingPending}
                      onClick={() => requestWaitingPaymentAction(order, 'delete')} aria-label={'Hapus pesanan ' + order.user_name}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-14" /></svg>
                      <span>Hapus</span>
                    </button>
                  </div></td>
                </tr>)}
          </tbody>
        </table>
      </AdminTableViewport>
      <div className="payment-history-pagination">
        <button type="button" className="btn-outline-admin" disabled={waitingPage <= 1 || waitingLoading || waitingPending}
          onClick={() => setWaitingPage(page => page - 1)}>Sebelumnya</button>
        <span>Halaman {waitingPage}</span>
        <button type="button" className="btn-outline-admin" disabled={!waitingHasMore || waitingLoading || waitingPending}
          onClick={() => setWaitingPage(page => page + 1)}>Berikutnya</button>
      </div>
    </section>
  );
}
