import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, ShieldCheck, LogOut,
  ChevronLeft, ChevronRight, Sun, Moon, Languages,
  Activity, Menu, X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';

const NAV = [
  { to: '/admin',       icon: <LayoutDashboard size={18} />, label: 'Dashboard',       exact: true },
  { to: '/admin/users', icon: <Users size={18} />,           label: 'User Management'              },
];

const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
const avatarColors = ['#6366f1','#a855f7','#ec4899','#06b6d4','#10b981','#f59e0b'];
const avatarColor  = (name) => avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];

export default function AdminLayout() {
  const { user, logout }    = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { i18n }            = useTranslation();
  const navigate            = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const toggleLang   = () => i18n.changeLanguage(i18n.language === 'en' ? 'ja' : 'en');

  const sidebarW = collapsed ? 68 : 220;

  const sidebarStyle = {
    width: sidebarW,
    minHeight: '100vh',
    background: 'linear-gradient(180deg,#0d0d1a 0%,#111128 100%)',
    borderRight: '1px solid rgba(255,255,255,.07)',
    display: 'flex',
    flexDirection: 'column',
    transition: 'width .25s cubic-bezier(.4,0,.2,1)',
    flexShrink: 0,
    position: 'relative',
    zIndex: 10,
    fontFamily: 'DM Sans, sans-serif',
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; }
        .admin-nav-link { text-decoration: none; }
        .admin-nav-link:hover .nav-item-inner { background: rgba(255,255,255,.06) !important; }
        @keyframes spin { to { transform: rotate(360deg) } }
        @media (max-width: 768px) {
          .admin-sidebar { transform: translateX(-100%); position: fixed !important; height: 100vh; z-index: 100; }
          .admin-sidebar.open { transform: translateX(0); }
          .admin-overlay { display: block !important; }
        }
      `}</style>

      <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg,#0d0d1a 0%,#111128 100%)' }}>

        {/* Mobile overlay */}
        <div
          className="admin-overlay"
          onClick={() => setMobileOpen(false)}
          style={{
            display: 'none', position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,.6)', zIndex: 99,
          }}
        />

        {/* ── Sidebar ── */}
        <aside
          className={`admin-sidebar ${mobileOpen ? 'open' : ''}`}
          style={sidebarStyle}
        >
          {/* Grid bg */}
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            backgroundImage: 'linear-gradient(rgba(255,255,255,.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.02) 1px,transparent 1px)',
            backgroundSize: '32px 32px',
          }} />

          {/* Brand */}
          <div style={{
            padding: collapsed ? '20px 0' : '20px 18px',
            display: 'flex', alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            borderBottom: '1px solid rgba(255,255,255,.06)',
            position: 'relative',
          }}>
            {!collapsed && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 30, height: 30, borderRadius: 8,
                  background: 'linear-gradient(135deg,#6366f1,#a855f7)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <ShieldCheck size={15} color="#fff" />
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 800, color: '#fff', margin: 0, fontFamily: 'Syne, sans-serif', letterSpacing: '-.3px' }}>FlowPOS</p>
                  <p style={{ fontSize: 10, color: 'rgba(255,255,255,.35)', margin: 0, letterSpacing: '.3px' }}>ADMIN PANEL</p>
                </div>
              </div>
            )}
            {collapsed && (
              <div style={{
                width: 30, height: 30, borderRadius: 8,
                background: 'linear-gradient(135deg,#6366f1,#a855f7)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <ShieldCheck size={15} color="#fff" />
              </div>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              style={{
                width: 24, height: 24, borderRadius: 6, border: '1px solid rgba(255,255,255,.1)',
                background: 'rgba(255,255,255,.05)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', cursor: 'pointer', color: 'rgba(255,255,255,.4)',
                flexShrink: 0,
              }}
            >
              {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
            </button>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: '12px 10px', position: 'relative', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {NAV.map(({ to, icon, label, exact }) => (
              <NavLink
                key={to}
                to={to}
                end={exact}
                className="admin-nav-link"
                onClick={() => setMobileOpen(false)}
              >
                {({ isActive }) => (
                  <div className="nav-item-inner" style={{
                    display: 'flex', alignItems: 'center',
                    gap: collapsed ? 0 : 10,
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    padding: collapsed ? '10px' : '10px 12px',
                    borderRadius: 10, transition: 'all .15s',
                    background: isActive ? 'rgba(99,102,241,.15)' : 'transparent',
                    border: isActive ? '1px solid rgba(99,102,241,.3)' : '1px solid transparent',
                  }}>
                    <span style={{ color: isActive ? '#818cf8' : 'rgba(255,255,255,.4)', display: 'flex', flexShrink: 0 }}>{icon}</span>
                    {!collapsed && (
                      <span style={{ fontSize: 13, fontWeight: 500, color: isActive ? '#c7d2fe' : 'rgba(255,255,255,.5)', whiteSpace: 'nowrap' }}>
                        {label}
                      </span>
                    )}
                  </div>
                )}
              </NavLink>
            ))}

            {/* Divider */}
            <div style={{ height: 1, background: 'rgba(255,255,255,.06)', margin: '8px 0' }} />

            {/* Back to app */}
            <NavLink to="/dashboard" className="admin-nav-link" onClick={() => setMobileOpen(false)}>
              {({ isActive }) => (
                <div className="nav-item-inner" style={{
                  display: 'flex', alignItems: 'center',
                  gap: collapsed ? 0 : 10,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  padding: collapsed ? '10px' : '10px 12px',
                  borderRadius: 10, transition: 'all .15s',
                  background: 'transparent', border: '1px solid transparent',
                }}>
                  <span style={{ color: 'rgba(255,255,255,.3)', display: 'flex', flexShrink: 0 }}>
                    <Activity size={18} />
                  </span>
                  {!collapsed && (
                    <span style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,.3)' }}>Back to App</span>
                  )}
                </div>
              )}
            </NavLink>
          </nav>

          {/* User footer */}
          <div style={{
            padding: collapsed ? '16px 0' : '16px',
            borderTop: '1px solid rgba(255,255,255,.06)',
            display: 'flex', flexDirection: 'column', gap: 10,
            position: 'relative',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: collapsed ? 'center' : 'flex-start' }}>
              <div style={{
                width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                background: avatarColor(user?.name) + '22',
                border: `1px solid ${avatarColor(user?.name)}44`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700, color: avatarColor(user?.name),
                fontFamily: 'Syne, sans-serif',
              }}>
                {initials(user?.name)}
              </div>
              {!collapsed && (
                <div style={{ overflow: 'hidden' }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: '#fff', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
                  <p style={{ fontSize: 10, color: 'rgba(255,255,255,.35)', margin: '1px 0 0', textTransform: 'uppercase', letterSpacing: '.4px' }}>{user?.role}</p>
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              style={{
                display: 'flex', alignItems: 'center', gap: collapsed ? 0 : 8,
                justifyContent: collapsed ? 'center' : 'flex-start',
                padding: collapsed ? '8px' : '8px 12px',
                borderRadius: 10, border: '1px solid rgba(239,68,68,.2)',
                background: 'rgba(239,68,68,.08)', color: '#f87171',
                fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all .2s',
                width: '100%',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,.15)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,.35)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,.08)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,.2)'; }}
            >
              <LogOut size={14} />
              {!collapsed && 'Sign Out'}
            </button>
          </div>
        </aside>

        {/* ── Right side ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* ── Top Navbar ── */}
          <header style={{
            height: 58, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 24px', borderBottom: '1px solid rgba(255,255,255,.06)',
            background: 'rgba(13,13,26,.8)', backdropFilter: 'blur(12px)',
            position: 'sticky', top: 0, zIndex: 9,
            fontFamily: 'DM Sans, sans-serif',
          }}>
            {/* Mobile menu btn */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{
                display: 'none', width: 32, height: 32, borderRadius: 8,
                border: '1px solid rgba(255,255,255,.1)', background: 'rgba(255,255,255,.05)',
                alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                color: 'rgba(255,255,255,.6)',
              }}
              className="mobile-menu-btn"
            >
              {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>

            {/* Page breadcrumb */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: 'linear-gradient(135deg,#6366f1,#a855f7)',
              }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,.5)', letterSpacing: '.3px' }}>
                Admin
              </span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,.2)' }}>/</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,.8)' }}>
                {window.location.pathname === '/admin' ? 'Dashboard' : 'User Management'}
              </span>
            </div>

            {/* Right controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {/* Lang toggle */}
              <button
                onClick={toggleLang}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 12px', borderRadius: 8,
                  border: '1px solid rgba(255,255,255,.08)', background: 'rgba(255,255,255,.04)',
                  color: 'rgba(255,255,255,.5)', fontSize: 11, fontWeight: 600,
                  cursor: 'pointer', transition: 'all .2s', letterSpacing: '.3px',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,.04)'}
              >
                <Languages size={13} />
                {i18n.language === 'en' ? 'JA' : 'EN'}
              </button>

              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                style={{
                  width: 34, height: 34, borderRadius: 8,
                  border: '1px solid rgba(255,255,255,.08)', background: 'rgba(255,255,255,.04)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', transition: 'all .2s',
                  color: isDark ? '#fbbf24' : 'rgba(255,255,255,.5)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,.04)'}
              >
                {isDark ? <Sun size={15} /> : <Moon size={15} />}
              </button>

              {/* Divider */}
              <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,.08)' }} />

              {/* User pill */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '5px 10px 5px 5px',
                borderRadius: 10, border: '1px solid rgba(255,255,255,.08)',
                background: 'rgba(255,255,255,.04)',
              }}>
                <div style={{
                  width: 26, height: 26, borderRadius: 7,
                  background: avatarColor(user?.name) + '22',
                  border: `1px solid ${avatarColor(user?.name)}44`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, fontWeight: 700, color: avatarColor(user?.name),
                  fontFamily: 'Syne, sans-serif',
                }}>
                  {initials(user?.name)}
                </div>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 600, color: '#fff', margin: 0, lineHeight: 1.2 }}>{user?.name?.split(' ')[0]}</p>
                  <p style={{ fontSize: 9, color: 'rgba(255,255,255,.35)', margin: 0, textTransform: 'uppercase', letterSpacing: '.4px' }}>Admin</p>
                </div>
              </div>
            </div>
          </header>

          {/* ── Page content ── */}
          <main style={{ flex: 1, overflowY: 'auto' }}>
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}