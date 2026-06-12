'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const fileInputRef = useRef(null);

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  const [profilePicture, setProfilePicture] = useState(null);
  const [picturePreview, setPicturePreview] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setUser(data.data);
      setProfileForm({
        name: data.data.name || '',
        phone: data.data.phone || '',
      });
      if (data.data.profilePicture) {
        setPicturePreview(data.data.profilePicture);
      }
    } catch {
      router.replace('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch {}
    router.replace('/login');
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleProfileChange = (e) => {
    setProfileForm({ ...profileForm, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
  };

  const handlePictureChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image must be less than 2MB' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setProfilePicture(ev.target.result);
      setPicturePreview(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const body = {
        ...profileForm,
      };

      if (profilePicture) {
        body.profilePicture = profilePicture;
      }

      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update profile');
      }

      const data = await res.json();
      setUser(data.data || { ...user, ...profileForm });
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setEditMode(false);
      setProfilePicture(null);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setMessage({ type: 'error', text: 'Please fill in all password fields' });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    if (passwordForm.newPassword.length < 4) {
      setMessage({ type: 'error', text: 'New password must be at least 4 characters' });
      return;
    }

    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to change password');
      }

      setMessage({ type: 'success', text: 'Password changed successfully!' });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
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
        <p className="loading-text">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Sidebar userRole={user.role} onLogout={handleLogout} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="page-content">
        <Navbar user={user} pageTitle="Profile" onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <div className="page-inner">
          <div className="page-header">
            <div>
              <h2 className="page-title">👤 My Profile</h2>
              <p className="page-subtitle">Manage your account settings</p>
            </div>
          </div>

          {/* Message */}
          {message.text && (
            <div className={`alert alert-${message.type} animate-fadeIn`} style={{ marginBottom: 'var(--spacing-md)' }}>
              <span>{message.type === 'success' ? '✅' : '⚠️'}</span>
              <span>{message.text}</span>
            </div>
          )}

          <div className="profile-card">
            {/* Profile Card */}
            <div className="card animate-fadeInUp" style={{ marginBottom: 'var(--spacing-lg)', textAlign: 'center' }}>
              {/* Avatar */}
              <div
                className="profile-avatar-large"
                onClick={() => editMode && fileInputRef.current?.click()}
                title={editMode ? 'Click to change photo' : ''}
              >
                {picturePreview ? (
                  <img src={picturePreview} alt={user.name} />
                ) : (
                  getInitials(user.name)
                )}
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePictureChange}
                accept="image/*"
                style={{ display: 'none' }}
              />
              {editMode && (
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Click avatar to change photo (max 2MB)
                </p>
              )}

              <h2 style={{ marginBottom: '4px', fontSize: '1.5rem' }}>{user.name}</h2>
              <span className="badge badge-role" style={{ fontSize: '0.85rem', padding: '4px 14px' }}>
                {user.role}
              </span>

              <div className="section-divider"></div>

              {/* Profile Info */}
              {editMode ? (
                <div style={{ textAlign: 'left' }}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      className="form-input"
                      value={profileForm.name}
                      onChange={handleProfileChange}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-input"
                      value={profileForm.phone}
                      onChange={handleProfileChange}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '1rem' }}>
                    <button className="btn btn-primary" onClick={handleSaveProfile} disabled={saving}>
                      {saving ? 'Saving...' : '💾 Save Changes'}
                    </button>
                    <button className="btn btn-secondary" onClick={() => {
                      setEditMode(false);
                      setProfileForm({ name: user.name, phone: user.phone || '' });
                      setProfilePicture(null);
                      setPicturePreview(user.profilePicture || null);
                    }}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="profile-info">
                    <span className="profile-label">Name</span>
                    <span className="profile-value">{user.name}</span>
                    <span className="profile-label">Username</span>
                    <span className="profile-value">{user.username}</span>
                    <span className="profile-label">Phone</span>
                    <span className="profile-value">{user.phone || '—'}</span>
                    <span className="profile-label">Role</span>
                    <span className="profile-value" style={{ textTransform: 'capitalize' }}>{user.role}</span>
                    <span className="profile-label">Member Since</span>
                    <span className="profile-value">{formatDate(user.createdAt)}</span>
                  </div>
                  <button className="btn btn-secondary" onClick={() => setEditMode(true)}>
                    ✏️ Edit Profile
                  </button>
                </>
              )}
            </div>

            {/* Change Password */}
            <div className="card animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
              <div className="card-header">
                <h3 className="card-title">🔒 Change Password</h3>
              </div>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  className="form-input"
                  placeholder="Enter current password"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    className="form-input"
                    placeholder="Enter new password"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmNewPassword"
                    className="form-input"
                    placeholder="Confirm new password"
                    value={passwordForm.confirmNewPassword}
                    onChange={handlePasswordChange}
                  />
                </div>
              </div>
              <button className="btn btn-teal" onClick={handleChangePassword} disabled={saving}>
                {saving ? 'Changing...' : '🔐 Change Password'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
