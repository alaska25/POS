import React from 'react';
import { useTranslation } from 'react-i18next';
import { X, ShieldCheck, Globe, Scale } from 'lucide-react';

export default function TermsModal({ isOpen, onClose }) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  const overlayStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, backdropFilter: 'blur(8px)'
  };

  const modalStyle = {
    width: '90%', maxWidth: '600px', maxHeight: '80vh',
    background: '#111', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '24px', overflow: 'hidden', display: 'flex', flexDirection: 'column'
  };

  const sectionStyle = {
    padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)'
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div style={{ ...sectionStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(to right, rgba(99,102,241,0.1), transparent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ padding: 8, background: '#6366f1', borderRadius: 10 }}><Scale size={20} color="#fff" /></div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, fontFamily: 'Syne, sans-serif', color: '#fff' }}>
              {t('tos_title', 'Global Terms of Service')}
            </h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)' }}><X /></button>
        </div>

        {/* Content */}
        <div style={{ padding: '24px', overflowY: 'auto', color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: '1.6' }}>
          <div style={{ marginBottom: 20 }}>
            <h4 style={{ color: '#fff', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}><Globe size={16} color="#6366f1"/> 1. {t('global_compliance', 'Global Compliance')}</h4>
            <p>{t('tos_tax_msg', 'As a software provider, we do not provide tax advice. Merchants are responsible for configuring local VAT/GST rates.')}</p>
          </div>

          <div style={{ marginBottom: 20 }}>
            <h4 style={{ color: '#fff', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}><ShieldCheck size={16} color="#10b981"/> 2. {t('data_security', 'Data & Privacy')}</h4>
            <p>{t('tos_data_msg', 'All transaction data is processed in accordance with international GDPR and PCI-DSS standards.')}</p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '15px', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.1)' }}>
            <p style={{ margin: 0, fontSize: 12 }}>{t('tos_liability', 'Limitation of Liability: Under no circumstances shall we be liable for revenue loss resulting from system downtime.')}</p>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '20px', textAlign: 'right', background: 'rgba(255,255,255,0.02)' }}>
          <button 
            onClick={onClose}
            style={{ padding: '10px 24px', borderRadius: '12px', background: '#6366f1', color: '#fff', border: 'none', fontWeight: 600, cursor: 'pointer' }}
          >
            {t('accept_close', 'Accept & Close')}
          </button>
        </div>
      </div>
    </div>
  );
}
