import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { formatCurrency, formatDate, badgeClass, statusLabel } from '../utils/format';

const STATUS_FLOW = { draft: 'in_progress', in_progress: 'completed' };
const STATUS_LABEL = { draft: 'Start Job', in_progress: 'Mark Complete' };

export default function JobDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const qc       = useQueryClient();
  const [invoiceModal, setInvoiceModal] = useState(false);
  const [dueDate, setDueDate]           = useState('');

  const { data: res, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: () => api.get(`/jobs/${id}`).then(r => r.data.data),
  });

  const statusMutation = useMutation({
    mutationFn: (status) => api.put(`/jobs/${id}`, { ...res, lines: res.lines, status }),
    onSuccess: () => qc.invalidateQueries(['job', id]),
  });

  const invoiceMutation = useMutation({
    mutationFn: () => api.post('/invoices', { job: id, dueDate }),
    onSuccess: (r) => { navigate(`/invoices/${r.data.data._id}`); },
  });

  if (isLoading) return <div className="text-muted">Loading…</div>;
  if (!res) return <div className="text-muted">Job not found</div>;

  const nextStatus = STATUS_FLOW[res.status];

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/jobs" style={{color:'var(--text-muted)',fontSize:13,textDecoration:'none'}}>← Work Orders</Link>
          <h1 className="page-title" style={{marginTop:4}}>{res.jobNumber}</h1>
        </div>
        <div style={{display:'flex',gap:8}}>
          {nextStatus && (
            <button className="btn btn-secondary" onClick={() => statusMutation.mutate(nextStatus)} disabled={statusMutation.isPending}>
              {STATUS_LABEL[res.status]}
            </button>
          )}
          {res.status === 'completed' && (
            <button className="btn btn-primary" onClick={() => setInvoiceModal(true)}>📄 Create Invoice</button>
          )}
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:16,alignItems:'start'}}>
        <div>
          <div className="card" style={{marginBottom:16}}>
            <div style={{display:'flex',gap:12,flexWrap:'wrap',marginBottom:16}}>
              <span className={badgeClass(res.status)}>{statusLabel(res.status)}</span>
              <span className={badgeClass(res.priority)}>{res.priority} priority</span>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16}}>
              <div><label style={{marginBottom:4}}>Customer</label><p>{res.customer?.company || res.customer?.name}</p></div>
              <div><label style={{marginBottom:4}}>Vessel</label><p>{res.vesselName || '—'}</p></div>
              <div><label style={{marginBottom:4}}>IMO</label><p className="mono">{res.imoNumber || '—'}</p></div>
              <div><label style={{marginBottom:4}}>Due Date</label><p>{formatDate(res.dueDate)}</p></div>
            </div>
            {res.description && <p style={{fontSize:14,color:'var(--text-secondary)'}}>{res.description}</p>}
          </div>

          <div className="card">
            <h3 style={{marginBottom:16,fontSize:15}}>Service Lines</h3>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Service</th><th>Qty</th><th>Unit Price</th><th>Discount</th><th>Tax</th><th>Total</th></tr>
                </thead>
                <tbody>
                  {res.lines?.map((line, i) => (
                    <tr key={i}>
                      <td>
                        <div style={{fontWeight:500}}>{line.serviceName}</div>
                        {line.description && <div style={{fontSize:12,color:'var(--text-muted)'}}>{line.description}</div>}
                      </td>
                      <td className="mono">{line.quantity} {line.unit}</td>
                      <td className="amount">{formatCurrency(line.unitPrice)}</td>
                      <td>{line.discount > 0 ? `${line.discount}%` : '—'}</td>
                      <td>{line.taxRate}%</td>
                      <td className="amount text-accent">{formatCurrency(line.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:8,alignItems:'flex-end',marginTop:16,paddingTop:16,borderTop:'1px solid var(--border)'}}>
              <div style={{display:'flex',gap:40,fontSize:14,color:'var(--text-secondary)'}}>
                <span>Subtotal</span><span className="amount">{formatCurrency(res.subtotal)}</span>
              </div>
              <div style={{display:'flex',gap:40,fontSize:14,color:'var(--text-secondary)'}}>
                <span>Tax</span><span className="amount">{formatCurrency(res.taxTotal)}</span>
              </div>
              <div style={{display:'flex',gap:40,fontSize:20,fontWeight:700}}>
                <span>TOTAL</span><span className="amount text-accent">{formatCurrency(res.grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{marginBottom:16,fontSize:15}}>Job Info</h3>
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            {[
              ['Job Number',   <span className="mono text-accent">{res.jobNumber}</span>],
              ['Status',       <span className={badgeClass(res.status)}>{statusLabel(res.status)}</span>],
              ['Assigned To',  res.assignedTo?.name || '—'],
              ['Created',      formatDate(res.createdAt)],
              ['Completed',    formatDate(res.completedAt)],
            ].map(([k, v]) => (
              <div key={k}>
                <label style={{marginBottom:2}}>{k}</label>
                <div style={{fontSize:14}}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Invoice Modal */}
      {invoiceModal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:200}}>
          <div className="card" style={{width:400,maxWidth:'90vw'}}>
            <h3 style={{marginBottom:16}}>Create Invoice</h3>
            <p style={{fontSize:14,color:'var(--text-secondary)',marginBottom:16}}>
              Invoice for <strong>{res.jobNumber}</strong> — {formatCurrency(res.grandTotal)}
            </p>
            <div className="form-group">
              <label>Payment Due Date</label>
              <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
            </div>
            <div style={{display:'flex',gap:8,marginTop:16}}>
              <button className="btn btn-primary" onClick={() => invoiceMutation.mutate()} disabled={!dueDate || invoiceMutation.isPending}>
                {invoiceMutation.isPending ? 'Creating…' : 'Create Invoice'}
              </button>
              <button className="btn btn-secondary" onClick={() => setInvoiceModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}