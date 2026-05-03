import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../utils/api';
import api from '../../utils/api';
import {
  UserPlus, Trash2, ToggleLeft, ToggleRight,
  KeyRound, RefreshCw, Check, X, Shield,
  Search, ChevronDown,
} from 'lucide-react';

const ROLES = ['admin', 'supervisor', 'cashier'];

const roleMeta = {
  admin:      { color: '#a855f7', bg: 'rgba(168,85,247,.12)', border: 'rgba(168,85,247,.25)' },
  supervisor: { color: '#f59e0b', bg: 'rgba(245,158,11,.12)', border: 'rgba(245,158,11,.25)' },
  cashier:    { color: '#6366f1', bg: 'rgba(99,102,241,.12)', border: 'rgba(99,102,241,.25)' },
};

const initials    = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || '?';
const avatarColors = ['#6366f1','#a855f7','#ec4899','#06b6d4','#10b981','#f59e0b'];
const avatarColor  = (name) => avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];

// ─── Modal wrapper ────────────────────────────────────────────────────────────
const Modal = ({ children, onClose }) => (
  <div style={{
    position: 'fixed', inset: 0, zIndex: 50,
    background: 'rgba(0,0,0,.7)', backdropFilter: 'blur(4px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
  }} onClick={e => e.target === e.currentTarget && onClose()}>
    <div style={{
      background: '#111128', border: '1px solid rgba(255,255,255,.1)',
      borderRadius: 20, padding: '28px 28px 24px', width: '100%', maxWidth: 420,
      boxShadow: '0 24px 60px rgba(0,0,0,.6)',
    }}>
      {children}
    </div>
  </div>
);

const InputField = ({ label, ...props }) => (
  <div style={{ marginBottom: 12 }}>
    {label && <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,.4)', letterSpacing: '.4px', textTransform: 'uppercase', marginBottom: 6 }}>{label}</label>}
    <input style={{
      width: '100%', height: 42, padding: '0 14px',
      background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.1)',
      borderRadius: 10, fontSize: 13, color: '#fff', outline: 'none',
      transition: 'border-color .2s',
    }}
      onFocus={e => e.target.style.borderColor = '#6366f1'}
      onBlur={e  => e.target.style.borderColor = 'rgba(255,255,255,.1)'}
      {...props}
    />
  </div>
);

const ModalBtn = ({ variant = 'ghost', children, ...props }) => (
  <button style={{
    padding: '9px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600,
    cursor: 'pointer', transition: 'all .2s', border: '1px solid',
    ...(variant === 'primary'
      ? { background: 'linear-gradient(135deg,#6366f1,#818cf8)', borderColor: 'transparent', color: '#fff' }
      : { background: 'transparent', borderColor: 'rgba(255,255,255,.12)', color: 'rgba(255,255,255,.6)' }),
  }}
    onMouseEnter={e => e.currentTarget.style.opacity = '.85'}
    onMouseLeave={e => e.currentTarget.style.opacity = '1'}
    {...props}
  >
    {children}
  </button>
);

// ─── Reset Password Modal ─────────────────────────────────────────────────────
const ResetModal = ({ user, onClose, onConfirm }) => {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  return (
    <Modal onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(99,102,241,.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <KeyRound size={16} color="#6366f1" />
        </div>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#fff', margin: 0, fontFamily: 'Syne, sans-serif' }}>
            {t('reset_password', 'Reset Password')}
          </h3>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,.35)', margin: '2px 0 0' }}>for {user.name}</p>
        </div>
      </div>
      <InputField label={t('new_password', 'New Password')} type="password" placeholder={t('min_6_chars', 'Minimum 6 characters')} value={password} onChange={e => setPassword(e.target.value)} />
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
        <ModalBtn onClick={onClose}>{t('cancel', 'Cancel')}</ModalBtn>
        <ModalBtn variant="primary" onClick={() => onConfirm(password)} disabled={password.length < 6}>
          {t('reset_password', 'Reset Password')}
        </ModalBtn>
      </div>
    </Modal>
  );
};

