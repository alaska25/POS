import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import { formatCurrency } from '../utils/format';

const CATEGORIES = ['Maintenance','Repair','Coating','Inspection','Labor','Other'];
const UNITS      = ['hour','day','job','sqm','vessel','meter'];

export default function Services() {
  const qc = useQueryClient();
  const [modal, setModal]     = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]       = useState({ name:'', description:'', category:'Maintenance', unitPrice:'', unit:'job', taxRate:10 });
  const [category, setCategory] = useState('');

  const { data } = useQuery({
    queryKey: ['services', category],
    queryFn: () => api.get('/services', { params: { category } }).then(r => r.data.data),
  });

  const openCreate = () => { setEditing(null); setForm({ name:'', description:'', category:'Maintenance', unitPrice:'', unit:'job', taxRate:10 }); setModal(true); };
  const openEdit   = (s)  => { setEditing(s._id); setForm({ name:s.name, description:s.description||'', category:s.category, unitPrice:s.unitPrice, unit:s.unit, taxRate:s.taxRate }); setModal(true); };

  const mutation = useMutation({
    mutationFn: () => editing ? api.put(`/services/${editing}`, form) : api.post('/services', form),
    onSuccess: () => { qc.invalidateQueries(['services']); setModal(false); },
  });

  const cats = [...new Set(data?.map(s => s.category) || [])];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Service Catalog</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Service</button>
      </div>
      <div className="card" style={{marginBottom:16}}>
        <select style={{maxWidth:220}} value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      {cats.map(cat => (
        <div key={cat} className="card" style={{marginBottom:12}}>
          <h3 style={{fontSize:13,textTransform:'uppercase',letterSpacing:'0.1em',color:'var(--text-muted)',marginBottom:12}}>{cat}</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Unit</th><th>Price</th><th>Tax</th><th></th></tr></thead>
              <tbody>
                {data?.filter(s => s.category === cat).map(s => (
                  <tr key={s._id}>
                    <td>
                      <div style={{fontWeight:500}}>{s.name}</div>
                      {s.description && <div style={{fontSize:12,color:'var(--text-muted)'}}>{s.description}</div>}
                    </td>
                    <td className="text-muted">{s.unit}</td>
                    <td><span className="amount text-accent">{formatCurrency(s.unitPrice)}</span></td>
                    <td className="text-muted">{s.taxRate}%</td>
                    <td><button className="btn btn-ghost btn-sm" onClick={() => openEdit(s)}>Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      {!data?.length && <div className="card text-muted" style={{textAlign:'center',padding:40}}>No services found</div>}

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:200}}>
          <div className="card" style={{width:460,maxWidth:'90vw'}}>
            <h3 style={{marginBottom:20}}>{editing ? 'Edit Service' : 'New Service'}</h3>
            <div className="form-group"><label>Service Name</label><input value={form.name} onChange={e => setForm({...form, name:e.target.value})} /></div>
            <div className="form-group"><label>Description</label><input value={form.description} onChange={e => setForm({...form, description:e.target.value})} /></div>
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <select value={form.category} onChange={e => setForm({...form, category:e.target.value})}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Unit</label>
                <select value={form.unit} onChange={e => setForm({...form, unit:e.target.value})}>
                  {UNITS.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Unit Price (¥)</label><input type="number" min="0" value={form.unitPrice} onChange={e => setForm({...form, unitPrice:e.target.value})} /></div>
              <div className="form-group"><label>Tax Rate (%)</label><input type="number" min="0" max="100" value={form.taxRate} onChange={e => setForm({...form, taxRate:e.target.value})} /></div>
            </div>
            <div style={{display:'flex',gap:8,marginTop:8}}>
              <button className="btn btn-primary" onClick={() => mutation.mutate()} disabled={!form.name || !form.unitPrice || mutation.isPending}>
                {mutation.isPending ? 'Saving…' : editing ? 'Update' : 'Create'}
              </button>
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}