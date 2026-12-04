'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import TabletopBackdrop from './TabletopBackdrop';
import FloatingLeavesOverlay from './FloatingLeavesOverlay';
import OgiLogo from './OgiLogo';
import HeaderView from './HeaderView';
import CulinaryHeroView from './CulinaryHeroView';
import WelcomeIntro from './WelcomeIntro';
import OrderModeView from './OrderModeView';
import MenuCatalogView from './MenuCatalogView';
import CartFloatingBarView from './CartFloatingBarView';
import CheckoutModalView from './CheckoutModalView';
import SuccessModalView from './SuccessModalView';
import PendingPaymentModal from './PendingPaymentModal';
import AdminModalView from './AdminModalView';


export default function CateringView({presenter, showWelcome = true}) {
  const [paperTurn, setPaperTurn] = useState('idle');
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
  return (
    <div className="dining-table-surface">
      <TabletopBackdrop />
      <FloatingLeavesOverlay active={showWelcome && leavesBreeze} />
      <div className={'menu-book-stage' + (showWelcome && arrived ? ' customer-arrived-book' : '')}>
      {/* Wide-screen hardcover menu book physical craft accents (decorative only) */}
      <div className="menu-book-craft" aria-hidden="true">
        <span className="book-leather-stitch" />
        <span className="book-headband book-headband-top" />
        <span className="book-headband book-headband-bottom" />
        <span className="book-spine-ribs">
          <span />
          <span />
          <span />
          <span />
        </span>
        <span className="book-brass-corner book-brass-tl" />
        <span className="book-brass-corner book-brass-tr" />
        <span className="book-brass-corner book-brass-bl" />
        <span className="book-brass-corner book-brass-br" />
        <span className="book-ribbon-mark" />
      </div>

      <div className={'app-wrapper' + (showWelcome && arrived ? ' customer-arrived' : '') + (hasCart ? ' has-floating-cart' : '')}>
      {showWelcome && paperTurn !== 'idle' && (
        <div className={'book-paper-turn-stage' + (paperTurn === 'turning' ? ' is-turning' : '')} aria-hidden="true">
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
                <span className="book-paper-leaf-eyebrow">Daftar Sajian Harian</span>
                <span className="book-paper-leaf-title">Ogi Resto</span>
                <span className="book-paper-leaf-ornament">
                  <span className="book-paper-leaf-rule" />
                  <span className="book-paper-leaf-gem" />
                  <span className="book-paper-leaf-rule" />
                </span>
                <span className="book-paper-leaf-sub">Kehangatan Rasa Rumahan · Dikurasi Istimewa</span>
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
      />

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

      {/* VIEW: KATALOG MENU MAKANAN & KATEGORI */}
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
      />

      {/* SERENE PRINTED MENU COLOPHON FOOTER */}
      <footer className="menu-book-colophon" aria-label="Catatan akhir buku menu Ogi Resto">
        <span className="colophon-rule" aria-hidden="true" />
        <span className="colophon-diamond" aria-hidden="true" />
        <span className="colophon-text">Ogi Resto &middot; Sajian Rumahan Segar Setiap Hari</span>
        <span className="colophon-diamond" aria-hidden="true" />
        <span className="colophon-rule" aria-hidden="true" />
      </footer>

      {/* VIEW: BAR KERANJANG MELAYANG */}
      <CartFloatingBarView
        cartSummary={presenter.cartSummary}
        onAddToCart={presenter.handleAddToCart}
        onRemoveFromCart={presenter.handleRemoveFromCart}
        onOpenCheckout={() => presenter.setShowCheckoutModal(true)}
      />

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
      />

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