// ─── Add User Modal ───────────────────────────────────────────────────────────
const AddUserModal = ({ onClose, onSuccess }) => {
  const { t } = useTranslation();
  const [form, setForm]       = useState({ name: '', email: '', password: '', role: 'cashier' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const set = f => e => setForm(prev => ({ ...prev, [f]: e.target.value }));

  const handleSubmit = async () => {
    setLoading(true); setError('');
    try {
      await api.post('/users', form);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || t('failed_create_user', 'Failed to create user'));
    } finally { setLoading(false); }
  };

  return (
    <Modal onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(99,102,241,.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <UserPlus size={16} color="#6366f1" />
        </div>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#fff', margin: 0, fontFamily: 'Syne, sans-serif' }}>
            {t('add_staff', 'Add Staff Member')}
          </h3>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,.35)', margin: '2px 0 0' }}>
            {t('create_new_account', 'Create a new account')}
          </p>
        </div>
      </div>

      {error && <div style={{ padding: '8px 12px', background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.25)', borderRadius: 8, fontSize: 12, color: '#f87171', marginBottom: 12 }}>{error}</div>}

      <InputField label={t('name', 'Full Name')}  type="text"     placeholder="John Smith"         value={form.name}     onChange={set('name')} />
      <InputField label={t('email', 'Email')}      type="email"    placeholder="john@company.com"  value={form.email}    onChange={set('email')} />
      <InputField label={t('password', 'Password')} type="password" placeholder={t('min_6_chars', 'Min. 6 characters')} value={form.password} onChange={set('password')} />

      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,.4)', letterSpacing: '.4px', textTransform: 'uppercase', marginBottom: 6 }}>
          {t('role', 'Role')}
        </label>
        <div style={{ position: 'relative' }}>
          <select value={form.role} onChange={set('role')} style={{
            width: '100%', height: 42, padding: '0 36px 0 14px',
            appearance: 'none', background: 'rgba(255,255,255,.05)',
            border: '1px solid rgba(255,255,255,.1)', borderRadius: 10,
            fontSize: 13, color: '#fff', outline: 'none', cursor: 'pointer',
          }}>
            {ROLES.map(r => <option key={r} value={r} style={{ background: '#111128' }}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
          </select>
          <ChevronDown size={14} color="rgba(255,255,255,.4)" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <ModalBtn onClick={onClose}>{t('cancel', 'Cancel')}</ModalBtn>
        <ModalBtn variant="primary" onClick={handleSubmit} disabled={loading}>
          {loading ? t('creating', 'Creating…') : t('create_staff', 'Create Staff')}
        </ModalBtn>
      </div>
    </Modal>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function UserManagement() {
  const { t, i18n }           = useTranslation();
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [showAdd,     setShowAdd]     = useState(false);
  const [toast,       setToast]       = useState(null);
  const [search,      setSearch]      = useState('');
  const [, forceUpdate]               = useState(0);

  useEffect(() => {
    const handler = () => forceUpdate(n => n + 1);
    i18n.on('languageChanged', handler);
    return () => i18n.off('languageChanged', handler);
  }, [i18n]);

  const notify = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await adminApi.getUsers();
      setUsers(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || t('failed_load_users', 'Failed to load users'));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleRoleChange = async (id, role) => {
    try {
      await adminApi.changeRole(id, role);
      setUsers(u => u.map(x => x._id === id ? { ...x, role } : x));
      notify(t('role_updated', 'Role updated successfully'));
    } catch (err) { notify(err.response?.data?.message || t('failed', 'Failed'), 'error'); }
  };

  const handleToggle = async (id) => {
    try {
      const res = await adminApi.toggleStatus(id);
      setUsers(u => u.map(x => x._id === id ? { ...x, isActive: res.data.data.isActive } : x));
      notify(res.data.message);
    } catch (err) { notify(err.response?.data?.message || t('failed', 'Failed'), 'error'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`${t('confirm_delete', 'Permanently delete')} ${name}? ${t('cannot_undo', 'This cannot be undone.')}`)) return;
    try {
      await adminApi.hardDelete(id);
      setUsers(u => u.filter(x => x._id !== id));
      notify(t('user_deleted', 'User permanently deleted'));
    } catch (err) { notify(err.response?.data?.message || t('failed', 'Failed'), 'error'); }
  };

  const handleResetPassword = async (password) => {
    try {
      await adminApi.resetPassword(resetTarget._id, password);
      setResetTarget(null);
      notify(t('password_reset_success', 'Password reset successfully'));
    } catch (err) { notify(err.response?.data?.message || t('failed', 'Failed'), 'error'); }
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  // Table headers defined inside component so t() re-evaluates
  const TABLE_HEADERS = [
    t('staff_member', 'Staff Member'),
    t('role',         'Role'),
    t('status',       'Status'),
    t('last_login',   'Last Login'),
    t('actions',      'Actions'),
  ];

  return (
    <div style={{ padding: '32px', fontFamily: 'DM Sans, sans-serif' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; }
        select option { background: #111128; color: #fff; }
      `}</style>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1100, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <Shield size={13} color="rgba(255,255,255,.35)" />
              <span style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,.35)', letterSpacing: '.5px', textTransform: 'uppercase' }}>
                {t('user_management', 'User Management')}
              </span>
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', margin: 0, fontFamily: 'Syne, sans-serif', letterSpacing: '-.5px' }}>
              {t('staff_members', 'Staff Members')}
            </h1>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,.35)', margin: '4px 0 0' }}>
              {users.length} {t('accounts_registered', 'accounts registered')}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={fetchUsers} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '9px 14px', borderRadius: 10, border: '1px solid rgba(255,255,255,.1)',
              background: 'rgba(255,255,255,.04)', color: 'rgba(255,255,255,.5)',
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
            }}>
              <RefreshCw size={13} /> {t('refresh', 'Refresh')}
            </button>
            <button onClick={() => setShowAdd(true)} style={{
              display: 'flex', alignItems: 'center', gap: 7,
              padding: '9px 16px', borderRadius: 10, border: 'none',
              background: 'linear-gradient(135deg,#6366f1,#818cf8)',
              color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(99,102,241,.35)',
            }}>
              <UserPlus size={14} /> {t('add_staff', 'Add Staff')}
            </button>
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '12px 16px', borderRadius: 12, marginBottom: 16, fontSize: 13, fontWeight: 500,
            ...(toast.type === 'error'
              ? { background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.25)', color: '#f87171' }
              : { background: 'rgba(16,185,129,.1)', border: '1px solid rgba(16,185,129,.25)', color: '#34d399' }),
          }}>
            {toast.type === 'error' ? <X size={15} /> : <Check size={15} />} {toast.msg}
          </div>
        )}

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <Search size={14} color="rgba(255,255,255,.3)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input
            type="text"
            placeholder={t('search_placeholder', 'Search by name or email…')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', height: 42, padding: '0 14px 0 38px',
              background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)',
              borderRadius: 12, fontSize: 13, color: '#fff', outline: 'none',
            }}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e  => e.target.style.borderColor = 'rgba(255,255,255,.08)'}
          />
        </div>

        {/* Table */}
        <div style={{ background: 'rgba(255,255,255,.02)', border: '1px solid rgba(255,255,255,.07)', borderRadius: 16, overflow: 'hidden' }}>
          {/* Table header */}
          <div style={{
            display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 100px',
            padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,.06)',
            background: 'rgba(255,255,255,.03)',
          }}>
            {TABLE_HEADERS.map((h, i) => (
              <span key={i} style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,.35)', letterSpacing: '.4px', textTransform: 'uppercase', textAlign: i === 4 ? 'right' : 'left' }}>
                {h}
              </span>
            ))}
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px', gap: 12 }}>
              <div style={{ width: 28, height: 28, border: '3px solid rgba(99,102,241,.2)', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center', color: 'rgba(255,255,255,.2)', fontSize: 13 }}>
              {search ? t('no_search_results', 'No users match your search.') : t('no_staff', 'No staff members found.')}
            </div>
          ) : (
            filtered.map((u, i) => {
              const meta = roleMeta[u.role] || roleMeta.cashier;
              return (
                <div key={u._id} style={{
                  display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 100px',
                  padding: '14px 20px', alignItems: 'center',
                  borderBottom: i < filtered.length - 1 ? '1px solid rgba(255,255,255,.04)' : 'none',
                  transition: 'background .15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.025)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {/* Name */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                      background: avatarColor(u.name) + '22',
                      border: `1px solid ${avatarColor(u.name)}44`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700, color: avatarColor(u.name),
                      fontFamily: 'Syne, sans-serif',
                    }}>
                      {initials(u.name)}
                    </div>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#fff', margin: 0 }}>{u.name}</p>
                      <p style={{ fontSize: 11, color: 'rgba(255,255,255,.3)', margin: '2px 0 0' }}>{u.email}</p>
                    </div>
                  </div>

                  {/* Role */}
                  <div style={{ position: 'relative' }}>
                    <select value={u.role} onChange={e => handleRoleChange(u._id, e.target.value)} style={{
                      appearance: 'none', padding: '5px 24px 5px 10px',
                      background: meta.bg, border: `1px solid ${meta.border}`,
                      borderRadius: 8, fontSize: 11, fontWeight: 600,
                      color: meta.color, cursor: 'pointer', outline: 'none',
                    }}>
                      {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                    </select>
                    <ChevronDown size={11} color={meta.color} style={{ position: 'absolute', right: 7, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  </div>

                  {/* Status */}
                  <button onClick={() => handleToggle(u._id)} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    padding: '5px 10px', borderRadius: 8, border: 'none',
                    fontSize: 11, fontWeight: 600, cursor: 'pointer', transition: 'all .2s',
                    ...(u.isActive
                      ? { background: 'rgba(16,185,129,.1)', color: '#10b981' }
                      : { background: 'rgba(239,68,68,.1)', color: '#f87171' }),
                  }}>
                    {u.isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                    {u.isActive ? t('active', 'Active') : t('inactive', 'Inactive')}
                  </button>

                  {/* Last Login */}
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,.3)', margin: 0 }}>
                    {u.lastLogin
                      ? new Date(u.lastLogin).toLocaleDateString(i18n.language === 'ja' ? 'ja-JP' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                      : '—'}
                  </p>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end' }}>
                    {[
                      { icon: <KeyRound size={15} />, onClick: () => setResetTarget(u), title: t('reset_password', 'Reset password'), hoverColor: '#6366f1' },
                      { icon: <Trash2 size={15} />,   onClick: () => handleDelete(u._id, u.name), title: t('delete', 'Delete user'), hoverColor: '#ef4444' },
                    ].map(({ icon, onClick, title, hoverColor }, idx) => (
                      <button key={idx} onClick={onClick} title={title} style={{
                        width: 32, height: 32, borderRadius: 8, border: '1px solid rgba(255,255,255,.08)',
                        background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'rgba(255,255,255,.3)', cursor: 'pointer', transition: 'all .2s',
                      }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = hoverColor+'44'; e.currentTarget.style.color = hoverColor; e.currentTarget.style.background = hoverColor+'11'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,.08)'; e.currentTarget.style.color = 'rgba(255,255,255,.3)'; e.currentTarget.style.background = 'transparent'; }}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {resetTarget && <ResetModal user={resetTarget} onClose={() => setResetTarget(null)} onConfirm={handleResetPassword} />}
      {showAdd && <AddUserModal onClose={() => setShowAdd(false)} onSuccess={() => { setShowAdd(false); fetchUsers(); notify(t('staff_created', 'Staff member created')); }} />}
    </div>
  );
}