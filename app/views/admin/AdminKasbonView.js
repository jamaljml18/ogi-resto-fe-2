'use client';
import AdminTableViewport from './AdminTableViewport';
import AdminCustomerNameModal from './AdminCustomerNameModal';
import {formatRupiah,PRESET_COMPANIES,PRESET_DIVISIONS} from '../../models/initialData';

export default function AdminKasbonView({kasbonMonth,setKasbonMonth,kasbonYear,setKasbonYear,kasbonCompany,setKasbonCompany,kasbonDivision,setKasbonDivision,availableDivisions,availableCompanies,monthlyKasbonMatrix,onExportKasbonCsv,kasbonLoading,kasbonError,savingPayments,onToggleKasbonPayment,kasbonNameEditor,kasbonNameSaving,openKasbonNameEditor,updateKasbonNameDraft,closeKasbonNameEditor,saveKasbonNameEditor}) {
  return (
              <div>
                {/* HERO BANNER & KPI CARDS */}
                <div className="schedule-hero-banner" style={{ marginBottom: 18 }}>
                  <div className="schedule-hero-title">
                    <h3>Matriks &amp; Rekap Kasbon Bulanan</h3>
                    <p>
                      Pantau absensi konsumsi dan total tagihan kasbon per karyawan selama satu bulan penuh.
                    </p>
                  </div>
                  <div className="schedule-hero-actions">
                    <button
                      type="button"
                      className="btn-export-csv"
                      onClick={onExportKasbonCsv}
                      title="Unduh data matriks kasbon sebulan penuh dalam format Excel / CSV"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 3v12m0 0-4-4m4 4 4-4" />
                        <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                      </svg>
                      <span>Unduh Rekap Kasbon (CSV)</span>
                    </button>
                  </div>
                </div>

                {/* KPI STATS CARDS */}
                <div className="stats-grid" style={{ marginBottom: 20 }}>
                  <div className="stat-card stat-heritage-burgundy">
                    <div className="stat-icon-wrap" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="5" width="20" height="14" rx="2.5" />
                        <path d="M2 10h20M6 15h4" />
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-label">Total Tagihan Kasbon</span>
                      <div className="stat-val">
                        {formatRupiah(monthlyKasbonMatrix?.totalKasbonAmount || 0)}
                      </div>
                      <div className="stat-subtext">Periode {monthlyKasbonMatrix?.monthName} {kasbonYear}</div>
                    </div>
                  </div>

                  <div className="stat-card stat-heritage-gold">
                    <div className="stat-icon-wrap" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="9" cy="8" r="3.2" />
                        <path d="M3.5 19c1-3 3-4.5 5.5-4.5s4.5 1.5 5.5 4.5" />
                        <circle cx="16.8" cy="9.2" r="2.3" />
                        <path d="M16.5 14.5c1.8.2 3.3 1.4 4 3.5" />
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-label">Karyawan Berkasbon</span>
                      <div className="stat-val">
                        {monthlyKasbonMatrix?.usersWithKasbonCount || 0}
                        <span className="stat-val-muted">
                          / {monthlyKasbonMatrix?.totalUsersCount || 0} aktif
                        </span>
                      </div>
                      <div className="stat-subtext">Memiliki transaksi kasbon bulan ini</div>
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
                      <span className="stat-label">Total Cash / Transfer</span>
                      <div className="stat-val">
                        {formatRupiah(monthlyKasbonMatrix?.totalCashAmount || 0)}
                      </div>
                      <div className="stat-subtext">Transaksi dengan metode Cash / Transfer</div>
                    </div>
                  </div>

                  <div className="stat-card stat-heritage-ink">
                    <div className="stat-icon-wrap" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2.5" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                    </div>
                    <div className="stat-info">
                      <span className="stat-label">Jumlah Hari Kalender</span>
                      <div className="stat-val">
                        {monthlyKasbonMatrix?.daysInMonth || 31} Hari
                      </div>
                      <div className="stat-subtext">{monthlyKasbonMatrix?.monthName} {kasbonYear}</div>
                    </div>
                  </div>
                </div>

                {/* FILTER PERIODE BULAN, TAHUN & PERUSAHAAN */}
                <div className="admin-orders-filter-box" style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                    <strong className="admin-panel-heading">Pilih Periode Rekapitulasi Kasbon</strong>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--primary)', display: 'inline-block' }}></span>
                        Kasbon (KB)
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }}></span>
                        Cash
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#d6c8b6', display: 'inline-block' }}></span>
                        Tidak Ada Order
                      </span>
                    </div>
                  </div>

                  <div className="filter-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                    <div className="filter-field">
                      <label className="filter-label">Bulan</label>
                      <select
                        className="form-input"
                        value={kasbonMonth}
                        onChange={(e) => setKasbonMonth(parseInt(e.target.value, 10))}
                      >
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

                    <div className="filter-field">
                      <label className="filter-label">Tahun</label>
                      <select
                        className="form-input"
                        value={kasbonYear}
                        onChange={(e) => setKasbonYear(parseInt(e.target.value, 10))}
                      >
                        <option value="2024">2024</option>
                        <option value="2025">2025</option>
                        <option value="2026">2026</option>
                        <option value="2027">2027</option>
                        <option value="2028">2028</option>
                        <option value="2029">2029</option>
                        <option value="2030">2030</option>
                      </select>
                    </div>

                    <div className="filter-field">
                      <label className="filter-label">Perusahaan</label>
                      <select
                        className="form-input"
                        value={kasbonCompany}
                        onChange={(e) => setKasbonCompany(e.target.value)}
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
                        value={kasbonDivision || 'Semua'}
                        onChange={(e) => setKasbonDivision(e.target.value)}
                      >
                        <option value="Semua">Semua Divisi</option>
                        {(availableDivisions || PRESET_DIVISIONS).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* KASBON SETTLEMENT PROGRESS BAR (SISA BELUM DIBAYAR VS SUDAH LUNAS) */}
                {monthlyKasbonMatrix?.rows && monthlyKasbonMatrix.rows.length > 0 && (() => {
                  const totalKb = monthlyKasbonMatrix.totalKasbonAmount || 0;
                  const unpaidKb = monthlyKasbonMatrix.unpaidKasbonAmount ?? totalKb;
                  const paidKb = Math.max(0, totalKb - unpaidKb);
                  return (
                    <div className="kasbon-settlement-strip">
                      <div className="kasbon-settlement-item">
                        <span className="kasbon-settlement-dot is-unpaid" aria-hidden="true" />
                        <div>
                          <span className="kasbon-settlement-label">Sisa Belum Dibayar</span>
                          <strong className="kasbon-settlement-val is-unpaid">{formatRupiah(unpaidKb)}</strong>
                        </div>
                      </div>
                      <div className="kasbon-settlement-divider" aria-hidden="true" />
                      <div className="kasbon-settlement-item">
                        <span className="kasbon-settlement-dot is-paid" aria-hidden="true" />
                        <div>
                          <span className="kasbon-settlement-label">Sudah Dikonfirmasi Lunas</span>
                          <strong className="kasbon-settlement-val is-paid">{formatRupiah(paidKb)}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {kasbonLoading && <p role="status" className="notice">Memuat laporan kasbon...</p>}
                {kasbonError && <p role="alert" className="notice notice-error">{kasbonError}</p>}
                {/* MATRIX TABLE */}
                <AdminTableViewport className="kasbon-table-container" label="Tabel kasbon bulanan">
                  {!monthlyKasbonMatrix?.rows || monthlyKasbonMatrix.rows.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
                      <div style={{ fontSize: 36, marginBottom: 12 }}>💳</div>
                      <h4 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
                        Belum Ada Data Transaksi untuk Periode Ini
                      </h4>
                      <p style={{ fontSize: 13, margin: '6px 0 0 0' }}>
                        Tidak ada pesanan tercatat di bulan {monthlyKasbonMatrix?.monthName} {kasbonYear}.
                      </p>
                    </div>
                  ) : (
                    <table className="admin-table kasbon-matrix-table" style={{ fontSize: 12, minWidth: 960 }}>
                      <thead>
                        <tr>
                          <th style={{ width: 44, textAlign: 'center' }}>No</th>
                          <th style={{ minWidth: 160 }}>Nama & Divisi</th>
                          <th style={{ minWidth: 140 }}>Total Kasbon</th>
                          <th style={{ minWidth: 140 }}>Perusahaan</th>
                          <th style={{ minWidth: 170 }}>Aksi / Pelunasan</th>
                          {Array.from({ length: monthlyKasbonMatrix.daysInMonth }, (_, i) => i + 1).map((d) => (
                            <th key={d} style={{ textAlign: 'center', minWidth: 54, padding: '8px 4px' }}>
                              <div style={{ fontSize: 11, fontWeight: 700 }}>Tgl {d}</div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {monthlyKasbonMatrix.rows.map((row, idx) => (
                          <tr key={row.employeeKey} style={{ background: row.totalKasbon > 0 ? '#fffdfa' : '#ffffff' }}>
                            <td style={{ textAlign: 'center', fontWeight: 600, color: '#94a3b8' }}>
                              {idx + 1}
                            </td>
                            <td>
                              <div className="order-customer-name-row">
                                <strong className="order-customer-name" style={{ fontSize: 13, color: '#0f172a' }}>
                                  {row.userName}
                                </strong>
                                <button
                                  type="button"
                                  className="order-inline-name-btn"
                                  disabled={kasbonLoading || Boolean(savingPayments[row.employeeKey])}
                                  onClick={() => openKasbonNameEditor?.(row)}
                                  title="Edit nama karyawan pada periode ini"
                                  aria-label={'Edit nama karyawan ' + row.userName}
                                >
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="m16 3 5 5-12 12H4v-5L16 3Z" />
                                    <path d="m14 5 5 5" />
                                  </svg>
                                </button>
                              </div>
                              <span style={{ fontSize: 11, color: '#64748b', display: 'block' }}>
                                Divisi: {row.division || '-'}
                              </span>
                            </td>
                            <td>
                              {row.totalKasbon > 0 ? (
                                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '4px 8px', display: 'inline-block' }}>
                                  <strong style={{ fontFamily: 'Outfit, sans-serif', fontSize: 13, color: '#dc2626', display: 'block' }}>
                                    {formatRupiah(row.totalKasbon)}
                                  </strong>
                                  <span style={{ fontSize: 9.5, color: '#b91c1c', fontWeight: 700 }}>
                                    Tagihan Kasbon
                                  </span>
                                </div>
                              ) : (
                                <div style={{ background: '#f1f5f9', borderRadius: 8, padding: '3px 8px', display: 'inline-block', color: '#64748b', fontSize: 11.5, fontWeight: 600 }}>
                                  Tidak ada kasbon
                                </div>
                              )}
                            </td>
                            <td>
                              <span className="cat-badge cat-badge-karbohidrat" style={{ fontSize: 11, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block' }}>
                                🏢 {row.company}
                              </span>
                            </td>
                            <td>
                              {row.totalKasbon > 0 ? (
                                <div className="payment-status">
                                  <label className="modern-toggle">
                                    <input type="checkbox" role="switch"
                                      aria-label={'Sudah bayar kasbon ' + row.userName + ' periode ' + monthlyKasbonMatrix.monthName + ' ' + kasbonYear}
                                      checked={row.isPaid === true}
                                      disabled={kasbonLoading || Boolean(savingPayments[row.employeeKey])}
                                      onChange={event => onToggleKasbonPayment(row,event.target.checked)}
                                    />
                                    <span className="toggle-slider"></span>
                                  </label>
                                  <span>{savingPayments[row.employeeKey] ? 'Menyimpan...' : row.isPaid ? 'Sudah bayar' : 'Belum bayar'}</span>
                                  {row.isPaid && row.paidAt && <small>{new Date(row.paidAt).toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta'})}</small>}
                                </div>
                              ) : <span className="text-muted">-</span>}
                            </td>
                            {Array.from({ length: monthlyKasbonMatrix.daysInMonth }, (_, i) => i + 1).map((d) => {
                              const dayData = row.days[d];
                              if (!dayData || (!dayData.hasKasbon && !dayData.hasCash)) {
                                return (
                                  <td key={d} style={{ textAlign: 'center', color: '#cbd5e1', padding: '6px 2px' }}>
                                    -
                                  </td>
                                );
                              }
                              return (
                                <td key={d} style={{ textAlign: 'center', padding: '6px 2px' }}>
                                  {dayData.hasKasbon && (
                                    <div
                                      style={{
                                        background: '#fee2e2',
                                        border: '1px solid #fca5a5',
                                        color: '#b91c1c',
                                        fontWeight: 700,
                                        fontSize: 10.5,
                                        padding: '2px 4px',
                                        borderRadius: 4,
                                        marginBottom: dayData.hasCash ? 3 : 0,
                                        whiteSpace: 'nowrap'
                                      }}
                                      title={`Kasbon: ${formatRupiah(dayData.kasbonAmount)} (${dayData.orderCount} order)`}
                                    >
                                      KB: {Math.round(dayData.kasbonAmount / 1000)}k
                                    </div>
                                  )}
                                  {dayData.hasCash && (
                                    <div
                                      style={{
                                        background: '#dcfce7',
                                        border: '1px solid #86efac',
                                        color: '#15803d',
                                        fontWeight: 700,
                                        fontSize: 10.5,
                                        padding: '2px 4px',
                                        borderRadius: 4,
                                        whiteSpace: 'nowrap'
                                      }}
                                      title={`Cash: ${formatRupiah(dayData.cashAmount)}`}
                                    >
                                      Cash
                                    </div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </AdminTableViewport>
                {kasbonNameEditor && (
                  <AdminCustomerNameModal
                    eyebrow="Kasbon Bulanan"
                    title="Edit Nama Karyawan"
                    description={`Perubahan nama berlaku untuk seluruh pesanan karyawan ini pada periode ${monthlyKasbonMatrix?.monthName || ''} ${kasbonYear}.`}
                    metaLeft={`${kasbonNameEditor.row.company || '-'} / ${kasbonNameEditor.row.division || '-'}`}
                    metaRight={`${monthlyKasbonMatrix?.monthName || ''} ${kasbonYear}`}
                    value={kasbonNameEditor.userName}
                    originalValue={kasbonNameEditor.row.userName}
                    saving={kasbonNameSaving}
                    error={kasbonNameEditor.error}
                    helperText="Nama baru juga otomatis diperbarui pada Riwayat Pesanan dan Laporan CSV untuk periode ini."
                    onChange={updateKasbonNameDraft}
                    onClose={closeKasbonNameEditor}
                    onSave={saveKasbonNameEditor}
                  />
                )}
              </div>
  );
}
