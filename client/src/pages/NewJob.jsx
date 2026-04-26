import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { formatCurrency } from '../utils/format';
import './NewJob.css';

export default function NewJob() {
  const navigate    = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    customer: '', vesselName: '', imoNumber: '', description: '',
    priority: 'normal', startDate: '', dueDate: '', notes: '',
  });
  const [lines, setLines] = useState([]);
  const [serviceSearch, setServiceSearch] = useState('');
  const [error, setError] = useState('');

  const { data: customers } = useQuery({
    queryKey: ['customers-all'],
    queryFn: () => api.get('/customers?limit=100').then(r => r.data.data),
  });
  const { data: services } = useQuery({
    queryKey: ['services', serviceSearch],
    queryFn: () => api.get('/services', { params: { search: serviceSearch } }).then(r => r.data.data),
  });

  const addLine = (service) => {
    setLines(prev => [...prev, {
      service: service._id, serviceName: service.name,
      description: service.description || '',
      quantity: 1, unit: service.unit, unitPrice: service.unitPrice,
      taxRate: service.taxRate, discount: 0,
    }]);
  };

  const updateLine = (idx, field, value) => {
    setLines(prev => prev.map((l, i) => i === idx ? { ...l, [field]: value } : l));
  };

  const removeLine = (idx) => setLines(prev => prev.filter((_, i) => i !== idx));

  const lineTotal = (l) => {
    const base = Number(l.quantity) * Number(l.unitPrice) * (1 - Number(l.discount || 0) / 100);
    return base * (1 + Number(l.taxRate) / 100);
  };
  const subtotal  = lines.reduce((s, l) => s + Number(l.quantity) * Number(l.unitPrice) * (1 - Number(l.discount || 0) / 100), 0);
  const taxTotal  = lines.reduce((s, l) => {
    const base = Number(l.quantity) * Number(l.unitPrice) * (1 - Number(l.discount || 0) / 100);
    return s + base * (Number(l.taxRate) / 100);
  }, 0);
  const grandTotal = subtotal + taxTotal;

  const mutation = useMutation({
    mutationFn: (data) => api.post('/jobs', data),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['jobs']);
      navigate(`/jobs/${res.data.data._id}`);
    },
    onError: (err) => setError(err.response?.data?.message || 'Failed to create work order'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customer) return setError('Please select a customer');
    if (!lines.length)  return setError('Add at least one service line');
    setError('');
    mutation.mutate({ ...form, lines });
  };

  const categories = [...new Set(services?.map(s => s.category) || [])];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">New Work Order</h1>
        <button className="btn btn-ghost" onClick={() => navigate('/jobs')}>← Cancel</button>
      </div>

      {error && <div style={{background:'var(--red-dim)',border:'1px solid rgba(239,68,68,0.3)',color:'var(--red)',borderRadius:'var(--radius)',padding:'10px 14px',marginBottom:16}}>{error}</div>}

      <div className="newjob-layout">
        {/* Left: Form */}
        <div className="newjob-left">
          <div className="card" style={{marginBottom:16}}>
            <h3 style={{marginBottom:18,fontSize:15}}>Job Details</h3>
            <div className="form-group">
              <label>Customer *</label>
              <select value={form.customer} onChange={e => setForm({...form, customer: e.target.value})}>
                <option value="">Select customer…</option>
                {customers?.map(c => <option key={c._id} value={c._id}>{c.company || c.name}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Vessel Name</label>
                <input placeholder="MV Pacific Star" value={form.vesselName} onChange={e => setForm({...form, vesselName: e.target.value})} />
              </div>
              <div className="form-group">
                <label>IMO Number</label>
                <input placeholder="IMO 1234567" value={form.imoNumber} onChange={e => setForm({...form, imoNumber: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea rows={2} placeholder="Describe the work to be done…" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Priority</label>
                <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} />
              </div>
            </div>
          </div>

          {/* Service Lines */}
          <div className="card">
            <h3 style={{marginBottom:16,fontSize:15}}>Service Lines</h3>
            {lines.length === 0 && (
              <p className="text-muted" style={{fontSize:13,marginBottom:16}}>No services added yet. Browse the catalog →</p>
            )}
            {lines.map((line, idx) => (
              <div key={idx} className="service-line">
                <div className="line-header">
                  <span className="line-name">{line.serviceName}</span>
                  <button className="btn btn-ghost btn-sm" onClick={() => removeLine(idx)}>✕</button>
                </div>
                <input placeholder="Description / notes" value={line.description}
                  onChange={e => updateLine(idx, 'description', e.target.value)}
                  style={{marginBottom:8,fontSize:13}} />
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr 1fr',gap:8}}>
                  <div>
                    <label>Qty ({line.unit})</label>
                    <input type="number" min="0.01" step="0.01" value={line.quantity}
                      onChange={e => updateLine(idx, 'quantity', e.target.value)} />
                  </div>
                  <div>
                    <label>Unit Price (¥)</label>
                    <input type="number" min="0" value={line.unitPrice}
                      onChange={e => updateLine(idx, 'unitPrice', e.target.value)} />
                  </div>
                  <div>
                    <label>Discount %</label>
                    <input type="number" min="0" max="100" value={line.discount}
                      onChange={e => updateLine(idx, 'discount', e.target.value)} />
                  </div>
                  <div>
                    <label>Tax %</label>
                    <input type="number" min="0" value={line.taxRate}
                      onChange={e => updateLine(idx, 'taxRate', e.target.value)} />
                  </div>
                </div>
                <div style={{textAlign:'right',marginTop:8,fontSize:13,color:'var(--text-secondary)'}}>
                  Line total: <span className="amount text-accent">{formatCurrency(lineTotal(line))}</span>
                </div>
              </div>
            ))}

            <hr className="divider" />
            <div className="totals">
              <div className="total-row"><span>Subtotal</span><span className="amount">{formatCurrency(subtotal)}</span></div>
              <div className="total-row"><span>Tax</span><span className="amount">{formatCurrency(taxTotal)}</span></div>
              <div className="total-row grand"><span>TOTAL</span><span className="amount text-accent">{formatCurrency(grandTotal)}</span></div>
            </div>

            <button className="btn btn-primary" style={{width:'100%',marginTop:20}} onClick={handleSubmit} disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating…' : '✓ Create Work Order'}
            </button>
          </div>
        </div>

        {/* Right: Service Catalog */}
        <div className="newjob-right">
          <div className="card" style={{position:'sticky',top:20}}>
            <h3 style={{marginBottom:14,fontSize:15}}>Service Catalog</h3>
            <input placeholder="Search services…" value={serviceSearch}
              onChange={e => setServiceSearch(e.target.value)} style={{marginBottom:16}} />
            <div className="catalog-list">
              {categories.map(cat => (
                <div key={cat}>
                  <div className="cat-label">{cat}</div>
                  {services?.filter(s => s.category === cat).map(s => (
                    <button key={s._id} className="catalog-item" onClick={() => addLine(s)}>
                      <span className="catalog-name">{s.name}</span>
                      <span className="catalog-price">{formatCurrency(s.unitPrice)}<em>/{s.unit}</em></span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}