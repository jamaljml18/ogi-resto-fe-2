'use client';
import { DAYS_LIST } from '../../models/initialData';

export default function AdminEditMenuView({ setShowEditMenuModal, editingMenuForm, setEditingMenuForm, onSaveEditedMenu }) {
  return (
    <div className="modal-overlay checkout-modal-overlay" style={{ zIndex: 1100 }} onClick={() => setShowEditMenuModal(false)}>
      <div className="modal-sheet checkout-modal-sheet" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header checkout-modal-header">
          <div className="checkout-header-group">
            <span className="checkout-header-icon" aria-hidden="true">🍽️</span>
            <div>
              <span className="checkout-header-eyebrow">Edit Master Menu</span>
              <h2 className="modal-title checkout-modal-title">{editingMenuForm.name}</h2>
            </div>
          </div>
          <button
            className="modal-close checkout-modal-close"
            onClick={() => setShowEditMenuModal(false)}
            type="button"
            aria-label="Tutup modal edit menu"
          >
            ×
          </button>
        </div>

        <form onSubmit={onSaveEditedMenu} className="admin-menu-modal-form">
          <div className="form-group">
            <label className="form-label">Nama Menu</label>
            <input
              type="text"
              required
              className="form-input"
              value={editingMenuForm.name}
              onChange={(e) =>
                setEditingMenuForm({ ...editingMenuForm, name: e.target.value })
              }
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
              value={editingMenuForm.price}
              onChange={(e) =>
                setEditingMenuForm({ ...editingMenuForm, price: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Kategori</label>
            <select
              className="form-input"
              value={editingMenuForm.category}
              onChange={(e) =>
                setEditingMenuForm({ ...editingMenuForm, category: e.target.value })
              }
            >
              <option value="Karbohidrat">Karbohidrat</option>
              <option value="Sayur">Sayur</option>
              <option value="Lauk">Lauk</option>
              <option value="Alat Makan">Alat Makan</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Ketersediaan Hari (Senin – Minggu)</label>
            <div className="admin-days-checkbox-grid">
              {DAYS_LIST.map((d) => (
                <label key={d} className={`admin-day-check-pill ${editingMenuForm.days[d] !== false ? 'is-checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={editingMenuForm.days[d] !== false}
                    onChange={(e) =>
                      setEditingMenuForm({
                        ...editingMenuForm,
                        days: { ...editingMenuForm.days, [d]: e.target.checked }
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
              onClick={() => setShowEditMenuModal(false)}
            >
              Batal
            </button>
            <button type="submit" className="btn-primary" style={{ flex: 1 }}>
              Simpan Perubahan Menu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
