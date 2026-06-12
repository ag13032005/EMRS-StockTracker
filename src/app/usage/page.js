'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';

export default function UsagePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [usageLog, setUsageLog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [editEntry, setEditEntry] = useState(null);

  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    date: today,
    itemId: '',
    quantity: '',
    notes: '',
  });

  const [dateFilter, setDateFilter] = useState({
    startDate: '',
    endDate: '',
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
      await Promise.all([fetchItems(), fetchUsage()]);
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

  const fetchUsage = async () => {
    try {
      let url = '/api/usage';
      const params = new URLSearchParams();
      if (dateFilter.startDate) params.set('startDate', dateFilter.startDate);
      if (dateFilter.endDate) params.set('endDate', dateFilter.endDate);
      if (params.toString()) url += '?' + params.toString();

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setUsageLog(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch usage:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchUsage();
  }, [dateFilter]);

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
      const url = editEntry ? `/api/usage/${editEntry._id || editEntry.id}` : '/api/usage';
      const method = editEntry ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || data.error || 'Failed to save usage entry');
      }

      setMessage({ type: 'success', text: editEntry ? 'Usage entry updated!' : 'Usage entry added!' });
      setForm({ date: today, itemId: '', quantity: '', notes: '' });
      setEditEntry(null);
      fetchUsage();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = (entry) => {
    setEditEntry(entry);
    setForm({
      date: entry.date?.split('T')[0] || today,
      itemId: entry.itemId || entry.item?._id || entry.item?.id || '',
      quantity: entry.quantity || '',
      notes: entry.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this entry?')) return;
    try {
      const res = await fetch(`/api/usage/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Entry deleted successfully' });
        fetchUsage();
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to delete entry' });
    }
  };

  const cancelEdit = () => {
    setEditEntry(null);
    setForm({ date: today, itemId: '', quantity: '', notes: '' });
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
        <p className="loading-text">Loading usage data...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Sidebar userRole={user.role} onLogout={handleLogout} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="page-content">
        <Navbar user={user} pageTitle="Daily Usage" onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <div className="page-inner">
          <div className="page-header">
            <div>
              <h2 className="page-title">📝 Daily Usage</h2>
              <p className="page-subtitle">Record and track daily item consumption</p>
            </div>
          </div>

          {/* Message */}
          {message.text && (
            <div className={`alert alert-${message.type} animate-fadeIn`} style={{ marginBottom: 'var(--spacing-md)' }}>
              <span>{message.type === 'success' ? '✅' : '⚠️'}</span>
              <span>{message.text}</span>
            </div>
          )}

          {/* Add Usage Form */}
          <div className="card animate-fadeInUp" style={{ marginBottom: 'var(--spacing-lg)' }}>
            <div className="card-header">
              <h3 className="card-title">{editEntry ? '✏️ Edit Usage Entry' : '➕ Add Usage Entry'}</h3>
              {editEntry && (
                <button className="btn btn-ghost btn-sm" onClick={cancelEdit}>Cancel Edit</button>
              )}
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--spacing-md)' }}>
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
                  <label className="form-label">Quantity *</label>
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
                  {submitLoading ? 'Saving...' : editEntry ? 'Update Entry' : '📝 Record Usage'}
                </button>
              </div>
            </form>
          </div>

          {/* Date Filter */}
          <div className="card animate-fadeInUp" style={{ marginBottom: 'var(--spacing-lg)', animationDelay: '0.1s' }}>
            <div className="card-header">
              <h3 className="card-title">📋 Usage Log</h3>
            </div>
            <div className="date-range" style={{ marginBottom: 'var(--spacing-md)' }}>
              <label>From:</label>
              <input
                type="date"
                value={dateFilter.startDate}
                onChange={(e) => setDateFilter({ ...dateFilter, startDate: e.target.value })}
              />
              <label>To:</label>
              <input
                type="date"
                value={dateFilter.endDate}
                onChange={(e) => setDateFilter({ ...dateFilter, endDate: e.target.value })}
              />
              {(dateFilter.startDate || dateFilter.endDate) && (
                <button className="btn btn-ghost btn-sm" onClick={() => setDateFilter({ startDate: '', endDate: '' })}>
                  Clear
                </button>
              )}
            </div>

            {/* Usage Table */}
            {usageLog.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state-icon">📋</span>
                <h3>No usage records</h3>
                <p>Start recording daily usage to see entries here.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Item</th>
                      <th>Quantity</th>
                      <th>Unit</th>
                      <th>Notes</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usageLog.map((entry) => (
                      <tr key={entry._id || entry.id}>
                        <td>{formatDate(entry.date)}</td>
                        <td style={{ fontWeight: 500 }}>{entry.itemName || entry.item?.name || '—'}</td>
                        <td>{entry.quantity}</td>
                        <td>{entry.unit || entry.item?.unit || '—'}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{entry.notes || '—'}</td>
                        <td>
                          <div className="table-actions">
                            <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(entry)} title="Edit">
                              ✏️
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(entry._id || entry.id)} title="Delete">
                              🗑️
                            </button>
                          </div>
                        </td>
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
