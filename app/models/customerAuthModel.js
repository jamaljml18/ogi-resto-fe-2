'use client';

import { apiRequest, configureCustomerTransport } from './apiClient';

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
const SESSION_KEY = 'ogi_customer_auth_session';
const PKCE_VERIFIER_KEY = 'ogi_oauth_pkce_verifier';
const OAUTH_MODE_KEY = 'ogi_oauth_mode';
const PLACEHOLDER_EMAIL_DOMAIN = '@noemail.ogiresto.local';
const PKCE_TTL_MS = 15 * 60 * 1000;

export function isPlaceholderEmail(email) {
  return String(email || '').trim().toLowerCase().endsWith(PLACEHOLDER_EMAIL_DOMAIN);
}

export function setOAuthMode(mode) {
  if (typeof window === 'undefined') return;
  try {
    if (mode) sessionStorage.setItem(OAUTH_MODE_KEY, mode);
    else sessionStorage.removeItem(OAUTH_MODE_KEY);
  } catch {}
}

export function consumeOAuthMode() {
  if (typeof window === 'undefined') return '';
  try {
    const mode = sessionStorage.getItem(OAUTH_MODE_KEY) || '';
    if (mode) sessionStorage.removeItem(OAUTH_MODE_KEY);
    return mode;
  } catch {
    return '';
  }
}
const inFlightPkceByCode = new Map();
let refreshFlight = null;
const knownTokens = new Set();
export const CUSTOMER_SESSION_KEY = SESSION_KEY;
export const CUSTOMER_SESSION_EVENT = 'ogi-customer-session';
function sessionError(message = 'Sesi login telah berakhir. Silakan login kembali.') {
  return Object.assign(new Error(message), { status: 401 });
}
function announceSession() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(CUSTOMER_SESSION_EVENT));
}
export function tokenSubject(token) {
  try { return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub || ''; }
  catch { return ''; }
}

function savePkceVerifier(verifier) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(PKCE_VERIFIER_KEY, verifier);
  } catch {}
  try {
    localStorage.setItem(
      PKCE_VERIFIER_KEY,
      JSON.stringify({ verifier, expiresAt: Date.now() + PKCE_TTL_MS })
    );
  } catch {}
}

function readPkceVerifier() {
  if (typeof window === 'undefined') return '';
  try {
    const fromSession = sessionStorage.getItem(PKCE_VERIFIER_KEY);
    if (fromSession) return fromSession;
  } catch {}
  try {
    const raw = localStorage.getItem(PKCE_VERIFIER_KEY);
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    if (parsed?.verifier && Number(parsed.expiresAt || 0) > Date.now()) {
      return parsed.verifier;
    }
    localStorage.removeItem(PKCE_VERIFIER_KEY);
  } catch {}
  return '';
}

function clearPkceVerifier() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(PKCE_VERIFIER_KEY);
  } catch {}
  try {
    localStorage.removeItem(PKCE_VERIFIER_KEY);
  } catch {}
}

export function isSupabaseAuthConfigured() {
  return Boolean(
    SUPABASE_URL &&
      SUPABASE_ANON_KEY &&
      !SUPABASE_URL.includes('your-project') &&
      !SUPABASE_ANON_KEY.includes('your_supabase')
  );
}

export function isCustomerAuthEnabled() {
  const flag = (process.env.NEXT_PUBLIC_CUSTOMER_AUTH_ENABLED || '').trim().toLowerCase();
  if (flag === 'false' || flag === '0') return false;
  return isSupabaseAuthConfigured() || flag === 'true' || flag === '1';
}

function authHeaders(accessToken) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json'
  };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  return headers;
}

