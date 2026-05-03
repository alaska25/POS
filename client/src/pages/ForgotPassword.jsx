import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

   const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      
      if (data.success) {
        // ✅ SUCCESS POPUP
        Swal.fire({
          icon: 'success',
          title: 'Email Sent!',
          text: 'Please check your inbox for the reset link.',
          background: '#0a0a0f',
          color: '#fff',
          confirmButtonColor: '#6366f1'
        });
        setMessage('Check your email for the reset link!');
      } else {
        setError(data.message || 'Email not found.');
      }
    } catch (err) {
      setError('Connection to server failed.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="lg-root">
      {/* LEFT PANEL - Reusing your brand/styles */}
      <div className="lg-left">
        <div className="lg-grid-bg"></div>
        <div className="lg-brand">
          <div className="lg-brand-icon"></div>
          <span className="lg-brand-name">FlowPOS</span>
        </div>
        <div className="lg-quote">
          <p>Retrieve access to your account securely.</p>
        </div>
        <div className="lg-stats"></div>
      </div>

      {/* RIGHT PANEL - Reset Form */}
      <div className="lg-right">
        <div className="lg-card">
          <div className="lg-card-header">
            <h2>Reset Password</h2>
            <p>Enter your email to receive a recovery link.</p>
          </div>

          <form onSubmit={handleSubmit} className="lg-form">
            <div className="lg-field">
              <label className="lg-label">Email Address</label>
              <input 
                type="email" 
                className="lg-input" 
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {error && <div className="lg-error">{error}</div>}
            {message && <div style={{color: '#059669', fontSize: '14px', fontWeight: '600'}}>{message}</div>}

            <button type="submit" className="lg-btn" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>

            <Link to="/login" className="lg-forgot" style={{textAlign: 'center', marginTop: '10px'}}>
              Back to Login
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}