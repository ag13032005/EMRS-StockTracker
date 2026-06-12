'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';

const CATEGORIES = ['All', 'Grains', 'Pulses', 'Oils', 'Spices', 'Vegetables', 'Dairy', 'Others'];

export default function InventoryPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Grains',
    unit: 'kg',
    initialStock: '',
  });
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setUser(data.data);
      fetchItems();
    } catch {
      router.replace('/login');
    }
  };

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/items');
      if (res.ok) {
        const data = await res.json();
        setItems(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch items:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch {}
    router.replace('/login');
  };

  const openAddModal = () => {
    setEditItem(null);
    setFormData({ name: '', category: 'Grains', unit: 'kg', initialStock: '' });
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      unit: item.unit,
      initialStock: item.totalStock || item.initialStock || '',
    });
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditItem(null);
    setFormError('');
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError('Item name is required');
      return;
    }

    setFormLoading(true);
    try {
      const url = editItem ? `/api/items/${editItem._id || editItem.id}` : '/api/items';
      const method = editItem ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save item');
      }

      closeModal();
      fetchItems();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/items/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setShowDeleteConfirm(null);
        fetchItems();
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  const getStockInfo = (item) => {
    const total = item.totalStock || item.initialStock || 0;
    const used = item.totalUsed || 0;
    const remaining = Math.max(0, total - used);
    const pct = total > 0 ? Math.round((remaining / total) * 100) : 0;
    let color = 'green';
    if (pct <= 10) color = 'red';
    else if (pct <= 30) color = 'yellow';
    return { total, used, remaining, pct, color };
  };

  if (loading || !user) {
    return (
      <div className="loading-container" style={{ minHeight: '100vh' }}>
        <div className="spinner spinner-lg"></div>
        <p className="loading-text">Loading inventory...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Sidebar userRole={user.role} onLogout={handleLogout} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="page-content">
        <Navbar user={user} pageTitle="Inventory" onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <div className="page-inner">
          {/* Header */}
          <div className="page-header">
            <div>
              <h2 className="page-title">📦 Inventory Management</h2>
              <p className="page-subtitle">{items.length} items in stock</p>
            </div>
            <button className="btn btn-primary" onClick={openAddModal}>
              ➕ Add Item
            </button>
          </div>

          {/* Category Tabs */}
          <div className="filter-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`filter-tab ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="search-bar" style={{ marginBottom: 'var(--spacing-lg)' }}>
            <span className="search-bar-icon">🔍</span>
            <input
              type="text"
              placeholder="Search items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Items Table */}
          {filteredItems.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <span className="empty-state-icon">📦</span>
                <h3>No items found</h3>
                <p>Add your first inventory item to get started.</p>
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Unit</th>
                      <th>Total Stock</th>
                      <th>Used</th>
                      <th>Remaining</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => {
                      const info = getStockInfo(item);
                      return (
                        <tr key={item._id || item.id}>
                          <td style={{ fontWeight: 600 }}>{item.name}</td>
                          <td>
                            <span className="badge badge-info">{item.category}</span>
                          </td>
                          <td>{item.unit}</td>
                          <td>{info.total}</td>
                          <td>{info.used}</td>
                          <td style={{ fontWeight: 500, color: info.color === 'red' ? 'var(--color-danger)' : info.color === 'yellow' ? 'var(--color-warning)' : 'var(--color-success)' }}>
                            {info.remaining}
                          </td>
                          <td style={{ minWidth: 120 }}>
                            <div className="progress-bar">
                              <div
                                className={`progress-bar-fill ${info.color}`}
                                style={{ width: `${info.pct}%` }}
                              />
                            </div>
                            <span className="progress-label">{info.pct}%</span>
                          </td>
                          <td>
                            <div className="table-actions">
                              <button
                                className="btn btn-ghost btn-sm"
                                onClick={() => openEditModal(item)}
                                title="Edit"
                              >
                                ✏️
                              </button>
                              <button
                                className="btn btn-ghost btn-sm"
                                onClick={() => setShowDeleteConfirm(item._id || item.id)}
                                title="Delete"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">{editItem ? '✏️ Edit Item' : '➕ Add Item'}</h3>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && (
                  <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                    <span>⚠️</span> {formError}
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Item Name *</label>
                  <input
                    type="text"
                    name="name"
                    className="form-input"
                    placeholder="e.g., Rice, Dal, Oil"
                    value={formData.name}
                    onChange={handleFormChange}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select name="category" className="form-select" value={formData.category} onChange={handleFormChange}>
                      {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unit</label>
                    <select name="unit" className="form-select" value={formData.unit} onChange={handleFormChange}>
                      <option value="kg">kg</option>
                      <option value="liters">liters</option>
                      <option value="packets">packets</option>
                      <option value="pieces">pieces</option>
                      <option value="grams">grams</option>
                      <option value="ml">ml</option>
                      <option value="dozen">dozen</option>
                      <option value="bundles">bundles</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{editItem ? 'Total Stock' : 'Initial Stock'}</label>
                  <input
                    type="number"
                    name="initialStock"
                    className="form-input"
                    placeholder="Enter quantity"
                    value={formData.initialStock}
                    onChange={handleFormChange}
                    min="0"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={formLoading}>
                  {formLoading ? 'Saving...' : editItem ? 'Update' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-body">
              <div className="confirm-dialog">
                <span className="confirm-dialog-icon">🗑️</span>
                <h3>Delete Item?</h3>
                <p>This action cannot be undone. All related usage data will also be affected.</p>
                <div className="confirm-dialog-actions">
                  <button className="btn btn-secondary" onClick={() => setShowDeleteConfirm(null)}>Cancel</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(showDeleteConfirm)}>Delete</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
