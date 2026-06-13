'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    username: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'staff',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const validate = () => {
    if (!form.name || !form.username || !form.password || !form.confirmPassword) {
      setError('Please fill in all required fields');
      return false;
    }
    if (form.username.length < 3) {
      setError('Username must be at least 3 characters');
      return false;
    }
    if (form.password.length < 4) {
      setError('Password must be at least 4 characters');
      return false;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          username: form.username,
          password: form.password,
          phone: form.phone,
          role: form.role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || 'Registration failed');
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        {success ? (
          /* Success State */
          <div className="auth-success">
            <span className="auth-success-icon">✅</span>
            <h2>Registration Successful!</h2>
            <p>
              Your account has been created and is awaiting admin approval.
              You will be able to login once approved.
            </p>
            <Link href="/login" className="btn btn-primary">
              Back to Login
            </Link>
          </div>
        ) : (
          <>
            {/* Logo & Title */}
            <div className="auth-logo">
              <span className="auth-logo-icon">📋</span>
              <h1>Create Account</h1>
              <p>EMRS StockTrack — Register</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="alert alert-error animate-fadeIn">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Username *</label>
                <input
                  type="text"
                  name="username"
                  className="form-input"
                  placeholder="Choose a username"
                  value={form.username}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input
                    type="password"
                    name="password"
                    className="form-input"
                    placeholder="Create password"
                    value={form.password}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password *</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-input"
                    placeholder="Confirm password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-input"
                    placeholder="Mobile number"
                    value={form.phone}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Role *</label>
                  <select
                    name="role"
                    className="form-select"
                    value={form.role}
                    onChange={handleChange}
                    disabled={loading}
                  >
                    <option value="staff">Staff</option>
                    <option value="warden">Warden</option>
                    <option value="cook">Cook</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-block"
                disabled={loading}
                style={{ marginTop: '8px' }}
              >
                {loading ? (
                  <>
                    <span className="spinner spinner-sm" style={{ borderTopColor: '#0a0e1a' }}></span>
                    Creating Account...
                  </>
                ) : (
                  'Register'
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="auth-footer">
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Already have an account?{' '}
                <Link href="/login">Sign in</Link>
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '0.75rem' }}>
                Designed by - Ex Sergeant Ranjeet, TGT Social
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
