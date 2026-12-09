'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  clearCustomerSession,
  CUSTOMER_SESSION_KEY,
  CUSTOMER_SESSION_EVENT,
  resolveCustomerAccessToken,
  tokenSubject,
  customerAuthModel,
  getStoredCustomerSession,
  isCustomerAuthEnabled
} from '../models/customerAuthModel';
import { customerModel } from '../models/customerModel';

export function useCustomerAuthPresenter({ bypassGate = false } = {}) {
  const authEnabled = !bypassGate && isCustomerAuthEnabled();
  const generation = useRef(0);
  const sessionSubject = useRef(tokenSubject(getStoredCustomerSession()?.access_token || ''));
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

    const requestGeneration = ++generation.current;
    setStatus('checking');
    const session = explicitToken
      ? { access_token: explicitToken }
      : getStoredCustomerSession();

    if (!session?.access_token) {
      setCustomer(null);
      setSessionToken('');
      setStatus('unauthenticated');
      return;
    }

    try {
      const token = await resolveCustomerAccessToken(session.access_token);
      const me = await customerModel.getMe(token);
      if (requestGeneration !== generation.current || !getStoredCustomerSession()) return;
      setSessionToken(getStoredCustomerSession().access_token);
      setCustomer(me.customer || null);
      setAuthMeta(me.auth || null);
      setDivisions(Array.isArray(me.divisions) ? me.divisions : []);
      setSessionNotice('');
      setStatus(me.profile_completed ? 'ready' : 'incomplete_profile');
    } catch (err) {
      if (requestGeneration !== generation.current) return;
      if (err?.status === 401 || err?.status === 403) {
        clearCustomerSession(); setCustomer(null); setSessionToken('');
        setSessionNotice(err.message); setStatus('unauthenticated');
      } else {
        setSessionNotice('Koneksi akun sementara bermasalah. Silakan coba kembali.');
        setStatus('error');
      }
    }
  }, [authEnabled]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadSessionAndProfile();
    });
    return () => cancelAnimationFrame(frame);
  }, [loadSessionAndProfile]);

  useEffect(() => {
    if (!authEnabled) return;
    const changed = (event) => {
      if (event.type === 'storage' && event.key !== CUSTOMER_SESSION_KEY && event.key !== null) return;
      const current = getStoredCustomerSession();
      if (!current) {
        generation.current += 1; sessionSubject.current = '';
        setCustomer(null); setAuthMeta(null); setSessionToken('');
        setProfileModalOpen(false); setStatus('unauthenticated');
      } else if (tokenSubject(current.access_token) !== sessionSubject.current) {
        sessionSubject.current = tokenSubject(current.access_token);
        generation.current += 1;
        setCustomer(null); setAuthMeta(null); setProfileModalOpen(false);
        void loadSessionAndProfile();
      } else if (event.type === 'storage') {
        void loadSessionAndProfile();
      } else {
        setSessionToken(current.access_token);
      }
    };
    const timer = setInterval(() => {
      if (getStoredCustomerSession()) void resolveCustomerAccessToken().catch(() => {});
    }, 30000);
    window.addEventListener('storage', changed);
    window.addEventListener(CUSTOMER_SESSION_EVENT, changed);
    return () => {
      generation.current += 1;
      clearInterval(timer);
      window.removeEventListener('storage', changed);
      window.removeEventListener(CUSTOMER_SESSION_EVENT, changed);
    };
  }, [authEnabled, loadSessionAndProfile]);

  useEffect(() => {
    if (!profileToast) return;
    const timer = setTimeout(() => setProfileToast(null), 4500);
    return () => clearTimeout(timer);
  }, [profileToast]);

  const handleSaveProfile = useCallback(
    async (payload) => {
      if (!sessionToken) throw new Error('Sesi login tidak ditemukan.');
      const isInitial = payload?.change_type === 'initial';
      const requestGeneration = generation.current;
      const res = await customerModel.updateProfile(sessionToken, payload);
      if (requestGeneration !== generation.current) return;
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
    generation.current += 1;
    const loggingOut = customerAuthModel.logout();
    setCustomer(null);
    setAuthMeta(null);
    setSessionToken('');
    setProfileModalOpen(false);
    setSessionNotice('Anda telah keluar dari akun.');
    setStatus(authEnabled ? 'unauthenticated' : 'disabled');
    await loggingOut;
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
