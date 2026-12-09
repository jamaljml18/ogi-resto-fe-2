'use client';

import React from 'react';
import { createPortal } from 'react-dom';

const FLASH_TOAST_KEY = 'ogi_customer_flash_toast';

export function queueFlashToast(message) {
  if (typeof window === 'undefined' || !message) return;
  try {
    window.sessionStorage.setItem(FLASH_TOAST_KEY, String(message));
  } catch {}
}

export function consumeFlashToast() {
  if (typeof window === 'undefined') return '';
  try {
    const msg = window.sessionStorage.getItem(FLASH_TOAST_KEY) || '';
    if (msg) window.sessionStorage.removeItem(FLASH_TOAST_KEY);
    return msg;
  } catch {
    return '';
  }
}

/**
 * Floating toast tunggal Ogi Resto.
 * Menggunakan class & tampilan `.admin-toast-banner` persis (pil burgundy
 * Heritage berbingkai emas di pojok kanan bawah) di seluruh halaman pelanggan & admin.
 */
export default function OgiToastBanner({ message, role = 'status' }) {
  if (!message || typeof document === 'undefined') return null;

  return createPortal(
    <div className="admin-toast-banner" role={role} aria-live="polite">
      {message}
    </div>,
    document.body
  );
}
