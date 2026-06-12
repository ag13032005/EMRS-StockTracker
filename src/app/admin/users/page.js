'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';

const STATUS_FILTERS = ['All', 'Pending', 'Approved', 'Rejected'];

export default function AdminUsersPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.data.role !== 'admin') {
        router.replace('/dashboard');
        return;
      }
      setUser(data.data);
      fetchUsers();
    } catch {
      router.replace('/login');
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch {}
    router.replace('/login');
  };

  const handleStatusUpdate = async (userId, status) => {
    setActionLoading(userId);
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || data.error || 'Failed to update user');
      }

      setMessage({ type: 'success', text: `User ${status} successfully!` });
      fetchUsers();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (userId) => {
    setActionLoading(userId);
    try {
      const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || data.error || 'Failed to delete user');
      }

      setMessage({ type: 'success', text: 'User deleted successfully!' });
      setShowDeleteConfirm(null);
      fetchUsers();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    if (activeFilter === 'All') return true;
    return u.status?.toLowerCase() === activeFilter.toLowerCase();
  });

  const pendingCount = users.filter((u) => u.status === 'pending').length;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="badge badge-pending">Pending</span>;
      case 'approved':
        return <span className="badge badge-approved">Approved</span>;
      case 'rejected':
        return <span className="badge badge-rejected">Rejected</span>;
      default:
        return <span className="badge badge-info">{status}</span>;
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading || !user) {
    return (
      <div className="loading-container" style={{ minHeight: '100vh' }}>
        <div className="spinner spinner-lg"></div>
        <p className="loading-text">Loading user management...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Sidebar userRole={user.role} onLogout={handleLogout} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="page-content">
        <Navbar user={user} pageTitle="Manage Users" onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <div className="page-inner">
          <div className="page-header">
            <div>
              <h2 className="page-title">
                👥 User Management
                {pendingCount > 0 && (
                  <span className="badge-count" style={{ marginLeft: '10px', verticalAlign: 'middle' }}>
                    {pendingCount}
                  </span>
                )}
              </h2>
              <p className="page-subtitle">{users.length} total users</p>
            </div>
          </div>

          {/* Message */}
          {message.text && (
            <div className={`alert alert-${message.type} animate-fadeIn`} style={{ marginBottom: 'var(--spacing-md)' }}>
              <span>{message.type === 'success' ? '✅' : '⚠️'}</span>
              <span>{message.text}</span>
            </div>
          )}

          {/* Filter Tabs */}
          <div className="filter-tabs">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter}
                className={`filter-tab ${activeFilter === filter ? 'active' : ''}`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
                {filter === 'Pending' && pendingCount > 0 && (
                  <span className="badge-count" style={{ marginLeft: '6px' }}>{pendingCount}</span>
                )}
              </button>
            ))}
          </div>

          {/* Users Table */}
          {filteredUsers.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <span className="empty-state-icon">👥</span>
                <h3>No users found</h3>
                <p>No users match the current filter.</p>
              </div>
            </div>
          ) : (
            <div className="card animate-fadeInUp" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Username</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u._id || u.id}>
                        <td style={{ fontWeight: 500 }}>{u.name}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{u.username}</td>
                        <td>{u.phone || '—'}</td>
                        <td>
                          <span className="badge badge-role">{u.role}</span>
                        </td>
                        <td>{getStatusBadge(u.status)}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{formatDate(u.createdAt)}</td>
                        <td>
                          <div className="table-actions">
                            {u.status === 'pending' && (
                              <>
                                <button
                                  className="btn btn-teal btn-sm"
                                  onClick={() => handleStatusUpdate(u._id || u.id, 'approved')}
                                  disabled={actionLoading === (u._id || u.id)}
                                >
                                  ✅ Approve
                                </button>
                                <button
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleStatusUpdate(u._id || u.id, 'rejected')}
                                  disabled={actionLoading === (u._id || u.id)}
                                >
                                  ❌ Reject
                                </button>
                              </>
                            )}
                            {u.status === 'rejected' && (
                              <button
                                className="btn btn-teal btn-sm"
                                onClick={() => handleStatusUpdate(u._id || u.id, 'approved')}
                                disabled={actionLoading === (u._id || u.id)}
                              >
                                ✅ Approve
                              </button>
                            )}
                            {u.status === 'approved' && u.role !== 'admin' && (
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleStatusUpdate(u._id || u.id, 'rejected')}
                                disabled={actionLoading === (u._id || u.id)}
                              >
                                🚫 Revoke
                              </button>
                            )}
                            {u.role !== 'admin' && (
                              <button
                                className="btn btn-ghost btn-sm"
                                onClick={() => setShowDeleteConfirm(u._id || u.id)}
                                title="Delete user"
                              >
                                🗑️
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-body">
              <div className="confirm-dialog">
                <span className="confirm-dialog-icon">⚠️</span>
                <h3>Delete User?</h3>
                <p>This action cannot be undone. The user will be permanently removed.</p>
                <div className="confirm-dialog-actions">
                  <button className="btn btn-secondary" onClick={() => setShowDeleteConfirm(null)}>Cancel</button>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDelete(showDeleteConfirm)}
                    disabled={actionLoading === showDeleteConfirm}
                  >
                    {actionLoading === showDeleteConfirm ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
