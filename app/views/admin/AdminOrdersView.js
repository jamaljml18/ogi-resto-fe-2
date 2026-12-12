'use client';
import { useState } from 'react';
import AdminTableViewport from './AdminTableViewport';
import { orderDailyIdentity } from '../../models/identityModel';
import {DAYS_LIST,formatRupiah,PRESET_COMPANIES,PRESET_DIVISIONS,PRESET_LOCATIONS} from '../../models/initialData';

export default function AdminOrdersView({refreshOrdersHistory,ordersHistoryError,ordersSummary,totalPortionsSold,ordersHistory,ordersGroupedHistory=[],ordersCompact=false,setOrdersCompact,adminOrdersFilter,setAdminOrdersFilter,adminOrdersSearch,setAdminOrdersSearch,onResetOrdersFilter,onExportCsv,userDailyTotals,userDailyOrderCounts,todayIsoDate,availableDivisions,availableCompanies,availableLocations,openOrderEditor,handleDeleteOrder,deletingOrderNumber=''}) {
  const [pendingDeleteOrder, setPendingDeleteOrder] = useState(null);
  const visibleOrders = ordersCompact ? ordersGroupedHistory : ordersHistory;

  function requestDeleteOrder(orderNumber, fallbackRow) {
    const exact = ordersHistory.find((item) => item.order_number === orderNumber) || fallbackRow;
    setPendingDeleteOrder({
      orderNumber,
      userName: exact?.user_name || exact?.userName || fallbackRow?.user_name || '-',
      company: exact?.company || fallbackRow?.company || '-',
      division: exact?.division || fallbackRow?.division || '-',
      orderDate: exact?.order_date || fallbackRow?.order_date || '-',
      paymentMethod: exact?.payment_method || exact?.paymentMethod || fallbackRow?.payment_method || 'Cash',
      totalPrice: exact?.total_price ?? exact?.totalPrice ?? fallbackRow?.total_price ?? 0
    });
  }

  async function confirmDeleteOrder() {
    if (!pendingDeleteOrder || !handleDeleteOrder) return;
    const ok = await handleDeleteOrder(pendingDeleteOrder.orderNumber);
    if (ok) {
      setPendingDeleteOrder(null);
    }
  }

  const isConfirmDeleting = Boolean(
    pendingDeleteOrder && deletingOrderNumber === pendingDeleteOrder.orderNumber
  );
  return (
              <div>
                <div className="schedule-hero-banner">
                  <div className="schedule-hero-title">
                    <h3>Riwayat Pesanan &amp; Laporan CSV</h3>
                    <p>Data diperbarui otomatis setiap 5 detik selama tab ini aktif, mengikuti filter yang dipilih.</p>
                  </div>
                  <button type="button" className="btn-outline-admin" onClick={refreshOrdersHistory}>Muat Ulang</button>
                </div>
                {ordersHistoryError && <p className="payment-history-error" role="status">{ordersHistoryError} Data terakhir tetap ditampilkan. Silakan muat ulang.</p>}
                {/* 4 EXECUTIVE KPI STATS CARDS */}
                <div className="stats-grid">
                  <div className="stat-card stat-heritage-burgundy">
                    <div className="stat-icon-wrap" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 10h14l-1.3 8.5a2 2 0 0 1-2 1.7H8.3a2 2 0 0 1-2-1.7L5 10Z" />
                        <path d="M9 10V7.5a3 3 0 0 1 6 0V10" />
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-label">Total Transaksi</span>
                      <div className="stat-val">{ordersSummary.totalTransactions} Pesanan</div>
                      <div className="stat-subtext">Pemesanan tercatat di sistem</div>
                    </div>
                  </div>

                  <div className="stat-card stat-heritage-emerald">
                    <div className="stat-icon-wrap" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
                        <circle cx="12" cy="12" r="2.8" />
                        <path d="M6.5 12h.01M17.5 12h.01" />
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-label">Total Omset Penjualan</span>
                      <div className="stat-val">
                        {formatRupiah(ordersSummary.totalRevenue, false)}
                      </div>
                      <div className="stat-subtext">Akumulasi pendapatan order</div>
                    </div>
                  </div>

                  <div className="stat-card stat-heritage-gold">
                    <div className="stat-icon-wrap" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 17l6-6 4 4 7-8" />
                        <path d="M15 7h5v5" />
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-label">Rata-rata Nilai Order</span>
                      <div className="stat-val">
                        {formatRupiah(ordersSummary.averageOrderValue, false)}
                      </div>
                      <div className="stat-subtext">Per struk pemesanan</div>
                    </div>
                  </div>

                  <div className="stat-card stat-heritage-ink">
                    <div className="stat-icon-wrap" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 13h16c-.6 4.4-3.8 7-8 7s-7.4-2.6-8-7Z" />
                        <path d="M8 9.5c-.7-1.1.7-1.9 0-3M12 8.8c-.7-1.1.7-1.9 0-3M16 9.5c-.7-1.1.7-1.9 0-3" />
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-label">Total Porsi Terjual</span>
                      <div className="stat-val">
                        {totalPortionsSold} Porsi
                      </div>
                      <div className="stat-subtext">Seluruh menu makanan</div>
                    </div>
                  </div>
                </div>

                <div className="orders-grouping-toolbar">
                  <div>
                    <strong>{ordersCompact ? 'Ringkasan per Pemesan' : 'Rincian per Pesanan'}</strong>
                    <p>{ordersCompact
                      ? 'Satu baris per nama, perusahaan, divisi, dan tanggal pengantaran. Menu dan total dijumlahkan.'
                      : 'Setiap nomor pesanan ditampilkan sebagai satu baris.'}</p>
                    <span>{visibleOrders.length} baris dari {ordersHistory.length} pesanan</span>
                  </div>
                  <button type="button" className="btn-outline-admin" aria-pressed={ordersCompact}
                    onClick={() => setOrdersCompact(previous => !previous)}>
                    {ordersCompact ? 'Tampilkan Semua Pesanan' : 'Ringkas per Pemesan'}
                  </button>
                </div>

                {/* TOOLBAR FILTER MULTI-DIMENSI & EXPORT */}
                <div className="filter-card-panel">
                  <div className="filter-card-header">
                    <div>
                      <h4 className="admin-panel-heading">
                        Filter &amp; Pencarian Riwayat Pemesanan
                      </h4>
                      <p className="admin-panel-sub">
                        Saring data berdasarkan nama, divisi, perusahaan, atau jadwal pengantaran.
                      </p>
                    </div>
                    <div>
                      <button
                        type="button"
                        className="btn-export-csv"
                        onClick={onExportCsv}
                        title="Unduh data pesanan ke dalam file Microsoft Excel / Spreadsheet CSV"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 3v12m0 0-4-4m4 4 4-4" />
                          <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                        </svg>
                        <span>{ordersCompact ? 'Unduh CSV Ringkasan' : 'Unduh Laporan Excel / CSV'}</span>
                      </button>
                    </div>
                  </div>

                  {/* FILTER WAKTU (TANGGAL, BULAN, TAHUN, DAN RANGE) */}
                  <div className="filter-date-row admin-filter-date-row">
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 170 }}>
                      <label className="filter-label">
                        Filter Tanggal / Periode
                      </label>
                      <select
                        className="form-input"
                        value={adminOrdersFilter.dateFilterType || 'all'}
                        onChange={(e) =>
                          setAdminOrdersFilter({
                            ...adminOrdersFilter,
                            dateFilterType: e.target.value
                          })
                        }
                      >
                        <option value="all">Semua Waktu</option>
                        <option value="today">Hari Ini</option>
                        <option value="single">Pilih Tanggal Tertentu</option>
                        <option value="range">Rentang Tanggal (Date Range)</option>
                        <option value="month_year">Bulan &amp; Tahun</option>
                      </select>
                    </div>

                    {adminOrdersFilter.dateFilterType === 'today' && (
                      <div className="admin-date-chip">
                        <span className="order-day-live-dot" aria-hidden="true" />
                        <span>Pesanan Tanggal: <strong>{todayIsoDate || 'Hari Ini'}</strong></span>
                      </div>
                    )}

                    {adminOrdersFilter.dateFilterType === 'single' && (
                      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 160 }}>
                        <label className="filter-label" style={{ fontWeight: 700, color: '#334155' }}>
                          Pilih Tanggal:
                        </label>
                        <input
                          type="date"
                          className="form-input"
                          value={adminOrdersFilter.singleDate || ''}
                          onChange={(e) =>
                            setAdminOrdersFilter({
                              ...adminOrdersFilter,
                              singleDate: e.target.value
                            })
                          }
                        />
                      </div>
                    )}

                    {adminOrdersFilter.dateFilterType === 'range' && (
                      <>
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 150 }}>
                          <label className="filter-label" style={{ fontWeight: 700, color: '#334155' }}>
                            Dari Tanggal:
                          </label>
                          <input
                            type="date"
                            className="form-input"
                            value={adminOrdersFilter.startDate || ''}
                            onChange={(e) =>
                              setAdminOrdersFilter({
                                ...adminOrdersFilter,
                                startDate: e.target.value
                              })
                            }
                          />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 150 }}>
                          <label className="filter-label" style={{ fontWeight: 700, color: '#334155' }}>
                            Sampai Tanggal:
                          </label>
                          <input
                            type="date"
                            className="form-input"
                            value={adminOrdersFilter.endDate || ''}
                            onChange={(e) =>
                              setAdminOrdersFilter({
                                ...adminOrdersFilter,
                                endDate: e.target.value
                              })
                            }
                          />
                        </div>
                      </>
                    )}

                    {adminOrdersFilter.dateFilterType === 'month_year' && (
                      <>
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 150 }}>
                          <label className="filter-label" style={{ fontWeight: 700, color: '#334155' }}>
                            Pilih Bulan:
                          </label>
                          <select
                            className="form-input"
                            value={adminOrdersFilter.month || 'Semua'}
                            onChange={(e) =>
                              setAdminOrdersFilter({
                                ...adminOrdersFilter,
                                month: e.target.value,
                                year: e.target.value !== 'Semua' && (!adminOrdersFilter.year || adminOrdersFilter.year === 'Semua')
                                  ? (todayIsoDate?.slice(0, 4) || String(new Date().getFullYear()))
                                  : adminOrdersFilter.year
                              })
                            }
                          >
                            <option value="Semua">Semua Bulan</option>
                            <option value="1">Januari (01)</option>
                            <option value="2">Februari (02)</option>
                            <option value="3">Maret (03)</option>
                            <option value="4">April (04)</option>
                            <option value="5">Mei (05)</option>
                            <option value="6">Juni (06)</option>
                            <option value="7">Juli (07)</option>
                            <option value="8">Agustus (08)</option>
                            <option value="9">September (09)</option>
                            <option value="10">Oktober (10)</option>
                            <option value="11">November (11)</option>
                            <option value="12">Desember (12)</option>
                          </select>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 130 }}>
                          <label className="filter-label" style={{ fontWeight: 700, color: '#334155' }}>
                            Pilih Tahun:
                          </label>
                          <select
                            className="form-input"
                            value={adminOrdersFilter.year || 'Semua'}
                            onChange={(e) =>
                              setAdminOrdersFilter({
                                ...adminOrdersFilter,
                                year: e.target.value,
                                month: e.target.value === 'Semua' ? 'Semua' : adminOrdersFilter.month
                              })
                            }
                          >
                            <option value="Semua">Semua Tahun</option>
                            <option value="2024">2024</option>
                            <option value="2025">2025</option>
                            <option value="2026">2026</option>
                            <option value="2027">2027</option>
                            <option value="2028">2028</option>
                            <option value="2029">2029</option>
                            <option value="2030">2030</option>
                          </select>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="filter-grid">
                    <div className="filter-field">
                      <label className="filter-label">Cari Nama Pemesan</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Ketik kata kunci..."
                        value={adminOrdersSearch}
                        onChange={(e) => setAdminOrdersSearch(e.target.value)}
                      />
                    </div>

                    <div className="filter-field">
                      <label className="filter-label">Perusahaan</label>
                      <select
                        className="form-input"
                        value={adminOrdersFilter.company}
                        onChange={(e) =>
                          setAdminOrdersFilter({ ...adminOrdersFilter, company: e.target.value })
                        }
                      >
                        <option value="Semua">Semua Perusahaan</option>
                        {(availableCompanies || PRESET_COMPANIES).map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="filter-field">
                      <label className="filter-label">Divisi / Departemen</label>
                      <select
                        className="form-input"
                        value={adminOrdersFilter.division}
                        onChange={(e) =>
                          setAdminOrdersFilter({ ...adminOrdersFilter, division: e.target.value })
                        }
                      >
                        <option value="Semua">Semua Divisi</option>
                        {(availableDivisions || PRESET_DIVISIONS).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="filter-field">
                      <label className="filter-label">Lokasi Pengantaran</label>
                      <select
                        className="form-input"
                        value={adminOrdersFilter.location}
                        onChange={(e) =>
                          setAdminOrdersFilter({ ...adminOrdersFilter, location: e.target.value })
                        }
                      >
                        <option value="Semua">Semua Lokasi</option>
                        {(availableLocations || PRESET_LOCATIONS).map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="filter-field">
                      <label className="filter-label">Jadwal Hari</label>
                      <select
                        className="form-input"
                        value={adminOrdersFilter.day}
                        onChange={(e) =>
                          setAdminOrdersFilter({ ...adminOrdersFilter, day: e.target.value })
                        }
                      >
                        <option value="Semua">Semua Hari</option>
                        {DAYS_LIST.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="filter-field" style={{ justifyContent: 'flex-end', display: 'flex', flexDirection: 'column' }}>
                      <button
                        type="button"
                        className="btn-reset-filters"
                        onClick={onResetOrdersFilter}
                      >
                        ↺ Bersihkan Semua Filter
                      </button>
                    </div>
                  </div>
                </div>

                {/* TABEL RIWAYAT PESANAN */}
                <AdminTableViewport className="orders-history-table-container" label="Tabel riwayat pesanan">
                  {ordersHistory.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
                      <div style={{ fontSize: 36, marginBottom: 12 }}>📭</div>
                      <h4 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
                        Belum Ada Pesanan yang Sesuai
                      </h4>
                      <p style={{ fontSize: 13, margin: '6px 0 0 0' }}>
                        Tidak ada riwayat transaksi yang cocok dengan kriteria filter saat ini.
                      </p>
                    </div>
                  ) : (
                    <table className={'admin-table orders-history-table' + (ordersCompact ? ' orders-table-grouped' : '')}>
                      <colgroup>
                        <col className="order-col-reference" />
                        <col className="order-col-customer" />
                        <col className="order-col-menu" />
                        <col className="order-col-office" />
                        <col className="order-col-delivery" />
                        <col className="order-col-payment" />
                        <col className="order-col-total" />
                        <col className="order-col-daily" />
                        <col className="order-col-actions" />
                      </colgroup>
                      <thead>
                        <tr>
                          <th>Waktu & No. Order</th>
                          <th>Data Pemesan</th>
                          <th>Detail Menu & Catatan</th>
                          <th>Kantor & Lokasi</th>
                          <th>Jadwal Pengantaran</th>
                          <th>Metode Bayar</th>
                          <th style={{ textAlign: 'right' }}>{ordersCompact ? 'Total Gabungan' : 'Total Order'}</th>
                          <th style={{ textAlign: 'right' }}>Total Harian Pemesan</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleOrders.map((ord) => {
                          const dateFormatted = ord.created_at
                            ? new Date(ord.created_at).toLocaleString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : '-';

                          const paymentMethod = ord.payment_method || ord.paymentMethod || 'Cash';
                          const isKasbon = paymentMethod === 'Kasbon';
                          const notes = ord.notes || '';
                          const userKey = orderDailyIdentity(ord);
                          const dailyTotal = ordersCompact ? ord.total_price : (userDailyTotals && userDailyTotals[userKey]) || (ord.total_price || ord.totalPrice);
                          const orderCount = ordersCompact ? ord.order_count : (userDailyOrderCounts && userDailyOrderCounts[userKey]) || 1;

                          return (
                            <tr key={ord._group_key || ord.order_number || ord.id}>
                              <td>
                                <strong className={'order-reference' + (ordersCompact ? ' order-reference-grouped' : '')}>
                                  {ordersCompact ? ord.order_count + ' pesanan digabung' : ord.order_number || ord.id}
                                </strong>
                                {ordersCompact && <details className="order-group-numbers">
                                  <summary>Lihat nomor pesanan</summary>
                                  <div className="order-group-number-list">
                                    {ord.order_numbers.map((number, index) => <div key={number + '-' + index}>{number}</div>)}
                                  </div>
                                </details>}
                                <div className="order-row-time">🕒 {ordersCompact ? 'Terakhir: ' : ''}{dateFormatted}</div>
                              </td>
                              <td>
                                <div className="order-customer-name-row">
                                  <strong className="order-customer-name">{ord.user_name || ord.userName}</strong>
                                  {!(ordersCompact && ord.order_numbers?.length > 1) && (ord.order_numbers?.[0] || ord.order_number) && (
                                    <button
                                      type="button"
                                      className="order-inline-name-btn"
                                      onClick={() => openOrderEditor(ord.order_numbers?.[0] || ord.order_number, { focusField: 'userName' })}
                                      title="Edit nama pelanggan"
                                      aria-label={'Edit nama pelanggan ' + (ord.user_name || ord.userName)}
                                    >
                                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="m16 3 5 5-12 12H4v-5L16 3Z" />
                                        <path d="m14 5 5 5" />
                                      </svg>
                                    </button>
                                  )}
                                </div>
                                <div className="order-secondary-text">Divisi: <strong>{ord.division}</strong></div>
                              </td>
                              <td>
                                <ul className="order-menu-list">
                                  {Array.isArray(ord.items) && ord.items.filter(item => item && !item._meta).map((item, index) => {
                                    const qty = Number(item.qty) || 1;
                                    const isMultiQty = qty > 1;
                                    return (
                                      <li key={index} className={isMultiQty ? 'order-menu-row is-multi-qty' : 'order-menu-row'}>
                                        <span className="order-menu-name">{item.name}</span>
                                        <span
                                          className={'order-menu-quantity' + (isMultiQty ? ' is-multi-qty' : '')}
                                          title={isMultiQty ? `Perhatian: ${qty} porsi` : '1 porsi'}
                                          aria-label={`${qty} porsi`}
                                        >
                                          ×{qty}
                                        </span>
                                      </li>
                                    );
                                  })}
                                </ul>
                                {notes && (ordersCompact ? (
                                  <details className="order-notes">
                                    <summary>📝 Lihat catatan</summary>
                                    <p>{notes}</p>
                                  </details>
                                ) : (
                                  <div className="order-notes order-notes-visible">
                                    <strong>Catatan:</strong>
                                    <p>{notes}</p>
                                  </div>
                                ))}
                              </td>
                              <td>
                                <span className="order-company-badge">
                                  <span aria-hidden="true">🏢</span><span>{ord.company || '-'}</span>
                                </span>
                                <div className="order-location"><span aria-hidden="true">📍</span><span>{ord.location || '-'}</span></div>
                              </td>
                              <td>
                                <span className="order-delivery-day">📅 {ord.order_day || ord.orderDay || 'Hari Ini'}</span>
                                {ord.order_date && <div className="order-delivery-date">
                                  <span>Tgl Kirim:</span> <time dateTime={ord.order_date}>{ord.order_date}</time>
                                </div>}
                              </td>
                              <td>
                                {ord.payment_methods?.length > 1 ? (
                                  <div className="order-group-payment-methods">
                                    <span className="order-payment-badge order-payment-cash">Cash / Transfer</span>
                                    <span className="order-payment-subtotal">{formatRupiah(ord.cash_total)}</span>
                                    <span className="order-payment-badge order-payment-kasbon">Kasbon</span>
                                    <span className="order-payment-subtotal">{formatRupiah(ord.kasbon_total)}</span>
                                  </div>
                                ) : (
                                  <span className={'order-payment-badge ' + (isKasbon ? 'order-payment-kasbon' : 'order-payment-cash')}>
                                    <span aria-hidden="true">{isKasbon ? '📝' : '💵'}</span>
                                    <span>{isKasbon ? 'Kasbon' : 'Cash / Transfer'}</span>
                                  </span>
                                )}
                              </td>
                              <td className="order-amount-cell">
                                <strong className="order-amount">{formatRupiah(ord.total_price ?? ord.totalPrice)}</strong>
                              </td>
                              <td className="order-amount-cell">
                                <strong className={'order-amount' + (orderCount > 1 ? ' order-amount-accent' : '')}>{formatRupiah(dailyTotal)}</strong>
                                <span className={'order-daily-count' + (orderCount > 1 ? ' order-daily-count-accumulated' : '')}>
                                  {orderCount > 1 ? 'Akumulasi (' + orderCount + '× order)' : '1× order'}
                                </span>
                              </td>
                              <td>
                                {ordersCompact && ord.order_numbers?.length > 1 ? (
                                  <details className="order-edit-picker">
                                    <summary>Kelola ({ord.order_numbers.length})</summary>
                                    <div className="order-picker-list">
                                      {ord.order_numbers.map((number) => (
                                        <div key={number} className="order-picker-row">
                                          <button type="button" onClick={() => openOrderEditor(number)}>
                                            Edit {number}
                                          </button>
                                          {handleDeleteOrder && (
                                            <button
                                              type="button"
                                              className="order-picker-delete-btn"
                                              disabled={Boolean(deletingOrderNumber)}
                                              onClick={() => requestDeleteOrder(number, ord)}
                                              title={'Hapus pesanan ' + number}
                                            >
                                              Hapus
                                            </button>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </details>
                                ) : (
                                  <div className="admin-row-actions-group">
                                    <button
                                      type="button"
                                      className="admin-row-action admin-row-action-edit"
                                      onClick={() => openOrderEditor(ord.order_numbers?.[0] || ord.order_number)}
                                      aria-label={'Edit pesanan ' + (ord.user_name || ord.userName)}
                                    >
                                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m16 3 5 5-12 12H4v-5L16 3ZM14 5l5 5" /></svg>
                                      <span>Edit</span>
                                    </button>
                                    {handleDeleteOrder && (ord.order_numbers?.[0] || ord.order_number) && (
                                      <button
                                        type="button"
                                        className="admin-row-action admin-row-action-delete"
                                        disabled={Boolean(deletingOrderNumber)}
                                        onClick={() => requestDeleteOrder(ord.order_numbers?.[0] || ord.order_number, ord)}
                                        aria-label={'Hapus pesanan ' + (ord.user_name || ord.userName)}
                                        title="Hapus pesanan (otomatis memperbarui Kasbon Bulanan)"
                                      >
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                          <path d="M3 6h18" />
                                          <path d="M8 6V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v2" />
                                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                          <path d="M10 11v6M14 11v6" />
                                        </svg>
                                        <span>{deletingOrderNumber === (ord.order_numbers?.[0] || ord.order_number) ? '...' : 'Hapus'}</span>
                                      </button>
                                    )}
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </AdminTableViewport>

                {/* MODAL KONFIRMASI HAPUS PESANAN */}
                {pendingDeleteOrder && (
                  <div
                    className="modal-overlay admin-delete-confirm-overlay"
                    onClick={() => !isConfirmDeleting && setPendingDeleteOrder(null)}
                  >
                    <div
                      className="admin-delete-confirm-card"
                      role="dialog"
                      aria-modal="true"
                      aria-labelledby="admin-delete-order-title"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="admin-delete-confirm-head">
                        <span className="admin-delete-confirm-icon" aria-hidden="true">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18" />
                            <path d="M8 6V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v2" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6M14 11v6" />
                          </svg>
                        </span>
                        <div>
                          <h4 id="admin-delete-order-title">Hapus Data Pesanan?</h4>
                          <p>Tindakan ini bersifat permanen dan tidak dapat dibatalkan.</p>
                        </div>
                      </div>

                      <div className="admin-delete-confirm-summary">
                        <div>
                          <span>No. Pesanan</span>
                          <strong>{pendingDeleteOrder.orderNumber}</strong>
                        </div>
                        <div>
                          <span>Pemesan</span>
                          <strong>{pendingDeleteOrder.userName}</strong>
                        </div>
                        <div>
                          <span>Perusahaan / Divisi</span>
                          <strong>{pendingDeleteOrder.company} &middot; {pendingDeleteOrder.division}</strong>
                        </div>
                        <div>
                          <span>Tanggal &amp; Metode</span>
                          <strong>{pendingDeleteOrder.orderDate} &middot; {pendingDeleteOrder.paymentMethod}</strong>
                        </div>
                        <div>
                          <span>Total Order</span>
                          <strong className="is-amount">{formatRupiah(pendingDeleteOrder.totalPrice)}</strong>
                        </div>
                      </div>

                      {String(pendingDeleteOrder.paymentMethod).toLowerCase() === 'kasbon' && (
                        <div className="admin-delete-kasbon-note" role="note">
                          <strong>Sinkronisasi Kasbon Bulanan:</strong> Pesanan ini menggunakan metode <strong>Kasbon</strong>. Menghapus pesanan ini juga akan otomatis mengurangi/menghapus tagihan karyawan terkait pada tab <strong>Kasbon Bulanan</strong>.
                        </div>
                      )}

                      <div className="admin-delete-confirm-actions">
                        <button
                          type="button"
                          className="btn-outline-admin"
                          disabled={isConfirmDeleting}
                          onClick={() => setPendingDeleteOrder(null)}
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          className="admin-delete-confirm-btn"
                          disabled={isConfirmDeleting}
                          onClick={confirmDeleteOrder}
                        >
                          {isConfirmDeleting ? 'Menghapus...' : 'Ya, Hapus Pesanan'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
  );
}
