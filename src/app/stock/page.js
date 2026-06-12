'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';

export default function StockPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [stockEntries, setStockEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    itemId: '',
    quantity: '',
    date: today,
    notes: '',
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setUser(data.data);
      await Promise.all([fetchItems(), fetchStockEntries()]);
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
    }
  };

  const fetchStockEntries = async () => {
    try {
      const res = await fetch('/api/stock');
      if (res.ok) {
        const data = await res.json();
        setStockEntries(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch stock entries:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch {}
    router.replace('/login');
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.itemId || !form.quantity) {
      setMessage({ type: 'error', text: 'Please select an item and enter quantity' });
      return;
    }

    setSubmitLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId: form.itemId,
          quantityAdded: Number(form.quantity),
          date: form.date,
          notes: form.notes,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || data.error || 'Failed to add stock');
      }

      setMessage({ type: 'success', text: 'Stock added successfully!' });
      setForm({ itemId: '', quantity: '', date: today, notes: '' });
      fetchStockEntries();
      fetchItems();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSubmitLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading || !user) {
    return (
      <div className="loading-container" style={{ minHeight: '100vh' }}>
        <div className="spinner spinner-lg"></div>
        <p className="loading-text">Loading stock data...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Sidebar userRole={user.role} onLogout={handleLogout} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="page-content">
        <Navbar user={user} pageTitle="Add Stock" onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <div className="page-inner">
          <div className="page-header">
            <div>
              <h2 className="page-title">📥 Add Stock</h2>
              <p className="page-subtitle">Add new stock to inventory items</p>
            </div>
          </div>

          {/* Message */}
          {message.text && (
            <div className={`alert alert-${message.type} animate-fadeIn`} style={{ marginBottom: 'var(--spacing-md)' }}>
              <span>{message.type === 'success' ? '✅' : '⚠️'}</span>
              <span>{message.text}</span>
            </div>
          )}

          {/* Add Stock Form */}
          <div className="card animate-fadeInUp" style={{ marginBottom: 'var(--spacing-lg)' }}>
            <div className="card-header">
              <h3 className="card-title">➕ New Stock Entry</h3>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--spacing-md)' }}>
                <div className="form-group">
                  <label className="form-label">Item *</label>
                  <select name="itemId" className="form-select" value={form.itemId} onChange={handleFormChange}>
                    <option value="">Select an item</option>
                    {items.map((item) => (
                      <option key={item._id || item.id} value={item._id || item.id}>
                        {item.name} ({item.unit})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Quantity to Add *</label>
                  <input
                    type="number"
                    name="quantity"
                    className="form-input"
                    placeholder="Enter quantity"
                    value={form.quantity}
                    onChange={handleFormChange}
                    min="0"
                    step="0.1"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    name="date"
                    className="form-input"
                    value={form.date}
                    onChange={handleFormChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <input
                    type="text"
                    name="notes"
                    className="form-input"
                    placeholder="Optional notes"
                    value={form.notes}
                    onChange={handleFormChange}
                  />
                </div>
              </div>
              <div style={{ marginTop: 'var(--spacing-md)' }}>
                <button type="submit" className="btn btn-primary" disabled={submitLoading}>
                  {submitLoading ? 'Adding...' : '📥 Add Stock'}
                </button>
              </div>
            </form>
          </div>

          {/* Stock Entry History */}
          <div className="card animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
            <div className="card-header">
              <h3 className="card-title">📋 Stock Entry History</h3>
            </div>
            {stockEntries.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state-icon">📥</span>
                <h3>No stock entries yet</h3>
                <p>Add stock entries to track incoming inventory.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Item</th>
                      <th>Quantity Added</th>
                      <th>Unit</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stockEntries.map((entry) => (
                      <tr key={entry._id || entry.id}>
                        <td>{formatDate(entry.date)}</td>
                        <td style={{ fontWeight: 500 }}>{entry.itemName || entry.item?.name || '—'}</td>
                        <td>
                          <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>
                            +{entry.quantity}
                          </span>
                        </td>
                        <td>{entry.unit || entry.item?.unit || '—'}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{entry.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
