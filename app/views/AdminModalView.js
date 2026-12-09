'use client';

import React, { useId, useRef } from 'react';
import AdminScheduleView from './admin/AdminScheduleView';
import AdminOrdersView from './admin/AdminOrdersView';
import AdminOrderEditor from './admin/AdminOrderEditor';
import AdminWaitingPaymentsView from './admin/AdminWaitingPaymentsView';
import AdminPaymentHistoryView from './admin/AdminPaymentHistoryView';
import AdminKasbonView from './admin/AdminKasbonView';
import AdminLoginView from './admin/AdminLoginView';
import AdminEditMenuView from './admin/AdminEditMenuView';
import AdminAddMenuView from './admin/AdminAddMenuView';
import AdminMlInsightsView from './admin/AdminMlInsightsView';
import OgiLogo from './OgiLogo';
import OgiToastBanner from './OgiToastBanner';

export default function AdminModalView(props) {
  const {
    isOpen,
    onClose,
    standalone = false,
    isAdminLoggedIn,
    clockTime,
    onAdminLogout,
    adminActiveTab,
    setAdminActiveTab,
    adminAllMenus,
    showAddMenuModal,
    showEditMenuModal,
    editingMenuForm,
    ordersHistory,
    monthlyKasbonMatrix,
    adminToast
  } = props;
  const mobileNavigationId = useId();
  const portal = useRef(null);
  const workspace = useRef(null);

  function selectMobilePage(event) {
    setAdminActiveTab(event.target.value);
    if (portal.current) portal.current.scrollTop = 0;
    if (workspace.current) workspace.current.scrollTop = 0;
  }

  if (!isOpen) return null;

  return (
    <>
      {/* Toast Notification */}
      <OgiToastBanner message={adminToast} />

      {/* LOGIN MODAL (JIKA BELUM LOGIN) */}
      {!isAdminLoggedIn ? (
        <AdminLoginView {...props} standalone={standalone} />
      ) : (
        /* WORKSPACE PANEL ADMIN (JIKA SUDAH LOGIN) */
        <div className={`admin-portal-overlay${standalone ? ' is-standalone' : ''}`}>
          <div ref={portal} className="admin-portal-window">
            {/* EXECUTIVE HERITAGE TOP NAVIGATION HEADER */}
            <header className="admin-top-header">
              <div className="admin-top-pattern" aria-hidden="true" />
              <div className="admin-brand-group">
                <div className="admin-brand-icon ogi-logo-host" aria-hidden="true">
                  <OgiLogo />
                </div>
                <div className="admin-brand-text">
                  <h2>
                    Ogi Resto <span className="admin-role-badge">Admin</span>
                  </h2>
                  <div className="admin-status-indicator">
                    <span className="admin-status-dot"></span>
                    <span>Dapur Aktif</span>
                  </div>
                </div>
              </div>

              <div className="admin-center-widget">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{clockTime}</span>
              </div>

              <div className="admin-top-actions">
                <button
                  type="button"
                  className="admin-btn-preview"
                  onClick={onClose}
                  title="Tinjau tampilan menu yang dilihat pelanggan"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <span className="btn-label-text">Menu Pelanggan</span>
                </button>
                <button
                  type="button"
                  className="admin-btn-logout"
                  onClick={onAdminLogout}
                  title="Keluar dari akun admin"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <path d="m16 17 5-5-5-5M21 12H9" />
                  </svg>
                  <span className="btn-label-text">Keluar</span>
                </button>
                <button
                  type="button"
                  className="admin-btn-close"
                  onClick={standalone ? onAdminLogout : onClose}
                  title={standalone ? 'Keluar ke Halaman Login Admin' : 'Tutup Panel Admin'}
                  aria-label={standalone ? 'Keluar ke Halaman Login Admin' : 'Tutup Panel Admin'}
                >
                  ×
                </button>
              </div>
            </header>

            {/* SECONDARY NAVIGATION & TAB CONTROLS */}
            <nav className="admin-tab-nav" aria-label="Navigasi Halaman Admin">
              <div className="admin-mobile-navigation">
                <label htmlFor={mobileNavigationId}>Halaman admin</label>
                <select id={mobileNavigationId} value={adminActiveTab} onChange={selectMobilePage}>
                  <option value="schedule">Menu &amp; Jadwal Mingguan ({adminAllMenus.length})</option>
                  <option value="orders">Riwayat Pesanan &amp; CSV ({ordersHistory.length})</option>
                  <option value="waiting">Menunggu Pembayaran</option>
                  <option value="kasbon">Kasbon Bulanan ({monthlyKasbonMatrix?.usersWithKasbonCount || 0})</option>
                  <option value="payments">Riwayat Pembayaran</option>
                  <option value="ml">Analitik ML (RFM &amp; Rekomendasi)</option>
                </select>
              </div>

              <div className="admin-pill-tabs">
                <button
                  type="button"
                  className={`admin-pill-tab ${adminActiveTab === 'schedule' ? 'active' : ''}`}
                  aria-current={adminActiveTab === 'schedule' ? 'page' : undefined}
                  title="Manajemen Menu & Jadwal Mingguan"
                  onClick={() => setAdminActiveTab('schedule')}
                >
                  <span className="admin-pill-label">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="18" rx="2.5" />
                      <path d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                    <span>Menu &amp; Jadwal</span>
                  </span>
                  <span className="admin-tab-count">{adminAllMenus.length}</span>
                </button>

                <button
                  type="button"
                  className={`admin-pill-tab ${adminActiveTab === 'orders' ? 'active' : ''}`}
                  aria-current={adminActiveTab === 'orders' ? 'page' : undefined}
                  title="Riwayat Pesanan & Laporan CSV"
                  onClick={() => setAdminActiveTab('orders')}
                >
                  <span className="admin-pill-label">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                      <rect x="9" y="3" width="6" height="4" rx="1" />
                      <path d="M9 12h6M9 16h4" />
                    </svg>
                    <span>Pesanan &amp; CSV</span>
                  </span>
                  <span className="admin-tab-count admin-tab-count-emerald">
                    {ordersHistory.length}
                  </span>
                </button>

                <button
                  type="button"
                  className={`admin-pill-tab ${adminActiveTab === 'waiting' ? 'active' : ''}`}
                  aria-current={adminActiveTab === 'waiting' ? 'page' : undefined}
                  title="Menunggu Pembayaran"
                  onClick={() => setAdminActiveTab('waiting')}
                >
                  <span className="admin-pill-label">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                    <span>Menunggu Pembayaran</span>
                  </span>
                </button>

                <button
                  type="button"
                  className={`admin-pill-tab ${adminActiveTab === 'kasbon' ? 'active' : ''}`}
                  aria-current={adminActiveTab === 'kasbon' ? 'page' : undefined}
                  title="Rekap Kasbon Bulanan"
                  onClick={() => setAdminActiveTab('kasbon')}
                >
                  <span className="admin-pill-label">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="5" width="20" height="14" rx="2.5" />
                      <path d="M2 10h20M6 15h4" />
                    </svg>
                    <span>Kasbon Bulanan</span>
                  </span>
                  <span className="admin-tab-count admin-tab-count-gold">
                    {monthlyKasbonMatrix?.usersWithKasbonCount || 0}
                  </span>
                </button>

                <button
                  type="button"
                  className={`admin-pill-tab ${adminActiveTab === 'payments' ? 'active' : ''}`}
                  aria-current={adminActiveTab === 'payments' ? 'page' : undefined}
                  title="Riwayat Pembayaran"
                  onClick={() => setAdminActiveTab('payments')}
                >
                  <span className="admin-pill-label">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 3v18l3-2 3 2 2-2 2 2 3-2 3 2V3l-3 2-3-2-2 2-2-2-3 2-3-2Z" />
                      <path d="M8 9h8M8 13h6" />
                    </svg>
                    <span>Riwayat Pembayaran</span>
                  </span>
                </button>

                <button
                  type="button"
                  className={`admin-pill-tab ${adminActiveTab === 'ml' ? 'active' : ''}`}
                  aria-current={adminActiveTab === 'ml' ? 'page' : undefined}
                  title="Analitik Machine Learning (RFM & Rekomendasi)"
                  onClick={() => setAdminActiveTab('ml')}
                >
                  <span className="admin-pill-label">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 19h16M7 16V9m5 7V5m5 11v-4" />
                    </svg>
                    <span>Analitik ML</span>
                  </span>
                </button>
              </div>
            </nav>

            {/* SCROLLABLE WORKSPACE AREA */}
            <div ref={workspace} className="admin-workspace-area">
              <div key={adminActiveTab} className="admin-tab-panel">
                {adminActiveTab === 'schedule' && <AdminScheduleView {...props} />}
                {adminActiveTab === 'orders' && <AdminOrdersView {...props} />}
                {adminActiveTab === 'payments' && <AdminPaymentHistoryView {...props} />}
                {adminActiveTab === 'waiting' && <AdminWaitingPaymentsView {...props} />}
                {adminActiveTab === 'kasbon' && <AdminKasbonView {...props} />}
                {adminActiveTab === 'ml' && <AdminMlInsightsView authToken={props.adminToken} />}
              </div>
            </div>
          </div>
        </div>
      )}

      {isAdminLoggedIn && props.orderEditor && <AdminOrderEditor {...props} />}

      {/* MODAL EDIT MENU */}
      {showEditMenuModal && editingMenuForm && <AdminEditMenuView {...props} />}

      {/* MODAL TAMBAH MENU BARU */}
      {showAddMenuModal && <AdminAddMenuView {...props} />}
    </>
  );
}
