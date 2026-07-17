import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const pageTitles = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Your financial overview' },
  '/transactions': { title: 'Transactions', subtitle: 'Manage your income & expenses' },
  '/budgets': { title: 'Budgets', subtitle: 'Set and track spending limits' },
  '/export': { title: 'Export', subtitle: 'Download your financial reports' },
  '/settings': { title: 'Settings', subtitle: 'Manage your profile and preferences' },
};

function Navbar({ onMenuClick }) {
  const location = useLocation();
  const current = pageTitles[location.pathname] || pageTitles['/dashboard'];
  const { user, logout } = useAuth();

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="hamburger-btn" onClick={onMenuClick} aria-label="Toggle menu">
          ☰
        </button>
        <div>
          <h1 className="navbar-title">{current.title}</h1>
          <p className="navbar-subtitle">{current.subtitle}</p>
        </div>
      </div>
      <div className="navbar-right">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="navbar-user-info" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)' }}>{user?.fullName || 'User'}</span>
            <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>{user?.email || ''}</span>
          </div>
          <div className="sidebar-avatar" style={{ width: '36px', height: '36px', fontSize: '14px' }}>
            {getInitials(user?.fullName)}
          </div>
          <button
            onClick={logout}
            className="btn"
            style={{ 
              background: 'transparent',
              border: '1px solid var(--color-danger)', 
              color: 'var(--color-danger)', 
              cursor: 'pointer',
              marginLeft: '12px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px'
            }}
            title="Logout"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
