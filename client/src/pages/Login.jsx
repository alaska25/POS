import React, { useState } from 'react';
import UserContext from '../UserContext';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');
  const [form, setForm]     = useState({ email: '', password: '' });

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');

  if (!form.email || !form.password) {
    Swal.fire({
      icon: 'warning',
      title: 'Missing Fields',
      text: 'Please enter your email and password.',
      confirmButtonColor: '#6366f1',
    });
    return;
  }

  setLoading(true);
  try {
    const data = await login(form);

    await Swal.fire({
      icon: 'success',
      title: 'Login Successful',
      text: 'Welcome to FlowPOS!',
      timer: 1500,
      showConfirmButton: false,
      background: '#0a0a0f',
      color: '#fff'
    });

    // ✅ Redirect based on role
    if (data.user?.role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }

  } catch (err) {
    const errMsg = err.response?.data?.message || err.message || 'Invalid credentials. Please try again.';
    setError(errMsg);
    Swal.fire({
      icon: 'error',
      title: 'Authentication Failed',
      text: errMsg,
      confirmButtonColor: '#dc2626',
      background: '#0a0a0f',
      color: '#fff'
    });
  } finally {
    setLoading(false);
  }
};
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .lg-root {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          font-family: 'DM Sans', sans-serif;
          background: #0a0a0f;
        }

        /* ── LEFT PANEL ── */
        .lg-left {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 56px 64px;
          overflow: hidden;
          background: linear-gradient(135deg, #0d0d1a 0%, #111128 100%);
        }
        .lg-left::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 20% 10%, rgba(99,102,241,.18) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 80% 80%, rgba(168,85,247,.14) 0%, transparent 60%);
          pointer-events: none;
        }
        .lg-grid-bg {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.03) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }
        .lg-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          position: relative;
        }
        .lg-brand-icon {
          width: 36px; height: 36px;
          background: linear-gradient(135deg, #6366f1, #a855f7);
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
        }
        .lg-brand-icon svg { width: 20px; height: 20px; }
        .lg-brand-name {
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 18px;
          color: #fff;
          letter-spacing: -.3px;
        }

        .lg-quote {
          position: relative;
          padding: 28px 32px;
          background: rgba(255,255,255,.04);
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 18px;
          border-left: 3px solid #6366f1;
        }
        .lg-quote p {
          font-size: 15px;
          line-height: 1.7;
          color: rgba(255,255,255,.75);
          font-style: italic;
          margin-bottom: 16px;
        }
        .lg-quote-author {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .lg-avatar {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #a855f7);
          display: flex; align-items: center; justify-content: center;
          font-size: 13px;
          font-weight: 700;
          color: #fff;
          font-family: 'Syne', sans-serif;
        }
        .lg-quote-meta strong {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: rgba(255,255,255,.9);
          font-family: 'Syne', sans-serif;
        }
        .lg-quote-meta span {
          font-size: 12px;
          color: rgba(255,255,255,.4);
        }

        .lg-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          position: relative;
        }
        .lg-stat {
          text-align: center;
          padding: 20px 12px;
          background: rgba(255,255,255,.04);
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 14px;
        }
        .lg-stat strong {
          display: block;
          font-family: 'Syne', sans-serif;
          font-size: 22px;
          font-weight: 800;
          color: #fff;
          margin-bottom: 4px;
        }
        .lg-stat span {
          font-size: 11px;
          color: rgba(255,255,255,.4);
          letter-spacing: .3px;
        }

        /* ── RIGHT PANEL ── */
        .lg-right {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 64px;
          background: #f8f8fc;
        }
        .lg-card {
          width: 100%;
          max-width: 400px;
        }
        .lg-card-header {
          margin-bottom: 36px;
        }
        .lg-card-header h2 {
          font-family: 'Syne', sans-serif;
          font-size: 28px;
          font-weight: 800;
          color: #0f0f1a;
          letter-spacing: -.5px;
          margin-bottom: 8px;
        }
        .lg-card-header p {
          font-size: 14px;
          color: #6b7280;
        }

        .lg-form { display: flex; flex-direction: column; gap: 18px; }
        .lg-field { display: flex; flex-direction: column; gap: 6px; }
        .lg-label {
          font-size: 12px;
          font-weight: 600;
          color: #374151;
          letter-spacing: .3px;
          font-family: 'Syne', sans-serif;
          text-transform: uppercase;
        }
        .lg-input {
          width: 100%;
          height: 48px;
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
        .lg-input:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99,102,241,.12);
        }
        .lg-input::placeholder { color: #9ca3af; }

        .lg-row-label {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .lg-forgot {
          font-size: 12px;
          color: #6366f1;
          text-decoration: none;
          font-weight: 500;
        }
        .lg-forgot:hover { text-decoration: underline; }

        .lg-error {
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

        .lg-btn {
          height: 48px;
          border: none;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: all .2s;
          font-family: 'Syne', sans-serif;
          letter-spacing: .3px;
          background: linear-gradient(135deg, #6366f1, #818cf8);
          color: #fff;
          box-shadow: 0 4px 14px rgba(99,102,241,.35);
        }
        .lg-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(99,102,241,.45);
        }
        .lg-btn:disabled { opacity: .6; cursor: not-allowed; }

        .lg-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 12px;
          color: #9ca3af;
        }
        .lg-divider::before, .lg-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: #e5e7eb;
        }

        .lg-register-cta {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 14px 20px;
          border-radius: 12px;
          border: 1.5px solid #e5e7eb;
          background: #fff;
          text-decoration: none;
          transition: all .2s;
        }
        .lg-register-cta:hover {
          border-color: #c7d2fe;
          background: #f5f3ff;
        }
        .lg-register-cta-text strong {
          display: block;
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #111827;
        }
        .lg-register-cta-text span {
          font-size: 11px;
          color: #9ca3af;
        }
        .lg-register-arrow {
          margin-left: auto;
          font-size: 16px;
          color: #6366f1;
        }

        /* Fade in */
        .lg-card {
          animation: fadeUp .45s cubic-bezier(.22,.61,.36,1) forwards;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Responsive */
        @media (max-width: 768px) {
          .lg-root { grid-template-columns: 1fr; }
          .lg-left { display: none; }
          .lg-right { padding: 32px 24px; background: #0a0a0f; }
          .lg-card-header h2 { color: #fff; }
          .lg-card-header p { color: rgba(255,255,255,.5); }
          .lg-label { color: rgba(255,255,255,.7); }
          .lg-input { background: rgba(255,255,255,.06); border-color: rgba(255,255,255,.1); color: #fff; }
          .lg-input::placeholder { color: rgba(255,255,255,.3); }
          .lg-register-cta { background: rgba(255,255,255,.05); border-color: rgba(255,255,255,.1); }
          .lg-register-cta-text strong { color: #fff; }
        }
      `}</style>

      <div className="lg-root">
        {/* ── LEFT ── */}
        <div className="lg-left">
          <div className="lg-grid-bg" />
          <div className="lg-brand">
            <div className="lg-brand-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <span className="lg-brand-name">FlowPOS</span>
          </div>

          <div className="lg-quote">
            <p>"Stop losing money on unbilled labor. FlowPOS ⚓ captures every service hour and part from the shipyard floor to the final invoice—halving your paperwork so you can get back to the water."</p>
            <div className="lg-quote-author">
              <div className="lg-avatar">MR</div>
              <div className="lg-quote-meta">
                <strong>Arman Villegas</strong>
                <span>Owner, Workflow - POS</span>
              </div>
            </div>
          </div>

          <div className="lg-stats">
            {[
              { value: '2,400+', label: 'Businesses' },
              { value: '$4.2M',  label: 'Invoiced daily' },
              { value: '99.9%',  label: 'Uptime' },
            ].map((s) => (
              <div className="lg-stat" key={s.label}>
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT ── */}
        <div className="lg-right">
          <div className="lg-card">
            <div className="lg-card-header">
              <h2>Welcome back</h2>
              <p>Sign in to your WorkFlow account to continue.</p>
            </div>

            <form className="lg-form" onSubmit={handleSubmit}>
              <div className="lg-field">
                <label className="lg-label">Email</label>
                <input
                  className="lg-input"
                  type="email"
                  placeholder="john@company.com"
                  value={form.email}
                  onChange={set('email')}
                  autoFocus
                />
              </div>

              <div className="lg-field">
                <div className="lg-row-label">
                  <label className="lg-label">Password</label>
                    <Link to="/forgot-password" disable-nav="true" className="lg-forgot">
                      Forgot password?
                    </Link>
                </div>
                <input
                  className="lg-input"
                  type="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={set('password')}
                />
              </div>

              {error && <div className="lg-error">⚠ {error}</div>}

              <button type="submit" className="lg-btn" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign in'}
              </button>

              <div className="lg-divider">New to FlowPOS?</div>

              <Link to="/register" className="lg-register-cta">
                <div>
                  <div className="lg-register-cta-text">
                    <strong>Create a free account</strong>
                    <span>No credit card required</span>
                  </div>
                </div>
                <span className="lg-register-arrow">→</span>
              </Link>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}