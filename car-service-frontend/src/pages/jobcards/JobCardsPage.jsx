import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal.jsx';
import { getJobCards, createJobCard, getVehicles, filterJobCardsByStatus, filterJobCardsByType, filterJobCardsByMechanic, filterJobCardsByDateRange, searchJobCardsByVehicleNum, searchJobCardsByCustomer } from '../../api/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const EMPTY = { serviceType: 'GENERAL_SERVICE', complaintDescription: '', assignedMechanic: '', serviceAdvisorName: '', estimatedDeliveryDate: '', estimatedCost: '' };
const STATUS_OPTS = ['CREATED','IN_PROGRESS','WAITING_FOR_PARTS','COMPLETED','DELIVERED'];
const TYPE_OPTS = ['GENERAL_SERVICE','PAID_SERVICE','REPAIRS'];
const STATUS_CLS = { CREATED:'status-CREATED', IN_PROGRESS:'status-IN_PROGRESS', WAITING_FOR_PARTS:'status-WAITING_FOR_PARTS', COMPLETED:'status-COMPLETED', DELIVERED:'status-DELIVERED' };
const TYPE_LABEL = { GENERAL_SERVICE:'General', PAID_SERVICE:'Paid', REPAIRS:'Repairs' };

export default function JobCardsPage() {
  const { hasRole } = useAuth();
  const canCreate = hasRole('ADMIN', 'SERVICE_ADVISOR');
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [vehicleId, setVehicleId] = useState('');
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState({ status: '', type: '', mechanic: '', start: '', end: '' });
  const [search, setSearch] = useState('');
  const [searchType, setSearchType] = useState('vehicle');

  const load = useCallback(async () => {
    setLoading(true);
    try { const [j, v] = await Promise.all([getJobCards(), getVehicles()]); setJobs(j.data); setVehicles(v.data); }
    catch { toast.error('Failed to load job cards. Please try again.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const applyFilters = async () => {
    setLoading(true);
    try {
      let res;
      if (filters.status) res = await filterJobCardsByStatus(filters.status);
      else if (filters.type) res = await filterJobCardsByType(filters.type);
      else if (filters.mechanic) res = await filterJobCardsByMechanic(filters.mechanic);
      else if (filters.start && filters.end) res = await filterJobCardsByDateRange(filters.start, filters.end);
      else res = await getJobCards();
      setJobs(res.data);
    } catch { toast.error('Filter failed. Please try again.'); }
    finally { setLoading(false); }
  };

  const doSearch = async () => {
    if (!search.trim()) return load();
    setLoading(true);
    try {
      const res = searchType === 'vehicle' ? await searchJobCardsByVehicleNum(search) : await searchJobCardsByCustomer(search);
      setJobs(Array.isArray(res.data) ? res.data : [res.data]);
    } catch { toast.error('No matching job cards found.'); setJobs([]); }
    finally { setLoading(false); }
  };

  const save = async (e) => {
    e.preventDefault();
    if (!vehicleId) { toast.error('Select a vehicle'); return; }
    setSaving(true);
    try {
      await createJobCard(vehicleId, { ...form, estimatedCost: form.estimatedCost ? parseFloat(form.estimatedCost) : null, status: 'CREATED' });
      toast.success('Job card created');
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create job card. Please check vehicle selection and try again.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="page animate">
      <div className="pg-head">
        <div>
          <div className="pg-title">Job Cards</div>
          <div className="pg-sub">{jobs.length} total job cards</div>
        </div>
        {canCreate && (
          <button className="btn btn-primary btn-sm" onClick={() => { setForm(EMPTY); setVehicleId(''); setModal(true); }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Job Card
          </button>
        )}
      </div>

      <div className="search-row">
        <select className="input" style={{ width: 160, fontSize: 12 }} value={searchType} onChange={e => setSearchType(e.target.value)}>
          <option value="vehicle">By Vehicle No.</option>
          <option value="customer">By Customer</option>
        </select>
        <div className="search-wrap" style={{ width: 240 }}>
          <svg className="search-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="input" placeholder={searchType === 'vehicle' ? 'Vehicle number…' : 'Customer name…'} value={search}
            onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && doSearch()} style={{ fontSize: 12 }} />
        </div>
        <button className="btn btn-secondary btn-sm" onClick={doSearch}>Search</button>
        {search && <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); load(); }}>Clear</button>}
      </div>

      <div className="filter-bar">
        <div className="field" style={{ minWidth: 130 }}>
          <label className="field-label">Status</label>
          <select className="input" style={{ fontSize: 12 }} value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="">All</option>
            {STATUS_OPTS.map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
          </select>
        </div>
        <div className="field" style={{ minWidth: 130 }}>
          <label className="field-label">Service Type</label>
          <select className="input" style={{ fontSize: 12 }} value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}>
            <option value="">All</option>
            {TYPE_OPTS.map(t => <option key={t} value={t}>{t.replace(/_/g,' ')}</option>)}
          </select>
        </div>
        <div className="field" style={{ minWidth: 130 }}>
          <label className="field-label">Mechanic</label>
          <input className="input" style={{ fontSize: 12 }} placeholder="Any…" value={filters.mechanic} onChange={e => setFilters(f => ({ ...f, mechanic: e.target.value }))} />
        </div>
        <div className="field" style={{ minWidth: 110 }}>
          <label className="field-label">From</label>
          <input className="input" type="date" style={{ fontSize: 12 }} value={filters.start} onChange={e => setFilters(f => ({ ...f, start: e.target.value }))} />
        </div>
        <div className="field" style={{ minWidth: 110 }}>
          <label className="field-label">To</label>
          <input className="input" type="date" style={{ fontSize: 12 }} value={filters.end} onChange={e => setFilters(f => ({ ...f, end: e.target.value }))} />
        </div>
        <div style={{ display: 'flex', gap: 6, alignSelf: 'flex-end' }}>
          <button className="btn btn-primary btn-sm" onClick={applyFilters}>Apply</button>
          <button className="btn btn-secondary btn-sm" onClick={() => { setFilters({ status:'',type:'',mechanic:'',start:'',end:'' }); load(); }}>Reset</button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[...Array(6)].map((_, i) => <div key={i} style={{ height: 44, background: 'var(--gray-100)', borderRadius: 'var(--radius)' }} />)}
        </div>
      ) : jobs.length === 0 ? (
        <div className="table-wrap"><div className="empty"><p className="empty-text">No job cards found.</p></div></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Job Card No.</th><th>Customer</th><th>Vehicle</th><th>Type</th><th>Assigned To</th><th>Status</th><th>Est. Delivery</th><th></th></tr></thead>
            <tbody>
              {jobs.map(j => (
                <tr key={j.id}>
                  <td><span className="mono" style={{ color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate(`/jobcards/${j.id}`)}>{j.jobCardNumber}</span></td>
                  <td style={{ fontWeight: 500 }}>{j.customerName}</td>
                  <td><span className="mono" style={{ color: 'var(--text-secondary)' }}>{j.vehicleNumber}</span></td>
                  <td><span className="chip">{TYPE_LABEL[j.serviceType] || j.serviceType}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{j.assignedMechanic || '—'}</td>
                  <td><span className={`status ${STATUS_CLS[j.status]}`}>{j.status?.replace(/_/g,' ')}</span></td>
                  <td><span className="mono" style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>{j.estimatedDeliveryDate || '—'}</span></td>
                  <td><button className="btn btn-ghost btn-xs" onClick={() => navigate(`/jobcards/${j.id}`)}>Open →</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title="New Job Card" onClose={() => setModal(false)} width={560}>
          <form onSubmit={save}>
            <div className="modal-body">
              <div className="field">
                <label className="field-label">Vehicle *</label>
                <select className="input" value={vehicleId} onChange={e => setVehicleId(e.target.value)} required>
                  <option value="">Select vehicle…</option>
                  {vehicles.map(v => <option key={v.id} value={v.id}>{v.vehicleNumber} – {v.brand} {v.model}</option>)}
                </select>
              </div>
              <div className="g2">
                <div className="field">
                  <label className="field-label">Service Type</label>
                  <select className="input" name="serviceType" value={form.serviceType} onChange={e => setForm(f => ({ ...f, serviceType: e.target.value }))}>
                    <option value="GENERAL_SERVICE">General Service</option>
                    <option value="PAID_SERVICE">Paid Service</option>
                    <option value="REPAIRS">Repairs</option>
                  </select>
                </div>
                <div className="field"><label className="field-label">Assigned Mechanic</label><input className="input" name="assignedMechanic" value={form.assignedMechanic} onChange={e => setForm(f => ({ ...f, assignedMechanic: e.target.value }))} placeholder="Mechanic name" /></div>
                <div className="field"><label className="field-label">Service Advisor</label><input className="input" name="serviceAdvisorName" value={form.serviceAdvisorName} onChange={e => setForm(f => ({ ...f, serviceAdvisorName: e.target.value }))} placeholder="Advisor name" /></div>
                <div className="field"><label className="field-label">Est. Delivery Date</label><input className="input" type="date" value={form.estimatedDeliveryDate} onChange={e => setForm(f => ({ ...f, estimatedDeliveryDate: e.target.value }))} /></div>
                <div className="field" style={{ gridColumn: '1/-1' }}><label className="field-label">Estimated Cost (₹)</label><input className="input" type="number" value={form.estimatedCost} onChange={e => setForm(f => ({ ...f, estimatedCost: e.target.value }))} placeholder="0.00" /></div>
              </div>
              <div className="field"><label className="field-label">Reported Issues / Complaints *</label><textarea className="input" value={form.complaintDescription} onChange={e => setForm(f => ({ ...f, complaintDescription: e.target.value }))} required placeholder="Describe the reported issues…" /></div>
            </div>
            <div className="modal-foot">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Creating…' : 'Create Job Card'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
