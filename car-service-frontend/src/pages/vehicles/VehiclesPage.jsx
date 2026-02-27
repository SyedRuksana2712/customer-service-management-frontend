import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal.jsx';
import { getVehicles, addVehicle, updateVehicle, deleteVehicle, getCustomers, getVehicleByNumber } from '../../api/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const EMPTY = { vehicleNumber: '', vehicleType: 'Car', brand: '', model: '', fuelType: 'Petrol', yearOfManufacture: new Date().getFullYear() };

export default function VehiclesPage() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN');
  const canEdit = hasRole('ADMIN', 'SERVICE_ADVISOR');
  const [searchParams] = useSearchParams();
  const customerFilter = searchParams.get('customer');
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [customerId, setCustomerId] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [v, c] = await Promise.all([getVehicles(), getCustomers()]);
      setCustomers(c.data);
      if (customerFilter) {
        setVehicles(v.data.filter(vh => String(vh.customerId) === String(customerFilter)));
      } else {
        setVehicles(v.data);
      }
    }
    catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const doSearch = async () => {
    if (!search.trim()) return load();
    setLoading(true);
    try { const res = await getVehicleByNumber(search.trim()); setVehicles([res.data]); }
    catch { toast.error('Vehicle not found'); setVehicles([]); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setForm(EMPTY); setCustomerId(''); setModal('add'); };
  const openEdit = (v) => { setSelected(v); setForm({ vehicleNumber: v.vehicleNumber, vehicleType: v.vehicleType, brand: v.brand, model: v.model, fuelType: v.fuelType, yearOfManufacture: v.yearOfManufacture }); setModal('edit'); };
  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle?')) return;
    try { await deleteVehicle(id); toast.success('Vehicle deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const save = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (modal === 'add') {
        if (!customerId) { toast.error('Select a customer'); setSaving(false); return; }
        await addVehicle(customerId, form); toast.success('Vehicle added');
      } else { await updateVehicle(selected.id, form); toast.success('Vehicle updated'); }
      setModal(null); load();
    } catch (err) { const vmsg = err.response?.data?.message || ''; toast.error(vmsg.includes('number') ? 'Vehicle number already registered.' : 'Failed to save vehicle. Please check your details.'); }
    finally { setSaving(false); }
  };

  const getCustomerName = (cid) => customers.find(c => c.id === cid)?.name || '—';

  return (
    <div className="page animate">
      {customerFilter && (() => {
        const cust = customers.find(c => String(c.id) === String(customerFilter));
        return cust ? (
          <div style={{ background:'var(--blue-50)', border:'1px solid var(--blue-100)', borderRadius:'var(--radius)', padding:'8px 14px', marginBottom:12, display:'flex', alignItems:'center', gap:10 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--blue-500)" strokeWidth="2"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 014-4h4"/></svg>
            <span style={{ fontSize:13, color:'var(--blue-700)' }}>Showing vehicles for <strong>{cust.name}</strong></span>
            <a href="/vehicles" style={{ marginLeft:'auto', fontSize:12, color:'var(--blue-600)' }}>Clear filter ×</a>
          </div>
        ) : null;
      })()}
      <div className="pg-head">
        <div>
          <div className="pg-title">Vehicles</div>
          <div className="pg-sub">{vehicles.length} vehicles registered</div>
        </div>
        {canEdit && (
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Vehicle
          </button>
        )}
      </div>

      <div className="search-row">
        <div className="search-wrap" style={{ width: 260 }}>
          <svg className="search-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="input" placeholder="Search by registration no…" value={search}
            onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && doSearch()} style={{ fontSize: 12 }} />
        </div>
        <button className="btn btn-secondary btn-sm" onClick={doSearch}>Search</button>
        {search && <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); load(); }}>Clear</button>}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[...Array(5)].map((_, i) => <div key={i} style={{ height: 44, background: 'var(--gray-100)', borderRadius: 'var(--radius)' }} />)}
        </div>
      ) : vehicles.length === 0 ? (
        <div className="table-wrap"><div className="empty"><p className="empty-text">No vehicles found.</p></div></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Reg. No.</th><th>Make & Model</th><th>Type</th><th>Fuel</th><th>Year</th><th>Owner</th><th>Actions</th></tr></thead>
            <tbody>
              {vehicles.map(v => (
                <tr key={v.id}>
                  <td><span className="mono" style={{ fontWeight: 700, color: 'var(--accent)' }}>{v.vehicleNumber}</span></td>
                  <td><span style={{ fontWeight: 600 }}>{v.brand}</span> <span style={{ color: 'var(--text-secondary)' }}>{v.model}</span></td>
                  <td><span className="tag">{v.vehicleType}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{v.fuelType}</td>
                  <td><span className="mono" style={{ color: 'var(--text-secondary)' }}>{v.yearOfManufacture}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{getCustomerName(v.customerId)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {canEdit && <button className="btn btn-secondary btn-xs" onClick={() => openEdit(v)}>Edit</button>}
                      {isAdmin && <button className="btn btn-danger btn-xs" onClick={() => handleDelete(v.id)}>Delete</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add Vehicle' : 'Edit Vehicle'} onClose={() => setModal(null)}>
          <form onSubmit={save}>
            <div className="modal-body">
              {modal === 'add' && (
                <div className="field">
                  <label className="field-label">Customer *</label>
                  <select className="input" value={customerId} onChange={e => setCustomerId(e.target.value)} required>
                    <option value="">Select customer…</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name} – {c.mobile}</option>)}
                  </select>
                </div>
              )}
              <div className="g2">
                <div className="field"><label className="field-label">Registration No. *</label><input className="input" name="vehicleNumber" value={form.vehicleNumber} onChange={handle} required placeholder="MH12AB1234" /></div>
                <div className="field"><label className="field-label">Vehicle Type</label>
                  <select className="input" name="vehicleType" value={form.vehicleType} onChange={handle}>
                    <option>Car</option><option>SUV</option><option>Van</option><option>Truck</option><option>Bike</option>
                  </select>
                </div>
                <div className="field"><label className="field-label">Brand</label><input className="input" name="brand" value={form.brand} onChange={handle} placeholder="Toyota" /></div>
                <div className="field"><label className="field-label">Model</label><input className="input" name="model" value={form.model} onChange={handle} placeholder="Camry" /></div>
                <div className="field"><label className="field-label">Fuel Type</label>
                  <select className="input" name="fuelType" value={form.fuelType} onChange={handle}>
                    <option>Petrol</option><option>Diesel</option><option>EV</option><option>Hybrid</option>
                  </select>
                </div>
                <div className="field"><label className="field-label">Year of Manufacture</label><input className="input" type="number" name="yearOfManufacture" value={form.yearOfManufacture} onChange={handle} min="1990" max="2030" /></div>
              </div>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving…' : 'Save Vehicle'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
