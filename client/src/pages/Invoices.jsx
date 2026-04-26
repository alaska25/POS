import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { formatCurrency, formatDate, badgeClass, statusLabel } from '../utils/format';

const STATUSES = ['', 'draft', 'sent', 'paid', 'partial', 'overdue', 'cancelled'];

export default function Invoices() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [page, setPage]     = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['invoices', status, page],
    queryFn: () => api.get('/invoices', { params: { status, page, limit: 15 } }).then(r => r.data),
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Invoices</h1>
      </div>
      <div className="card" style={{marginBottom:16}}>
        <select style={{maxWidth:200}} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
          {STATUSES.map(s => <option key={s} value={s}>{s ? statusLabel(s) : 'All Statuses'}</option>)}
        </select>
      </div>
      <div className="card">
        {isLoading ? <p className="text-muted">Loading…</p> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Invoice #</th><th>Customer</th><th>Job</th><th>Status</th><th>Total</th><th>Balance</th><th>Due</th><th></th></tr>
              </thead>
              <tbody>
                {data?.data?.map(inv => (
                  <tr key={inv._id} onClick={() => navigate(`/invoices/${inv._id}`)} style={{cursor:'pointer'}}>
                    <td><span className="mono text-accent">{inv.invoiceNumber}</span></td>
                    <td>{inv.customer?.company || inv.customer?.name}</td>
                    <td><span className="mono" style={{fontSize:12}}>{inv.job?.jobNumber}</span></td>
                    <td><span className={badgeClass(inv.status)}>{statusLabel(inv.status)}</span></td>
                    <td><span className="amount">{formatCurrency(inv.grandTotal)}</span></td>
                    <td><span className={`amount ${inv.balance > 0 ? 'text-red' : 'text-green'}`}>{formatCurrency(inv.balance)}</span></td>
                    <td className="text-muted">{formatDate(inv.dueDate)}</td>
                    <td><button className="btn btn-ghost btn-sm">View →</button></td>
                  </tr>
                ))}
                {!data?.data?.length && (
                  <tr><td colSpan={8} style={{textAlign:'center',padding:'32px',color:'var(--text-muted)'}}>No invoices found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}