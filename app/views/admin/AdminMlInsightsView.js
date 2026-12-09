'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { formatRupiah } from '../../models/initialData';
import { customerModel } from '../../models/customerModel';
import AdminTableViewport from './AdminTableViewport';

function formatRate(num, denom) {
  const n = Number(num || 0);
  const d = Number(denom || 0);
  if (d <= 0) return '0%';
  return `${((n / d) * 100).toFixed(1).replace(/\.0$/, '')}%`;
}

function formatMetric(val) {
  if (val === null || val === undefined || val === '') return '-';
  const num = Number(val);
  if (Number.isNaN(num)) return String(val);
  return num.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
}

const SEGMENT_TONES = [
  'stat-heritage-burgundy',
  'stat-heritage-gold',
  'stat-heritage-emerald',
  'stat-heritage-ink'
];

export default function AdminMlInsightsView({ authToken }) {
  const [segmentsData, setSegmentsData] = useState(null);
  const [recsData, setRecsData] = useState(null);
  const [segmentFilter, setSegmentFilter] = useState('Semua');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!authToken) return;
    setLoading(true);
    setError('');
    try {
      const [seg, rec] = await Promise.all([
        customerModel.getAdminMlSegments(authToken, {
          segment: segmentFilter,
          search: search.trim()
        }),
        customerModel.getAdminMlRecommendations(authToken)
      ]);
      setSegmentsData(seg);
      setRecsData(rec);
    } catch (err) {
      setError(err?.message || 'Gagal memuat analitik Machine Learning.');
    } finally {
      setLoading(false);
    }
  }, [authToken, segmentFilter, search]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void loadData();
    });
    return () => cancelAnimationFrame(frame);
  }, [loadData]);

  const summaries = Array.isArray(segmentsData?.summaries) ? segmentsData.summaries : [];
  const customers = Array.isArray(segmentsData?.customers) ? segmentsData.customers : [];
  const rfmRun = segmentsData?.run || null;
  const activeRecRun = recsData?.active_run || null;
  const evalModels = activeRecRun?.metrics?.models || {};
  const topMenus = Array.isArray(recsData?.top_recommended_menus) ? recsData.top_recommended_menus : [];
  const segmentAffinity = Array.isArray(recsData?.segment_affinity) ? recsData.segment_affinity : [];
  const funnel = recsData?.funnel || { impressions: 0, clicks: 0, add_to_cart: 0, purchases: 0 };

  return (
    <div className="admin-ml-container">
      {/* HERO BANNER — struktur seragam dengan AdminKasbonView & AdminOrdersView */}
      <div className="schedule-hero-banner admin-ml-hero">
        <div className="schedule-hero-title">
          <h3>Analitik Machine Learning (RFM &amp; Rekomendasi)</h3>
          <p>
            Pantau segmentasi pelanggan K-Means RFM dan performa rekomendasi menu (Item-Based CF, Popularity Baseline, &amp; Implicit ALS).
          </p>
        </div>
        <div className="schedule-hero-actions">
          <button
            type="button"
            className="btn-export-csv admin-ml-reload-btn"
            onClick={() => void loadData()}
            disabled={loading}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
            <span>{loading ? 'Memuat...' : 'Muat Ulang Analitik'}</span>
          </button>
        </div>
      </div>

      {error && <p className="notice notice-error" role="alert">{error}</p>}

      {/* BAGIAN 1: SEGMENTASI PELANGGAN RFM K-MEANS */}
      <section className="admin-ml-section">
        <div className="admin-ml-section-head">
          <div className="admin-ml-section-title-group">
            <span className="admin-ml-eyebrow">Model 01 &middot; Unsupervised Clustering</span>
            <h4>Segmentasi Pelanggan (K-Means RFM)</h4>
          </div>
          {rfmRun && (
            <div className="admin-ml-meta-chips">
              <span className="admin-ml-chip">
                Periode: <strong>{rfmRun.analysis_start_date || '-'} s/d {rfmRun.analysis_end_date || '-'}</strong>
              </span>
              <span className="admin-ml-chip">
                Versi: <strong>{rfmRun.model_version || '-'}</strong>
              </span>
              <span className="admin-ml-chip is-gold">
                Silhouette: <strong>{formatMetric(rfmRun.metrics?.silhouette_score)}</strong>
              </span>
            </div>
          )}
        </div>

        {!segmentsData?.has_model || summaries.length === 0 ? (
          <div className="admin-ml-empty">
            <div className="admin-ml-empty-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v4l2.5 2.5" />
              </svg>
            </div>
            <div className="admin-ml-empty-copy">
              <strong>Belum Cukup Data / Model Segmentasi Belum Aktif</strong>
              <p>
                {segmentsData?.message ||
                  'Jalankan batch training Python setelah transaksi pelanggan terdaftar mencukupi untuk membentuk segmen K-Means.'}
              </p>
              <code className="admin-ml-cmd">
                python -m ogi_ml.pipeline train --source supabase --model item_cf --publish
              </code>
            </div>
          </div>
        ) : (
          <>
            <div className="admin-ml-kpi-grid">
              {summaries.map((seg, idx) => (
                <div
                  key={seg.segment_label}
                  className={`stat-card admin-ml-stat-card ${SEGMENT_TONES[idx % SEGMENT_TONES.length]}`}
                >
                  <div className="stat-info">
                    <span className="stat-label">{seg.segment_label}</span>
                    <div className="stat-val">
                      {seg.customer_count} <span className="stat-val-muted">pelanggan</span>
                    </div>
                    <div className="stat-subtext">
                      {seg.avg_recency !== null && seg.avg_recency !== undefined
                        ? `Avg R: ${seg.avg_recency} hr · F: ${seg.avg_frequency}x · M: ${formatRupiah(Math.round(seg.avg_monetary || 0))}`
                        : seg.description}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="admin-ml-filters">
              <div className="admin-ml-filter-field">
                <label className="filter-label" htmlFor="admin-ml-search">Cari Pelanggan</label>
                <input
                  id="admin-ml-search"
                  type="text"
                  className="form-input"
                  placeholder="Cari nama, perusahaan, atau divisi..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="admin-ml-filter-field">
                <label className="filter-label" htmlFor="admin-ml-seg-filter">Filter Segmen</label>
                <select
                  id="admin-ml-seg-filter"
                  className="form-input"
                  value={segmentFilter}
                  onChange={(e) => setSegmentFilter(e.target.value)}
                >
                  <option value="Semua">Semua Segmen</option>
                  {summaries.map((s) => (
                    <option key={s.segment_label} value={s.segment_label}>
                      {s.segment_label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Desktop & Tablet Table */}
            <div className="admin-ml-desktop-table">
              <AdminTableViewport label="Tabel segmen pelanggan RFM">
                <table className="admin-table admin-ml-table">
                  <thead>
                    <tr>
                      <th>Pelanggan</th>
                      <th>Perusahaan / Divisi</th>
                      <th>Segmen</th>
                      <th>Recency</th>
                      <th>Frekuensi</th>
                      <th>Total Belanja</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="admin-ml-empty-cell">
                          Tidak ada pelanggan yang cocok dengan filter.
                        </td>
                      </tr>
                    ) : (
                      customers.map((c) => (
                        <tr key={c.customer_id}>
                          <td><strong>{c.full_name || c.customer_id}</strong></td>
                          <td>{c.company || '-'} &middot; {c.division || '-'}</td>
                          <td><span className="admin-ml-segment-badge">{c.segment_label}</span></td>
                          <td>{c.recency_days !== null && c.recency_days !== undefined ? `${c.recency_days} hr` : '-'}</td>
                          <td>{c.frequency_orders}x</td>
                          <td><strong>{formatRupiah(c.monetary_total || 0)}</strong></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </AdminTableViewport>
            </div>

            {/* Mobile Card List */}
            <div className="admin-ml-mobile-list">
              {customers.length === 0 ? (
                <p className="admin-ml-empty-inline">Tidak ada pelanggan yang cocok dengan filter.</p>
              ) : (
                customers.map((c) => (
                  <article key={c.customer_id} className="admin-ml-mobile-card">
                    <div className="admin-ml-mobile-card-head">
                      <div>
                        <strong>{c.full_name || c.customer_id}</strong>
                        <span>{c.company || '-'} &middot; {c.division || '-'}</span>
                      </div>
                      <span className="admin-ml-segment-badge">{c.segment_label}</span>
                    </div>
                    <div className="admin-ml-mobile-metrics">
                      <div>
                        <small>Recency</small>
                        <strong>{c.recency_days !== null && c.recency_days !== undefined ? `${c.recency_days} hr` : '-'}</strong>
                      </div>
                      <div>
                        <small>Frekuensi</small>
                        <strong>{c.frequency_orders}x</strong>
                      </div>
                      <div>
                        <small>Total Belanja</small>
                        <strong>{formatRupiah(c.monetary_total || 0)}</strong>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </>
        )}
      </section>

      {/* BAGIAN 2: PERFORMA REKOMENDASI MENU & FUNNEL EVENT */}
      <section className="admin-ml-section">
        <div className="admin-ml-section-head">
          <div className="admin-ml-section-title-group">
            <span className="admin-ml-eyebrow">Model 02 &middot; Recommender &amp; Funnel Interaksi</span>
            <h4>Rekomendasi Menu Personal &amp; Baseline</h4>
          </div>
          <div className="admin-ml-meta-chips">
            <span className="admin-ml-chip">
              Model Aktif: <strong>{activeRecRun?.model_version || 'Fallback Menu Populer'}</strong>
            </span>
            {activeRecRun?.cutoff_date && (
              <span className="admin-ml-chip is-gold">
                Cutoff Evaluasi: <strong>{activeRecRun.cutoff_date}</strong>
              </span>
            )}
          </div>
        </div>

        {/* 4 Kartu KPI Funnel Interaksi */}
        <div className="admin-ml-kpi-grid is-4col">
          <div className="stat-card admin-ml-stat-card stat-heritage-ink">
            <div className="stat-icon-wrap" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <div className="stat-info">
              <span className="stat-label">Tayangan</span>
              <div className="stat-val">{funnel.impressions}</div>
              <div className="stat-subtext">Kartu rekomendasi tampil</div>
            </div>
          </div>

          <div className="stat-card admin-ml-stat-card stat-heritage-gold">
            <div className="stat-icon-wrap" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="m4 4 7 17 2.5-6.5L20 12 4 4Z" />
              </svg>
            </div>
            <div className="stat-info">
              <span className="stat-label">Klik Rekomendasi</span>
              <div className="stat-val">{funnel.clicks}</div>
              <div className="stat-subtext">CTR: {formatRate(funnel.clicks, funnel.impressions)}</div>
            </div>
          </div>

          <div className="stat-card admin-ml-stat-card stat-heritage-burgundy">
            <div className="stat-icon-wrap" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
                <path d="M3 4h2l2.2 10.5a2 2 0 0 0 2 1.5h8.6a2 2 0 0 0 2-1.6L21 8H7" />
              </svg>
            </div>
            <div className="stat-info">
              <span className="stat-label">Tambah Keranjang</span>
              <div className="stat-val">{funnel.add_to_cart}</div>
              <div className="stat-subtext">ATC: {formatRate(funnel.add_to_cart, funnel.impressions)}</div>
            </div>
          </div>

          <div className="stat-card admin-ml-stat-card stat-heritage-emerald">
            <div className="stat-icon-wrap" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="m8.5 12.2 2.3 2.3 4.8-5" />
              </svg>
            </div>
            <div className="stat-info">
              <span className="stat-label">Pembelian</span>
              <div className="stat-val">{funnel.purchases}</div>
              <div className="stat-subtext">Konversi: {formatRate(funnel.purchases, funnel.impressions)}</div>
            </div>
          </div>
        </div>

        {/* Perbandingan Evaluasi Model Offline vs Baseline */}
        {Object.keys(evalModels).length > 0 && (
          <div className="admin-ml-subblock">
            <h5 className="admin-ml-subtitle">Perbandingan Evaluasi Temporal (Offline)</h5>
            <div className="admin-ml-desktop-table">
              <AdminTableViewport label="Tabel evaluasi model rekomendasi">
                <table className="admin-table admin-ml-table">
                  <thead>
                    <tr>
                      <th>Model</th>
                      <th>Recall@5</th>
                      <th>Precision@5</th>
                      <th>Coverage@5</th>
                      <th>Pelanggan Uji</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(evalModels).map(([name, m]) => (
                      <tr key={name}>
                        <td><strong>{name}</strong></td>
                        <td>{formatMetric(m.recall_at_5)}</td>
                        <td>{formatMetric(m.precision_at_5)}</td>
                        <td>{formatMetric(m.coverage_at_5)}</td>
                        <td>{m.evaluated_customers ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </AdminTableViewport>
            </div>
            <div className="admin-ml-mobile-list">
              {Object.entries(evalModels).map(([name, m]) => (
                <article key={name} className="admin-ml-mobile-card">
                  <div className="admin-ml-mobile-card-head">
                    <strong>{name}</strong>
                    <span className="admin-ml-chip">{m.evaluated_customers ?? 0} uji</span>
                  </div>
                  <div className="admin-ml-mobile-metrics">
                    <div>
                      <small>Recall@5</small>
                      <strong>{formatMetric(m.recall_at_5)}</strong>
                    </div>
                    <div>
                      <small>Precision@5</small>
                      <strong>{formatMetric(m.precision_at_5)}</strong>
                    </div>
                    <div>
                      <small>Coverage@5</small>
                      <strong>{formatMetric(m.coverage_at_5)}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Menu Paling Sering Ditampilkan */}
        {topMenus.length > 0 && (
          <div className="admin-ml-subblock">
            <h5 className="admin-ml-subtitle">Menu Paling Sering Direkomendasikan</h5>
            <div className="admin-ml-desktop-table">
              <AdminTableViewport label="Tabel menu paling sering direkomendasikan">
                <table className="admin-table admin-ml-table">
                  <thead>
                    <tr>
                      <th>Menu</th>
                      <th>Tayangan</th>
                      <th>Klik</th>
                      <th>Pembelian</th>
                      <th>CTR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topMenus.map((m) => (
                      <tr key={m.menu_id}>
                        <td><strong>{m.menu_name}</strong></td>
                        <td>{m.impressions}</td>
                        <td>{m.clicks}</td>
                        <td><strong>{m.purchases}</strong></td>
                        <td>{formatRate(m.clicks, m.impressions)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </AdminTableViewport>
            </div>
            <div className="admin-ml-mobile-list">
              {topMenus.map((m) => (
                <article key={m.menu_id} className="admin-ml-mobile-card">
                  <div className="admin-ml-mobile-card-head">
                    <strong>{m.menu_name}</strong>
                    <span className="admin-ml-chip is-gold">CTR {formatRate(m.clicks, m.impressions)}</span>
                  </div>
                  <div className="admin-ml-mobile-metrics">
                    <div>
                      <small>Tayangan</small>
                      <strong>{m.impressions}</strong>
                    </div>
                    <div>
                      <small>Klik</small>
                      <strong>{m.clicks}</strong>
                    </div>
                    <div>
                      <small>Pembelian</small>
                      <strong>{m.purchases}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Ringkasan Minat Menu per Segmen (jika tersedia) */}
        {segmentAffinity.length > 0 && (
          <div className="admin-ml-subblock">
            <h5 className="admin-ml-subtitle">Minat Menu Utama per Segmen Pelanggan</h5>
            <div className="admin-ml-affinity-grid">
              {segmentAffinity.map((item) => (
                <div key={item.segment_label} className="admin-ml-affinity-card">
                  <strong>{item.segment_label}</strong>
                  <div className="admin-ml-affinity-tags">
                    {(item.top_menus || []).map((menuName) => (
                      <span key={menuName} className="admin-ml-chip">
                        {menuName}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
