'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  clearCustomerSession,
  customerAuthModel,
  getStoredCustomerSession,
  isCustomerAuthEnabled
} from '../models/customerAuthModel';
import { customerModel } from '../models/customerModel';

export function useCustomerAuthPresenter({ bypassGate = false } = {}) {
  const authEnabled = !bypassGate && isCustomerAuthEnabled();
  const [status, setStatus] = useState(authEnabled ? 'checking' : 'disabled');
  const [sessionToken, setSessionToken] = useState('');
  const [customer, setCustomer] = useState(null);
  const [authMeta, setAuthMeta] = useState(null);
  const [divisions, setDivisions] = useState([]);
  const [sessionNotice, setSessionNotice] = useState('');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileToast, setProfileToast] = useState(null);

  const loadSessionAndProfile = useCallback(async (explicitToken = null) => {
    if (!authEnabled) {
      setStatus('disabled');
      return;
    }

    // Tangkap callback Supabase (#access_token=...&type=recovery atau signup) yang jatuh ke root '/'
    if (!explicitToken && typeof window !== 'undefined' && window.location.hash) {
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const hashType = (hashParams.get('type') || '').toLowerCase();
      const hasTokenOrErr = Boolean(
        hashParams.get('access_token') || hashParams.get('error') || hashParams.get('error_description')
      );
      if (hashType === 'recovery' && hasTokenOrErr) {
        window.location.replace(`/auth/reset/${window.location.hash}`);
        return;
      }
      if (hashParams.get('access_token')) {
        window.location.replace(`/auth/callback/${window.location.hash}`);
        return;
      }
    }

    setStatus('checking');
    let session = explicitToken
      ? { access_token: explicitToken }
      : getStoredCustomerSession();

    if (!session?.access_token) {
      setCustomer(null);
      setSessionToken('');
      setStatus('unauthenticated');
      return;
    }

    // Refresh otomatis jika token hampir/sudah kedaluwarsa dan refresh_token tersedia
    const nowSec = Math.floor(Date.now() / 1000);
    if (session.expires_at && session.expires_at <= nowSec + 45 && session.refresh_token) {
      const refreshed = await customerAuthModel.refreshSession(session.refresh_token);
      if (!refreshed?.access_token) {
        setCustomer(null);
        setSessionToken('');
        setSessionNotice('Sesi login Anda telah berakhir. Silakan login kembali.');
        setStatus('unauthenticated');
        return;
      }
      session = refreshed;
    }

    try {
      const me = await customerModel.getMe(session.access_token);
      setSessionToken(session.access_token);
      setCustomer(me.customer || null);
      setAuthMeta(me.auth || null);
      setDivisions(Array.isArray(me.divisions) ? me.divisions : []);
      setSessionNotice('');
      setStatus(me.profile_completed ? 'ready' : 'incomplete_profile');
    } catch (err) {
      if (err?.status === 401 && session.refresh_token) {
        const refreshed = await customerAuthModel.refreshSession(session.refresh_token);
        if (refreshed?.access_token) {
          try {
            const meRetry = await customerModel.getMe(refreshed.access_token);
            setSessionToken(refreshed.access_token);
            setCustomer(meRetry.customer || null);
            setAuthMeta(meRetry.auth || null);
            setDivisions(Array.isArray(meRetry.divisions) ? meRetry.divisions : []);
            setSessionNotice('');
            setStatus(meRetry.profile_completed ? 'ready' : 'incomplete_profile');
            return;
          } catch {}
        }
      }
      clearCustomerSession();
      setCustomer(null);
      setSessionToken('');
      setSessionNotice(
        err?.status === 403
          ? err.message
          : 'Sesi login Anda tidak valid atau telah kedaluwarsa. Silakan login kembali.'
      );
      setStatus('unauthenticated');
    }
  }, [authEnabled]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadSessionAndProfile();
    });
    return () => cancelAnimationFrame(frame);
  }, [loadSessionAndProfile]);

  useEffect(() => {
    if (!profileToast) return;
    const timer = setTimeout(() => setProfileToast(null), 4500);
    return () => clearTimeout(timer);
  }, [profileToast]);

  const handleSaveProfile = useCallback(
    async (payload) => {
      if (!sessionToken) throw new Error('Sesi login tidak ditemukan.');
      const isInitial = payload?.change_type === 'initial';
      const res = await customerModel.updateProfile(sessionToken, payload);
      setCustomer(res.customer || null);
      setStatus('ready');
      setProfileModalOpen(false);
      setProfileToast({
        id: Date.now(),
        title: isInitial ? 'Profil Berhasil Dilengkapi' : 'Profil Berhasil Diperbarui',
        subtitle: isInitial
          ? 'Selamat datang di Ogi Resto! Identitas Anda kini terisi otomatis saat memesan.'
          : 'Perubahan data diri Anda sudah tersimpan untuk pesanan berikutnya.'
      });
      return res.customer;
    },
    [sessionToken]
  );

  const clearProfileToast = useCallback(() => {
    setProfileToast(null);
  }, []);

  const handleLogout = useCallback(async () => {
    await customerAuthModel.logout();
    setCustomer(null);
    setAuthMeta(null);
    setSessionToken('');
    setProfileModalOpen(false);
    setSessionNotice('Anda telah keluar dari akun.');
    setStatus(authEnabled ? 'unauthenticated' : 'disabled');
  }, [authEnabled]);

  return {
    authEnabled,
    status,
    sessionToken,
    customer,
    authMeta,
    divisions,
    sessionNotice,
    setSessionNotice,
    profileModalOpen,
    setProfileModalOpen,
    profileToast,
    clearProfileToast,
    reloadSession: loadSessionAndProfile,
    handleSaveProfile,
    handleLogout
  };
}
