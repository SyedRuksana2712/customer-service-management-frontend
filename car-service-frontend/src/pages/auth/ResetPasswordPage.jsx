import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { resetPassword } from '../../api/api.js';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (!form.confirm) errs.confirm = 'Please confirm your password';
    else if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await resetPassword(token, form.password);
      toast.success('Password updated successfully! Please sign in.', { duration: 4000 });
      navigate('/login');
    } catch (err) {
      const status = err.response?.status;
      if (status === 400) {
        toast.error('Reset link is invalid or has expired. Please request a new one.');
        setErrors({ password: 'This reset link has expired. Please request a new one.' });
      } else {
        toast.error('Failed to reset password. Please try again.');
      }
    } finally { setLoading(false); }
  };

  if (!token) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ textAlign:'center' }}>
        <p style={{ color:'var(--red-500)', marginBottom:12 }}>Invalid or missing reset token.</p>
        <Link to="/forgot-password" className="btn btn-primary">Request new reset link</Link>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div className="animate" style={{ background:'white', border:'1px solid var(--border)', borderRadius:'var(--radius-xl)', padding:32, width:'100%', maxWidth:400, boxShadow:'var(--shadow-lg)' }}>
        <div style={{ marginBottom:24 }}>
          <h1 style={{ fontSize:20, fontWeight:800 }}>Set new password</h1>
          <p style={{ fontSize:13, color:'var(--text-tertiary)', marginTop:3 }}>Choose a strong password for your account.</p>
        </div>
        <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div className="field">
            <label className="field-label">New password</label>
            <input className="input" type="password" value={form.password}
              onChange={e => { setForm(f => ({...f, password: e.target.value})); setErrors({}); }}
              placeholder="Min. 6 characters" style={{ borderColor: errors.password ? 'var(--red-500)' : '' }} />
            {errors.password && <span style={{ fontSize:11, color:'var(--red-500)', marginTop:2 }}>{errors.password}</span>}
          </div>
          <div className="field">
            <label className="field-label">Confirm password</label>
            <input className="input" type="password" value={form.confirm}
              onChange={e => { setForm(f => ({...f, confirm: e.target.value})); setErrors({}); }}
              placeholder="Repeat password" style={{ borderColor: errors.confirm ? 'var(--red-500)' : '' }} />
            {errors.confirm && <span style={{ fontSize:11, color:'var(--red-500)', marginTop:2 }}>{errors.confirm}</span>}
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width:'100%', padding:'9px 14px' }}>
            {loading ? <><span className="spinner" /> Updating…</> : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
}
