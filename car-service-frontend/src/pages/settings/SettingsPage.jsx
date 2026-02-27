import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';

const saveSettings = (data) => axios.post('/settings', data, {
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
});

export default function SettingsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [form, setForm] = useState({ garageName:'', phone:'', email:'' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handle = (e) => { setForm(f => ({ ...f, [e.target.name]: e.target.value })); setSaved(false); };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.garageName.trim()) { toast.error('Garage name is required.'); return; }
    setSaving(true);
    try {
      await saveSettings(form);
      toast.success('Settings saved successfully.');
      setSaved(true);
    } catch { toast.error('Failed to save settings. Please try again.'); }
    finally { setSaving(false); }
  };

  const ROLE_INFO = {
    ADMIN:          { label:'Administrator',   desc:'Full access to all features',               color:'#1a73e8', bg:'#e8f0fe' },
    SERVICE_ADVISOR:{ label:'Service Advisor', desc:'Manage customers, vehicles & job cards',    color:'#1e8e3e', bg:'#e6f4ea' },
    MECHANIC:       { label:'Mechanic',        desc:'View & update assigned job cards',          color:'#e37400', bg:'#fef7e0' },
    CASHIER:        { label:'Cashier',         desc:'View records & generate reports',           color:'#8430ce', bg:'#f3e8fd' },
  };
  const ri = ROLE_INFO[user?.role] || {};

  return (
    <div className="page animate">
      <div className="pg-head">
        <div>
          <div className="pg-title">Settings</div>
          <div className="pg-sub">Service centre configuration</div>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, maxWidth:820 }}>

        {/* Garage Info */}
        <div className="card" style={{ gridColumn:'1 / -1' }}>
          <div className="card-header">
            <div className="card-title">Garage Information</div>
            {!isAdmin && (
              <span style={{ fontSize:11, color:'var(--text-tertiary)', background:'var(--gray-100)', padding:'3px 8px', borderRadius:4 }}>
                Admin access required to edit
              </span>
            )}
          </div>
          <form onSubmit={submit}>
            <div className="card-body">
              <div className="g2" style={{ gap:14 }}>
                <div className="field" style={{ gridColumn:'1 / -1' }}>
                  <label className="field-label">Garage / Service Centre Name *</label>
                  <input className="input" name="garageName" value={form.garageName} onChange={handle}
                    placeholder="e.g. AutoServe Hyderabad" disabled={!isAdmin}
                    style={{ opacity: isAdmin ? 1 : 0.65 }} />
                </div>
                <div className="field">
                  <label className="field-label">Contact Phone</label>
                  <input className="input" name="phone" value={form.phone} onChange={handle}
                    placeholder="9876543210" disabled={!isAdmin}
                    style={{ opacity: isAdmin ? 1 : 0.65 }} />
                </div>
                <div className="field">
                  <label className="field-label">Contact Email</label>
                  <input className="input" type="email" name="email" value={form.email} onChange={handle}
                    placeholder="garage@example.com" disabled={!isAdmin}
                    style={{ opacity: isAdmin ? 1 : 0.65 }} />
                </div>
              </div>
            </div>
            {isAdmin && (
              <div style={{ borderTop:'1px solid var(--border)', padding:'12px 16px', display:'flex', justifyContent:'flex-end', alignItems:'center', gap:8 }}>
                {saved && (
                  <span style={{ fontSize:12, color:'var(--green-500)', display:'flex', alignItems:'center', gap:4, marginRight:'auto' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20,6 9,17 4,12"/></svg>
                    Saved
                  </span>
                )}
                <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                  {saving ? <><span className="spinner" /> Saving…</> : 'Save Settings'}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* System Info */}
        <div className="card">
          <div className="card-header"><div className="card-title">System Info</div></div>
          <div className="card-body">
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {[
                { k:'Application',  v:'AutoServe Car Service Management' },
                { k:'Version',      v:'1.0.0' },
                { k:'Backend',      v:'Spring Boot 3 · PostgreSQL' },
                { k:'Frontend',     v:'React + Vite' },
                { k:'Auth',         v:'JWT · 24h expiry' },
              ].map(r => (
                <div key={r.k} className="detail-pair">
                  <div className="detail-key">{r.k}</div>
                  <div className="detail-val" style={{ color:'var(--text-secondary)', fontSize:12 }}>{r.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Current Session */}
        <div className="card">
          <div className="card-header"><div className="card-title">Current Session</div></div>
          <div className="card-body">
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              <div className="detail-pair">
                <div className="detail-key">Email</div>
                <div className="detail-val mono" style={{ color:'var(--accent)', fontSize:12 }}>{user?.email}</div>
              </div>
              <div className="detail-pair">
                <div className="detail-key">Role</div>
                <div className="detail-val">
                  <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 10px', borderRadius:4, fontSize:11, fontWeight:700, background: ri.bg, color: ri.color }}>
                    <span style={{ width:5, height:5, borderRadius:'50%', background: ri.color }} />
                    {ri.label || user?.role}
                  </span>
                </div>
              </div>
              <div className="detail-pair">
                <div className="detail-key">Permissions</div>
                <div className="detail-val" style={{ fontSize:12, color:'var(--text-secondary)', lineHeight:1.5 }}>{ri.desc}</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
