'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import TabletopBackdrop from './TabletopBackdrop';
import FloatingLeavesOverlay from './FloatingLeavesOverlay';
import OgiLogo from './OgiLogo';
import HeaderView from './HeaderView';
import CulinaryHeroView from './CulinaryHeroView';
import WelcomeIntro from './WelcomeIntro';
import OrderModeView from './OrderModeView';
import RecommendationsSectionView from './RecommendationsSectionView';
import MenuCatalogView from './MenuCatalogView';
import CartFloatingBarView from './CartFloatingBarView';
import CheckoutModalView from './CheckoutModalView';
import SuccessModalView from './SuccessModalView';
import PendingPaymentModal from './PendingPaymentModal';
import AdminModalView from './AdminModalView';
import CustomerAuthView from './CustomerAuthView';
import CustomerProfileModalView from './CustomerProfileModalView';
import CustomerOrderHistoryView from './CustomerOrderHistoryView';
import ServerHandTicketStage from './ServerHandTicketStage';


export default function CateringView({presenter, showWelcome = true, adminStandalone = false}) {
  const router = useRouter();
  const [activeView, setActiveView] = useState('menu'); // 'menu' | 'history'
  const [paperTurn, setPaperTurn] = useState('idle');
  const [turnSeq, setTurnSeq] = useState(0);
  const [turnLeafCopy, setTurnLeafCopy] = useState({
    eyebrow: 'Daftar Sajian Harian',
    title: 'Ogi Resto',
    sub: 'Kehangatan Rasa Rumahan · Dikurasi Istimewa'
  });
  const [leavesBreeze, setLeavesBreeze] = useState(false);
  const [arrived, setArrived] = useState(false);
  const paperReadyRef = useRef(false);
  const startWelcomeLeave = useCallback(() => {
    paperReadyRef.current = true;
    setPaperTurn('ready');
  }, []);
  const finishWelcome = useCallback(() => {
    setArrived(true);
    if (paperReadyRef.current) {
      paperReadyRef.current = false;
      setPaperTurn('turning');
      setLeavesBreeze(true);
    } else {
      setPaperTurn('idle');
    }
  }, []);
  const finishPaperTurn = useCallback((event) => {
    if (event && event.target !== event.currentTarget) return;
    setPaperTurn('idle');
  }, []);

  const handleSwitchView = useCallback((nextView) => {
    if (nextView === activeView) return;
    setTurnLeafCopy(
      nextView === 'history'
        ? {
            eyebrow: 'Buku Catatan Pelanggan',
            title: 'Riwayat Pesanan',
            sub: 'Rekap Kasbon · Transaksi Harian'
          }
        : {
            eyebrow: 'Daftar Sajian Harian',
            title: 'Ogi Resto',
            sub: 'Kehangatan Rasa Rumahan · Dikurasi Istimewa'
          }
    );
    setActiveView(nextView);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      if (!reduced) {
        setTurnSeq((seq) => seq + 1);
        setPaperTurn('turning');
      }
    }
  }, [activeView]);

  const handleToggleHistoryView = useCallback(() => {
    handleSwitchView(activeView === 'history' ? 'menu' : 'history');
  }, [activeView, handleSwitchView]);
  useEffect(() => {
    if (paperTurn !== 'turning') return;
    const timer = setTimeout(() => setPaperTurn('idle'), 1180);
    return () => clearTimeout(timer);
  }, [paperTurn]);
  useEffect(() => {
    if (!leavesBreeze) return;
    const timer = setTimeout(() => setLeavesBreeze(false), 2050);
    return () => clearTimeout(timer);
  }, [leavesBreeze]);
  const hasCart = presenter.cartSummary?.totalItems > 0;
  const customerAuth = presenter.customerAuth;
  const authStatus = customerAuth?.status || 'disabled';
  const showAuthGate = showWelcome && customerAuth?.authEnabled && authStatus !== 'ready';

  if (adminStandalone) {
    const handleExitAdminRoute = () => {
      router.replace('/');
    };

    return (
      <main className="dining-table-surface customer-auth-table-shell admin-ogi-shell">
        <TabletopBackdrop />
        <AdminModalView
          {...presenter}
          standalone
          onClose={handleExitAdminRoute}
          isOpen={true}
          onAdminLogin={presenter.handleAdminLogin}
          onAdminLogout={presenter.handleAdminLogout}
          onSaveSchedules={presenter.handleSaveSchedules}
          onToggleMenuDayAvailability={presenter.toggleMenuDayAvailability}
          onBulkToggleDay={presenter.handleBulkToggleDay}
          onAddNewMenu={presenter.handleAddNewMenu}
          onOpenEditModal={presenter.handleOpenEditModal}
          onSaveEditedMenu={presenter.handleSaveEditedMenu}
          onDeleteMenu={presenter.handleDeleteMenu}
          onResetOrdersFilter={presenter.handleResetOrdersFilter}
          onExportCsv={presenter.handleExportCsv}
          onExportKasbonCsv={presenter.handleExportKasbonCsv}
          onToggleKasbonPayment={presenter.handleToggleKasbonPayment}
        />
      </main>
    );
  }

  if (showAuthGate) {
    return (
      <>
        {showWelcome && !arrived && (
          <WelcomeIntro onLeaveStart={startWelcomeLeave} onComplete={finishWelcome} />
        )}
        {authStatus === 'checking' && (
          <ServerHandTicketStage phase="idle">
            <div className="customer-auth-card is-ticket" aria-busy="true">
              <div className="success-modal-ribbon" aria-hidden="true" />
              <div className="customer-auth-body">
                <div className="customer-auth-brand">
                  <span className="customer-auth-logo"><OgiLogo /></span>
                  <div>
                    <span className="customer-auth-eyebrow">Ogi Resto</span>
                    <h1>Memeriksa Sesi Login...</h1>
                  </div>
                </div>
                <p className="customer-auth-subtitle">
                  Mohon tunggu sebentar, kami sedang memeriksa status akun Anda.
                </p>
              </div>
            </div>
          </ServerHandTicketStage>
        )}
        {authStatus === 'error' && (<div role="alert" className="customer-auth-card"><p>{customerAuth.sessionNotice}</p><button type="button" onClick={() => customerAuth.reloadSession()}>Coba kembali</button></div>)}
        {authStatus === 'unauthenticated' && (
          <CustomerAuthView
            introFinished={arrived}
            sessionNotice={customerAuth.sessionNotice}
            onAuthenticated={(token) => customerAuth.reloadSession(token)}
          />
        )}
        {authStatus === 'incomplete_profile' && (
          <CustomerProfileModalView
            mode="gate"
            customer={customerAuth.customer}
            authMeta={customerAuth.authMeta}
            divisions={customerAuth.divisions}
            onSave={customerAuth.handleSaveProfile}
            onLogout={customerAuth.handleLogout}
          />
        )}
      </>
    );
  }

  return (
    <div className="dining-table-surface">
      <TabletopBackdrop />
      <FloatingLeavesOverlay active={showWelcome && leavesBreeze} />
      <div className={'menu-book-stage' + (showWelcome && arrived ? ' customer-arrived-book' : '')}>
      {/* Wide-screen hardcover menu book physical craft accents (decorative only) */}
      <div className="menu-book-craft" aria-hidden="true">
        <span className="book-leather-stitch" />
        <span className="book-spine-fillet" />
        <span className="book-headband book-headband-top" />
        <span className="book-headband book-headband-bottom" />
        <span className="book-binding-screw book-screw-top" />
        <span className="book-binding-screw book-screw-bottom" />
        <span className="book-spine-ribs">
          <span />
          <span />
          <span />
          <span />
        </span>
        <span className="book-page-stack-edge" />
        <span className="book-brass-corner book-brass-tl" />
        <span className="book-brass-corner book-brass-tr" />
        <span className="book-brass-corner book-brass-bl" />
        <span className="book-brass-corner book-brass-br" />
        <span className="book-ribbon-gold" />
        <span className="book-ribbon-mark" />
      </div>

      <div className={'app-wrapper' + (showWelcome && arrived ? ' customer-arrived' : '') + (hasCart && activeView === 'menu' ? ' has-floating-cart' : '')}>
      {paperTurn !== 'idle' && (
        <div
          key={`paper-turn-${turnSeq}`}
          className={'book-paper-turn-stage' + (paperTurn === 'turning' ? ' is-turning' : '')}
          aria-hidden="true"
        >
          <div className="book-turn-reveal-shade" />
          <div className="book-turn-spine-crease" />
          {/* Delicate translucent vellum tissue sheet trailing behind the title flyleaf */}
          <div className="book-paper-underleaf" onAnimationEnd={finishPaperTurn}>
            <div className="book-underleaf-sheen" />
          </div>
          {/* Double-sided 140gsm cotton flyleaf with realistic curl highlight & backside */}
          <div className="book-paper-turn-leaf">
            <div className="book-leaf-face book-leaf-front">
              <span className="book-leaf-gutter" />
              <span className="book-leaf-edge-curl" />
              <span className="book-leaf-light-sweep" />
              <div className="book-paper-leaf-inner">
                <span className="book-paper-leaf-crest">
                  <OgiLogo />
                </span>
                <span className="book-paper-leaf-eyebrow">{turnLeafCopy.eyebrow}</span>
                <span className="book-paper-leaf-title">{turnLeafCopy.title}</span>
                <span className="book-paper-leaf-ornament">
                  <span className="book-paper-leaf-rule" />
                  <span className="book-paper-leaf-gem" />
                  <span className="book-paper-leaf-rule" />
                </span>
                <span className="book-paper-leaf-sub">{turnLeafCopy.sub}</span>
              </div>
            </div>
            <div className="book-leaf-face book-leaf-back">
              <span className="book-leaf-back-shade" />
            </div>
          </div>
        </div>
      )}
      {showWelcome && <WelcomeIntro onLeaveStart={startWelcomeLeave} onComplete={finishWelcome} />}
      {/* VIEW: HEADER BRAND & PENCARIAN (Tanpa Tombol Admin) */}
      <HeaderView
        searchQuery={presenter.searchQuery}
        setSearchQuery={presenter.setSearchQuery}
        customerAuth={customerAuth}
        activeView={activeView}
        onToggleHistoryView={customerAuth?.customer ? handleToggleHistoryView : undefined}
      />

      {activeView === 'history' && customerAuth?.customer ? (
        <CustomerOrderHistoryView
          customer={customerAuth.customer}
          sessionToken={customerAuth.sessionToken}
          onBackToMenu={() => handleSwitchView('menu')}
        />
      ) : (
        <>
          {/* VIEW: EDITORIAL CULINARY HERO */}
          <CulinaryHeroView
            activeSelectedDay={presenter.activeSelectedDay}
            totalMenusCount={presenter.totalMenusCount}
          />

          {/* VIEW: MODE PESAN HARI INI, PRE-ORDER BESOK, & PRE-ORDER PILIH TANGGAL */}
          <OrderModeView
            orderMode={presenter.orderMode}
            setOrderMode={presenter.setOrderMode}
            todayName={presenter.todayName}
            tomorrowName={presenter.tomorrowName}
            todayDateStr={presenter.todayDateStr}
            tomorrowDateStr={presenter.tomorrowDateStr}
            tomorrowIsoDate={presenter.tomorrowIsoDate}
            customDate={presenter.customDate}
            setCustomDate={presenter.setCustomDate}
            customDayName={presenter.customDayName}
            customDateStr={presenter.customDateStr}
            activeSelectedDay={presenter.activeSelectedDay}
          />

          {/* VIEW: KATALOG MENU MAKANAN, KATEGORI, & REKOMENDASI TERPADU */}
          <MenuCatalogView
            categories={presenter.categories}
            activeCategory={presenter.activeCategory}
            setActiveCategory={presenter.setActiveCategory}
            catalogError={presenter.catalogError}
            filteredMenus={presenter.filteredMenus}
            totalMenusCount={presenter.totalMenusCount}
            cart={presenter.cart}
            onAddToCart={presenter.handleAddToCart}
            onRemoveFromCart={presenter.handleRemoveFromCart}
            searchQuery={presenter.searchQuery}
            onResetSearch={() => presenter.setSearchQuery('')}
            recommendationsSlot={
              <RecommendationsSectionView
                activeSelectedDay={presenter.activeSelectedDay}
                sessionToken={customerAuth?.sessionToken}
                cart={presenter.cart}
                onAddFromRecommendation={presenter.handleAddFromRecommendation}
                onRemoveFromCart={presenter.handleRemoveFromCart}
              />
            }
          />
        </>
      )}

      {/* SERENE PRINTED MENU COLOPHON FOOTER */}
      <footer className="menu-book-colophon" aria-label="Catatan akhir buku menu Ogi Resto">
        <div className="colophon-line-row">
          <span className="colophon-rule" aria-hidden="true" />
          <span className="colophon-diamond" aria-hidden="true" />
          <span className="colophon-text">Ogi Resto &middot; Sajian Rumahan Segar Setiap Hari</span>
          <span className="colophon-diamond" aria-hidden="true" />
          <span className="colophon-rule" aria-hidden="true" />
        </div>
        <span className="colophon-folio">
          {activeView === 'history' ? 'Buku Catatan Pelanggan · Hal. II' : 'Edisi Dapur Harian · Hal. I'}
        </span>
      </footer>

      {/* VIEW: BAR KERANJANG MELAYANG */}
      {activeView === 'menu' && (
        <CartFloatingBarView
          cartSummary={presenter.cartSummary}
          onAddToCart={presenter.handleAddToCart}
          onRemoveFromCart={presenter.handleRemoveFromCart}
          onOpenCheckout={() => presenter.setShowCheckoutModal(true)}
        />
      )}

      {/* VIEW: MODAL CHECKOUT & DATA DIRI PEMESAN */}
      <CheckoutModalView
        isOpen={presenter.showCheckoutModal}
        onClose={() => presenter.setShowCheckoutModal(false)}
        orderMode={presenter.orderMode}
        activeSelectedDay={presenter.activeSelectedDay}
        todayDateStr={presenter.todayDateStr}
        tomorrowDateStr={presenter.tomorrowDateStr}
        customDateStr={presenter.customDateStr}
        customDayName={presenter.customDayName}
        cartSummary={presenter.cartSummary}
        formData={presenter.formData}
        setFormData={presenter.setFormData}
        onSubmitOrder={presenter.handleSubmitOrder}
        checkoutError={presenter.checkoutError}
        isSubmitting={presenter.isSubmitting}
        availableCompanies={presenter.availableCompanies}
        availableDivisions={presenter.availableDivisions}
        availableLocations={presenter.availableLocations}
        customerProfile={customerAuth?.customer}
        onOpenProfileModal={() => {
          presenter.setShowCheckoutModal(false);
          customerAuth?.setProfileModalOpen(true);
        }}
      />

      {/* VIEW: MODAL UBAH PROFIL PELANGGAN */}
      {customerAuth?.profileModalOpen && customerAuth?.customer && (
        <CustomerProfileModalView
          mode="modal"
          customer={customerAuth.customer}
          authMeta={customerAuth.authMeta}
          divisions={customerAuth.divisions}
          onSave={customerAuth.handleSaveProfile}
          onClose={() => customerAuth.setProfileModalOpen(false)}
        />
      )}

      {/* TOAST KONFIRMASI SIMPAN PROFIL (HERITAGE UI) */}
      {customerAuth?.profileToast && typeof document !== 'undefined' && createPortal(
        <div className="ogi-toast-host" aria-live="polite">
          <div key={customerAuth.profileToast.id} className="ogi-toast" role="status">
            <span className="ogi-toast-icon" aria-hidden="true">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="m8.5 12.2 2.3 2.3 4.8-5" />
              </svg>
            </span>
            <div className="ogi-toast-copy">
              <strong className="ogi-toast-title">{customerAuth.profileToast.title}</strong>
              <span className="ogi-toast-sub">{customerAuth.profileToast.subtitle}</span>
            </div>
            <button
              type="button"
              className="ogi-toast-close"
              onClick={customerAuth.clearProfileToast}
              aria-label="Tutup pemberitahuan"
            >
              &times;
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* VIEW: MODAL BUKTI PEMESANAN SUKSES */}
      <SuccessModalView
        isOpen={presenter.showSuccessModal}
        onClose={() => {
          presenter.setShowSuccessModal(false);
          presenter.showPaymentInstructions();
        }}
        lastSubmittedOrder={presenter.lastSubmittedOrder}
        paymentConfirmed={presenter.confirmedOrderNumber === presenter.lastSubmittedOrder?.order_number}
      />

      <PendingPaymentModal order={presenter.pendingOrder} isOpen={presenter.paymentInstructionsOpen}
        status={presenter.paymentStatus} error={presenter.paymentStatusError}
        onRetry={presenter.retryPaymentStatus} onCancelled={() => {
          presenter.dismissCancelledPayment();
          presenter.setShowSuccessModal(false);
        }} />

      {/* VIEW: MODAL PANEL ADMIN (Hanya terbuka jika diakses melalui rute /ogi) */}
      <AdminModalView {...presenter}
        onClose={() => presenter.setShowAdminModal(false)} isOpen={presenter.showAdminModal}
        onAdminLogin={presenter.handleAdminLogin} onAdminLogout={presenter.handleAdminLogout}
        onSaveSchedules={presenter.handleSaveSchedules}
        onToggleMenuDayAvailability={presenter.toggleMenuDayAvailability}
        onBulkToggleDay={presenter.handleBulkToggleDay}
        onAddNewMenu={presenter.handleAddNewMenu} onOpenEditModal={presenter.handleOpenEditModal}
        onSaveEditedMenu={presenter.handleSaveEditedMenu} onDeleteMenu={presenter.handleDeleteMenu}
        onResetOrdersFilter={presenter.handleResetOrdersFilter} onExportCsv={presenter.handleExportCsv}
        onExportKasbonCsv={presenter.handleExportKasbonCsv} onToggleKasbonPayment={presenter.handleToggleKasbonPayment}
      />
      </div>
    </div>
    </div>
  );
}
