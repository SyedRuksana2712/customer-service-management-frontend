import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { register } from '../../api/api.js';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email:'', firstName:'', lastName:'', mobileNumber:'', password:'', role:'SERVICE_ADVISOR' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handle = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(err => ({ ...err, [e.target.name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.mobileNumber.trim()) e.mobileNumber = 'Mobile number is required';
    else if (!/^\d{10}$/.test(form.mobileNumber.replace(/\s/g, ''))) e.mobileNumber = 'Enter a valid 10-digit mobile number';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Please sign in.', { duration: 4000 });
      navigate('/login');
    } catch (err) {
      const status = err.response?.status;
      const data   = err.response?.data;

      // Extract message from any backend response shape:
      // { message: "..." }  or  { error: "..." }  or  plain string  or  Spring default error body
      const raw =
        (typeof data === 'string' ? data :
          data?.message || data?.error || data?.detail || '') || '';
      const msg = raw.toLowerCase();

      // 409 Conflict — most correct HTTP status for duplicates
      if (status === 409) {
        if (msg.includes('mobile') || msg.includes('phone')) {
          setErrors(e => ({ ...e, mobileNumber: 'This mobile number is already registered.' }));
          toast.error('Mobile number already registered.');
        } else {
          // default to email conflict
          setErrors(e => ({ ...e, email: 'This email is already registered. Please sign in.' }));
          toast.error('Email already registered.');
        }
      }
      // 400 Bad Request — some backends return this for duplicates
      else if (status === 400) {
        if (msg.includes('email') || msg.includes('exist') || msg.includes('already') || msg.includes('duplicate')) {
          setErrors(e => ({ ...e, email: 'This email is already registered. Please sign in.' }));
          toast.error('Email already registered.');
        } else if (msg.includes('mobile') || msg.includes('phone')) {
          setErrors(e => ({ ...e, mobileNumber: 'This mobile number is already registered.' }));
          toast.error('Mobile number already registered.');
        } else {
          toast.error(raw || 'Registration failed. Please check your details.');
        }
      }
      // 500 — backend threw an unhandled exception (common when duplicate key hits DB constraint)
      else if (status === 500) {
        // DB constraint messages leak through in dev — check for them
        if (msg.includes('email') || msg.includes('duplicate') || msg.includes('unique') || msg.includes('constraint')) {
          setErrors(e => ({ ...e, email: 'This email is already registered. Please sign in.' }));
          toast.error('Email already registered.');
        } else if (msg.includes('mobile') || msg.includes('phone')) {
          setErrors(e => ({ ...e, mobileNumber: 'This mobile number is already registered.' }));
          toast.error('Mobile number already registered.');
        } else {
          // Generic 500 — still give a helpful message rather than "failed"
          setErrors(e => ({ ...e, email: 'This email may already be registered. Please try signing in.' }));
          toast.error('Account may already exist. Try signing in instead.');
        }
      }
      else {
        toast.error('Registration failed. Please try again.');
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
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', padding:'24px' }}>
      <div className="animate" style={{ background:'white', border:'1px solid var(--border)', borderRadius:'var(--radius-xl)', padding:32, width:'100%', maxWidth:480, boxShadow:'var(--shadow-lg)' }}>
        <div style={{ marginBottom:24 }}>
          <h1 style={{ fontSize:20, fontWeight:800, letterSpacing:'-0.3px' }}>Create account</h1>
          <p style={{ fontSize:13, color:'var(--text-tertiary)', marginTop:3 }}>Fill in your details to get started</p>
        </div>
        <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:13 }}>
          <div className="g2">
            <div className="field">
              <label className="field-label">First name *</label>
              <input className="input" name="firstName" value={form.firstName} onChange={handle} placeholder="First name"
                style={{ borderColor: errors.firstName ? 'var(--red-500)' : '' }} />
              <FieldError name="firstName" />
            </div>
            <div className="field">
              <label className="field-label">Last name *</label>
              <input className="input" name="lastName" value={form.lastName} onChange={handle} placeholder="Last name"
                style={{ borderColor: errors.lastName ? 'var(--red-500)' : '' }} />
              <FieldError name="lastName" />
            </div>
          </div>
          <div className="field">
            <label className="field-label">Email address *</label>
            <input className="input" type="email" name="email" value={form.email} onChange={handle} placeholder="you@example.com"
              style={{ borderColor: errors.email ? 'var(--red-500)' : '' }} />
            <FieldError name="email" />
          </div>
          <div className="field">
            <label className="field-label">Mobile number *</label>
            <input className="input" name="mobileNumber" value={form.mobileNumber} onChange={handle} placeholder="9876543210"
              style={{ borderColor: errors.mobileNumber ? 'var(--red-500)' : '' }} />
            <FieldError name="mobileNumber" />
          </div>
          <div className="field">
            <label className="field-label">Password *</label>
            <input className="input" type="password" name="password" value={form.password} onChange={handle} placeholder="Min. 6 characters"
              style={{ borderColor: errors.password ? 'var(--red-500)' : '' }} />
            <FieldError name="password" />
          </div>
          <div className="field">
            <label className="field-label">Role</label>
            <select className="input" name="role" value={form.role} onChange={handle}>
              <option value="ADMIN">Admin</option>
              <option value="SERVICE_ADVISOR">Service Advisor</option>
              <option value="MECHANIC">Mechanic</option>
              <option value="CASHIER">Cashier</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}
            style={{ width:'100%', padding:'9px 14px', marginTop:6 }}>
            {loading ? <><span className="spinner" /> Creating account…</> : 'Create account'}
          </button>
          <p style={{ textAlign:'center', fontSize:12, color:'var(--text-tertiary)' }}>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
