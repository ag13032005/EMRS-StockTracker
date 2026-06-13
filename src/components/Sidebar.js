'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

const navItems = [
  { path: '/dashboard', icon: '📊', label: 'Dashboard' },
  { path: '/inventory', icon: '📦', label: 'Inventory' },
  { path: '/usage', icon: '📝', label: 'Daily Usage' },
  { path: '/stock', icon: '📥', label: 'Add Stock' },
  { path: '/reports', icon: '📈', label: 'Reports' },
  { path: '/profile', icon: '👤', label: 'Profile' },
];

const adminItems = [
  { path: '/admin/users', icon: '👥', label: 'Manage Users' },
];

export default function Sidebar({ userRole, onLogout, isOpen, onClose }) {
  const pathname = usePathname();

  const allItems = userRole === 'admin'
    ? [...navItems, ...adminItems]
    : navItems;

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? 'active' : ''}`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="sidebar-header">
          <img
            src="/school.jpg"
            alt="EMRS Singareni"
            className="sidebar-logo"
          />
          <div className="sidebar-brand">
            <div className="sidebar-brand-title">EMRS StockTrack</div>
            <div className="sidebar-brand-subtitle">Singareni, Telangana</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {allItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={`sidebar-nav-item ${pathname === item.path ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="sidebar-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textAlign: 'center', padding: '0 0.5rem', lineHeight: '1.3' }}>
            Designed by - Ex Sergeant Ranjeet, TGT Social
          </div>
          <button className="sidebar-logout" onClick={onLogout}>
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
