import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal.jsx';
import { useNavigate } from 'react-router-dom';
import { getCustomers, createCustomer, updateCustomer, searchCustomerByName, getCustomerByMobile, getVehiclesByCustomer } from '../../api/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const EMPTY = { name: '', mobile: '', email: '', address: '' };

export default function CustomersPage() {
  const { hasRole } = useAuth();
  const navigate = useNavigate();
  const canEdit = hasRole('ADMIN', 'SERVICE_ADVISOR');
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [searchType, setSearchType] = useState('name');
  const [customerVehicles, setCustomerVehicles] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await getCustomers(); setCustomers(res.data); }
    catch { toast.error('Failed to load customers'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const doSearch = async () => {
    if (!search.trim()) return load();
    setLoading(true);
    try {
      let res;
      if (searchType === 'name') res = await searchCustomerByName(search);
      else res = await getCustomerByMobile(search);
      setCustomers(Array.isArray(res.data) ? res.data : [res.data]);
    } catch { toast.error('No results found'); setCustomers([]); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setForm(EMPTY); setModal('add'); };
  const openEdit = (c) => { setSelected(c); setForm({ name: c.name, mobile: c.mobile, email: c.email || '', address: c.address || '' }); setModal('edit'); };
  const openView = async (c) => {
    setSelected(c); setModal('view');
    try { const res = await getVehiclesByCustomer(c.id); setCustomerVehicles(res.data); }
    catch { setCustomerVehicles([]); }
  };

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const save = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (modal === 'add') { await createCustomer(form); toast.success('Customer added'); }
      else { await updateCustomer(selected.id, form); toast.success('Customer updated'); }
      setModal(null); load();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || '';
      if (typeof msg === 'string' && msg.toLowerCase().includes('mobile')) toast.error('Mobile number already registered to another customer.');
      else if (typeof msg === 'string' && msg.toLowerCase().includes('email')) toast.error('Email already registered to another customer.');
      else toast.error('Failed to save. Please check your details and try again.');
    }
    finally { setSaving(false); }
  };

  return (
    <div className="page animate">
      <div className="pg-head">
        <div>
          <div className="pg-title">Customers</div>
          <div className="pg-sub">{customers.length} total customers</div>
        </div>
        {canEdit && (
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Customer
          </button>
        )}
      </div>

      <div className="search-row">
        <select className="input" style={{ width: 160, fontSize: 12 }} value={searchType} onChange={e => setSearchType(e.target.value)}>
          <option value="name">Search by Name</option>
          <option value="mobile">Search by Mobile</option>
        </select>
        <div className="search-wrap" style={{ width: 260 }}>
          <svg className="search-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="input" placeholder={searchType === 'name' ? 'Customer name…' : 'Mobile number…'} value={search}
            onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && doSearch()} style={{ fontSize: 12 }} />
        </div>
        <button className="btn btn-secondary btn-sm" onClick={doSearch}>Search</button>
        {search && <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); load(); }}>Clear</button>}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[...Array(5)].map((_, i) => <div key={i} style={{ height: 44, background: 'var(--gray-100)', borderRadius: 'var(--radius)' }} />)}
        </div>
      ) : customers.length === 0 ? (
        <div className="table-wrap"><div className="empty"><p className="empty-text">No customers found.</p></div></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Name</th><th>Mobile</th><th>Email</th><th>Address</th><th>Actions</th></tr></thead>
            <tbody>
              {customers.map((c, i) => (
                <tr key={c.id}>
                  <td className="mono" style={{ color: 'var(--text-disabled)', width: 40 }}>{String(i + 1).padStart(2, '0')}</td>
                  <td><span style={{ fontWeight: 600, color: 'var(--accent)', cursor: 'pointer' }} onClick={() => openView(c)}>{c.name}</span></td>
                  <td><span className="mono" style={{ color: 'var(--text-secondary)' }}>{c.mobile}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{c.email || '—'}</td>
                  <td style={{ color: 'var(--text-tertiary)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.address || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-ghost btn-xs" onClick={() => openView(c)}>View</button>
                      {canEdit && <button className="btn btn-secondary btn-xs" onClick={() => openEdit(c)}>Edit</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add Customer' : 'Edit Customer'} onClose={() => setModal(null)}>
          <form onSubmit={save}>
            <div className="modal-body">
              <div className="field"><label className="field-label">Full name *</label><input className="input" name="name" value={form.name} onChange={handle} required placeholder="e.g. Arjun Sharma" /></div>
              <div className="g2">
                <div className="field"><label className="field-label">Mobile *</label><input className="input" name="mobile" value={form.mobile} onChange={handle} required placeholder="9876543210" /></div>
                <div className="field"><label className="field-label">Email</label><input className="input" type="email" name="email" value={form.email} onChange={handle} placeholder="Optional" /></div>
              </div>
              <div className="field"><label className="field-label">Address</label><textarea className="input" name="address" value={form.address} onChange={handle} placeholder="Street, City, State" /></div>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving…' : 'Save Customer'}</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'view' && selected && (
        <Modal title={selected.name} onClose={() => setModal(null)} width={560}>
          <div className="modal-body">
            <div className="g2" style={{ gap: 16 }}>
              <div className="detail-pair"><div className="detail-key">Mobile</div><div className="detail-val mono">{selected.mobile}</div></div>
              <div className="detail-pair"><div className="detail-key">Email</div><div className="detail-val">{selected.email || '—'}</div></div>
              <div className="detail-pair" style={{ gridColumn: '1/-1' }}><div className="detail-key">Address</div><div className="detail-val" style={{ color: 'var(--text-secondary)' }}>{selected.address || '—'}</div></div>
            </div>
            <div className="sep" />
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '.4px', marginBottom: 10 }}>Vehicles</div>
              {customerVehicles.length === 0 ? <p style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>No vehicles linked.</p> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {customerVehicles.map(v => (
                    <div key={v.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: 'var(--gray-50)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
                      <span className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>{v.vehicleNumber}</span>
                      <span style={{ fontWeight: 600 }}>{v.brand} {v.model}</span>
                      <span className="tag">{v.vehicleType}</span>
                      <span style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>{v.fuelType}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="modal-foot">
            <button className="btn btn-secondary btn-sm" onClick={() => setModal(null)}>Close</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setModal(null); navigate('/vehicles?customer=' + selected.id); }}>
              View Vehicles →
            </button>
            {canEdit && <button className="btn btn-primary btn-sm" onClick={() => openEdit(selected)}>Edit</button>}
          </div>
        </Modal>
      )}
    </div>
  );
}
