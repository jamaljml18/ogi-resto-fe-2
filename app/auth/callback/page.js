'use client';

import React, { useEffect, useState } from 'react';
import { consumeOAuthMode, customerAuthModel } from '../../models/customerAuthModel';
import OgiLogo from '../../views/OgiLogo';
import ServerHandTicketStage from '../../views/ServerHandTicketStage';
import OgiToastBanner, { queueFlashToast } from '../../views/OgiToastBanner';

export default function AuthCallbackPage() {
  const [state, setState] = useState('processing');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await customerAuthModel.completeOAuthCallback(window.location.href);
        if (!active) return;
        const oauthMode = consumeOAuthMode();
        setState('done');
        queueFlashToast(
          oauthMode === 'link'
            ? '🎉 Akun Google berhasil dihubungkan! Kini Anda bisa masuk lewat Google maupun manual.'
            : '🎉 Berhasil masuk ke akun Ogi Resto!'
        );
        window.location.replace('/');
      } catch (err) {
        if (!active) return;
        setErrorMessage(
          err?.message || 'Autentikasi tidak dapat diselesaikan. Silakan coba login kembali.'
        );
        setState('error');
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <ServerHandTicketStage phase="idle">
      <div className="customer-auth-card is-ticket">
        <div className="success-modal-ribbon" aria-hidden="true" />
        <div className="customer-auth-body">
          <div className="ticket-stub-header" aria-hidden="true">
            <span className="ticket-stub-code">
              <span className="ticket-stub-diamond" />
              KARCIS TAMU &middot; MEJA OGI RESTO
            </span>
            <span className="ticket-stub-right">
              <span className="ticket-stub-badge">VERIFIKASI</span>
              <span className="ticket-stub-dot" />
            </span>
          </div>

          <div className="customer-auth-brand">
            <span className="customer-auth-logo"><OgiLogo /></span>
            <div className="customer-auth-brand-text">
              <span className="customer-auth-eyebrow">Ogi Resto &middot; Autentikasi</span>
              <h1>{state === 'error' ? 'Login Belum Berhasil' : 'Memverifikasi Sesi...'}</h1>
            </div>
          </div>

          {state === 'error' ? (
            <>
              <p className="customer-auth-subtitle">
                {errorMessage}
              </p>
              <button
                type="button"
                className="customer-submit-btn"
                onClick={() => window.location.replace('/')}
              >
                <span>Kembali ke Halaman Login</span>
              </button>
              <OgiToastBanner message={`⚠️ ${errorMessage}`} role="alert" />
            </>
          ) : (
            <p className="customer-auth-subtitle">
              Mohon tunggu sebentar, kami sedang memverifikasi kredensial Anda dan menyiapkan menu Ogi Resto.
            </p>
          )}
        </div>
      </div>
    </ServerHandTicketStage>
  );
}
