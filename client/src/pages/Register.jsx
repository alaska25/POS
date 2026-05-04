import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    password: '',
    confirm: '',
  });

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // Fixed: Only one handleNext version needed
  const handleNext = (e) => {
    e.preventDefault();
    setError('');
    if (!form.firstName || !form.lastName || !form.email) {
      Swal.fire({
        icon: 'warning',
        title: 'Required Fields',
        text: 'Please fill in your name and email to continue.',
        confirmButtonColor: '#6366f1',
        background: '#0a0a0f',
        color: '#fff'
      });
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm) {
      Swal.fire({ 
        icon: 'error', 
        title: 'Oops...', 
        text: 'Passwords do not match!',
        confirmButtonColor: '#6366f1' 
      });
      return;
    }

    if (form.password.length < 8) {
      Swal.fire({ 
        icon: 'info', 
        title: 'Security', 
        text: 'Password must be at least 8 characters.',
        confirmButtonColor: '#6366f1'
      });
      return;
    }

    setLoading(true);
    try {
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        company: form.company,
        password: form.password,
      });

      await Swal.fire({
        icon: 'success',
        title: 'Account Created!',
        text: 'Welcome to the team! Redirecting to your dashboard...',
        timer: 2000,
        showConfirmButton: false,
        background: '#0a0a0f',
        color: '#fff'
      });

      navigate('/dashboard');
    } catch (err) {
      const errMsg = err.message || 'Registration failed. Please try again.';
      setError(errMsg);
      
      Swal.fire({
        icon: 'error',
        title: 'Registration Failed',
        text: errMsg,
        confirmButtonColor: '#ef4444'
      });
    } finally {
      setLoading(false);
    }
  };

  const strength = (() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', '#ef4444', '#f97316', '#eab308', '#22c55e'][strength];



  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .rg-root {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          font-family: 'DM Sans', sans-serif;
          background: #0a0a0f;
        }

        /* ── LEFT PANEL ── */
        .rg-left {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 56px 64px;
          overflow: hidden;
          background: linear-gradient(135deg, #0d0d1a 0%, #111128 100%);
        }
        .rg-left::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 20% 10%, rgba(99,102,241,.18) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 80% 80%, rgba(168,85,247,.14) 0%, transparent 60%);
          pointer-events: none;
        }
        .rg-grid-bg {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.03) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }
        .rg-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          position: relative;
        }
        .rg-brand-icon {
          width: 36px; height: 36px;
          background: linear-gradient(135deg, #6366f1, #a855f7);
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
        }
        .rg-brand-icon svg { width: 20px; height: 20px; }
        .rg-brand-name {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 18px;
          color: #fff;
          letter-spacing: -.3px;
        }
        .rg-hero {
          position: relative;
        }
        .rg-hero-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 10px;
          background: rgba(99,102,241,.15);
          border: 1px solid rgba(99,102,241,.3);
          border-radius: 100px;
          padding: 4px 12px;
          font-size: 12px;
          color: #a5b4fc;
          font-weight: 500;
          margin-bottom: 24px;
          letter-spacing: .4px;
        }
        .rg-hero-tag::before {
          content: '';
          width: 7px; height: 5px;
          border-radius: 50%;
          background: #6366f1;
          animation: pulse 1s ease-in-out infinite;
        }
        @keyframes pulse {
          0%,100% { opacity: 1; transform: scale(1); }
          50%      { opacity: .4; transform: scale(.8); }
        }
        .rg-hero h1 {
          font-family: 'Syne', sans-serif;
          font-size: clamp(32px, 3.5vw, 48px);
          font-weight: 800;
          color: #fff;
          line-height: 1.1;
          letter-spacing: -1px;
          margin-bottom: 20px;
        }
        .rg-hero h1 span {
          background: linear-gradient(90deg, #818cf8, #c084fc);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .rg-hero p {
          font-size: 15px;
          color: rgba(255,255,255,.5);
          line-height: 1.7;
          max-width: 360px;
        }
        .rg-features {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .rg-feature {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 16px 20px;
          background: rgba(255,255,255,.04);
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 14px;
          transition: border-color .2s;
        }
        .rg-feature:hover { border-color: rgba(99,102,241,.3); }
        .rg-feature-icon {
          width: 36px; height: 36px; flex-shrink: 0;
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          font-size: 16px;
        }
        .rg-feature-text strong {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: rgba(255,255,255,.9);
          margin-bottom: 2px;
          font-family: 'Syne', sans-serif;
        }
        .rg-feature-text span {
          font-size: 12px;
          color: rgba(255,255,255,.4);
          line-height: 1.5;
        }

        /* ── RIGHT PANEL ── */
        .rg-right {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 64px;
          background: #f8f8fc;
        }
        .rg-card {
          width: 100%;
          max-width: 440px;
        }
        .rg-card-header {
          margin-bottom: 32px;
        }
        .rg-steps {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 28px;
        }
        .rg-step {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 500;
          color: #9ca3af;
          font-family: 'Syne', sans-serif;
        }
        .rg-step.active { color: #6366f1; }
        .rg-step.done   { color: #22c55e; }
        .rg-step-num {
          width: 22px; height: 22px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 11px;
          font-weight: 700;
          background: #e5e7eb;
          color: #9ca3af;
          transition: all .3s;
        }
        .rg-step.active .rg-step-num {
          background: #6366f1;
          color: #fff;
        }
        .rg-step.done .rg-step-num {
          background: #22c55e;
          color: #fff;
        }
        .rg-step-divider {
          flex: 1;
          height: 1px;
          background: #e5e7eb;
          max-width: 40px;
        }
        .rg-card-header h2 {
          font-family: 'Syne', sans-serif;
          font-size: 26px;
          font-weight: 800;
          color: #0f0f1a;
          letter-spacing: -.5px;
          margin-bottom: 6px;
        }
        .rg-card-header p {
          font-size: 14px;
          color: #6b7280;
        }

        /* Form */
        .rg-form { display: flex; flex-direction: column; gap: 16px; }
        .rg-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .rg-field { display: flex; flex-direction: column; gap: 6px; }
        .rg-label {
          font-size: 12px;
          font-weight: 600;
          color: #374151;
          letter-spacing: .3px;
          font-family: 'Syne', sans-serif;
          text-transform: uppercase;
        }
        .rg-input {
          width: 100%;
          height: 46px;
          padding: 0 14px;
          background: #fff;
          border: 1.5px solid #e5e7eb;
          border-radius: 10px;
          font-size: 14px;
          color: #111827;
          font-family: 'DM Sans', sans-serif;
          outline: none;
          transition: border-color .2s, box-shadow .2s;
        }
        .rg-input:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99,102,241,.12);
        }
        .rg-input::placeholder { color: #9ca3af; }

        .rg-strength-bar {
          display: flex;
          gap: 4px;
          margin-top: 6px;
        }
        .rg-strength-seg {
          flex: 1;
          height: 3px;
          border-radius: 99px;
          background: #e5e7eb;
          transition: background .3s;
        }

        .rg-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 8px;
          font-size: 13px;
          color: #dc2626;
        }

        .rg-btn {
          height: 48px;
          border: none;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all .2s;
          font-family: 'Syne', sans-serif;
          letter-spacing: .3px;
        }
        .rg-btn-primary {
          background: linear-gradient(135deg, #6366f1, #818cf8);
          color: #fff;
          box-shadow: 0 4px 14px rgba(99,102,241,.35);
        }
        .rg-btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(99,102,241,.45);
        }
        .rg-btn-primary:disabled { opacity: .6; cursor: not-allowed; }
        .rg-btn-ghost {
          background: transparent;
          color: #6366f1;
          border: 1.5px solid #e5e7eb;
        }
        .rg-btn-ghost:hover { background: #f5f3ff; border-color: #c7d2fe; }

        .rg-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 12px;
          color: #9ca3af;
        }
        .rg-divider::before, .rg-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #e5e7eb;
        }

        .rg-footer {
          text-align: center;
          font-size: 13px;
          color: #6b7280;
          margin-top: 4px;
        }
        .rg-footer a {
          color: #6366f1;
          font-weight: 600;
          text-decoration: none;
        }
        .rg-footer a:hover { text-decoration: underline; }

        /* Slide animation */
        .rg-slide-in {
          animation: slideIn .35s cubic-bezier(.22,.61,.36,1) forwards;
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(24px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        /* Responsive */
        @media (max-width: 768px) {
          .rg-root { grid-template-columns: 1fr; }
          .rg-left { display: none; }
          .rg-right { padding: 32px 24px; background: #0a0a0f; }
          .rg-card-header h2 { color: #fff; }
          .rg-card-header p { color: rgba(255,255,255,.5); }
          .rg-label { color: rgba(255,255,255,.7); }
          .rg-input { background: rgba(255,255,255,.06); border-color: rgba(255,255,255,.1); color: #fff; }
          .rg-input::placeholder { color: rgba(255,255,255,.3); }
          .rg-footer { color: rgba(255,255,255,.4); }
          .rg-step-num { background: rgba(255,255,255,.1); }
          .rg-steps { filter: invert(0); }
        }
          .rg-step {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 600;
          color: #9ca3af;
          font-family: 'Syne', sans-serif;
          text-transform: uppercase;
          letter-spacing: .5px;
        }
        .rg-step.active { color: #6366f1; }
        .rg-step-num {
          width: 20px; height: 20px;
          border-radius: 50%;
          background: #e5e7eb;
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; color: #9ca3af;
        }
        .rg-step.active .rg-step-num { background: #6366f1; color: #fff; }
        .rg-step-divider { flex: 1; height: 1px; background: #e5e7eb; max-width: 40px; }

        .rg-strength {
          height: 4px;
          width: 100%;
          background: #e5e7eb;
          border-radius: 2px;
          margin: 8px 0;
          overflow: hidden;
        }
        .rg-strength-bar { height: 100%; transition: all 0.3s ease; }
      `}</style>

      <div className="rg-root">
        {/* ── LEFT ── */}
        <div className="rg-left">
          <div className="rg-grid-bg" />
          <div className="rg-brand">
            <div className="rg-brand-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <span className="rg-brand-name">FlowPOS</span>
          </div>

          <div className="rg-hero">
            <div className="rg-hero-tag">Now in beta</div>
            <h1>Manage your<br />business <span>smarter</span></h1>
            <p>From customers to invoices — everything you need to run your service business in one place.</p>
          </div>

          <div className="rg-features">
            {[
              { icon: '📋', bg: 'rgba(99,102,241,.15)', title: 'Jobs & Scheduling', desc: 'Create, assign and track field jobs in real time' },
              { icon: '💳', bg: 'rgba(168,85,247,.15)', title: 'Instant Invoicing', desc: 'Generate and send invoices the moment a job is done' },
              { icon: '📊', bg: 'rgba(34,197,94,.12)',  title: 'Live Reports',      desc: 'Revenue and performance dashboards at a glance' },
            ].map((f) => (
              <div className="rg-feature" key={f.title}>
                <div className="rg-feature-icon" style={{ background: f.bg }}>{f.icon}</div>
                <div className="rg-feature-text">
                  <strong>{f.title}</strong>
                  <span>{f.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT ── */}
        <div className="rg-right">
          <div className="rg-card">
            <div className="rg-card-header">
              {/* Step indicator */}
              <div className="rg-steps">
                <div className={`rg-step ${step >= 1 ? (step > 1 ? 'done' : 'active') : ''}`}>
                  <div className="rg-step-num">{step > 1 ? '✓' : '1'}</div>
                  Your info
                </div>
                <div className="rg-step-divider" />
                <div className={`rg-step ${step >= 2 ? 'active' : ''}`}>
                  <div className="rg-step-num">2</div>
                  Password
                </div>
              </div>

              <h2>{step === 1 ? 'Create your account' : 'Secure your account'}</h2>
              <p>{step === 1 ? 'Start your free trial — no credit card required.' : 'Choose a strong password to protect your account.'}</p>
            </div>

            {/* ── STEP 1 ── */}
            {step === 1 && (
              <form className="rg-form rg-slide-in" onSubmit={handleNext}>
                <div className="rg-row">
                  <div className="rg-field">
                    <label className="rg-label">First name</label>
                    <input className="rg-input" placeholder="John" value={form.firstName} onChange={set('firstName')} autoFocus />
                  </div>
                  <div className="rg-field">
                    <label className="rg-label">Last name</label>
                    <input className="rg-input" placeholder="Smith" value={form.lastName} onChange={set('lastName')} />
                  </div>
                </div>
                <div className="rg-field">
                  <label className="rg-label">Work email</label>
                  <input className="rg-input" type="email" placeholder="john_smith@gmail.com" value={form.email} onChange={set('email')} />
                </div>
                <div className="rg-field">
                  <label className="rg-label">Company <span style={{ fontWeight: 400, textTransform: 'none', color: '#9ca3af' }}>(required)</span></label>
                  <input className="rg-input" placeholder="Acme Services LLC" value={form.company} onChange={set('company')} />
                </div>

                {error && <div className="rg-error">⚠ {error}</div>}

                <button type="submit" className="rg-btn rg-btn-primary">
                  Continue →
                </button>

                <div className="rg-divider">or</div>

                <div className="rg-footer">
                  Already have an account? <Link to="/login">Sign in</Link>
                </div>
              </form>
            )}

            {/* ── STEP 2 ── */}
            {step === 2 && (
              <form className="rg-form rg-slide-in" onSubmit={handleSubmit}>
                <div className="rg-field">
                  <label className="rg-label">Password</label>
                  <input
                    className="rg-input"
                    type="password"
                    placeholder="Min. 8 characters"
                    value={form.password}
                    onChange={set('password')}
                    autoFocus
                  />
                  {form.password && (
                    <>
                      <div className="rg-strength-bar">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className="rg-strength-seg"
                            style={{ background: i <= strength ? strengthColor : '#e5e7eb' }}
                          />
                        ))}
                      </div>
                      <span style={{ fontSize: 11, color: strengthColor, fontWeight: 600, marginTop: 2 }}>
                        {strengthLabel}
                      </span>
                    </>
                  )}
                </div>
                <div className="rg-field">
                  <label className="rg-label">Confirm password</label>
                  <input
                    className="rg-input"
                    type="password"
                    placeholder="Re-enter your password"
                    value={form.confirm}
                    onChange={set('confirm')}
                  />
                </div>

                {error && <div className="rg-error">⚠ {error}</div>}

                <button type="submit" className="rg-btn rg-btn-primary" disabled={loading}>
                  {loading ? 'Creating account…' : 'Create account'}
                </button>

                <button type="button" className="rg-btn rg-btn-ghost" onClick={() => { setStep(1); setError(''); }}>
                  ← Back
                </button>

                <p style={{ fontSize: 11, color: '#9ca3af', textAlign: 'center', lineHeight: 1.6 }}>
                  By creating an account you agree to our{' '}
                  <a href="#" style={{ color: '#6366f1' }}>Terms of Service</a> and{' '}
                  <a href="#" style={{ color: '#6366f1' }}>Privacy Policy</a>.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}