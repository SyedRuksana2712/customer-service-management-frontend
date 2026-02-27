import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { login } from '../../api/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function LoginPage() {
  const { loginUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email:'', password:'' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handle = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(err => ({ ...err, [e.target.name]:'' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const e2 = {};
    if (!form.email.trim()) e2.email = 'Email is required';
    if (!form.password) e2.password = 'Password is required';
    if (Object.keys(e2).length) { setErrors(e2); return; }

    setLoading(true);
    try {
      const res = await login(form);
      loginUser(res.data);
      toast.success('Welcome back!', { duration: 2500 });
      navigate('/');
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        setErrors({ password: 'Incorrect email or password. Please try again.' });
        toast.error('Invalid credentials');
      } else if (status === 404) {
        setErrors({ email: 'No account found with this email. Please register first.' });
        toast.error('Account not found');
      } else {
        toast.error('Unable to connect. Please check if the server is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  const FieldError = ({ name }) => errors[name] ? (
    <span style={{ fontSize:11, color:'var(--red-500)', marginTop:2, display:'flex', alignItems:'center', gap:4 }}>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      {errors[name]}
    </span>
  ) : null;

  return (
    <div className="login-shell">
      {/* LEFT PANEL */}
      <div className="login-left">
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:40 }}>
            <div className="brand-mark">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
                <path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3"/>
                <rect x="9" y="11" width="14" height="10" rx="2"/>
                <circle cx="12" cy="16" r="1"/><circle cx="20" cy="16" r="1"/>
              </svg>
            </div>
            <span style={{ color:'white', fontSize:15, fontWeight:700 }}>AutoServe</span>
          </div>
          <h2 style={{ color:'white', fontSize:22, fontWeight:700, lineHeight:1.3, marginBottom:14 }}>
            Car Service Management System
          </h2>
          <p style={{ color:'var(--gray-500)', fontSize:13, lineHeight:1.7 }}>
            Manage customers, vehicles, service jobs, and billing — all in one place.
          </p>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {[
            { label:'Admin', desc:'Full access to all features', color:'#1a73e8' },
            { label:'Service Advisor', desc:'Manage customers, vehicles & job cards', color:'#1e8e3e' },
            { label:'Mechanic', desc:'View & update assigned job cards', color:'#e37400' },
            { label:'Cashier', desc:'View records & generate reports', color:'#8430ce' },
          ].map(r => (
            <div key={r.label} style={{ display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background:r.color, flexShrink:0 }} />
              <span style={{ color:'var(--gray-400)', fontSize:12 }}>
                <strong style={{ color:'var(--gray-300)' }}>{r.label}</strong> — {r.desc}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="login-right">
        <div className="login-form animate">
          <h1 className="login-headline">Sign in</h1>
          <p className="login-sub">Enter your credentials to access the system.</p>
          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div className="field">
              <label className="field-label">Email address</label>
              <input className="input" type="email" name="email" value={form.email} onChange={handle}
                placeholder="you@example.com"
                style={{ borderColor: errors.email ? 'var(--red-500)' : '' }} />
              <FieldError name="email" />
            </div>
            <div className="field">
              <label className="field-label">Password</label>
              <input className="input" type="password" name="password" value={form.password} onChange={handle}
                placeholder="Your password"
                style={{ borderColor: errors.password ? 'var(--red-500)' : '' }} />
              <FieldError name="password" />
              <div style={{ textAlign:'right' }}>
                <Link to="/forgot-password" style={{ fontSize:11 }}>Forgot password?</Link>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ width:'100%', padding:'9px 14px', fontSize:14, marginTop:4 }}>
              {loading ? <><span className="spinner" /> Signing in…</> : 'Sign in →'}
            </button>
          </form>
          <p style={{ textAlign:'center', marginTop:24, fontSize:12, color:'var(--text-tertiary)' }}>
            New user? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