function friendlyAuthError(data, fallback) {
  const raw = String(data?.msg || data?.error_description || data?.message || data?.error || '').toLowerCase();
  if (raw.includes('manual linking is disabled')) {
    return 'Fitur hubungkan akun Google belum diaktifkan di Supabase Dashboard (Authentication → Settings → Enable Manual Linking).';
  }
  if (raw.includes('identity is already linked') || raw.includes('already linked')) {
    return 'Akun Google tersebut sudah terhubung ke akun Ogi Resto lain.';
  }
  if (raw.includes('provider is not enabled')) {
    return 'Provider login belum diaktifkan di Supabase Dashboard (Authentication → Providers → Google / Email).';
  }
  if (raw.includes('email not confirmed')) {
    return 'Email Anda belum diverifikasi. Silakan buka kotak masuk email Anda atau kirim ulang tautan verifikasi.';
  }
  if (raw.includes('invalid login credentials')) {
    return 'Email atau password salah. Silakan periksa kembali.';
  }
  if (raw.includes('already registered') || raw.includes('user already exists') || raw.includes('email address has already been registered')) {
    return 'Email ini sudah terdaftar. Silakan login atau gunakan fitur Lupa Password.';
  }
  if (raw.includes('password should be at least')) {
    return 'Password minimal terdiri dari 6 karakter.';
  }
  if (raw.includes('rate limit')) {
    return 'Batas pengiriman email sementara penuh. Anda dapat menghubungkan akun Google langsung atau coba lagi nanti.';
  }
  return data?.msg || data?.error_description || data?.message || fallback;
}

export function getStoredCustomerSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.access_token) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCustomerSession(session) {
  if (typeof window === 'undefined') return;
  try {
    if (!session?.access_token) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    const previous = getStoredCustomerSession();
    const sameAccount = previous?.access_token === session.access_token ||
      (tokenSubject(previous?.access_token || '') && tokenSubject(previous.access_token) === tokenSubject(session.access_token));
    if (!sameAccount) knownTokens.clear();
    if (previous?.access_token && sameAccount) knownTokens.add(previous.access_token);
    knownTokens.add(session.access_token);
    const expiresAt =
      session.expires_at ||
      Math.floor(Date.now() / 1000) + Number(session.expires_in || 3600);
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        access_token: session.access_token,
        refresh_token: session.refresh_token || '',
        expires_at: expiresAt,
        user: session.user || null
      })
    );
    announceSession();
  } catch {}
}

export function clearCustomerSession() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
  knownTokens.clear();
  announceSession();
  clearPkceVerifier();
}

function base64UrlEncode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function createPkcePair() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const verifier = base64UrlEncode(bytes);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const challenge = base64UrlEncode(new Uint8Array(digest));
  return { verifier, challenge };
}

