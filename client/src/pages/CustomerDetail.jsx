import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { formatCurrency, formatDate, badgeClass, statusLabel } from '../utils/format';

export default function CustomerDetail() {
  const { id } = useParams();

  const { data: customer } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => api.get(`/customers/${id}`).then(r => r.data.data),
  });
  const { data: jobsRes } = useQuery({
    queryKey: ['jobs-customer', id],
    queryFn: () => api.get('/jobs', { params: { customer: id, limit: 20 } }).then(r => r.data),
  });
  const { data: invRes } = useQuery({
    queryKey: ['invoices-customer', id],
    queryFn: () => api.get('/invoices', { params: { customer: id, limit: 20 } }).then(r => r.data),
  });

  if (!customer) return <div className="text-muted">Loading…</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/customers" style={{color:'var(--text-muted)',fontSize:13,textDecoration:'none'}}>← Customers</Link>
          <h1 className="page-title" style={{marginTop:4}}>{customer.company || customer.name}</h1>
        </div>
        <Link to={`/jobs/new`} className="btn btn-primary">+ New Work Order</Link>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 2fr',gap:16,alignItems:'start'}}>
        <div className="card">
          <h3 style={{marginBottom:14,fontSize:15}}>Contact Info</h3>
          {[
            ['Name',    customer.name],
            ['Company', customer.company || '—'],
            ['Email',   customer.email   || '—'],
            ['Phone',   customer.phone   || '—'],
            ['Tax ID',  customer.taxId   || '—'],
            ['City',    customer.address?.city || '—'],
            ['Country', customer.address?.country || '—'],
          ].map(([k,v]) => (
            <div key={k} style={{marginBottom:12}}>
              <label style={{marginBottom:2}}>{k}</label>
              <p style={{fontSize:14}}>{v}</p>
            </div>
          ))}
        </div>

        <div>
          <div className="card" style={{marginBottom:16}}>
            <h3 style={{marginBottom:14,fontSize:15}}>Work Orders</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Job #</th><th>Vessel</th><th>Status</th><th>Total</th><th>Due</th></tr></thead>
                <tbody>
                  {jobsRes?.data?.map(job => (
                    <tr key={job._id}>
                      <td><Link to={`/jobs/${job._id}`} className="mono text-accent" style={{textDecoration:'none'}}>{job.jobNumber}</Link></td>
                      <td>{job.vesselName || '—'}</td>
                      <td><span className={badgeClass(job.status)}>{statusLabel(job.status)}</span></td>
                      <td><span className="amount">{formatCurrency(job.grandTotal)}</span></td>
                      <td className="text-muted">{formatDate(job.dueDate)}</td>
                    </tr>
                  ))}
                  {!jobsRes?.data?.length && <tr><td colSpan={5} className="text-muted" style={{padding:16}}>No jobs yet</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
          <div className="card">
            <h3 style={{marginBottom:14,fontSize:15}}>Invoices</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Invoice #</th><th>Status</th><th>Total</th><th>Balance</th><th>Due</th></tr></thead>
                <tbody>
                  {invRes?.data?.map(inv => (
                    <tr key={inv._id}>
                      <td><Link to={`/invoices/${inv._id}`} className="mono text-accent" style={{textDecoration:'none'}}>{inv.invoiceNumber}</Link></td>
                      <td><span className={badgeClass(inv.status)}>{statusLabel(inv.status)}</span></td>
                      <td><span className="amount">{formatCurrency(inv.grandTotal)}</span></td>
                      <td><span className={`amount ${inv.balance > 0 ? 'text-red' : 'text-green'}`}>{formatCurrency(inv.balance)}</span></td>
                      <td className="text-muted">{formatDate(inv.dueDate)}</td>
                    </tr>
                  ))}
                  {!invRes?.data?.length && <tr><td colSpan={5} className="text-muted" style={{padding:16}}>No invoices yet</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}