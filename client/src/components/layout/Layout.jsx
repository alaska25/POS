import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, Languages } from 'lucide-react';
import './Layout.css';

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme }   = useTheme();
  const { i18n, t }               = useTranslation();
  const navigate                  = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [, forceUpdate]           = useState(0);

  // Re-render when language changes
  useEffect(() => {
    const handler = () => forceUpdate(n => n + 1);
    i18n.on('languageChanged', handler);
    return () => i18n.off('languageChanged', handler);
  }, [i18n]);

  // NAV inside component so t() re-evaluates on language change
  const NAV = [
    { to: '/dashboard', icon: '⚡', label: t('dashboard') },
    { to: '/jobs',      icon: '⚙',  label: t('jobs') },
    { to: '/invoices',  icon: '📄', label: t('invoices') },
    { to: '/customers', icon: '🚢', label: t('customers') },
    { to: '/services',  icon: '🔧', label: t('services') },
    { to: '/reports',   icon: '📊', label: t('reports') },
  ];

  const handleLogout = () => { logout(); navigate('/login'); };
  const toggleLang   = () => {
    const next = i18n.language === 'en' ? 'ja' : 'en';
    i18n.changeLanguage(next);
    localStorage.setItem('lang', next);
  };

  return (
    <div className={`layout ${collapsed ? 'collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">⚓</span>
            {!collapsed && <span className="logo-text">Flow<em>POS</em></span>}
          </div>
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? '›' : '‹'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(({ to, icon, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">{icon}</span>
              {!collapsed && <span className="nav-label">{label}</span>}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">🛡️</span>
              {!collapsed && <span className="nav-label">{t('admin_panel', 'Admin Panel')}</span>}
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            {!collapsed && (
              <div className="user-details">
                <span className="user-name">{user?.name}</span>
                <span className="user-role">{user?.role}</span>
              </div>
            )}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
            {collapsed ? '⇠' : `⇠ ${t('logout', 'Logout')}`}
          </button>
        </div>
      </aside>

      {/* Right side */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Topbar */}
        <header style={{
          height: 52, display: 'flex', alignItems: 'center',
          justifyContent: 'flex-end', padding: '0 24px', gap: 8,
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-secondary)', flexShrink: 0,
        }}>

          {/* Language toggle */}
          <button onClick={toggleLang} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', borderRadius: 8,
            border: '1px solid var(--border)', background: 'var(--bg-card)',
            color: 'var(--text-secondary)', fontSize: 11, fontWeight: 600,
            cursor: 'pointer', transition: 'all .2s', letterSpacing: '.3px',
            fontFamily: 'var(--font-body)',
          }}>
            <Languages size={13} />
            {i18n.language === 'en' ? '日本語' : 'English'}
          </button>

          {/* Theme toggle */}
          <button onClick={toggleTheme} style={{
            width: 34, height: 34, borderRadius: 8,
            border: '1px solid var(--border)', background: 'var(--bg-card)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'all .2s',
            color: isDark ? '#fbbf24' : '#475569',
          }}>
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {/* Divider */}
          <div style={{ width: 1, height: 20, background: 'var(--border)' }} />

          {/* User pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 8,
              background: 'var(--accent-glow)', border: '1px solid var(--accent-dim)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, color: 'var(--accent)',
              fontFamily: 'var(--font-display)',
            }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', margin: 0, lineHeight: 1.2 }}>
                {user?.name?.split(' ')[0]}
              </p>
              <p style={{ fontSize: 10, color: 'var(--text-muted)', margin: 0, textTransform: 'uppercase', letterSpacing: '.4px' }}>
                {user?.role}
              </p>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="main-content" style={{ flex: 1, overflow: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}