import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { formatCurrency, formatDate, formatDateTime, badgeClass, statusLabel } from '../utils/format';

const METHODS = ['cash','bank_transfer','check','credit_card','other'];

export default function InvoiceDetail() {
  const { id } = useParams();
  const qc     = useQueryClient();
  const [payForm, setPayForm] = useState({ amount: '', method: 'bank_transfer', reference: '', notes: '' });
  const [showPay, setShowPay] = useState(false);

  const { data: res } = useQuery({
    queryKey: ['invoice', id],
    queryFn: () => api.get(`/invoices/${id}`).then(r => r.data),
  });

  const payMutation = useMutation({
    mutationFn: () => api.post('/payments', { invoice: id, ...payForm, amount: Number(payForm.amount) }),
    onSuccess: () => { qc.invalidateQueries(['invoice', id]); setShowPay(false); setPayForm({ amount:'', method:'bank_transfer', reference:'', notes:'' }); },
  });

  const statusMutation = useMutation({
    mutationFn: (status) => api.put(`/invoices/${id}`, { status }),
    onSuccess: () => qc.invalidateQueries(['invoice', id]),
  });

  const inv      = res?.data;
  const payments = res?.payments || [];
  if (!inv) return <div className="text-muted">Loading…</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/invoices" style={{color:'var(--text-muted)',fontSize:13,textDecoration:'none'}}>← Invoices</Link>
          <h1 className="page-title" style={{marginTop:4}}>{inv.invoiceNumber}</h1>
        </div>
        <div style={{display:'flex',gap:8}}>
          {inv.status === 'draft' && (
            <button className="btn btn-secondary" onClick={() => statusMutation.mutate('sent')}>Mark as Sent</button>
          )}
          {['sent','partial','overdue'].includes(inv.status) && (
            <button className="btn btn-primary" onClick={() => setShowPay(true)}>+ Record Payment</button>
          )}
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:16,alignItems:'start'}}>
        <div>
          <div className="card" style={{marginBottom:16}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:20}}>
              <div>
                <span className={badgeClass(inv.status)} style={{marginBottom:8,display:'inline-flex'}}>{statusLabel(inv.status)}</span>
                <div style={{fontSize:13,color:'var(--text-secondary)',marginTop:4}}>
                  Issued {formatDate(inv.issueDate)} · Due {formatDate(inv.dueDate)}
                </div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{fontSize:13,color:'var(--text-secondary)'}}>Total</div>
                <div style={{fontSize:28,fontWeight:800,fontFamily:'var(--font-display)',color:'var(--accent)'}}>{formatCurrency(inv.grandTotal)}</div>
              </div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
              {[
                ['Customer', inv.customer?.company || inv.customer?.name],
                ['Job',      inv.job?.jobNumber],
                ['Vessel',   inv.job?.vesselName || '—'],
                ['Created by', inv.createdBy?.name || '—'],
              ].map(([k,v]) => (
                <div key={k}><label style={{marginBottom:2}}>{k}</label><p style={{fontSize:14}}>{v}</p></div>
              ))}
            </div>
          </div>

          {/* Job lines snapshot */}
          <div className="card" style={{marginBottom:16}}>
            <h3 style={{marginBottom:14,fontSize:15}}>Services Billed</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Service</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
                <tbody>
                  {inv.job?.lines?.map((line, i) => (
                    <tr key={i}>
                      <td>{line.serviceName}</td>
                      <td className="mono">{line.quantity} {line.unit}</td>
                      <td className="amount">{formatCurrency(line.unitPrice)}</td>
                      <td className="amount text-accent">{formatCurrency(line.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:8,alignItems:'flex-end',marginTop:12,paddingTop:12,borderTop:'1px solid var(--border)'}}>
              <div style={{display:'flex',gap:40,fontSize:13,color:'var(--text-secondary)'}}><span>Subtotal</span><span className="amount">{formatCurrency(inv.subtotal)}</span></div>
              <div style={{display:'flex',gap:40,fontSize:13,color:'var(--text-secondary)'}}><span>Tax</span><span className="amount">{formatCurrency(inv.taxTotal)}</span></div>
              <div style={{display:'flex',gap:40,fontSize:18,fontWeight:700}}><span>Grand Total</span><span className="amount">{formatCurrency(inv.grandTotal)}</span></div>
            </div>
          </div>

          {/* Payments */}
          <div className="card">
            <h3 style={{marginBottom:14,fontSize:15}}>Payment History</h3>
            {payments.length === 0 ? <p className="text-muted" style={{fontSize:13}}>No payments recorded yet</p> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Date</th><th>Method</th><th>Reference</th><th>Amount</th></tr></thead>
                  <tbody>
                    {payments.map(p => (
                      <tr key={p._id}>
                        <td className="text-muted">{formatDateTime(p.paidAt)}</td>
                        <td style={{textTransform:'capitalize'}}>{p.method.replace(/_/g,' ')}</td>
                        <td className="mono">{p.reference || '—'}</td>
                        <td><span className="amount text-green">{formatCurrency(p.amount)}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Summary sidebar */}
        <div className="card">
          <h3 style={{marginBottom:16,fontSize:15}}>Payment Summary</h3>
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            {[
              ['Invoice Total', formatCurrency(inv.grandTotal), ''],
              ['Amount Paid',   formatCurrency(inv.amountPaid), 'text-green'],
              ['Balance Due',   formatCurrency(inv.balance),   inv.balance > 0 ? 'text-red' : 'text-green'],
            ].map(([k,v,cls]) => (
              <div key={k} style={{display:'flex',justifyContent:'space-between',paddingBottom:10,borderBottom:'1px solid var(--border)'}}>
                <span style={{fontSize:14,color:'var(--text-secondary)'}}>{k}</span>
                <span className={`amount ${cls}`}>{v}</span>
              </div>
            ))}
          </div>
          {inv.notes && <p style={{fontSize:13,color:'var(--text-secondary)',marginTop:16}}>{inv.notes}</p>}
        </div>
      </div>

      {/* Payment Modal */}
      {showPay && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:200}}>
          <div className="card" style={{width:420,maxWidth:'90vw'}}>
            <h3 style={{marginBottom:16}}>Record Payment</h3>
            <p style={{fontSize:13,color:'var(--text-secondary)',marginBottom:16}}>Balance due: <strong className="text-red">{formatCurrency(inv.balance)}</strong></p>
            <div className="form-group">
              <label>Amount (¥)</label>
              <input type="number" min="1" placeholder={inv.balance} value={payForm.amount} onChange={e => setPayForm({...payForm, amount: e.target.value})} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Payment Method</label>
                <select value={payForm.method} onChange={e => setPayForm({...payForm, method: e.target.value})}>
                  {METHODS.map(m => <option key={m} value={m}>{m.replace(/_/g,' ')}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Reference #</label>
                <input placeholder="Bank ref / check #" value={payForm.reference} onChange={e => setPayForm({...payForm, reference: e.target.value})} />
              </div>
            </div>
            <div style={{display:'flex',gap:8,marginTop:8}}>
              <button className="btn btn-primary" onClick={() => payMutation.mutate()} disabled={!payForm.amount || payMutation.isPending}>
                {payMutation.isPending ? 'Recording…' : 'Record Payment'}
              </button>
              <button className="btn btn-secondary" onClick={() => setShowPay(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}