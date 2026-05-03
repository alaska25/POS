import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next'; // 🎌 1. Import i18n
import { useTheme } from '../context/ThemeContext'; // 🌙 2. Import Theme
import { Sun, Moon, Globe } from 'lucide-react'; // 🖼️ 3. Import Icons
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../utils/api';
import { formatCurrency, formatDateTime } from '../utils/format';
import './Dashboard.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function Dashboard() {
  const { data: dash } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/reports/dashboard').then(r => r.data.data),
  });
  const { data: revenue } = useQuery({
    queryKey: ['revenue', new Date().getFullYear()],
    queryFn: () => api.get(`/reports/revenue?year=${new Date().getFullYear()}`).then(r => r.data.data),
  });

  const chartData = MONTHS.map((m, i) => ({
    month: m,
    revenue: revenue?.find(r => r._id === i + 1)?.revenue || 0,
  }));

  const stats = [
    { label: 'Active Work Orders', value: dash?.activeJobs ?? '—',      color: 'blue',   icon: '⚙' },
    { label: 'Completed This Month', value: dash?.completedThisMonth ?? '—', color: 'green', icon: '✓' },
    { label: 'Monthly Revenue',     value: formatCurrency(dash?.monthRevenue), color: 'accent', icon: '¥' },
    { label: 'Overdue Invoices',    value: dash?.overdueInvoices ?? '—', color: 'red',    icon: '⚠' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <span className="text-muted" style={{fontSize:13}}>{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span>
      </div>

      <div className="stats-grid">
        {stats.map(s => (
          <div key={s.label} className={`stat-card stat-${s.color}`}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="card">
          <h3 style={{marginBottom:20,fontSize:16}}>Revenue — {new Date().getFullYear()}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" tick={{fill:'var(--text-muted)',fontSize:12}} axisLine={false} tickLine={false} />
              <YAxis tick={{fill:'var(--text-muted)',fontSize:11}} axisLine={false} tickLine={false}
                tickFormatter={v => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
              <Tooltip
                contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:8}}
                labelStyle={{color:'var(--text-secondary)'}}
                formatter={v => [formatCurrency(v), 'Revenue']}
              />
              <Bar dataKey="revenue" fill="var(--accent)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{marginBottom:20,fontSize:16}}>Top Customers</h3>
          <div className="top-list">
            {dash?.topCustomers?.map((c, i) => (
              <div key={c._id} className="top-item">
                <span className="top-rank">#{i+1}</span>
                <span className="top-name">{c.name}</span>
                <span className="amount text-accent">{formatCurrency(c.totalBilled)}</span>
              </div>
            ))}
            {!dash?.topCustomers?.length && <p className="text-muted" style={{fontSize:13}}>No data yet</p>}
          </div>
        </div>

        <div className="card">
          <h3 style={{marginBottom:20,fontSize:16}}>Recent Payments</h3>
          <div className="top-list">
            {dash?.recentPayments?.map(p => (
              <div key={p._id} className="top-item">
                <span className="mono" style={{fontSize:12,color:'var(--text-muted)'}}>{p.invoice?.invoiceNumber}</span>
                <span style={{fontSize:13}}>{p.customer?.name}</span>
                <span className="amount text-green">{formatCurrency(p.amount)}</span>
              </div>
            ))}
            {!dash?.recentPayments?.length && <p className="text-muted" style={{fontSize:13}}>No payments yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
}