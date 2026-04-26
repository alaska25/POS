import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

export default function Customers() {
  const navigate = useNavigate();
  const qc       = useQueryClient();
  const [search, setSearch] = useState('');
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState({ name:'', email:'', phone:'', company:'', taxId:'', address:{ city:'', country:'Japan' } });

  const { data } = useQuery({
    queryKey: ['customers', search],
    queryFn: () => api.get('/customers', { params: { search, limit: 50 } }).then(r => r.data),
  });

  const mutation = useMutation({
    mutationFn: () => api.post('/customers', form),
    onSuccess: () => { qc.invalidateQueries(['customers']); setModal(false); setForm({ name:'', email:'', phone:'', company:'', taxId:'', address:{ city:'', country:'Japan' } }); },
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Customers</h1>
        <button className="btn btn-primary" onClick={() => setModal(true)}>+ Add Customer</button>
      </div>
      <div className="card" style={{marginBottom:16}}>
        <input style={{maxWidth:320}} placeholder="Search by name, company, or email…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name / Company</th><th>Email</th><th>Phone</th><th>City</th><th></th></tr></thead>
            <tbody>
              {data?.data?.map(c => (
                <tr key={c._id} onClick={() => navigate(`/customers/${c._id}`)} style={{cursor:'pointer'}}>
                  <td>
                    <div style={{fontWeight:600}}>{c.company || c.name}</div>
                    {c.company && <div style={{fontSize:12,color:'var(--text-muted)'}}>{c.name}</div>}
                  </td>
                  <td className="text-muted">{c.email || '—'}</td>
                  <td className="text-muted">{c.phone || '—'}</td>
                  <td className="text-muted">{c.address?.city || '—'}</td>
                  <td><button className="btn btn-ghost btn-sm">View →</button></td>
                </tr>
              ))}
              {!data?.data?.length && (
                <tr><td colSpan={5} style={{textAlign:'center',padding:'32px',color:'var(--text-muted)'}}>No customers found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:200}}>
          <div className="card" style={{width:480,maxWidth:'90vw',maxHeight:'90vh',overflowY:'auto'}}>
            <h3 style={{marginBottom:20}}>New Customer</h3>
            {[
              ['Company Name', 'company', 'text', 'Tanaka Marine Ltd.'],
              ['Contact Name', 'name',    'text', 'Tanaka Hiroshi'],
              ['Email',        'email',   'email','billing@tanaka.jp'],
              ['Phone',        'phone',   'text', '+81-6-1234-5678'],
              ['Tax ID',       'taxId',   'text', '1234567890'],
            ].map(([lbl, key, type, ph]) => (
              <div className="form-group" key={key}>
                <label>{lbl}</label>
                <input type={type} placeholder={ph} value={form[key]} onChange={e => setForm({...form, [key]: e.target.value})} />
              </div>
            ))}
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input placeholder="Osaka" value={form.address.city} onChange={e => setForm({...form, address:{...form.address, city: e.target.value}})} />
              </div>
              <div className="form-group">
                <label>Country</label>
                <input placeholder="Japan" value={form.address.country} onChange={e => setForm({...form, address:{...form.address, country: e.target.value}})} />
              </div>
            </div>
            <div style={{display:'flex',gap:8,marginTop:8}}>
              <button className="btn btn-primary" onClick={() => mutation.mutate()} disabled={!form.name || mutation.isPending}>
                {mutation.isPending ? 'Saving…' : 'Create Customer'}
              </button>
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}