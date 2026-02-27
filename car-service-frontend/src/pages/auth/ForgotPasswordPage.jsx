import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { forgotPassword } from '../../api/api.js';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim()) { setError('Please enter your email address.'); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError('Please enter a valid email address.'); return; }
    setLoading(true);
    try {
      await forgotPassword(email);
      setSubmitted(true);
      toast.success('Reset link sent! Check your inbox.', { duration: 5000 });
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) {
        setError('No account found with this email. Please check and try again.');
      } else {
        toast.error('Something went wrong. Please try again.');
      }
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div className="animate" style={{ background:'white', border:'1px solid var(--border)', borderRadius:'var(--radius-xl)', padding:32, width:'100%', maxWidth:400, boxShadow:'var(--shadow-lg)' }}>
        {submitted ? (
          <div style={{ textAlign:'center' }}>
            <div style={{ width:48, height:48, background:'var(--green-50)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--green-500)" strokeWidth="2.5"><polyline points="20,6 9,17 4,12"/></svg>
            </div>
            <h2 style={{ fontWeight:800, marginBottom:8 }}>Check your inbox</h2>
            <p style={{ color:'var(--text-secondary)', fontSize:13, marginBottom:20 }}>
              We've sent a password reset link to <strong>{email}</strong>. The link expires in 30 minutes.
            </p>
            <Link to="/login" className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }}>Back to sign in</Link>
          </div>
        ) : (
          <>
            <div style={{ marginBottom:24 }}>
              <h1 style={{ fontSize:20, fontWeight:800 }}>Forgot password?</h1>
              <p style={{ fontSize:13, color:'var(--text-tertiary)', marginTop:3 }}>Enter your email and we'll send a reset link.</p>
            </div>
            <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div className="field">
                <label className="field-label">Email address</label>
                <input className="input" type="email" value={email} onChange={e => { setEmail(e.target.value); setError(''); }}
                  placeholder="you@example.com" style={{ borderColor: error ? 'var(--red-500)' : '' }} />
                {error && <span style={{ fontSize:11, color:'var(--red-500)', marginTop:2 }}>{error}</span>}
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ width:'100%', padding:'9px 14px' }}>
                {loading ? <><span className="spinner" /> Sending…</> : 'Send reset link'}
              </button>
              <Link to="/login" style={{ textAlign:'center', fontSize:12, color:'var(--text-tertiary)' }}>← Back to sign in</Link>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
