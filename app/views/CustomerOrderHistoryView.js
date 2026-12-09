'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { summarizeKasbonPeriod } from '../models/customerHistoryModel';
import { customerModel } from '../models/customerModel';
import { formatRupiah } from '../models/initialData';

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

function getJakartaNowMonthYear() {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit'
    }).formatToParts(new Date());
    const y = Number(parts.find((p) => p.type === 'year')?.value || new Date().getFullYear());
    const m = Number(parts.find((p) => p.type === 'month')?.value || new Date().getMonth() + 1);
    return { month: m, year: y };
  } catch {
    const now = new Date();
    return { month: now.getMonth() + 1, year: now.getFullYear() };
  }
}

function extractDateParts(order) {
  const rawDate = String(order?.order_date || '').trim();
  const match = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
      iso: `${match[1]}-${match[2]}-${match[3]}`
    };
  }
  const created = String(order?.created_at || '');
  if (created) {
    const d = new Date(created);
    if (!Number.isNaN(d.getTime())) {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(d);
      const y = Number(parts.find((p) => p.type === 'year')?.value || 0);
      const m = Number(parts.find((p) => p.type === 'month')?.value || 0);
      const day = Number(parts.find((p) => p.type === 'day')?.value || 0);
      return {
        year: y,
        month: m,
        day,
        iso: `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      };
    }
  }
  return null;
}

function formatCompactK(amount) {
  const num = Number(amount || 0);
  if (num >= 1000) {
    const k = num / 1000;
    return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(num);
}

function formatShortDate(iso) {
  if (!iso) return '-';
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return iso;
  const monthIdx = Number(match[2]) - 1;
  return `${Number(match[3])} ${MONTH_NAMES[monthIdx]?.slice(0, 3) || match[2]} ${match[1]}`;
}

function normalizeItems(rawItems) {
  if (Array.isArray(rawItems)) return rawItems;
  if (typeof rawItems === 'string') {
    try {
      const parsed = JSON.parse(rawItems);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

export default function CustomerOrderHistoryView({
  customer,
  sessionToken,
  onBackToMenu
}) {
  const initialPeriod = useMemo(() => getJakartaNowMonthYear(), []);
  const [selectedMonth, setSelectedMonth] = useState(initialPeriod.month);
  const [selectedYear, setSelectedYear] = useState(initialPeriod.year);
  const [methodFilter, setMethodFilter] = useState('all'); // 'all' | 'kasbon' | 'cash' | 'waiting'
  const [onlyActiveDays, setOnlyActiveDays] = useState(false);
  const [selectedDayNum, setSelectedDayNum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bundle, setBundle] = useState({
    orders: [],
    waiting_payments: [],
    kasbon_payments: []
  });

  const loadHistory = useCallback(async () => {
    if (!sessionToken) return;
    setLoading(true);
    setError('');
    try {
      const res = await customerModel.getMyOrders(sessionToken);
      setBundle({
        orders: Array.isArray(res?.orders) ? res.orders : [],
        waiting_payments: Array.isArray(res?.waiting_payments) ? res.waiting_payments : [],
        kasbon_payments: Array.isArray(res?.kasbon_payments) ? res.kasbon_payments : []
      });
    } catch (err) {
      setError(err?.message || 'Gagal memuat riwayat pesanan Anda.');
    } finally {
      setLoading(false);
    }
  }, [sessionToken]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadHistory();
    });
    return () => cancelAnimationFrame(frame);
  }, [loadHistory]);

  const periodStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const monthLabel = MONTH_NAMES[selectedMonth - 1] || '';

  const yearOptions = useMemo(() => {
    const years = new Set([initialPeriod.year - 1, initialPeriod.year, initialPeriod.year + 1]);
    for (const o of [...bundle.orders, ...bundle.waiting_payments]) {
      const p = extractDateParts(o);
      if (p?.year) years.add(p.year);
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [bundle.orders, bundle.waiting_payments, initialPeriod.year]);

  const periodSummary = useMemo(() => {
    const days = {};
    let totalKasbon = 0;
    let totalCashPaid = 0;
    let totalWaiting = 0;
    let kasbonCount = 0;
    let cashPaidCount = 0;
    let waitingCount = 0;
    const txList = [];

    const { isKasbonPaid, isKasbonPartiallyPaid, kasbonPaidAt, unpaidKasbon } = summarizeKasbonPeriod(bundle.orders, periodStr);

    for (const order of bundle.orders) {
      const parts = extractDateParts(order);
      if (!parts || parts.year !== selectedYear || parts.month !== selectedMonth) continue;
      const amount = Number(order.total_price || 0);
      const isKasbon = String(order.payment_method || '').toLowerCase() === 'kasbon';

      if (!days[parts.day]) {
        days[parts.day] = {
          day: parts.day,
          kasbonAmount: 0,
          cashAmount: 0,
          waitingAmount: 0,
          orderCount: 0
        };
      }
      days[parts.day].orderCount += 1;

      if (isKasbon) {
        days[parts.day].kasbonAmount += amount;
        totalKasbon += amount;
        kasbonCount += 1;
      } else {
        days[parts.day].cashAmount += amount;
        totalCashPaid += amount;
        cashPaidCount += 1;
      }

      txList.push({
        key: `ord-${order.id || order.order_number}`,
        orderNumber: order.order_number || '-',
        orderDateIso: parts.iso,
        dayNum: parts.day,
        orderDay: order.order_day || '',
        createdAt: order.created_at || '',
        items: normalizeItems(order.items),
        totalPrice: amount,
        location: order.location || '',
        notes: order.notes || '',
        paymentMethod: isKasbon ? 'Kasbon' : 'Cash / Transfer',
        kind: isKasbon ? 'kasbon' : 'cash',
        statusLabel: isKasbon
          ? order.kasbon_is_paid === true
            ? 'Kasbon Lunas'
            : 'Kasbon Belum Bayar'
          : 'Sudah Bayar',
        statusTone: isKasbon ? (order.kasbon_is_paid === true ? 'paid' : 'unpaid') : 'cash'
      });
    }

    for (const w of bundle.waiting_payments) {
      const parts = extractDateParts(w);
      if (!parts || parts.year !== selectedYear || parts.month !== selectedMonth) continue;
      const amount = Number(w.total_price || 0);
      if (!days[parts.day]) {
        days[parts.day] = {
          day: parts.day,
          kasbonAmount: 0,
          cashAmount: 0,
          waitingAmount: 0,
          orderCount: 0
        };
      }
      days[parts.day].waitingAmount += amount;
      days[parts.day].orderCount += 1;
      totalWaiting += amount;
      waitingCount += 1;

      txList.push({
        key: `wait-${w.id || w.order_number}`,
        orderNumber: w.order_number || '-',
        orderDateIso: parts.iso,
        dayNum: parts.day,
        orderDay: w.order_day || '',
        createdAt: w.created_at || '',
        items: normalizeItems(w.items),
        totalPrice: amount,
        location: w.location || '',
        notes: w.notes || '',
        paymentMethod: 'Cash / Transfer',
        kind: 'waiting',
        statusLabel: 'Menunggu Konfirmasi',
        statusTone: 'waiting'
      });
    }

    txList.sort((a, b) => {
      if (b.orderDateIso !== a.orderDateIso) return b.orderDateIso.localeCompare(a.orderDateIso);
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });

    const activeDayNums = Object.keys(days)
      .map(Number)
      .sort((a, b) => a - b);

    return {
      days,
      activeDayNums,
      totalKasbon,
      totalCashPaid,
      totalWaiting,
      kasbonCount,
      cashPaidCount,
      waitingCount,
      isKasbonPaid,
      isKasbonPartiallyPaid,
      unpaidKasbon,
      kasbonPaidAt,
      txList
    };
  }, [bundle, periodStr, selectedMonth, selectedYear]);

  const visibleDays = useMemo(() => {
    const all = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    if (!onlyActiveDays) return all;
    return periodSummary.activeDayNums.length > 0 ? periodSummary.activeDayNums : all;
  }, [daysInMonth, onlyActiveDays, periodSummary.activeDayNums]);

  const filteredTx = useMemo(() => {
    return periodSummary.txList.filter((tx) => {
      if (selectedDayNum !== null && tx.dayNum !== selectedDayNum) return false;
      if (methodFilter === 'all') return true;
      return tx.kind === methodFilter;
    });
  }, [periodSummary.txList, methodFilter, selectedDayNum]);

  const displayName = customer?.full_name || 'Pelanggan';
  const displayCompany = customer?.company || 'PT BMT';
  const displayDivision = customer?.division || '-';

  return (
    <section className="history-page-section" aria-label="Riwayat Pesanan dan Kasbon Saya">
      {/* Header halaman riwayat */}
      <div className="history-page-header">
        <div className="history-page-head-copy">
          <span className="history-page-eyebrow">Buku Catatan Pelanggan &middot; Rekap Bulanan</span>
          <h2 className="history-page-title">Riwayat Pesanan Saya</h2>
          <p className="history-page-subtitle">
            Pantau catatan kasbon bulanan, status pelunasan, serta transaksi Cash / Transfer Anda.
          </p>
        </div>

        <div className="history-page-controls">
          <button
            type="button"
            className="history-back-btn"
            onClick={onBackToMenu}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
            <span>Pesan Makanan</span>
          </button>
          <button
            type="button"
            className="history-refresh-btn"
            onClick={() => void loadHistory()}
            disabled={loading}
            title="Muat ulang data riwayat"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
            <span>{loading ? 'Memuat...' : 'Segarkan'}</span>
          </button>
        </div>
      </div>

      {/* Pemilih Bulan & Tahun */}
      <div className="history-period-bar">
        <div className="history-period-selects">
          <label className="history-select-group">
            <span>Bulan</span>
            <select
              className="form-input history-select"
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(Number(e.target.value));
                setSelectedDayNum(null);
              }}
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name} ({String(idx + 1).padStart(2, '0')})
                </option>
              ))}
            </select>
          </label>
          <label className="history-select-group">
            <span>Tahun</span>
            <select
              className="form-input history-select"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(Number(e.target.value));
                setSelectedDayNum(null);
              }}
            >
              {yearOptions.map((yr) => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="history-legend" aria-label="Keterangan warna">
          <span className="history-legend-item">
            <span className="history-legend-dot is-kb" />
            Kasbon (KB)
          </span>
          <span className="history-legend-item">
            <span className="history-legend-dot is-cs" />
            Cash / Transfer (CS)
          </span>
          <span className="history-legend-item">
            <span className="history-legend-dot is-wait" />
            Menunggu
          </span>
        </div>
      </div>

      {error && (
        <div className="customer-auth-notice is-error" role="alert">
          <div className="customer-auth-notice-copy">
            <span className="customer-auth-notice-text">{error}</span>
          </div>
        </div>
      )}

      {/* 3 Kartu Ringkasan Keuangan Pelanggan */}
      <div className="history-kpi-grid">
        <div className="history-kpi-card is-kasbon">
          <span className="history-kpi-label">Total Kasbon ({monthLabel})</span>
          <strong className="history-kpi-value">{formatRupiah(periodSummary.totalKasbon)}</strong>
          <div className="history-kpi-foot">
            {periodSummary.totalKasbon > 0 ? (
              <span className={`history-status-pill ${periodSummary.isKasbonPaid ? 'is-paid' : 'is-unpaid'}`}>
                {periodSummary.isKasbonPaid
                  ? `Sudah Bayar${periodSummary.kasbonPaidAt ? ` · ${new Date(periodSummary.kasbonPaidAt).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta' })}` : ''}`
                  : periodSummary.isKasbonPartiallyPaid ? 'Sebagian Lunas' : 'Belum Bayar'}
              </span>
            ) : (
              <span className="history-status-pill is-neutral">Tidak ada kasbon</span>
            )}
            <small>{periodSummary.kasbonCount} transaksi</small>
          </div>
        </div>

        <div className="history-kpi-card is-cash">
          <span className="history-kpi-label">Cash / Transfer Lunas</span>
          <strong className="history-kpi-value">{formatRupiah(periodSummary.totalCashPaid)}</strong>
          <div className="history-kpi-foot">
            <span className="history-status-pill is-cash">Terkonfirmasi</span>
            <small>{periodSummary.cashPaidCount} transaksi</small>
          </div>
        </div>

        <div className="history-kpi-card is-waiting">
          <span className="history-kpi-label">Menunggu Pembayaran</span>
          <strong className="history-kpi-value">{formatRupiah(periodSummary.totalWaiting)}</strong>
          <div className="history-kpi-foot">
            <span className={`history-status-pill ${periodSummary.waitingCount > 0 ? 'is-waiting' : 'is-neutral'}`}>
              {periodSummary.waitingCount > 0 ? 'Belum Dikonfirmasi' : 'Semua Aman'}
            </span>
            <small>{periodSummary.waitingCount} transaksi</small>
          </div>
        </div>
      </div>

      {/* MATRIKS HARIAN (Format Rekap Kasbon & Cash Bulanan) */}
      <div className="history-matrix-block">
        <div className="history-matrix-head">
          <div>
            <h3>Rekap Harian {monthLabel} {selectedYear}</h3>
            <p>Ketuk tanggal bertransaksi untuk menyaring rincian menu di bawah.</p>
          </div>
          {periodSummary.activeDayNums.length > 0 && (
            <button
              type="button"
              className={`history-compact-toggle${onlyActiveDays ? ' is-active' : ''}`}
              onClick={() => setOnlyActiveDays((prev) => !prev)}
            >
              {onlyActiveDays ? 'Tampilkan Semua Tgl (1–' + daysInMonth + ')' : 'Ringkas Tanggal Aktif'}
            </button>
          )}
        </div>

        <div className="history-matrix-scroll">
          <table className="history-matrix-table">
            <thead>
              <tr>
                <th className="col-identity">Nama &amp; Divisi</th>
                <th className="col-total">Total Kasbon</th>
                <th className="col-company">Perusahaan</th>
                <th className="col-status">Status Kasbon</th>
                {visibleDays.map((d) => (
                  <th
                    key={d}
                    className={`col-day${selectedDayNum === d ? ' is-day-active' : ''}`}
                  >
                    Tgl {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="col-identity">
                  <strong>{displayName}</strong>
                  <span>Divisi: {displayDivision}</span>
                </td>
                <td className="col-total">
                  {periodSummary.totalKasbon > 0 ? (
                    <div className={`history-kasbon-box${periodSummary.isKasbonPaid ? ' is-paid' : ''}`}>
                      <strong>{formatRupiah(periodSummary.totalKasbon)}</strong>
                      <span>{periodSummary.isKasbonPaid ? 'Kasbon Lunas' : periodSummary.isKasbonPartiallyPaid ? 'Kasbon Sebagian Lunas' : 'Tagihan Kasbon'}</span>
                      {periodSummary.isKasbonPartiallyPaid && <small>Sisa tagihan: {formatRupiah(periodSummary.unpaidKasbon)}</small>}
                    </div>
                  ) : (
                    <span className="history-empty-badge">Tidak ada kasbon</span>
                  )}
                </td>
                <td className="col-company">
                  <span className="history-company-pill">{displayCompany}</span>
                </td>
                <td className="col-status">
                  {periodSummary.totalKasbon > 0 ? (
                    <div className="history-status-cell">
                      <span className={`history-status-dot ${periodSummary.isKasbonPaid ? 'is-paid' : 'is-unpaid'}`} />
                      <div>
                        <strong>{periodSummary.isKasbonPaid ? 'Sudah bayar' : periodSummary.isKasbonPartiallyPaid ? 'Sebagian lunas' : 'Belum bayar'}</strong>
                        {periodSummary.isKasbonPaid && periodSummary.kasbonPaidAt && (
                          <small>
                            {new Date(periodSummary.kasbonPaidAt).toLocaleDateString('id-ID', {
                              timeZone: 'Asia/Jakarta'
                            })}
                          </small>
                        )}
                      </div>
                    </div>
                  ) : (
                    <span className="history-dash">-</span>
                  )}
                </td>
                {visibleDays.map((d) => {
                  const info = periodSummary.days[d];
                  const isSelected = selectedDayNum === d;
                  if (!info) {
                    return (
                      <td key={d} className="col-day is-empty">
                        -
                      </td>
                    );
                  }
                  return (
                    <td key={d} className={`col-day${isSelected ? ' is-day-active' : ''}`}>
                      <button
                        type="button"
                        className="history-day-cell-btn"
                        onClick={() => setSelectedDayNum((prev) => (prev === d ? null : d))}
                        title={`Tgl ${d} ${monthLabel} — klik untuk lihat rincian`}
                      >
                        {info.kasbonAmount > 0 && (
                          <span className="history-cell-chip is-kb">
                            KB: {formatCompactK(info.kasbonAmount)}
                          </span>
                        )}
                        {info.cashAmount > 0 && (
                          <span className="history-cell-chip is-cs">
                            CS: {formatCompactK(info.cashAmount)}
                          </span>
                        )}
                        {info.waitingAmount > 0 && (
                          <span className="history-cell-chip is-wait">
                            Tunggu: {formatCompactK(info.waitingAmount)}
                          </span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* RINCIAN TRANSAKSI BULAN INI */}
      <div className="history-tx-block">
        <div className="history-tx-head">
          <div className="history-tx-title-wrap">
            <h3>
              Rincian Transaksi {selectedDayNum !== null ? `· Tanggal ${selectedDayNum} ${monthLabel}` : `· ${monthLabel} ${selectedYear}`}
            </h3>
            {selectedDayNum !== null && (
              <button
                type="button"
                className="customer-auth-inline-link"
                onClick={() => setSelectedDayNum(null)}
              >
                Tampilkan seluruh bulan
              </button>
            )}
          </div>

          <div className="history-filter-pills" role="tablist" aria-label="Filter metode pembayaran">
            {[
              { id: 'all', label: `Semua (${periodSummary.txList.length})` },
              { id: 'kasbon', label: `Kasbon (${periodSummary.kasbonCount})` },
              { id: 'cash', label: `Cash/Transfer (${periodSummary.cashPaidCount})` },
              { id: 'waiting', label: `Menunggu (${periodSummary.waitingCount})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={methodFilter === tab.id}
                className={`history-filter-pill${methodFilter === tab.id ? ' is-active' : ''}`}
                onClick={() => setMethodFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="history-empty-state">
            <p>Memuat riwayat pesanan Anda...</p>
          </div>
        ) : filteredTx.length === 0 ? (
          <div className="history-empty-state">
            <h4>Belum Ada Transaksi pada Filter Ini</h4>
            <p>
              Tidak ditemukan pesanan pada periode {monthLabel} {selectedYear}
              {selectedDayNum !== null ? ` tanggal ${selectedDayNum}` : ''}.
            </p>
            <button type="button" className="customer-submit-btn history-empty-cta" onClick={onBackToMenu}>
              <span>Mulai Pesan Makanan</span>
            </button>
          </div>
        ) : (
          <div className="history-tx-list">
            {filteredTx.map((tx) => (
              <article key={tx.key} className="history-tx-card">
                <div className="history-tx-top">
                  <div className="history-tx-meta">
                    <span className="history-tx-date">
                      {tx.orderDay ? `${tx.orderDay}, ` : ''}
                      {formatShortDate(tx.orderDateIso)}
                    </span>
                    <span className="history-tx-code">{tx.orderNumber}</span>
                  </div>
                  <span className={`history-status-pill is-${tx.statusTone}`}>
                    {tx.statusLabel}
                  </span>
                </div>

                <ul className="history-tx-items">
                  {tx.items.length > 0 ? (
                    tx.items.map((item, idx) => (
                      <li key={`${tx.key}-item-${idx}`}>
                        <span>
                          {item.name || item.menu_name || 'Menu'} &times;{item.qty || item.quantity || 1}
                        </span>
                        <span>
                          {formatRupiah(
                            Number(item.price || 0) * Number(item.qty || item.quantity || 1),
                            true
                          )}
                        </span>
                      </li>
                    ))
                  ) : (
                    <li>
                      <span>Pesanan katering</span>
                      <span>{formatRupiah(tx.totalPrice, true)}</span>
                    </li>
                  )}
                </ul>

                <div className="history-tx-foot">
                  <div className="history-tx-extra">
                    <span className="history-tx-method">{tx.paymentMethod}</span>
                    {tx.location && <span className="history-tx-loc">&middot; {tx.location}</span>}
                    {tx.notes && <span className="history-tx-note">&middot; Catatan: {tx.notes}</span>}
                  </div>
                  <strong className="history-tx-total">{formatRupiah(tx.totalPrice, true)}</strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
