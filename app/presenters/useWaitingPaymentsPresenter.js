'use client';

import { useEffect, useRef, useState } from 'react';
import { waitingPaymentsModel } from '../models/waitingPaymentsModel';

export function useWaitingPaymentsPresenter({ token, active, onError, showToast, onUpdated }) {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState({ payments: [], hasMore: false, autoConfirm: false, key: '', error: '' });
  const [confirmation, setConfirmation] = useState(null);
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState('');
  const locked = useRef(false);
  const session = useRef(null);
  const key = token + ':' + page + ':' + revision;
  const pending = busy?.token === token;
  const autoConfirmPending = busy?.token === token && busy?.action === 'autoConfirm';
  const target = confirmation?.token === token ? confirmation : null;

  useEffect(() => {
    const identity = { valid: true };
    session.current = identity;
    return () => { identity.valid = false; };
  }, [token, active]);

  useEffect(() => {
    if (!active || !token) return;
    let disposed = false, timer;
    const controller = new AbortController();
    async function load() {
      try {
        const data = await waitingPaymentsModel.list(page, token, controller.signal);
        if (disposed) return;
        if (!data.payments.length && page > 1) { setPage(value => value - 1); return; }
        setResult({ ...data, autoConfirm: Boolean(data.autoConfirm), key, error: '' });
      } catch (error) {
        if (disposed || controller.signal.aborted) return;
        setResult(prev => ({ payments: [], hasMore: false, autoConfirm: Boolean(prev.autoConfirm), key, error: error.message }));
        onError(error);
      } finally {
        if (!disposed) timer = setTimeout(load, 5000);
      }
    }
    void load();
    return () => { disposed = true; clearTimeout(timer); controller.abort(); };
  }, [active, token, page, key, onError]);

  function select(order, action) {
    if (locked.current) return;
    setActionError(''); setConfirmation({ order, action, token });
  }
  async function confirm() {
    if (!target || locked.current || !active) return;
    const identity = session.current;
    locked.current = true; setBusy({ token, action: target.action }); setActionError('');
    try {
      const res = await (target.action === 'pay'
        ? waitingPaymentsModel.pay(target.order.order_number, token)
        : waitingPaymentsModel.remove(target.order.order_number, token));
      if (!res?.success) throw new Error('Perubahan belum dikonfirmasi oleh server.');
      if (!identity?.valid || session.current !== identity) return;
      setConfirmation(null); setRevision(value => value + 1);
      showToast(target.action === 'pay' ? 'Pembayaran dikonfirmasi. Pesanan masuk ke riwayat pesanan.' : 'Pesanan menunggu telah dihapus.');
      if (target.action === 'pay') void onUpdated?.();
    } catch (error) {
      if (!identity?.valid || session.current !== identity) return;
      setActionError(error.message); setRevision(value => value + 1); onError(error);
    } finally { locked.current = false; setBusy(null); }
  }
  async function toggleAutoConfirm(nextValue) {
    if (locked.current || !active || !token) return;
    const desired = typeof nextValue === 'boolean' ? nextValue : !Boolean(result.autoConfirm);
    const identity = session.current;
    locked.current = true; setBusy({ token, action: 'autoConfirm' }); setActionError('');
    try {
      const res = await waitingPaymentsModel.setAutoConfirm(desired, token);
      if (!res?.success) throw new Error('Pengaturan konfirmasi otomatis belum dikonfirmasi oleh server.');
      if (!identity?.valid || session.current !== identity) return;
      const enabled = Boolean(res.autoConfirm);
      const settledCount = Number(res.autoSettledCount || 0);
      setConfirmation(null);
      setResult(prev => ({ ...prev, autoConfirm: enabled }));
      setRevision(value => value + 1);
      if (enabled) {
        showToast(
          settledCount > 0
            ? `Konfirmasi otomatis aktif. ${settledCount} pesanan menunggu langsung masuk ke riwayat pesanan.`
            : 'Konfirmasi otomatis aktif. Pesanan Cash / Transfer baru langsung masuk ke riwayat pesanan.'
        );
        if (settledCount > 0) void onUpdated?.();
      } else {
        showToast('Konfirmasi otomatis dimatikan. Pesanan Cash / Transfer kembali menunggu konfirmasi manual atau Bot WA.');
      }
    } catch (error) {
      if (!identity?.valid || session.current !== identity) return;
      setActionError(error.message); onError(error);
    } finally { locked.current = false; setBusy(null); }
  }
  return {
    waitingPayments: result.key === key ? result.payments : [],
    waitingLoading: active && result.key !== key, waitingError: result.key === key ? result.error : '',
    waitingAutoConfirm: Boolean(result.autoConfirm), waitingAutoConfirmBusy: autoConfirmPending,
    toggleWaitingAutoConfirm: toggleAutoConfirm,
    waitingPage: page, setWaitingPage: setPage, waitingHasMore: result.key === key && result.hasMore,
    waitingPending: pending, waitingConfirmation: target, waitingActionError: actionError,
    requestWaitingPaymentAction: select, confirmWaitingPaymentAction: confirm,
    cancelWaitingPaymentAction: () => { if (!locked.current) { setConfirmation(null); setActionError(''); } },
    refreshWaitingPayments: () => { if (!locked.current) setRevision(value => value + 1); }
  };
}
