'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { formatRupiah } from '../../models/initialData';
import { customerModel } from '../../models/customerModel';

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

  const summaries = segmentsData?.summaries || [];
  const customers = segmentsData?.customers || [];
  const rfmRun = segmentsData?.run || null;
  const activeRecRun = recsData?.active_run || null;
  const evalModels = activeRecRun?.metrics?.models || {};
  const funnel = recsData?.funnel || { impressions: 0, clicks: 0, add_to_cart: 0, purchases: 0 };

  return (
    <div className="admin-ml-container">
      <div className="schedule-hero-banner">
        <div>
          <h3 className="schedule-hero-title">Analitik Machine Learning (RFM &amp; Rekomendasi)</h3>
          <p className="schedule-hero-sub">
            Ringkasan segmentasi pelanggan K-Means RFM dan performa rekomendasi menu (Item-Based CF, Popularity Baseline, &amp; Implicit ALS).
          </p>
        </div>
        <div className="schedule-hero-actions">
          <button type="button" className="bulk-btn" onClick={() => void loadData()} disabled={loading}>
            {loading ? 'Memuat...' : 'Muat Ulang Analitik'}
          </button>
        </div>
      </div>

      {error && <p className="notice notice-error" role="alert">{error}</p>}

      {/* BAGIAN 1: SEGMENTASI PELANGGAN RFM K-MEANS */}
      <section className="admin-ml-section">
        <div className="admin-ml-section-head">
          <div>
            <h4>1. Segmentasi Pelanggan (K-Means RFM)</h4>
            <p className="admin-ml-meta">
              {rfmRun
                ? `Periode: ${rfmRun.analysis_start_date || '-'} s/d ${rfmRun.analysis_end_date || '-'} · Versi: ${rfmRun.model_version} · Silhouette: ${rfmRun.metrics?.silhouette_score ?? '-'}`
                : 'Belum ada hasil segmentasi yang diterbitkan. Jalankan batch Python di 6/ml.'}
            </p>
          </div>
        </div>

        {!segmentsData?.has_model || summaries.length === 0 ? (
          <div className="admin-ml-empty">
            <strong>Belum Cukup Data / Model Belum Dijalankan</strong>
            <p>
              {segmentsData?.message ||
                'Jalankan `python -m ogi_ml.pipeline train --source supabase --publish` dari folder `6/ml` setelah transaksi pelanggan dengan akun terkumpul.'}
            </p>
          </div>
        ) : (
          <>
            <div className="stats-grid">
              {summaries.map((seg) => (
                <div key={seg.segment_label} className="stat-card">
                  <div className="stat-info">
                    <span className="stat-label">{seg.segment_label}</span>
                    <div className="stat-val">{seg.customer_count} pelanggan</div>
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
              <input
                type="text"
                className="form-input"
                placeholder="Cari nama pelanggan, perusahaan, atau divisi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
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

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Pelanggan</th>
                    <th>Perusahaan / Divisi</th>
                    <th>Segmen</th>
                    <th>Recency (Hari)</th>
                    <th>Frekuensi</th>
                    <th>Total Belanja</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 18 }}>
                        Tidak ada pelanggan yang cocok dengan filter.
                      </td>
                    </tr>
                  ) : (
                    customers.map((c) => (
                      <tr key={c.customer_id}>
                        <td><strong>{c.full_name || c.customer_id}</strong></td>
                        <td>{c.company || '-'} · {c.division || '-'}</td>
                        <td><span className="receipt-method-pill is-kasbon">{c.segment_label}</span></td>
                        <td>{c.recency_days ?? '-'}</td>
                        <td>{c.frequency_orders}x</td>
                        <td>{formatRupiah(c.monetary_total || 0)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* BAGIAN 2: PERFORMA REKOMENDASI MENU & FUNNEL EVENT */}
      <section className="admin-ml-section">
        <div className="admin-ml-section-head">
          <div>
            <h4>2. Rekomendasi Menu Personal &amp; Perbandingan Baseline</h4>
            <p className="admin-ml-meta">
              {activeRecRun
                ? `Model Aktif: ${activeRecRun.model_version} · Cutoff Evaluasi: ${activeRecRun.cutoff_date || '-'}`
                : 'Saat ini halaman pelanggan menggunakan fallback Menu Populer Tersedia.'}
            </p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-info">
              <span className="stat-label">Tayangan Rekomendasi</span>
              <div className="stat-val">{funnel.impressions}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <span className="stat-label">Klik Rekomendasi</span>
              <div className="stat-val">{funnel.clicks}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <span className="stat-label">Tambah ke Keranjang</span>
              <div className="stat-val">{funnel.add_to_cart}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <span className="stat-label">Pembelian Teratribusi</span>
              <div className="stat-val">{funnel.purchases}</div>
            </div>
          </div>
        </div>

        {Object.keys(evalModels).length > 0 && (
          <div className="admin-table-wrap" style={{ marginTop: 12 }}>
            <table className="admin-table">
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
                    <td>{m.recall_at_5 ?? '-'}</td>
                    <td>{m.precision_at_5 ?? '-'}</td>
                    <td>{m.coverage_at_5 ?? '-'}</td>
                    <td>{m.evaluated_customers ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(recsData?.top_recommended_menus || []).length > 0 && (
          <div className="admin-table-wrap" style={{ marginTop: 12 }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Menu Paling Sering Ditampilkan</th>
                  <th>Tayangan</th>
                  <th>Klik</th>
                  <th>Pembelian</th>
                </tr>
              </thead>
              <tbody>
                {recsData.top_recommended_menus.map((m) => (
                  <tr key={m.menu_id}>
                    <td><strong>{m.menu_name}</strong></td>
                    <td>{m.impressions}</td>
                    <td>{m.clicks}</td>
                    <td>{m.purchases}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
