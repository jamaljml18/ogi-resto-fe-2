'use client';
import AdminTableViewport from './AdminTableViewport';
import MenuCategoryIcon from '../MenuCategoryIcon';
import { DAYS_LIST, formatRupiah } from '../../models/initialData';

export default function AdminScheduleView({todayName,adminScheduleDay,setAdminScheduleDay,adminScheduleSearch,setAdminScheduleSearch,adminScheduleCategory,setAdminScheduleCategory,categories,filteredAdminMenus,adminAllMenus,adminSchedules,activeCountForDay,isSavingSchedule,onSaveSchedules,onToggleMenuDayAvailability,onBulkToggleDay,setShowAddMenuModal,onOpenEditModal,onDeleteMenu}) {
  return (
                <div>
                  <div className="schedule-hero-banner">
                    <div className="schedule-hero-title">
                      <h3>Pengaturan Ketersediaan Menu Harian</h3>
                      <p>
                        Pilih hari di bawah untuk mengaktifkan atau menonaktifkan menu yang tersedia bagi pelanggan.
                      </p>
                    </div>
                    <div className="schedule-hero-actions">
                      <button
                        type="button"
                        className="btn-outline-admin"
                        onClick={() => setShowAddMenuModal(true)}
                      >
                        + Tambah Menu Baru
                      </button>
                      <button
                        type="button"
                        className="btn-export-csv"
                        onClick={onSaveSchedules}
                        disabled={isSavingSchedule}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
                          <path d="M17 21v-8H7v8M7 3v5h8" />
                        </svg>
                        <span>{isSavingSchedule ? 'Menyimpan...' : 'Simpan Jadwal'}</span>
                      </button>
                    </div>
                  </div>

                {/* 7-DAY SEGMENTED CONTROL */}
                <div className="admin-days-segmented-bar">
                  {DAYS_LIST.map((day) => {
                    const isToday = day === todayName;
                    const isActive = adminScheduleDay === day;
                    return (
                      <button
                        key={day}
                        type="button"
                        className={`admin-day-tab-btn ${isActive ? 'active' : ''}`}
                        onClick={() => setAdminScheduleDay(day)}
                      >
                        {isToday && <span className="today-indicator-dot" title="Hari Ini"></span>}
                        <span>{day}</span>
                        {isToday && <span style={{ fontSize: 10, opacity: 0.8 }}>(Hari Ini)</span>}
                      </button>
                    );
                  })}
                </div>

                {/* SEARCH, CATEGORY, BULK CONTROLS */}
                <div className="schedule-controls-card">
                  <div className="schedule-controls-top">
                    <div className="schedule-search-wrap">
                      <input
                        type="text"
                        className="schedule-search-input"
                        placeholder="Cari nama menu di jadwal..."
                        value={adminScheduleSearch}
                        onChange={(e) => setAdminScheduleSearch(e.target.value)}
                      />
                    </div>

                    <div className="schedule-bulk-actions">
                      <button
                        type="button"
                        className="bulk-btn"
                        onClick={() => onBulkToggleDay(true)}
                        title={`Aktifkan semua menu untuk hari ${adminScheduleDay}`}
                      >
                        Aktifkan Semua ({adminScheduleDay})
                      </button>
                      <button
                        type="button"
                        className="bulk-btn"
                        onClick={() => onBulkToggleDay(false)}
                        title={`Nonaktifkan semua menu untuk hari ${adminScheduleDay}`}
                      >
                        Nonaktifkan Semua ({adminScheduleDay})
                      </button>
                    </div>
                  </div>

                  <div className="schedule-cat-pills">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`cat-filter-btn ${adminScheduleCategory === cat ? 'active' : ''}`}
                        onClick={() => setAdminScheduleCategory(cat)}
                      >
                        {cat !== 'Semua' && (
                          <span className="admin-cat-svg" aria-hidden="true">
                            <MenuCategoryIcon category={cat} size={16} />
                          </span>
                        )}
                        <span>{cat === 'Semua' ? 'Semua Kategori' : cat}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* SUMMARY COUNTER */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, padding: '0 4px', fontSize: 12.5, color: '#64748b', fontWeight: 600 }}>
                  <span>
                    Menampilkan <strong>{filteredAdminMenus.length}</strong> dari {adminAllMenus.length} menu •{' '}
                    <strong style={{ color: '#059669' }}>{activeCountForDay} menu aktif</strong> pada hari {adminScheduleDay}
                  </span>
                  {adminScheduleSearch && (
                    <button
                      style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
                      onClick={() => setAdminScheduleSearch('')}
                      type="button"
                    >
                      Bersihkan Pencarian ✕
                    </button>
                  )}
                </div>

                {/* SCHEDULE TABLE */}
                <AdminTableViewport label="Tabel menu dan jadwal">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th style={{ width: 130 }}>Status ({adminScheduleDay})</th>
                        <th>Nama Menu Makanan</th>
                        <th>Kategori</th>
                        <th>Harga Satuan</th>
                        <th>Ketersediaan Seminggu</th>
                        <th style={{ width: 140, textAlign: 'center' }}>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAdminMenus.map((m) => {
                        const isAvailable = adminSchedules[m.id]
                          ? adminSchedules[m.id][adminScheduleDay] !== false
                          : true;

                        let catBadgeClass = 'cat-badge-alat-makan';
                        if (m.category === 'Karbohidrat') catBadgeClass = 'cat-badge-karbohidrat';
                        else if (m.category === 'Sayur') catBadgeClass = 'cat-badge-sayur';
                        else if (m.category === 'Lauk') catBadgeClass = 'cat-badge-lauk';

                        return (
                          <tr key={m.id}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <label className="modern-toggle">
                                  <input
                                    type="checkbox"
                                    checked={isAvailable}
                                    onChange={() => onToggleMenuDayAvailability(m.id, adminScheduleDay)}
                                  />
                                  <span className="toggle-slider"></span>
                                </label>
                                <span className={`status-pill ${isAvailable ? 'status-pill-active' : 'status-pill-inactive'}`}>
                                  {isAvailable ? 'Aktif' : 'Libur'}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span className="admin-menu-thumb" aria-hidden="true">
                                  <MenuCategoryIcon category={m.category} size={24} />
                                </span>
                                <div>
                                  <strong style={{ fontSize: 13.5, color: 'var(--text-main)' }}>{m.name}</strong>
                                  <div style={{ fontSize: 11, color: 'var(--text-subtle)', fontFamily: 'monospace' }}>
                                    ID: {m.id}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className={`cat-badge ${catBadgeClass}`}>
                                {m.category}
                              </span>
                            </td>
                            <td>
                              <strong style={{ fontFamily: 'Outfit, sans-serif', fontSize: 14, color: 'var(--text-main)' }}>
                                {formatRupiah(m.price, true)}
                              </strong>
                            </td>
                            <td>
                              <div className="admin-week-pills">
                                {DAYS_LIST.map((d) => {
                                  const dayAvailable = adminSchedules[m.id]
                                    ? adminSchedules[m.id][d] !== false
                                    : true;
                                  return (
                                    <span
                                      key={d}
                                      className={`admin-week-pill ${dayAvailable ? 'is-on' : 'is-off'}`}
                                      title={`${d}: ${dayAvailable ? 'Tersedia' : 'Libur'}`}
                                    >
                                      {d.slice(0, 3)}
                                    </span>
                                  );
                                })}
                              </div>
                            </td>
                            <td>
                              <div className="admin-action-group" style={{ justifyContent: 'center' }}>
                                <button
                                  type="button"
                                  className="admin-row-action admin-row-action-edit"
                                  onClick={() => onOpenEditModal(m)}
                                  title={`Edit data menu ${m.name}`}
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                  </svg>
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  className="admin-row-action admin-row-action-delete"
                                  onClick={() => onDeleteMenu(m)}
                                  title={`Hapus menu ${m.name}`}
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M3 6h18M9 6V3h6v3M5 6l1 14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-14" />
                                  </svg>
                                  <span>Hapus</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </AdminTableViewport>
              </div>
  );
}
