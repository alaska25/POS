import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import {
  Users, ShieldCheck, TrendingUp, Briefcase,
  FileText, UserCheck, DollarSign, RefreshCw,
  Activity, ArrowUpRight
} from 'lucide-react';

const StatCard = ({ label, value, icon, gradient, prefix = '', suffix = '' }) => (
  <div style={{
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 16,
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    transition: 'border-color .2s',
    cursor: 'default',
  }}
    onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)'}
    onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'}
  >
    <div style={{
      width: 40, height: 40, borderRadius: 10,
      background: gradient,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', flexShrink: 0,
    }}>
      {icon}
    </div>
    <div>
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,.4)', margin: '0 0 4px', letterSpacing: '.4px', textTransform: 'uppercase', fontWeight: 600 }}>{label}</p>
      <p style={{ fontSize: 26, fontWeight: 800, color: '#fff', margin: 0, fontFamily: 'Syne, sans-serif', letterSpacing: '-.5px' }}>
        {prefix}{value}{suffix}
      </p>
    </div>
  </div>
);

export default function AdminDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetchDashboard = async () => {
    setLoading(true); setError(null);
    try {
      const res = await adminApi.getDashboard();
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchDashboard(); }, []);

  const root = {
    padding: '32px',
    fontFamily: 'DM Sans, sans-serif'
  };

  if (loading) return (
    <div style={{ ...root, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 36, height: 36, border: '3px solid rgba(99,102,241,.3)', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );

  if (error) return (
    <div style={root}>
      <div style={{ padding: '16px 20px', background: 'rgba(220,38,38,.1)', border: '1px solid rgba(220,38,38,.3)', borderRadius: 12, color: '#f87171', fontSize: 14 }}>
        ⚠ {error}
      </div>
    </div>
  );

  const { stats, recentPayments } = data;

  const cards = [
    { label: 'Total Users',     value: stats.totalUsers,     icon: <Users size={18} />,     gradient: 'linear-gradient(135deg,#6366f1,#818cf8)' },
    { label: 'Active Users',    value: stats.activeUsers,    icon: <UserCheck size={18} />, gradient: 'linear-gradient(135deg,#10b981,#34d399)' },
    { label: 'Total Customers', value: stats.totalCustomers, icon: <Users size={18} />,     gradient: 'linear-gradient(135deg,#06b6d4,#22d3ee)' },
    { label: 'Total Jobs',      value: stats.totalJobs,      icon: <Briefcase size={18} />, gradient: 'linear-gradient(135deg,#f59e0b,#fbbf24)' },
    { label: 'Total Invoices',  value: stats.totalInvoices,  icon: <FileText size={18} />,  gradient: 'linear-gradient(135deg,#f97316,#fb923c)' },
    { label: 'Total Services',  value: stats.totalServices,  icon: <ShieldCheck size={18}/>,gradient: 'linear-gradient(135deg,#a855f7,#c084fc)' },
    { label: 'Total Revenue',   value: stats.totalRevenue.toLocaleString(), icon: <DollarSign size={18} />, gradient: 'linear-gradient(135deg,#059669,#10b981)', prefix: '¥' },
    { label: 'System Health',   value: '99',                 icon: <Activity size={18} />,  gradient: 'linear-gradient(135deg,#3b82f6,#60a5fa)', suffix: '%' },
  ];

  return (
    <div style={root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; }
      `}</style>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#6366f1,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldCheck size={16} color="#fff" />
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.4)', letterSpacing: '.5px', textTransform: 'uppercase' }}>Admin Control Panel</span>
            </div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#fff', margin: 0, fontFamily: 'Syne, sans-serif', letterSpacing: '-.5px' }}>
              Welcome back, {user?.name?.split(' ')[0] || 'Admin'}
            </h1>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,.35)', margin: '4px 0 0' }}>
              Here's what's happening across your system today.
            </p>
          </div>
          <button
            onClick={fetchDashboard}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 14px', borderRadius: 10,
              background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.1)',
              color: 'rgba(255,255,255,.6)', fontSize: 12, fontWeight: 600,
              cursor: 'pointer', transition: 'all .2s', letterSpacing: '.3px',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,.1)'; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.05)'; e.currentTarget.style.color = 'rgba(255,255,255,.6)'; }}
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        {/* Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 28 }}>
          {cards.map((c, i) => <StatCard key={i} {...c} />)}
        </div>

        {/* Recent Payments */}
        <div style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: '#fff', margin: 0, fontFamily: 'Syne, sans-serif' }}>Recent Payments</h2>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,.35)', margin: '2px 0 0' }}>Latest 5 transactions</p>
            </div>
            <TrendingUp size={16} color="rgba(255,255,255,.3)" />
          </div>

          {recentPayments.length === 0 ? (
            <div style={{ padding: '32px 24px', textAlign: 'center', color: 'rgba(255,255,255,.25)', fontSize: 13 }}>
              No payments recorded yet.
            </div>
          ) : (
            recentPayments.map((p, i) => (
              <div key={p._id} style={{
                padding: '14px 24px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                borderBottom: i < recentPayments.length - 1 ? '1px solid rgba(255,255,255,.05)' : 'none',
                transition: 'background .15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.03)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: 'rgba(16,185,129,.12)', border: '1px solid rgba(16,185,129,.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <DollarSign size={15} color="#10b981" />
                  </div>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#fff', margin: 0 }}>
                      TXN-{p._id.slice(-6).toUpperCase()}
                    </p>
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,.3)', margin: '2px 0 0' }}>
                      {new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#10b981', fontFamily: 'Syne, sans-serif' }}>
                    ¥{p.amount?.toLocaleString()}
                  </span>
                  <ArrowUpRight size={14} color="rgba(16,185,129,.5)" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}