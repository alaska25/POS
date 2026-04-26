import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { formatCurrency, formatDate, badgeClass, statusLabel } from '../utils/format';

const STATUSES = ['', 'draft', 'in_progress', 'completed', 'cancelled'];

export default function Jobs() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage]     = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['jobs', status, search, page],
    queryFn: () => api.get('/jobs', { params: { status, search, page, limit: 15 } }).then(r => r.data),
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Work Orders</h1>
        <Link to="/jobs/new" className="btn btn-primary">+ New Work Order</Link>
      </div>

      <div className="card" style={{marginBottom:16}}>
        <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
          <input style={{maxWidth:260}} placeholder="Search job # or vessel…" value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} />
          <select style={{maxWidth:180}} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
            {STATUSES.map(s => <option key={s} value={s}>{s ? statusLabel(s) : 'All Statuses'}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        {isLoading ? <p className="text-muted">Loading…</p> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Job #</th><th>Customer</th><th>Vessel</th>
                  <th>Status</th><th>Priority</th><th>Total</th><th>Due</th><th></th>
                </tr>
              </thead>
              <tbody>
                {data?.data?.map(job => (
                  <tr key={job._id} onClick={() => navigate(`/jobs/${job._id}`)} style={{cursor:'pointer'}}>
                    <td><span className="mono text-accent">{job.jobNumber}</span></td>
                    <td>{job.customer?.company || job.customer?.name}</td>
                    <td>{job.vesselName || <span className="text-muted">—</span>}</td>
                    <td><span className={badgeClass(job.status)}>{statusLabel(job.status)}</span></td>
                    <td><span className={badgeClass(job.priority)}>{job.priority}</span></td>
                    <td><span className="amount">{formatCurrency(job.grandTotal)}</span></td>
                    <td className="text-muted">{formatDate(job.dueDate)}</td>
                    <td><Link to={`/jobs/${job._id}`} className="btn btn-ghost btn-sm" onClick={e => e.stopPropagation()}>View →</Link></td>
                  </tr>
                ))}
                {!data?.data?.length && (
                  <tr><td colSpan={8} style={{textAlign:'center',padding:'32px',color:'var(--text-muted)'}}>No work orders found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {data?.pages > 1 && (
          <div style={{display:'flex',gap:8,justifyContent:'center',marginTop:16}}>
            {Array.from({length: data.pages}, (_, i) => i + 1).map(p => (
              <button key={p} className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setPage(p)}>{p}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}