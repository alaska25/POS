import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import api from '../utils/api';
import { formatCurrency } from '../utils/format';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function Reports() {
  const [year, setYear] = useState(new Date().getFullYear());

  const { data: revenue } = useQuery({
    queryKey: ['revenue', year],
    queryFn: () => api.get(`/reports/revenue?year=${year}`).then(r => r.data.data),
  });
  const { data: dash } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/reports/dashboard').then(r => r.data.data),
  });

  const chartData = MONTHS.map((m, i) => ({
    month: m,
    revenue: revenue?.find(r => r._id === i + 1)?.revenue || 0,
    txns:    revenue?.find(r => r._id === i + 1)?.count   || 0,
  }));

  const totalYear = chartData.reduce((s, d) => s + d.revenue, 0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Reports</h1>
        <select style={{maxWidth:120}} value={year} onChange={e => setYear(Number(e.target.value))}>
          {[2023,2024,2025,2026].map(y => <option key={y}>{y}</option>)}
        </select>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,marginBottom:24}}>
        {[
          { label:`${year} Total Revenue`, value: formatCurrency(totalYear), color:'accent' },
          { label:'Total Jobs',            value: dash?.totalJobs ?? '—',    color:'blue'   },
          { label:'Total Revenue (All)',   value: formatCurrency(dash?.totalRevenue), color:'green' },
        ].map(s => (
          <div key={s.label} className={`card stat-${s.color}`} style={{position:'relative',overflow:'hidden'}}>
            <div style={{position:'absolute',top:0,left:0,right:0,height:3,background:`var(--${s.color === 'accent' ? 'accent' : s.color})`}} />
            <div style={{fontSize:26,fontWeight:800,fontFamily:'var(--font-display)',margin:'8px 0 4px'}}>{s.value}</div>
            <div style={{fontSize:12,color:'var(--text-secondary)',textTransform:'uppercase',letterSpacing:'0.06em'}}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{marginBottom:16}}>
        <h3 style={{marginBottom:20,fontSize:15}}>Monthly Revenue — {year}</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} barSize={32}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="month" tick={{fill:'var(--text-muted)',fontSize:12}} axisLine={false} tickLine={false} />
            <YAxis tick={{fill:'var(--text-muted)',fontSize:11}} axisLine={false} tickLine={false}
              tickFormatter={v => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${v/1000}K` : v} />
            <Tooltip
              contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:8}}
              formatter={(v, n) => [n === 'revenue' ? formatCurrency(v) : v, n === 'revenue' ? 'Revenue' : 'Payments']}
            />
            <Bar dataKey="revenue" fill="var(--accent)"  radius={[4,4,0,0]} />
            <Bar dataKey="txns"    fill="var(--blue)"    radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card">
          <h3 style={{marginBottom:16,fontSize:15}}>Top Customers by Revenue</h3>
          {dash?.topCustomers?.map((c,i) => (
            <div key={c._id} style={{display:'flex',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
              <span style={{fontSize:14}}>#{i+1} {c.name}</span>
              <span className="amount text-accent">{formatCurrency(c.totalBilled)}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3 style={{marginBottom:16,fontSize:15}}>Payment Volume by Month</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{fill:'var(--text-muted)',fontSize:11}} axisLine={false} />
              <YAxis tick={{fill:'var(--text-muted)',fontSize:10}} axisLine={false} />
              <Tooltip contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:8}} formatter={v => [v, 'Transactions']} />
              <Line type="monotone" dataKey="txns" stroke="var(--green)" strokeWidth={2} dot={{fill:'var(--green)',r:3}} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}