export const customerAuthModel = {
  async startGoogleLogin() {
    if (!isSupabaseAuthConfigured()) {
      throw new Error('Konfigurasi Supabase Auth belum diisi di .env.local (NEXT_PUBLIC_SUPABASE_URL & ANON_KEY).');
    }
    const { verifier, challenge } = await createPkcePair();
    savePkceVerifier(verifier);
    setOAuthMode('login');
    const redirectTo = `${window.location.origin}/auth/callback/`;
    const params = new URLSearchParams({
      provider: 'google',
      redirect_to: redirectTo,
      code_challenge: challenge,
      code_challenge_method: 's256'
    });
    window.location.assign(new URL(`/auth/v1/authorize?${params.toString()}`, SUPABASE_URL).href);
  },

  async startLinkGoogle(accessToken) {
    if (!isSupabaseAuthConfigured()) {
      throw new Error('Konfigurasi Supabase Auth belum diisi di .env.local.');
    }
    if (!accessToken) {
      throw new Error('Sesi login tidak ditemukan. Silakan login kembali.');
    }
    const { verifier, challenge } = await createPkcePair();
    savePkceVerifier(verifier);
    setOAuthMode('link');
    const redirectTo = `${window.location.origin}/auth/callback/`;
    const params = new URLSearchParams({
      provider: 'google',
      redirect_to: redirectTo,
      skip_http_redirect: 'true',
      code_challenge: challenge,
      code_challenge_method: 's256'
    });
    const res = await fetch(
      new URL(`/auth/v1/user/identities/authorize?${params.toString()}`, SUPABASE_URL).href,
      {
        method: 'GET',
        headers: authHeaders(accessToken)
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.url) {
      clearPkceVerifier();
      setOAuthMode('');
      throw new Error(friendlyAuthError(data, 'Gagal memulai penautan akun Google.'));
    }
    window.location.assign(data.url);
  },

  async updateAccountEmail(accessToken, newEmail) {
    if (!isSupabaseAuthConfigured()) {
      throw new Error('Konfigurasi Supabase Auth belum diisi di .env.local.');
    }
    const cleanEmail = String(newEmail || '').trim();
    if (!cleanEmail || !cleanEmail.includes('@') || isPlaceholderEmail(cleanEmail)) {
      throw new Error('Masukkan alamat email yang valid.');
    }
    const redirectTo = `${window.location.origin}/auth/callback/`;
    const res = await fetch(
      `${SUPABASE_URL}/auth/v1/user?redirect_to=${encodeURIComponent(redirectTo)}`,
      {
        method: 'PUT',
        headers: authHeaders(accessToken),
        body: JSON.stringify({ email: cleanEmail })
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(friendlyAuthError(data, 'Gagal memperbarui email akun.'));
    }
    return data;
  },

  async setAccountPassword(accessToken, newPassword) {
    if (!isSupabaseAuthConfigured()) {
      throw new Error('Konfigurasi Supabase Auth belum diisi di .env.local.');
    }
    if (String(newPassword || '').length < 6) {
      throw new Error('Password minimal terdiri dari 6 karakter.');
    }
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: 'PUT',
      headers: authHeaders(accessToken),
      body: JSON.stringify({ password: newPassword })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(friendlyAuthError(data, 'Gagal menyimpan password login manual.'));
    }
    return data;
  },

  async completeOAuthCallback(urlString) {
    const url = new URL(urlString);
    const hashParams = new URLSearchParams(url.hash.replace(/^#/, ''));
    const errorDesc =
      url.searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      url.searchParams.get('error') ||
      hashParams.get('error');
    if (errorDesc) {
      clearPkceVerifier();
      throw new Error(
        errorDesc.toLowerCase().includes('access_denied')
          ? 'Login Google dibatalkan. Anda dapat mencoba kembali kapan saja.'
          : `Autentikasi Google gagal: ${errorDesc}`
      );
    }

    // 1. Alur PKCE (?code=...) — dedup terhadap React Strict Mode double-effect
    const code = url.searchParams.get('code');
    if (code) {
      if (inFlightPkceByCode.has(code)) {
        return inFlightPkceByCode.get(code);
      }
      const exchangePromise = (async () => {
        const codeVerifier = readPkceVerifier();
        if (!codeVerifier) {
          throw new Error('Sesi callback Google tidak lengkap atau sudah kedaluwarsa. Silakan ulangi login Google.');
        }
        try {
          const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=pkce`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ auth_code: code, code_verifier: codeVerifier })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.access_token) {
            throw new Error(friendlyAuthError(data, 'Gagal menukar kode autentikasi Google.'));
          }
          saveCustomerSession(data);
          return data;
        } finally {
          clearPkceVerifier();
        }
      })();
      inFlightPkceByCode.set(code, exchangePromise);
      return exchangePromise;
    }

    // 2. Fallback implicit hash (#access_token=...)
    const accessToken = hashParams.get('access_token');
    if (accessToken) {
      const session = {
        access_token: accessToken,
        refresh_token: hashParams.get('refresh_token') || '',
        expires_in: Number(hashParams.get('expires_in') || 3600)
      };
      saveCustomerSession(session);
      return session;
    }

    throw new Error('Tautan callback autentikasi tidak valid atau tidak memuat kredensial sesi.');
  },

  async registerWithEmail({ email, password, fullName, username }) {
    if (!isSupabaseAuthConfigured()) {
      throw new Error('Konfigurasi Supabase Auth belum diisi di .env.local.');
    }
    const emailRedirectTo = `${window.location.origin}/auth/callback/`;
    const res = await apiRequest('/customer/auth/register', {
      method: 'POST',
      body: {
        full_name: (fullName || '').trim(),
        username: (username || '').trim(),
        email: (email || '').trim(),
        password,
        emailRedirectTo
      }
    });
    if (res?.session?.access_token) {
      saveCustomerSession(res.session);
    }
    return {
      needsEmailVerification: Boolean(res?.needs_email_verification),
      session: res?.session?.access_token ? res.session : null
    };
  },

  async loginWithIdentifier(identifier, password) {
    if (!isSupabaseAuthConfigured()) {
      throw new Error('Konfigurasi Supabase Auth belum diisi di .env.local.');
    }
    const res = await apiRequest('/customer/auth/login', {
      method: 'POST',
      body: {
        identifier: identifier.trim(),
        password
      }
    });
    if (!res?.session?.access_token) {
      throw new Error('Login gagal. Periksa email/nama pengguna dan password Anda.');
    }
    saveCustomerSession(res.session);
    return res.session;
  },

  async loginWithEmail(email, password) {
    return this.loginWithIdentifier(email, password);
  },

  async resendVerificationEmail(email) {
    if (!isSupabaseAuthConfigured()) {
      throw new Error('Konfigurasi Supabase Auth belum diisi di .env.local.');
    }
    const redirectTo = `${window.location.origin}/auth/callback/`;
    const res = await fetch(
      `${SUPABASE_URL}/auth/v1/resend?redirect_to=${encodeURIComponent(redirectTo)}`,
      {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ type: 'signup', email: email.trim() })
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(friendlyAuthError(data, 'Gagal mengirim ulang email verifikasi.'));
    }
    return true;
  },

  async requestPasswordReset(email) {
    if (!isSupabaseAuthConfigured()) {
      throw new Error('Konfigurasi Supabase Auth belum diisi di .env.local.');
    }
    const redirectTo = `${window.location.origin}/auth/reset/`;
    const res = await fetch(
      `${SUPABASE_URL}/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`,
      {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ email: email.trim() })
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(friendlyAuthError(data, 'Gagal mengirim tautan reset password.'));
    }
    return true;
  },

  async updatePasswordWithToken(accessToken, newPassword) {
    if (!isSupabaseAuthConfigured()) {
      throw new Error('Konfigurasi Supabase Auth belum diisi di .env.local.');
    }
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: 'PUT',
      headers: authHeaders(accessToken),
      body: JSON.stringify({ password: newPassword })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(friendlyAuthError(data, 'Gagal memperbarui password.'));
    }
    return true;
  },

  async refreshSession(refreshToken) {
    const before = getStoredCustomerSession();
    if (!before || !refreshToken || before.refresh_token !== refreshToken) return null;
    if (refreshFlight?.refreshToken === refreshToken) return refreshFlight.promise;
    const promise = (async () => {
      const perform = async () => {
        const current = getStoredCustomerSession();
        if (!current) return null;
        if (current.access_token !== before.access_token || current.refresh_token !== refreshToken) {
          return tokenSubject(current.access_token) === tokenSubject(before.access_token) ? current : null;
        }
        const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
          method: 'POST', headers: authHeaders(), body: JSON.stringify({ refresh_token: refreshToken })
        });
        const data = await res.json().catch(() => ({}));
        const after = getStoredCustomerSession();
        if (!after || after.access_token !== before.access_token || after.refresh_token !== refreshToken) return null;
        if (!res.ok || !data.access_token) {
          if ([400, 401, 403].includes(res.status)) { clearCustomerSession(); return null; }
          throw Object.assign(new Error('Layanan sesi sementara tidak tersedia. Coba kembali.'), { status: 503 });
        }
        saveCustomerSession(data);
        return getStoredCustomerSession();
      };
      // Serialize rotation between tabs as well as simultaneous requests in this tab.
      if (typeof navigator !== 'undefined' && navigator.locks?.request) {
        return navigator.locks.request('ogi-customer-refresh', perform);
      }
      return perform();
    })();
    refreshFlight = { refreshToken, promise };
    try { return await promise; }
    finally { if (refreshFlight?.promise === promise) refreshFlight = null; }
  },

  async logout() {
    const current = getStoredCustomerSession();
    clearCustomerSession();
    if (isSupabaseAuthConfigured() && current?.access_token) {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: authHeaders(current.access_token)
      }).catch(() => {});
    }
  }
};


export async function resolveCustomerAccessToken(requestToken, force = false) {
  let session = getStoredCustomerSession();
  if (!session?.access_token) throw sessionError();
  if (requestToken && requestToken !== session.access_token && !knownTokens.has(requestToken)) {
    // A previous account's in-flight request must never be sent as the new account.
    const sub = tokenSubject(requestToken);
    if (!sub || sub !== tokenSubject(session.access_token)) throw sessionError('Akun telah berubah. Ulangi tindakan Anda.');
  }
  const expired = Number(session.expires_at || 0) <= Math.floor(Date.now() / 1000) + 45;
  if ((force || expired) && session.refresh_token) {
    session = await customerAuthModel.refreshSession(session.refresh_token);
    if (!session?.access_token) throw sessionError();
  } else if (force || expired) {
    clearCustomerSession();
    throw sessionError();
  }
  return session.access_token;
}
configureCustomerTransport(resolveCustomerAccessToken);
