'use client';
import { DAYS_LIST } from '../../models/initialData';

export default function AdminAddMenuView({ setShowAddMenuModal, newMenuForm, setNewMenuForm, onAddNewMenu }) {
  return (
    <div className="modal-overlay checkout-modal-overlay" style={{ zIndex: 1100 }} onClick={() => setShowAddMenuModal(false)}>
      <div className="modal-sheet checkout-modal-sheet" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header checkout-modal-header">
          <div className="checkout-header-group">
            <span className="checkout-header-icon" aria-hidden="true">🍽️</span>
            <div>
              <span className="checkout-header-eyebrow">Katalog Dapur &middot; Ogi Resto</span>
              <h2 className="modal-title checkout-modal-title">Tambah Menu Baru</h2>
            </div>
          </div>
          <button
            className="modal-close checkout-modal-close"
            onClick={() => setShowAddMenuModal(false)}
            type="button"
            aria-label="Tutup modal tambah menu"
          >
            ×
          </button>
        </div>

        <form onSubmit={onAddNewMenu} className="admin-menu-modal-form">
          <div className="form-group">
            <label className="form-label">Nama Menu</label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="Contoh: Soto Ayam Lamongan"
              value={newMenuForm.name}
              onChange={(e) => setNewMenuForm({ ...newMenuForm, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Harga Satuan (Rp)</label>
            <input
              type="number"
              min="0"
              step="500"
              required
              className="form-input"
              placeholder="Contoh: 5000"
              value={newMenuForm.price}
              onChange={(e) => setNewMenuForm({ ...newMenuForm, price: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Kategori</label>
            <select
              className="form-input"
              value={newMenuForm.category}
              onChange={(e) => setNewMenuForm({ ...newMenuForm, category: e.target.value })}
            >
              <option value="Karbohidrat">Karbohidrat</option>
              <option value="Sayur">Sayur</option>
              <option value="Lauk">Lauk</option>
              <option value="Alat Makan">Alat Makan</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Ketersediaan Hari</label>
            <div className="admin-days-checkbox-grid">
              {DAYS_LIST.map((d) => (
                <label key={d} className={`admin-day-check-pill ${newMenuForm.days[d] ? 'is-checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={newMenuForm.days[d]}
                    onChange={(e) =>
                      setNewMenuForm({
                        ...newMenuForm,
                        days: { ...newMenuForm.days, [d]: e.target.checked }
                      })
                    }
                  />
                  <span>{d}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="admin-menu-modal-actions">
            <button
              type="button"
              className="btn-modal-cancel"
              onClick={() => setShowAddMenuModal(false)}
            >
              Batal
            </button>
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>
              Tambahkan ke Katalog
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
